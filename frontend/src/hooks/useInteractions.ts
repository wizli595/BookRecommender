import { useQuery } from '@tanstack/react-query';
import api from '@lib/axios';
import type { Book } from '@types';

interface Reaction {
  book: Book;
  reactionType: 'LIKES' | 'HATES' | 'LOVES';
  createdAt: string;
}

// Get my reactions
export const useMyReactions = () => {
  return useQuery({
    queryKey: ['interactions', 'my-reactions'],
    queryFn: async () => {
      const response = await api.get<Reaction[]>('/interactions/my-reactions');
      return response.data;
    },
    staleTime: 0,
    refetchOnMount: 'always',
  });
};

// Get my favorites
export const useMyFavorites = () => {
  return useQuery({
    queryKey: ['interactions', 'my-favorites'],
    queryFn: async () => {
      const response = await api.get<Book[]>('/interactions/my-favorites');
      return response.data;
    },
    staleTime: 0,
    refetchOnMount: 'always',
  });
};

// Get reactions summary for a book
export const useBookReactionsSummary = (bookId: string | undefined) => {
  return useQuery({
    queryKey: ['interactions', 'reactions-summary', bookId],
    queryFn: async () => {
      const response = await api.get(`/interactions/books/${bookId}/reactions-summary`);
      return response.data;
    },
    enabled: !!bookId,
  });
};
