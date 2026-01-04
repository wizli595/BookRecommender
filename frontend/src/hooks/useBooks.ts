import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@lib/axios';
import type { Book, BooksResponse, CreateBookRequest, UpdateBookRequest, PaginationParams } from '@types';

// Queries
export const useBooks = (params: PaginationParams = { page: 1, limit: 12 }) => {
  return useQuery({
    queryKey: ['books', params],
    queryFn: async () => {
      const response = await api.get<BooksResponse>('/books', { params });
      return response.data;
    },
  });
};

export const useSearchBooks = (query: string, params: PaginationParams = { page: 1, limit: 12 }) => {
  return useQuery({
    queryKey: ['books/search', query, params],
    queryFn: async () => {
      const response = await api.get<BooksResponse>('/books/search', {
        params: { q: query, ...params },
      });
      return response.data;
    },
    enabled: query.length > 0,
  });
};

export const useBook = (id: string | undefined) => {
  return useQuery({
    queryKey: ['books', id],
    queryFn: async () => {
      const response = await api.get<Book>(`/books/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
};

// Mutations
export const useCreateBook = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateBookRequest) => {
      const response = await api.post<Book>('/books', data);
      console.log('Created book:', response.data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
    },
  });
};

export const useUpdateBook = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateBookRequest }) => {
      const response = await api.patch<Book>(`/books/${id}`, data);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      queryClient.setQueryData(['books', data.id], data);
    },
  });
};

export const useDeleteBook = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/books/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
    },
  });
};
