// src/stores/authStore.ts
// Simplified Zustand store (React Query handles API calls)

import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import type { User } from '../types';

interface AuthState {
  // State
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;

  // Actions
  setAuth: (user: User, token: string) => void;
  clearAuth: () => void;
  setUser: (user: User) => void;
}

export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      (set) => ({
        // Initial State
        user: null,
        token: null,
        isAuthenticated: false,

        // Actions
        setAuth: (user: User, token: string) => {
          localStorage.setItem('dnd_auth_token', token);
          set({
            user,
            token,
            isAuthenticated: true,
          });
        },

        clearAuth: () => {
          localStorage.removeItem('dnd_auth_token');
          set({
            user: null,
            token: null,
            isAuthenticated: false,
          });
        },

        setUser: (user: User) => {
          set({ user });
        },
      }),
      {
        name: 'dnd-auth-storage',
        partialize: (state) => ({
          user: state.user,
          token: state.token,
          isAuthenticated: state.isAuthenticated,
        }),
      }
    ),
    {
      name: 'auth-store',
    }
  )
);