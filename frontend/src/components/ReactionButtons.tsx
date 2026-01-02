import React from 'react';
import { Heart, ThumbsDown, BookmarkPlus, BookmarkX } from 'lucide-react';
import type { Book } from '@types';
import { useLikeBook, useUnlikeBook, useHateBook, useUnhateBook, useLoveBook, useUnloveBook, useFavoriteBook, useUnfavoriteBook } from '@hooks/useReactions';
import { LoadingOverlay } from './Loading';
import { cn } from '@lib/utils';

interface ReactionButtonsProps {
  book: Book;
  size?: 'sm' | 'md' | 'lg';
  showLabels?: boolean;
}

export const ReactionButtons: React.FC<ReactionButtonsProps> = ({
  book,
  size = 'md',
  showLabels = true,
}) => {
  const likeBook = useLikeBook();
  const unlikeBook = useUnlikeBook();
  const hateBook = useHateBook();
  const unhateBook = useUnhateBook();
  const loveBook = useLoveBook();
  const unloveBook = useUnloveBook();
  const favoriteBook = useFavoriteBook();
  const unfavoriteBook = useUnfavoriteBook();

  const isLoading =
    likeBook.isPending ||
    unlikeBook.isPending ||
    hateBook.isPending ||
    unhateBook.isPending ||
    loveBook.isPending ||
    unloveBook.isPending ||
    favoriteBook.isPending ||
    unfavoriteBook.isPending;

  const iconSize = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-6 h-6' : 'w-5 h-5';
  const buttonClass = size === 'sm' ? 'px-2.5 py-1.5 text-xs' : size === 'lg' ? 'px-4 py-2.5 text-base' : 'px-3.5 py-2 text-sm';

  return (
    <LoadingOverlay isLoading={isLoading}>
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() =>
            book.isLiked ? unlikeBook.mutate(book.id) : likeBook.mutate(book.id)
          }
          disabled={isLoading}
          className={cn(
            buttonClass,
            'flex items-center gap-2 rounded-lg border transition-all duration-200 transform hover:scale-105',
            book.isLiked
              ? 'bg-gradient-to-r from-blue-600 to-blue-700 border-blue-500 text-white shadow-lg shadow-blue-600/50'
              : 'border-gray-600 text-gray-400 hover:border-blue-500 hover:text-blue-400 bg-gray-800/50 hover:bg-gray-800/80'
          )}
          title={book.reactionStats ? `${book.reactionStats.likes} people liked` : ''}
        >
          <span className={cn(iconSize)}>👍</span>
          {showLabels && <span className="font-semibold">{book.reactionStats?.likes || 0}</span>}
        </button>

        <button
          onClick={() =>
            book.isHated ? unhateBook.mutate(book.id) : hateBook.mutate(book.id)
          }
          disabled={isLoading}
          className={cn(
            buttonClass,
            'flex items-center gap-2 rounded-lg border transition-all duration-200 transform hover:scale-105',
            book.isHated
              ? 'bg-gradient-to-r from-red-600 to-red-700 border-red-500 text-white shadow-lg shadow-red-600/50'
              : 'border-gray-600 text-gray-400 hover:border-red-500 hover:text-red-400 bg-gray-800/50 hover:bg-gray-800/80'
          )}
          title={book.reactionStats ? `${book.reactionStats.hates} people hated` : ''}
        >
          <ThumbsDown className={cn(iconSize, book.isHated ? 'text-red-400' : 'text-gray-400')} />
          {showLabels && <span className="font-semibold">{book.reactionStats?.hates || 0}</span>}
        </button>

        <button
          onClick={() =>
            book.isLoved ? unloveBook.mutate(book.id) : loveBook.mutate(book.id)
          }
          disabled={isLoading}
          className={cn(
            buttonClass,
            'flex items-center gap-2 rounded-lg border transition-all duration-200 transform hover:scale-105',
            book.isLoved
              ? 'bg-gradient-to-r from-pink-600 to-pink-700 border-pink-500 text-white shadow-lg shadow-pink-600/50'
              : 'border-gray-600 text-gray-400 hover:border-pink-500 hover:text-pink-400 bg-gray-800/50 hover:bg-gray-800/80'
          )}
          title={book.reactionStats ? `${book.reactionStats.loves} people loved` : ''}
        >
          <Heart className={cn(iconSize, book.isLoved ? 'fill-pink-400 text-pink-400' : 'text-gray-400')} />
          {showLabels && <span className="font-semibold">{book.reactionStats?.loves || 0}</span>}
        </button>

        <button
          onClick={() =>
            book.isFavorited ? unfavoriteBook.mutate(book.id) : favoriteBook.mutate(book.id)
          }
          disabled={isLoading}
          className={cn(
            buttonClass,
            'flex items-center gap-2 rounded-lg border transition-all duration-200 transform hover:scale-105',
            book.isFavorited
              ? 'bg-gradient-to-r from-amber-600 to-amber-700 border-amber-500 text-white shadow-lg shadow-amber-600/50'
              : 'border-gray-600 text-gray-400 hover:border-amber-500 hover:text-amber-400 bg-gray-800/50 hover:bg-gray-800/80'
          )}
        >
          {book.isFavorited ? (
            <BookmarkX className={cn(iconSize, 'text-amber-400')} />
          ) : (
            <BookmarkPlus className={cn(iconSize, 'text-gray-400')} />
          )}
        </button>
      </div>
    </LoadingOverlay>
  );
};
