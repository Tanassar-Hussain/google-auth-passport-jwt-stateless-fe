import { apiClient } from './client';
import type { UserProfile } from '../types/user';

export type { UserProfile };

export const authAPI = {
  getUserProfile: async (): Promise<UserProfile> => {
    const response = await apiClient.get('/api/v1/user/profile');
    return response.data.user;
  },

  refresh: async (): Promise<boolean> => {
    const response = await apiClient.post('/api/v1/auth/refresh');
    return response.data.success;
  },

  logout: async (): Promise<void> => {
    await apiClient.get('/api/v1/auth/logout');
  },
};
