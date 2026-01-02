import React, { useState } from 'react';
import { Sparkles, TrendingUp } from 'lucide-react';
import {
  usePersonalizedRecommendations,
  useTrendingBooks,
  usePopularBooks,
} from '@hooks/useRecommendations';
import { BookCard } from '@components/BookCard';
import { LoadingSpinner } from '@components/Loading';
import { ErrorMessage } from '@components/Error';
import { useAuth } from '@context/AuthContext';

type RecommendationType = 'personalized' | 'trending' | 'popular';

export const RecommendationsPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [type, setType] = useState<RecommendationType>('personalized');
  const [page, setPage] = useState(1);
  const limit = 12;

  const personalizedQuery = usePersonalizedRecommendations({ page, limit });
  const trendingQuery = useTrendingBooks({ page, limit });
  const popularQuery = usePopularBooks({ page, limit });

  const currentQuery =
    type === 'personalized'
      ? personalizedQuery
      : type === 'trending'
        ? trendingQuery
        : popularQuery;

  if (currentQuery.isLoading) return <LoadingSpinner message="Loading recommendations..." />;

  const data = currentQuery.data;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center gap-2">
            <Sparkles className="w-8 h-8 text-primary-600" />
            Book Recommendations
          </h1>
          <p className="text-gray-600">
            Discover books tailored to your interests
          </p>
        </div>

        {!isAuthenticated && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
            <p className="text-blue-800">
              Sign in to get personalized recommendations based on your reading history
            </p>
          </div>
        )}

        {/* Type Selection */}
        <div className="flex gap-4 mb-8 border-b border-gray-200 pb-4">
          {isAuthenticated && (
            <button
              onClick={() => {
                setType('personalized');
                setPage(1);
              }}
              className={`px-4 py-2 font-semibold transition-colors ${
                type === 'personalized'
                  ? 'text-primary-600 border-b-2 border-primary-600 pb-3'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Sparkles className="w-4 h-4 inline mr-2" />
              For You
            </button>
          )}
          <button
            onClick={() => {
              setType('trending');
              setPage(1);
            }}
            className={`px-4 py-2 font-semibold transition-colors ${
              type === 'trending'
                ? 'text-primary-600 border-b-2 border-primary-600 pb-3'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <TrendingUp className="w-4 h-4 inline mr-2" />
            Trending
          </button>
          <button
            onClick={() => {
              setType('popular');
              setPage(1);
            }}
            className={`px-4 py-2 font-semibold transition-colors ${
              type === 'popular'
                ? 'text-primary-600 border-b-2 border-primary-600 pb-3'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Popular
          </button>
        </div>

        {/* Error Handling */}
        {currentQuery.error && (
          <ErrorMessage message="Failed to load recommendations. Please try again." />
        )}

        {/* Books Grid */}
        {data?.data && data.data.length > 0 ? (
          <>
            <div className="mb-4 text-sm text-gray-600">
              Showing {(page - 1) * limit + 1} to {Math.min(page * limit, data.total)} of {data.total} books
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {data.data.map((book) => (
                <BookCard
                  key={book.id}
                  book={{
                    ...book,
                  } as any}
                />
              ))}
            </div>

            {/* Pagination */}
            {Math.ceil(data.total / limit) > 1 && (
              <div className="flex justify-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Previous
                </button>
                {Array.from({ length: Math.ceil(data.total / limit) })
                  .slice(Math.max(0, page - 3), page + 2)
                  .map((_, i) => {
                    const pageNum = Math.max(1, page - 2) + i;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setPage(pageNum)}
                        className={`px-4 py-2 rounded-lg border transition-colors ${
                          page === pageNum
                            ? 'bg-primary-600 text-white border-primary-600'
                            : 'border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                <button
                  onClick={() => setPage((p) => p + 1)}
                  disabled={page >= Math.ceil(data.total / limit)}
                  className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Next
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-600">
              {type === 'personalized'
                ? 'Start liking books to get personalized recommendations!'
                : 'No books found.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
