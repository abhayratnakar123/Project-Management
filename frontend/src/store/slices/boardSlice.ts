import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../lib/axios";

export interface Board {
  _id: string;
  name: string;
  projectId: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

interface BoardState {
  boards: Board[];
  isLoading: boolean;
  error: string | null;
}

const initialState: BoardState = {
  boards: [],
  isLoading: false,
  error: null,
};

export const fetchBoardsThunk = createAsyncThunk(
  "boards/fetchByProject",
  async (projectId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/projects/${projectId}/boards`);
      return response.data.data.boards || [];
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch boards");
    }
  }
);

export const fetchBoardByIdThunk = createAsyncThunk(
  "boards/fetchById",
  async (boardId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/boards/${boardId}`);
      return response.data.data.board;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch board");
    }
  }
);

export const createBoardThunk = createAsyncThunk(
  "boards/create",
  async ({ projectId, name }: { projectId: string; name: string }, { rejectWithValue, dispatch }) => {
    try {
      const response = await api.post(`/projects/${projectId}/boards`, { name });
      const board = response.data.data.board;
      // Clear any existing task state for the newly created board
      dispatch({ type: 'tasks/clearTasksForBoard', payload: board._id });
      return board;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Failed to create board");
    }
  }
);

export const updateBoardThunk = createAsyncThunk(
  "boards/update",
  async ({ boardId, name }: { boardId: string; name: string }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/boards/${boardId}`, { name });
      return response.data.data.board;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Failed to update board");
    }
  }
);

export const deleteBoardThunk = createAsyncThunk(
  "boards/delete",
  async (boardId: string, { rejectWithValue, dispatch }) => {
    try {
      await api.delete(`/boards/${boardId}`);
      // Clear task state for the deleted board
      dispatch({ type: 'tasks/clearTasksForBoard', payload: boardId });
      return boardId;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Failed to delete board");
    }
  }
);

const boardSlice = createSlice({
  name: "boards",
  initialState,
  reducers: {
    clearBoards: (state) => {
      state.boards = [];
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch List
      .addCase(fetchBoardsThunk.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchBoardsThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.boards = action.payload;
      })
      .addCase(fetchBoardsThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch Single
      .addCase(fetchBoardByIdThunk.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchBoardByIdThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        const exists = state.boards.find(b => b._id === action.payload._id);
        if (!exists) {
          state.boards.push(action.payload);
        }
      })
      .addCase(fetchBoardByIdThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Create
      .addCase(createBoardThunk.fulfilled, (state, action) => {
        state.boards.push(action.payload);
      })
      // Update
      .addCase(updateBoardThunk.fulfilled, (state, action) => {
        const index = state.boards.findIndex((b) => b._id === action.payload._id);
        if (index !== -1) {
          state.boards[index] = action.payload;
        }
      })
      // Delete
      .addCase(deleteBoardThunk.fulfilled, (state, action) => {
        state.boards = state.boards.filter((b) => b._id !== action.payload);
      });
  },
});

export const { clearBoards } = boardSlice.actions;
export default boardSlice.reducer;
