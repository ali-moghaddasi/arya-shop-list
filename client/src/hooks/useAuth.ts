import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";

export interface User {
  id: number;
  username: string;
  email?: string;
  phone?: string;
  publicId: string;
  isPremium: boolean;
  avatar?: string;
  createdAt: string;
}

export function useAuth() {
  const { data: user, isLoading } = useQuery<User | null>({
    queryKey: ["/api/auth/me"],
    queryFn: () => api.get<User>("/api/auth/me").catch(() => null),
    staleTime: 60000,
  });

  return { user: user ?? null, isLoading };
}

export function useLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { username: string; password: string }) =>
      api.post<User>("/api/auth/login", data),
    onSuccess: (user) => {
      qc.setQueryData(["/api/auth/me"], user);
    },
  });
}

export function useRegister() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { username: string; password: string; email?: string; phone?: string }) =>
      api.post<User>("/api/auth/register", data),
    onSuccess: (user) => {
      qc.setQueryData(["/api/auth/me"], user);
    },
  });
}

export function useLogout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.post("/api/auth/logout", {}),
    onSuccess: () => {
      qc.setQueryData(["/api/auth/me"], null);
      qc.clear();
    },
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { username?: string; avatar?: string; newPassword?: string }) =>
      api.patch<User>("/api/auth/profile", data),
    onSuccess: (user) => {
      qc.setQueryData(["/api/auth/me"], user);
    },
  });
}
