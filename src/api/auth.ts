import { authClient } from '../lib/auth-client';
import type { UserProfile } from '../types/user';

export type { UserProfile };

export const authAPI = {
  getUserProfile: async (): Promise<UserProfile> => {
    const session = await authClient.getSession();
    if (!session.data?.user) {
      throw new Error('No session');
    }
    const { user } = session.data;
    return {
      id: user.id,
      email: user.email,
      displayName: user.name,
      photo: user.image ?? undefined,
    };
  },

  logout: async (): Promise<void> => {
    await authClient.signOut();
  },
};
