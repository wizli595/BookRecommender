import React, { useState } from 'react';
import { User, Heart, ThumbsUp, ThumbsDown, Sparkles, BookOpen, Users } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { useAuth } from '@context/AuthContext';
import { useMyReactions, useMyFavorites } from '../hooks/useInteractions';
import { BookCard } from '@components/BookCard';
import { LoadingSpinner } from '@components/Loading';
import { ErrorMessage } from '@components/Error';

export const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'reactions' | 'favorites'>('favorites');
  
  const { data: reactions, isLoading: reactionsLoading, error: reactionsError } = useMyReactions();
  const { data: favorites, isLoading: favoritesLoading, error: favoritesError } = useMyFavorites();

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <p className="text-gray-400">Please login to view your profile</p>
      </div>
    );
  }

  const isLoading = activeTab === 'favorites' ? favoritesLoading : reactionsLoading;
  const error = activeTab === 'favorites' ? favoritesError : reactionsError;

  // Group reactions by type and filter out any with missing books
  const likedBooks = reactions?.filter(r => r.reactionType === 'LIKES' && r.book) || [];
  const lovedBooks = reactions?.filter(r => r.reactionType === 'LOVES' && r.book) || [];
  const hatedBooks = reactions?.filter(r => r.reactionType === 'HATES' && r.book) || [];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900">
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Profile Header */}
        <div className="mb-12">
          <div className="flex items-center gap-6 mb-8">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-primary-600 to-blue-600 rounded-full blur-xl opacity-50"></div>
              <div className="relative w-24 h-24 bg-gradient-to-br from-gray-800 to-gray-900 border-2 border-primary-500 rounded-full flex items-center justify-center">
                <User className="w-12 h-12 text-primary-400" />
              </div>
            </div>
            <div>
              <h1 className="text-4xl md:text-5xl font-black text-white mb-2 bg-gradient-to-r from-primary-400 to-blue-400 bg-clip-text text-transparent">
                {user.username}
              </h1>
              <p className="text-gray-400 text-lg">{user.email}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="px-3 py-1 bg-primary-600/20 border border-primary-500/50 text-primary-400 text-sm font-semibold rounded-full">
                  {user.role}
                </span>
                {user.role === 'ADMIN' && (
                  <Link to="/admin/users">
                    <button className="px-3 py-1 bg-green-600/20 border border-green-500/50 text-green-400 text-sm font-semibold rounded-full hover:bg-green-600/30 transition-colors flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      Manage Users
                    </button>
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <Heart className="w-8 h-8 text-red-400" />
                <div>
                  <p className="text-2xl font-bold text-white">{favorites?.length || 0}</p>
                  <p className="text-sm text-gray-400">Favorites</p>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <Sparkles className="w-8 h-8 text-purple-400" />
                <div>
                  <p className="text-2xl font-bold text-white">{lovedBooks.length}</p>
                  <p className="text-sm text-gray-400">Loved</p>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <ThumbsUp className="w-8 h-8 text-green-400" />
                <div>
                  <p className="text-2xl font-bold text-white">{likedBooks.length}</p>
                  <p className="text-sm text-gray-400">Liked</p>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <ThumbsDown className="w-8 h-8 text-gray-400" />
                <div>
                  <p className="text-2xl font-bold text-white">{hatedBooks.length}</p>
                  <p className="text-sm text-gray-400">Disliked</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-8">
          <div className="flex gap-2 border-b border-gray-700">
            <button
              onClick={() => setActiveTab('favorites')}
              className={`px-6 py-3 font-semibold transition-colors relative ${
                activeTab === 'favorites'
                  ? 'text-primary-400'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Heart className="w-4 h-4 inline mr-2" />
              My Favorites
              {activeTab === 'favorites' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-500"></div>
              )}
            </button>
            <button
              onClick={() => setActiveTab('reactions')}
              className={`px-6 py-3 font-semibold transition-colors relative ${
                activeTab === 'reactions'
                  ? 'text-primary-400'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Sparkles className="w-4 h-4 inline mr-2" />
              My Reactions
              {activeTab === 'reactions' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-500"></div>
              )}
            </button>
          </div>
        </div>

        {/* Content */}
        {error && (
          <ErrorMessage
            message="Failed to load your library. Please try again."
            onDismiss={() => window.location.reload()}
          />
        )}

        {isLoading ? (
          <LoadingSpinner message="Loading your library..." />
        ) : activeTab === 'favorites' ? (
          <>
            {favorites && favorites.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {favorites.map((book, index) => (
                  <BookCard key={`favorite-${book.id}-${index}`} book={book} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <div className="w-16 h-16 bg-gradient-to-br from-primary-600/20 to-blue-600/20 rounded-full mx-auto mb-6 flex items-center justify-center">
                  <Heart className="w-8 h-8 text-primary-400" />
                </div>
                <p className="text-gray-300 text-lg font-medium mb-2">No favorites yet</p>
                <p className="text-gray-500 text-sm">Start adding books to your favorites!</p>
              </div>
            )}
          </>
        ) : (
          <div className="space-y-8">
            {/* Loved Books */}
            {lovedBooks.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-purple-400" />
                  Loved Books
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                  {lovedBooks.map((reaction, index) => (
                    <BookCard key={`loved-${reaction.book.id}-${index}`} book={reaction.book} />
                  ))}
                </div>
              </div>
            )}

            {/* Liked Books */}
            {likedBooks.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                  <ThumbsUp className="w-6 h-6 text-green-400" />
                  Liked Books
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                  {likedBooks.map((reaction, index) => (
                    <BookCard key={`liked-${reaction.book.id}-${index}`} book={reaction.book} />
                  ))}
                </div>
              </div>
            )}

            {/* Hated Books */}
            {hatedBooks.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                  <ThumbsDown className="w-6 h-6 text-gray-400" />
                  Disliked Books
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                  {hatedBooks.map((reaction, index) => (
                    <BookCard key={`hated-${reaction.book.id}-${index}`} book={reaction.book} />
                  ))}
                </div>
              </div>
            )}

            {reactions && reactions.length === 0 && (
              <div className="text-center py-20">
                <div className="w-16 h-16 bg-gradient-to-br from-primary-600/20 to-blue-600/20 rounded-full mx-auto mb-6 flex items-center justify-center">
                  <BookOpen className="w-8 h-8 text-primary-400" />
                </div>
                <p className="text-gray-300 text-lg font-medium mb-2">No reactions yet</p>
                <p className="text-gray-500 text-sm">Start reacting to books to build your taste profile!</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
