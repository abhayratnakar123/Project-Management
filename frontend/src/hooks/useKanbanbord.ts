import { useState, useEffect, useCallback, useRef } from "react";
import { debounce } from "lodash";
import { DropResult } from "@hello-pangea/dnd";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "@/store";
import {
  fetchTasksWithFiltersThunk,
  updateTaskThunk,
  createTaskThunk,
  moveTaskLocally,
  updateBoardFilters,
  Task as ReduxTask,
} from "@/store/slices/taskSlice";
import { createTaskSchema, CreateTaskFormData } from "@/lib/schemas";

export interface TaskFilters {
  search: string;
  status: string;
  priority: string;
  assignee: string;
  dueDateFrom: string;
  dueDateTo: string;
  sortBy: string;
  sortOrder: string;
}

const DEFAULT_FILTERS: TaskFilters = {
  search: "",
  status: "",
  priority: "",
  assignee: "",
  dueDateFrom: "",
  dueDateTo: "",
  sortBy: "createdAt",
  sortOrder: "desc",
};

const DEFAULT_PAGINATION = {
  page: 1,
  limit: 5,
  total: 0,
  pages: 0,
  hasNextPage: false,
  hasPrevPage: false,
  count: 0,
};

export function useKanbanBoard(boardId: string) {
  const dispatch = useAppDispatch();
  const { tasksByBoard, paginationByBoard, filtersByBoard, isLoading: tasksLoading } =
    useAppSelector((state) => state.tasks);
  const { selectedProject: project } = useAppSelector((state) => state.projects);

  // ── UI state ────────────────────────────────────────────────────────────────
  const [selectedTask, setSelectedTask] = useState<ReduxTask | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [createStatus, setCreateStatus] = useState<ReduxTask["status"]>("todo");
  const [showFilters, setShowFilters] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const initializedRef = useRef(false);

  // ── Derived board data ───────────────────────────────────────────────────────
  const tasks = tasksByBoard[boardId] || [];
  const pagination = paginationByBoard[boardId] || DEFAULT_PAGINATION;
  const filters = filtersByBoard[boardId] || DEFAULT_FILTERS;

  const hasActiveFilters = !!(
    searchValue ||
    filters.status ||
    filters.priority ||
    filters.assignee ||
    filters.dueDateFrom ||
    filters.dueDateTo
  );

  const activeFilterCount = Object.entries({
    status: filters.status,
    priority: filters.priority,
    assignee: filters.assignee,
    dueDateFrom: filters.dueDateFrom,
    dueDateTo: filters.dueDateTo,
  }).filter(([, v]) => !!v).length;

  // ── Form ─────────────────────────────────────────────────────────────────────
  const form = useForm<CreateTaskFormData>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: { title: "", description: "", priority: "medium", assignee: "", dueDate: "" },
  });

  // ── Fetch ────────────────────────────────────────────────────────────────────
  const fetchTasks = useCallback(
    (overrides?: Partial<TaskFilters>, page?: number) => {
      const current = filtersByBoard[boardId] || { ...DEFAULT_FILTERS, page: 1, limit: 5 };
      const merged = { ...current, ...overrides };
      dispatch(
        fetchTasksWithFiltersThunk({
          boardId,
          page: page ?? merged.page ?? 1,
          limit: merged.limit ?? 5,
          search: merged.search,
          status: merged.status,
          priority: merged.priority,
          assignee: merged.assignee,
          dueDateFrom: merged.dueDateFrom,
          dueDateTo: merged.dueDateTo,
          sortBy: merged.sortBy,
          sortOrder: merged.sortOrder,
        })
      );
    },
    [dispatch, boardId, filtersByBoard]
  );

  // ── Bootstrap ────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (boardId && !initializedRef.current) {
      initializedRef.current = true;
      dispatch({ type: "tasks/clearTasksForBoard", payload: boardId });
      fetchTasks();
    }
  }, [boardId]);

  useEffect(() => {
    initializedRef.current = false;
  }, [boardId]);

  useEffect(() => {
    setSearchValue(filters.search || "");
  }, [filters.search]);

  // ── Filter / search handlers ─────────────────────────────────────────────────
  const updateFilters = useCallback(
    (newFilters: Partial<TaskFilters>) => {
      dispatch(updateBoardFilters({ boardId, filters: newFilters }));
      fetchTasks(newFilters, 1);
    },
    [dispatch, boardId, fetchTasks]
  );

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debouncedSearch = useCallback(
    debounce((term: string) => updateFilters({ search: term }), 500),
    [updateFilters]
  );

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchValue(e.target.value);
    debouncedSearch(e.target.value);
  };

  const clearAllFilters = () => {
    setSearchValue("");
    updateFilters(DEFAULT_FILTERS);
  };

  // ── Pagination ────────────────────────────────────────────────────────────────
  const handlePageChange = (newPage: number) => fetchTasks({}, newPage);

  // ── Sort ─────────────────────────────────────────────────────────────────────
  const handleSort = (sortBy: string) => {
    const newSortOrder =
      filters.sortBy === sortBy && filters.sortOrder === "desc" ? "asc" : "desc";
    updateFilters({ sortBy, sortOrder: newSortOrder });
  };

  // ── Drag & drop ───────────────────────────────────────────────────────────────
  const handleDragEnd = async (result: DropResult) => {
    if (!result.destination) return;
    const { source, destination, draggableId } = result;
    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    )
      return;

    if (source.droppableId !== destination.droppableId) {
      const newStatus = destination.droppableId as ReduxTask["status"];
      const oldStatus = source.droppableId as ReduxTask["status"];
      dispatch(moveTaskLocally({ taskId: draggableId, newStatus, boardId }));
      try {
        await dispatch(updateTaskThunk({ taskId: draggableId, status: newStatus })).unwrap();
      } catch (err: any) {
        dispatch(moveTaskLocally({ taskId: draggableId, newStatus: oldStatus, boardId }));
        toast.error(err || "Failed to update task");
      }
    }
  };

  // ── Create task ───────────────────────────────────────────────────────────────
  const handleCreateTask = async (data: CreateTaskFormData) => {
    try {
      await dispatch(
        createTaskThunk({
          ...data,
          status: createStatus,
          dueDate: data.dueDate ? new Date(data.dueDate).toISOString() : undefined,
          boardId,
        })
      ).unwrap();
      toast.success("Task created");
      form.reset();
      setCreateOpen(false);
      fetchTasks();
    } catch (err: any) {
      toast.error(err || "Failed to create task");
    }
  };

  // ── Column helper ─────────────────────────────────────────────────────────────
  const getColumnTasks = (status: ReduxTask["status"]) =>
    tasks.filter((t) => t.status === status);

  const openCreateForColumn = (status: ReduxTask["status"]) => {
    setCreateStatus(status);
    form.reset({ title: "", description: "", priority: "medium", assignee: "", dueDate: "" });
    setCreateOpen(true);
  };

  return {
    // data
    tasks,
    pagination,
    filters,
    project,
    tasksLoading,

    // ui state
    selectedTask,
    setSelectedTask,
    createOpen,
    setCreateOpen,
    createStatus,
    showFilters,
    setShowFilters,
    searchValue,
    hasActiveFilters,
    activeFilterCount,

    // form
    form,

    // handlers
    handleSearchChange,
    handleSort,
    handlePageChange,
    handleDragEnd,
    handleCreateTask,
    openCreateForColumn,
    updateFilters,
    clearAllFilters,
    getColumnTasks,
  };
}