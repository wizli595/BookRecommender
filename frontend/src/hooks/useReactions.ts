import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@lib/axios';
import type { ReactionResponse, UserWhoReacted } from '@types';

// React mutations (LIKES/HATES/LOVES)
export const useLikeBook = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (bookId: string) => {
      const response = await api.post<ReactionResponse>(`/interactions/books/${bookId}/react`, {
        reactionType: 'LIKES',
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      queryClient.invalidateQueries({ queryKey: ['recommendations'] });
      queryClient.invalidateQueries({ queryKey: ['interactions'] });
    },
  });
};

export const useUnlikeBook = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (bookId: string) => {
      const response = await api.delete<ReactionResponse>(`/interactions/books/${bookId}/react`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      queryClient.invalidateQueries({ queryKey: ['recommendations'] });
      queryClient.invalidateQueries({ queryKey: ['interactions'] });
    },
  });
};

// Hate mutations
export const useHateBook = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (bookId: string) => {
      const response = await api.post<ReactionResponse>(`/interactions/books/${bookId}/react`, {
        reactionType: 'HATES',
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      queryClient.invalidateQueries({ queryKey: ['recommendations'] });
      queryClient.invalidateQueries({ queryKey: ['interactions'] });
    },
  });
};

export const useUnhateBook = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (bookId: string) => {
      const response = await api.delete<ReactionResponse>(`/interactions/books/${bookId}/react`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      queryClient.invalidateQueries({ queryKey: ['recommendations'] });
      queryClient.invalidateQueries({ queryKey: ['interactions'] });
    },
  });
};

// Love mutations
export const useLoveBook = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (bookId: string) => {
      const response = await api.post<ReactionResponse>(`/interactions/books/${bookId}/react`, {
        reactionType: 'LOVES',
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      queryClient.invalidateQueries({ queryKey: ['recommendations'] });
      queryClient.invalidateQueries({ queryKey: ['interactions'] });
    },
  });
};

export const useUnloveBook = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (bookId: string) => {
      const response = await api.delete<ReactionResponse>(`/interactions/books/${bookId}/react`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      queryClient.invalidateQueries({ queryKey: ['recommendations'] });
      queryClient.invalidateQueries({ queryKey: ['interactions'] });
    },
  });
};

// Favorite mutations
export const useFavoriteBook = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (bookId: string) => {
      const response = await api.post<ReactionResponse>(`/interactions/books/${bookId}/favorite`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      queryClient.invalidateQueries({ queryKey: ['interactions'] });
    },
  });
};

export const useUnfavoriteBook = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (bookId: string) => {
      const response = await api.delete<ReactionResponse>(`/interactions/books/${bookId}/favorite`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      queryClient.invalidateQueries({ queryKey: ['interactions'] });
    },
  });
};

// Queries
export const useWhoLiked = (bookId: string | undefined) => {
  return useQuery({
    queryKey: ['books', bookId, 'likes'],
    queryFn: async () => {
      const response = await api.get<UserWhoReacted[]>(
        `/interactions/books/${bookId}/users-reacted?type=LIKES`
      );
      return response.data;
    },
    enabled: !!bookId,
  });
};

export const useWhoHated = (bookId: string | undefined) => {
  return useQuery({
    queryKey: ['books', bookId, 'hates'],
    queryFn: async () => {
      const response = await api.get<UserWhoReacted[]>(
        `/interactions/books/${bookId}/users-reacted?type=HATES`
      );
      return response.data;
    },
    enabled: !!bookId,
  });
};

export const useWhoLoved = (bookId: string | undefined) => {
  return useQuery({
    queryKey: ['books', bookId, 'loves'],
    queryFn: async () => {
      const response = await api.get<UserWhoReacted[]>(
        `/interactions/books/${bookId}/users-reacted?type=LOVES`
      );
      return response.data;
    },
    enabled: !!bookId,
  });
};
