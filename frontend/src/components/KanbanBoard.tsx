import { Loader2 } from "lucide-react";
import { DragDropContext } from "@hello-pangea/dnd";
import { Task as ReduxTask } from "@/store/slices/taskSlice";
import TaskModal from "./TaskModal";
import { useKanbanBoard } from "@/hooks/useKanbanbord";
import { KanbanToolbar } from "@/components/KanbanTool";
import { KanbanFiltersPanel } from "@/components/KanbanFilter";
import { KanbanColumn } from "@/components/KanbanColumn";
import { KanbanPagination } from "@/components/KanbanPagination";
import { CreateTaskDialog } from "@/components/CreateTask";

const STATIC_COLUMNS: { id: ReduxTask["status"]; label: string; colorClass: string }[] = [
  { id: "todo",        label: "Todo",        colorClass: "bg-slate-100 dark:bg-slate-800" },
  { id: "in-progress", label: "In Progress", colorClass: "bg-blue-50 dark:bg-blue-900/20" },
  { id: "done",        label: "Done",        colorClass: "bg-green-50 dark:bg-green-900/20" },
];
 
interface Props {
  boardId: string;
  projectId: string;
}
 
export default function EnhancedKanbanBoard({ boardId, projectId }: Props) {
  const {
    pagination,
    filters,
    project,
    tasksLoading,
    tasks,
 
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
 
    form,
 
    handleSearchChange,
    handleSort,
    handlePageChange,
    handleDragEnd,
    handleCreateTask,
    openCreateForColumn,
    updateFilters,
    clearAllFilters,
    getColumnTasks,
  } = useKanbanBoard(boardId);
 
  return (
    <div className="flex h-full flex-col bg-background/50">
      {/* Toolbar */}
      <KanbanToolbar
        searchValue={searchValue}
        filters={filters}
        showFilters={showFilters}
        hasActiveFilters={hasActiveFilters}
        activeFilterCount={activeFilterCount}
        onSearchChange={handleSearchChange}
        onToggleFilters={() => setShowFilters((v) => !v)}
        onSort={handleSort}
        onSortOrderChange={(order) => updateFilters({ sortOrder: order })}
        onClearAll={clearAllFilters}
      />
 
      {/* Advanced filters */}
      {showFilters && (
        <KanbanFiltersPanel
          filters={filters}
          project={project}
          onFilterChange={updateFilters}
        />
      )}
 
      {/* Board */}
      {tasksLoading && tasks.length === 0 ? (
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="flex flex-1 gap-6 overflow-x-auto p-6 items-start h-full">
            {STATIC_COLUMNS.map((col) => (
              <KanbanColumn
                key={col.id}
                column={col}
                tasks={getColumnTasks(col.id)}
                onAddTask={openCreateForColumn}
                onTaskClick={setSelectedTask}
              />
            ))}
          </div>
        </DragDropContext>
      )}
 
      {/* Pagination */}
      <KanbanPagination
        pagination={pagination}
        onPageChange={handlePageChange}
      />
 
      {/* Task detail modal */}
      {selectedTask && (
        <TaskModal
          open={!!selectedTask}
          onOpenChange={(open) => !open && setSelectedTask(null)}
          task={selectedTask as any}
          projectId={projectId}
          members={project?.members || []}
          owner={project?.owner}
        />
      )}
 
      {/* Create task dialog */}
      <CreateTaskDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        createStatus={createStatus}
        form={form}
        onSubmit={handleCreateTask}
        project={project}
      />
    </div>
  );
}
 