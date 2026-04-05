import { api } from './api';

export interface User {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt?: string;
  updatedAt?: string;
}

export const userService = {
  // Search users by name or email
  searchUsers: async (query: string, limit: number = 10): Promise<User[]> => {
    if (!query.trim()) return [];
    
    const response = await api.get(`/users/search`, {
      params: { q: query, limit }
    });
    return response.data.data;
  },

  // Get user by ID
  getUserById: async (userId: string): Promise<User> => {
    const response = await api.get(`/users/${userId}`);
    return response.data.data;
  },

  // Get current user profile
  getCurrentUser: async (): Promise<User> => {
    const response = await api.get('/users/me');
    return response.data.data;
  },

  // Update user profile
  updateProfile: async (data: Partial<User>): Promise<User> => {
    const response = await api.put('/users/me', data);
    return response.data.data;
  }
};
