import { useQuery } from '@tanstack/react-query';
import api from '@lib/axios';
import type { RecommendationsResponse } from '@types';

export const usePersonalizedRecommendations = (params = { page: 1, limit: 12 }) => {
  return useQuery({
    queryKey: ['recommendations/for-me', params],
    queryFn: async () => {
      const response = await api.get<RecommendationsResponse>('/recommendations/for-me', {
        params,
      });
      return response.data;
    },
  });
};

export const useSimilarBooks = (bookId: string | undefined, params = { page: 1, limit: 12 }) => {
  return useQuery({
    queryKey: ['recommendations/similar', bookId, params],
    queryFn: async () => {
      const response = await api.get<RecommendationsResponse>(
        `/recommendations/similar/${bookId}`,
        { params }
      );
      return response.data;
    },
    enabled: !!bookId,
  });
};

export const useTrendingBooks = (params = { page: 1, limit: 12 }) => {
  return useQuery({
    queryKey: ['recommendations/trending', params],
    queryFn: async () => {
      const response = await api.get<RecommendationsResponse>('/recommendations/trending', {
        params,
      });
      return response.data;
    },
  });
};

export const usePopularBooks = (params = { page: 1, limit: 12 }) => {
  return useQuery({
    queryKey: ['recommendations/popular', params],
    queryFn: async () => {
      const response = await api.get<RecommendationsResponse>('/recommendations/popular', {
        params,
      });
      return response.data;
    },
  });
};
