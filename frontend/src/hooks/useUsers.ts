import { useQuery } from '@tanstack/react-query';
import api from '@lib/axios';

export interface User {
  id: string;
  username: string;
  email: string;
  role: 'USER' | 'ADMIN';
  createdAt: string;
}

export const useUsers = () => {
  return useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const response = await api.get<User[]>('/users');
      return response.data;
    },
  });
};

export const useUser = (userId: string | undefined) => {
  return useQuery({
    queryKey: ['users', userId],
    queryFn: async () => {
      const response = await api.get<User>(`/users/${userId}`);
      return response.data;
    },
    enabled: !!userId,
  });
};
