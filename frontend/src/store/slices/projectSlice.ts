import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../lib/axios";
import { CreateProjectFormData } from "../../lib/schemas";

export interface Project {
  _id: string; // From Mongo
  id?: string; // Sometimes mapped
  name: string;
  description: string;
  color: string;
  members: string[]; // Or User[] depending on backend expansion
  owner: string;
  tasks?: any[]; // We handle tasks usually separately, but maybe backend embeds them
  createdAt: string;
}

interface ProjectState {
  projects: Project[];
  selectedProject: Project | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: ProjectState = {
  projects: [],
  selectedProject: null,
  isLoading: false,
  error: null,
};

export const fetchProjectsThunk = createAsyncThunk(
  "projects/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/projects");
      return response.data.data.projects || [];
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch projects");
    }
  }
);

export const fetchProjectByIdThunk = createAsyncThunk(
  "projects/fetchById",
  async (projectId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/projects/${projectId}`);
      return response.data.data.project;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch project");
    }
  }
);

export const createProjectThunk = createAsyncThunk(
  "projects/create",
  async (data: CreateProjectFormData & { members?: string[] }, { rejectWithValue }) => {
    try {
      const response = await api.post("/projects", data);
      return response.data.data.project;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Failed to create project");
    }
  }
);

export const deleteProjectThunk = createAsyncThunk(
  "projects/delete",
  async (projectId: string, { rejectWithValue }) => {
    try {
      await api.delete(`/projects/${projectId}`);
      return projectId;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Failed to delete project");
    }
  }
);

export const inviteMemberThunk = createAsyncThunk(
  "projects/invite",
  async ({ projectId, users }: { projectId: string; users: any[] }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/projects/${projectId}/invite`, { users });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Failed to invite members");
    }
  }
);

const projectSlice = createSlice({
  name: "projects",
  initialState,
  reducers: {
    clearProjectError: (state) => {
      state.error = null;
    },
    clearSelectedProject: (state) => {
      state.selectedProject = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // ... existing cases ...
      .addCase(fetchProjectsThunk.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProjectsThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.projects = action.payload;
      })
      .addCase(fetchProjectsThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      .addCase(fetchProjectByIdThunk.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProjectByIdThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.selectedProject = action.payload;
      })
      .addCase(fetchProjectByIdThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      .addCase(createProjectThunk.fulfilled, (state, action) => {
        state.projects.push(action.payload);
      })
      
      .addCase(deleteProjectThunk.fulfilled, (state, action) => {
        state.projects = state.projects.filter(p => p._id !== action.payload && p.id !== action.payload);
        if (state.selectedProject && (state.selectedProject._id === action.payload || state.selectedProject.id === action.payload)) {
            state.selectedProject = null;
        }
      })

      .addCase(inviteMemberThunk.fulfilled, (state, action) => {
        state.selectedProject = action.payload.project;
      });
  },
});

export const { clearProjectError, clearSelectedProject } = projectSlice.actions;
export default projectSlice.reducer;
