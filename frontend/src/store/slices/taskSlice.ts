import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../lib/axios";
import { CreateTaskFormData } from "../../lib/schemas";

export interface Task {
  _id: string;
  title: string;
  description?: string;
  status: "todo" | "in-progress" | "done";
  priority: "low" | "medium" | "high";
  boardId: string;
  assignee?: string | { _id: string; name: string; email: string };
  dueDate?: string;
  comments?: any[];
}

interface TaskState {
  tasksByBoard: Record<string, Task[]>;
  selectedTaskComments: any[];
  selectedTaskActivity: any[];
  isLoading: boolean;
  error: string | null;
  // Add pagination and filtering state
  paginationByBoard: Record<string, {
    page: number;
    limit: number;
    total: number;
    pages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
    count: number;
  }>;
  filtersByBoard: Record<string, {
    search: string;
    status: string;
    priority: string;
    assignee: string;
    dueDateFrom: string;
    dueDateTo: string;
    sortBy: string;
    sortOrder: string;
  }>;
}

const initialState: TaskState = {
  tasksByBoard: {},
  selectedTaskComments: [],
  selectedTaskActivity: [],
  isLoading: false,
  error: null,
  paginationByBoard: {},
  filtersByBoard: {},
};

export const fetchTasksForBoardThunk = createAsyncThunk(
  "tasks/fetchByBoard",
  async (boardId: string, { rejectWithValue }) => {
    try {
      console.log(`Fetching tasks for board: ${boardId}`);
      const response = await api.get(`/boards/${boardId}/tasks`);
      const tasks = response.data.data.tasks || [];
      console.log(`Received ${tasks.length} tasks for board ${boardId}:`, tasks.map(t => ({ id: t._id, title: t.title, boardId: t.boardId })));
      return { boardId, tasks };
    } catch (error: any) {
      console.error(`Failed to fetch tasks for board ${boardId}:`, error);
      return rejectWithValue(error.response?.data?.message || "Failed to fetch tasks");
    }
  }
);

export const fetchTasksWithFiltersThunk = createAsyncThunk(
  "tasks/fetchWithFilters",
  async ({ 
    boardId, 
    page = 1, 
    limit = 20, 
    search = '', 
    status = '', 
    priority = '', 
    assignee = '', 
    dueDateFrom = '', 
    dueDateTo = '', 
    sortBy = 'createdAt', 
    sortOrder = 'desc' 
  }: {
    boardId: string;
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    priority?: string;
    assignee?: string;
    dueDateFrom?: string;
    dueDateTo?: string;
    sortBy?: string;
    sortOrder?: string;
  }, { rejectWithValue }) => {
    try {
      console.log(`Fetching tasks with filters for board: ${boardId}`, {
        page, limit, search, status, priority, assignee, dueDateFrom, dueDateTo, sortBy, sortOrder
      });
      
      const params = new URLSearchParams();
      params.append('boardId', boardId);
      if (page > 1) params.append('page', page.toString());
      if (limit !== 20) params.append('limit', limit.toString());
      if (search.trim()) params.append('search', search.trim());
      if (status) params.append('status', status);
      if (priority) params.append('priority', priority);
      if (assignee) params.append('assignee', assignee);
      if (dueDateFrom) params.append('dueDateFrom', dueDateFrom);
      if (dueDateTo) params.append('dueDateTo', dueDateTo);
      if (sortBy !== 'createdAt') params.append('sortBy', sortBy);
      if (sortOrder !== 'desc') params.append('sortOrder', sortOrder);
      
      const response = await api.get(`/boards/${boardId}/tasks?${params.toString()}`);
      const result = response.data.data;
      
      console.log(`Received ${result.tasks?.length || 0} tasks for board ${boardId} with filters`);
      
      return {
        boardId,
        tasks: result.tasks || [],
        pagination: result.pagination,
        filters: result.filters,
      };
    } catch (error: any) {
      console.error(`Failed to fetch tasks with filters for board ${boardId}:`, error);
      return rejectWithValue(error.response?.data?.message || "Failed to fetch tasks");
    }
  }
);

export const createTaskThunk = createAsyncThunk(
  "tasks/create",
  async (data: CreateTaskFormData & { boardId: string }, { rejectWithValue }) => {
    try {
      // Create specifically on that board
      const response = await api.post(`/boards/${data.boardId}/tasks`, data);
      return response.data.data.task;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Failed to create task");
    }
  }
);

export const updateTaskThunk = createAsyncThunk(
  "tasks/update",
  async ({ taskId, ...updates }: Partial<Task> & { taskId: string }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/tasks/${taskId}`, updates);
      return response.data.data.task;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Failed to update task");
    }
  }
);

export const deleteTaskThunk = createAsyncThunk(
  "tasks/delete",
  async (taskId: string, { rejectWithValue }) => {
    try {
      await api.delete(`/tasks/${taskId}`);
      return taskId;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Failed to delete task");
    }
  }
);

export const fetchCommentsThunk = createAsyncThunk(
  "tasks/fetchComments",
  async (taskId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/tasks/${taskId}/comments`);
      return response.data.data.comments;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch comments");
    }
  }
);

export const addCommentThunk = createAsyncThunk(
  "tasks/addComment",
  async ({ taskId, text }: { taskId: string; text: string }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/tasks/${taskId}/comments`, { text });
      return response.data.data.comment;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Failed to add comment");
    }
  }
);

export const fetchTaskActivityThunk = createAsyncThunk(
  "tasks/fetchActivity",
  async (taskId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/tasks/${taskId}/activity`);
      return response.data.data.activities;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch activity");
    }
  }
);

const taskSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    clearTasks: (state) => {
      state.tasksByBoard = {};
      state.paginationByBoard = {};
      state.filtersByBoard = {};
    },
    clearTasksForBoard: (state, action) => {
      const boardId = action.payload;
      if (boardId) {
        state.tasksByBoard[boardId] = [];
        state.paginationByBoard[boardId] = {
          page: 1,
          limit: 20,
          total: 0,
          pages: 0,
          hasNextPage: false,
          hasPrevPage: false,
          count: 0,
        };
        state.filtersByBoard[boardId] = {
          search: '',
          status: '',
          priority: '',
          assignee: '',
          dueDateFrom: '',
          dueDateTo: '',
          sortBy: 'createdAt',
          sortOrder: 'desc',
        };
      }
    },
    updateBoardFilters: (state, action) => {
      const { boardId, filters } = action.payload;
      if (!state.filtersByBoard[boardId]) {
        state.filtersByBoard[boardId] = {
          search: '',
          status: '',
          priority: '',
          assignee: '',
          dueDateFrom: '',
          dueDateTo: '',
          sortBy: 'createdAt',
          sortOrder: 'desc',
        };
      }
      state.filtersByBoard[boardId] = { ...state.filtersByBoard[boardId], ...filters };
    },
    moveTaskLocally: (state, action) => {
      const { taskId, newStatus, boardId } = action.payload;
      if (state.tasksByBoard[boardId]) {
        const task = state.tasksByBoard[boardId].find((t) => t._id === taskId);
        if (task) {
          task.status = newStatus;
        }
      }
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch List
      .addCase(fetchTasksForBoardThunk.pending, (state, action) => {
        state.isLoading = true;
        state.error = null;
        // Clear the entry for this board to avoid seeing stale tasks during the transition
        const boardId = action.meta.arg;
        if (boardId) {
          state.tasksByBoard[boardId] = [];
        }
      })
      .addCase(fetchTasksForBoardThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        const { boardId, tasks } = action.payload;
        
        // Validate that all tasks actually belong to the specified board
        const validTasks = tasks.filter(task => task.boardId === boardId);
        
        // Log any invalid tasks for debugging
        const invalidTasks = tasks.filter(task => task.boardId !== boardId);
        if (invalidTasks.length > 0) {
          console.warn(`Found ${invalidTasks.length} tasks with incorrect boardId for board ${boardId}:`, invalidTasks);
        }
        
        state.tasksByBoard[boardId] = validTasks;
      })
      .addCase(fetchTasksForBoardThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch with Filters and Pagination
      .addCase(fetchTasksWithFiltersThunk.pending, (state, action) => {
        state.isLoading = true;
        state.error = null;
        const boardId = action.meta.arg.boardId;
        if (boardId) {
          state.tasksByBoard[boardId] = [];
        }
      })
      .addCase(fetchTasksWithFiltersThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        const { boardId, tasks, pagination, filters } = action.payload;
        
        // Validate that all tasks actually belong to the specified board
        const validTasks = tasks.filter(task => task.boardId === boardId);
        
        // Log any invalid tasks for debugging
        const invalidTasks = tasks.filter(task => task.boardId !== boardId);
        if (invalidTasks.length > 0) {
          console.warn(`Found ${invalidTasks.length} tasks with incorrect boardId for board ${boardId}:`, invalidTasks);
        }
        
        state.tasksByBoard[boardId] = validTasks;
        state.paginationByBoard[boardId] = pagination;
        state.filtersByBoard[boardId] = filters;
      })
      .addCase(fetchTasksWithFiltersThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Create
      .addCase(createTaskThunk.fulfilled, (state, action) => {
        const task = action.payload;
        const boardId = task.boardId;
        
        // Validate that the task belongs to the correct board
        if (task.boardId !== boardId) {
          console.warn(`Created task ${task._id} has boardId ${task.boardId} but expected ${boardId}`);
          return;
        }
        
        if (!state.tasksByBoard[boardId]) state.tasksByBoard[boardId] = [];
        state.tasksByBoard[boardId].push(task);
      })
      // Update
      .addCase(updateTaskThunk.fulfilled, (state, action) => {
        const updatedTask = action.payload;
        if (!updatedTask || !updatedTask._id) return;
        
        // Ensure newBoardId is a string (backend might return an object if populated)
        const newBoardId = typeof updatedTask.boardId === 'object' && updatedTask.boardId?._id 
          ? updatedTask.boardId._id.toString() 
          : updatedTask.boardId?.toString();

        console.log("updateTaskThunk.fulfilled", updatedTask, "newBoardId:", newBoardId);
        if (!newBoardId) return;

        // 1. Remove from all boards to ensure no duplicates and handle movement
        Object.keys(state.tasksByBoard).forEach((bId) => {
          state.tasksByBoard[bId] = state.tasksByBoard[bId].filter((t) => t._id !== updatedTask._id);
        });

        // 2. Add to the target board list
        if (!state.tasksByBoard[newBoardId]) {
          state.tasksByBoard[newBoardId] = [];
        }
        state.tasksByBoard[newBoardId].push(updatedTask);
      })
      // Delete
      .addCase(deleteTaskThunk.fulfilled, (state, action) => {
        Object.keys(state.tasksByBoard).forEach((bId) => {
          state.tasksByBoard[bId] = state.tasksByBoard[bId].filter((t) => t._id !== action.payload);
        });
      })
      // Comments
      .addCase(fetchCommentsThunk.fulfilled, (state, action) => {
        state.selectedTaskComments = action.payload;
      })
      .addCase(addCommentThunk.fulfilled, (state, action) => {
        state.selectedTaskComments.unshift(action.payload);
      })
      // Activity
      .addCase(fetchTaskActivityThunk.fulfilled, (state, action) => {
        state.selectedTaskActivity = action.payload;
      });
  },
});

export const { clearTasks, clearTasksForBoard, updateBoardFilters, moveTaskLocally } = taskSlice.actions;
export default taskSlice.reducer;
