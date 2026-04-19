import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthStore {
  user: any;
  role: string | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  setAuth: (data: { user: any; role: string; accessToken: string; refreshToken: string }) => void;
  logout: () => void;
  updateUser: (user: any) => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      role: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,

      setAuth: ({ user, role, accessToken, refreshToken }) => {
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        set({ user, role, accessToken, refreshToken, isAuthenticated: true });
      },

      logout: () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        set({ user: null, role: null, accessToken: null, refreshToken: null, isAuthenticated: false });
      },

      updateUser: (user) => set((s) => ({ ...s, user })),
    }),
    { name: 'lcms-auth', partialize: (s) => ({ user: s.user, role: s.role, accessToken: s.accessToken, refreshToken: s.refreshToken, isAuthenticated: s.isAuthenticated }) }
  )
);
