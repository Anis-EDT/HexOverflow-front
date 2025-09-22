// src/hooks/useAuth.ts
// React Query hooks for authentication

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useAuthStore } from '../stores/authStore';
import type { LoginCredentials, RegisterData } from '../types';

// Login mutation
export const useLogin = () => {
  const { setAuth } = useAuthStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (credentials: LoginCredentials) => api.login(credentials),
    onSuccess: (data) => {
      setAuth(data.user, data.token);
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });
};

// Register mutation
export const useRegister = () => {
  const { setAuth } = useAuthStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: RegisterData) => api.register(data),
    onSuccess: (data) => {
      setAuth(data.user, data.token);
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });
};

// Logout mutation
export const useLogout = () => {
  const { clearAuth } = useAuthStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      // Just clear local state (backend doesn't have logout endpoint)
      return Promise.resolve();
    },
    onSuccess: () => {
      clearAuth();
      queryClient.clear();
    },
  });
};

// Current user query
export const useCurrentUser = () => {
  const { token, setUser, clearAuth } = useAuthStore();

  return useQuery({
    queryKey: ['user'],
    queryFn: () => api.getCurrentUser(),
    enabled: !!token,
    onSuccess: (data) => {
      setUser(data.user);
    },
    onError: () => {
      // Token is invalid, clear auth
      clearAuth();
    },
    retry: false,
  });
};