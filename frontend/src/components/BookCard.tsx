import React from 'react';
import { Link } from '@tanstack/react-router';
import type { Book } from '@types';
import { Star, BookOpen } from 'lucide-react';
import { ReactionButtons } from './ReactionButtons';
import { truncate } from '@lib/utils';

interface BookCardProps {
  book: Book;
  showReactions?: boolean;
}

export const BookCard: React.FC<BookCardProps> = ({ book, showReactions = true }) => {
  return (
    <Link to={'/books/$id'} params={{ id: book.id }}>
      <div className="group relative h-full">
        {/* Glow effect */}
        <div className="absolute -inset-0.5 bg-gradient-to-r from-primary-600 to-blue-600 rounded-2xl opacity-0 group-hover:opacity-75 blur transition-opacity duration-300"></div>
        
        <div className="relative bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl overflow-hidden h-full flex flex-col border border-gray-700 group-hover:border-primary-500/50 transition-all duration-300">
          {/* Cover Image */}
          <div className="relative bg-gray-700 aspect-[9/12] overflow-hidden">
            {book.coverUrl ? (
              <img
                src={book.coverUrl}
                alt={book.title}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-600/20 to-blue-600/20">
                <BookOpen className="w-12 h-12 text-primary-400" />
              </div>
            )}
            {/* Rating badge */}
            {book.rating && (
              <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg flex items-center gap-1 border border-primary-500/50">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span className="text-sm font-bold text-white">{book.rating.toFixed(1)}</span>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="p-5 flex-1 flex flex-col">
            <h3 className="font-bold text-white line-clamp-2 mb-1.5 text-lg group-hover:text-primary-400 transition-colors">
              {truncate(book.title, 40)}
            </h3>
            <p className="text-sm text-gray-400 mb-3">{truncate(book.author, 30)}</p>

            {/* Categories */}
            {book.categories && book.categories.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {book.categories.slice(0, 2).map((cat) => (
                  <span key={cat.id} className="text-xs bg-primary-600/20 text-primary-300 px-2.5 py-1 rounded-full border border-primary-600/30">
                    {cat.name}
                  </span>
                ))}
                {book.categories.length > 2 && (
                  <span className="text-xs text-gray-500">+{book.categories.length - 2}</span>
                )}
              </div>
            )}

            {/* Description */}
            <p className="text-sm text-gray-400 line-clamp-2 mb-4 flex-1">
              {truncate(book.description, 100)}
            </p>

            {/* Reactions */}
            {showReactions && (
              <div onClick={(e) => e.preventDefault()} className="mt-auto pt-4 border-t border-gray-700">
                <ReactionButtons book={book} size="sm" showLabels={false} />
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};
