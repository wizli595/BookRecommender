import React, { useState } from 'react';
import { Search, Filter } from 'lucide-react';
import { useBooks, useSearchBooks } from '@hooks/useBooks';
import { BookCard } from '@components/BookCard';
import { LoadingSpinner } from '@components/Loading';
import { ErrorMessage } from '@components/Error';

export const BrowsePage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const limit = 12;

  const booksQuery = useBooks({ page, limit });
  const searchQuery_ = useSearchBooks(searchQuery, { page, limit });

  const isSearching = searchQuery.length > 0;
  const { data, isLoading, error } = isSearching ? searchQuery_ : booksQuery;

  if (isLoading) return <LoadingSpinner message="Loading books..." />;

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900">
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl md:text-5xl font-black text-white mb-4 bg-gradient-to-r from-primary-400 to-blue-400 bg-clip-text text-transparent">
            Browse Our Collection
          </h1>
          <p className="text-gray-400 text-lg">Discover thousands of amazing books</p>
        </div>

        {/* Search */}
        <div className="mb-12">
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-primary-600 to-blue-600 rounded-2xl opacity-75 group-focus-within:opacity-100 blur transition-opacity"></div>
            <div className="relative bg-gray-900 rounded-2xl p-1">
              <div className="flex items-center gap-3 bg-gray-900 rounded-xl px-5 py-3.5">
                <Search className="w-5 h-5 text-primary-400" />
                <input
                  type="text"
                  placeholder="Search books by title, author, or category..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  className="flex-1 bg-transparent text-white placeholder-gray-500 focus:outline-none text-lg"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Error Handling */}
        {error && (
          <ErrorMessage
            message="Failed to load books. Please try again."
            onDismiss={() => window.location.reload()}
          />
        )}

        {/* Books Grid */}
        {data?.data && data.data.length > 0 ? (
          <>
            <div className="mb-6 flex items-center justify-between flex-wrap gap-4">
              <div className="text-sm font-medium text-gray-300 bg-gray-800/50 border border-gray-700 px-4 py-2 rounded-lg">
                Showing {(page - 1) * limit + 1} to {Math.min(page * limit, data.total)} of {data.total} books
              </div>
              <div className="flex items-center gap-2 text-gray-400">
                <Filter className="w-4 h-4" />
                <span className="text-sm">Sorted by relevance</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
              {data.data.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>

            {/* Pagination */}
            {data.totalPages > 1 && (
              <div className="flex justify-center items-center gap-3 mb-8">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-6 py-2.5 font-semibold text-gray-300 hover:text-white bg-gray-800/50 hover:bg-gray-700 border border-gray-700 hover:border-primary-500 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-gray-800/50 disabled:hover:border-gray-700"
                >
                  ← Previous
                </button>

                {Array.from({ length: Math.min(5, data.totalPages) }).map((_, i) => {
                  const pageNum = Math.max(1, page - 2) + i;
                  if (pageNum > data.totalPages) return null;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setPage(pageNum)}
                      className={`px-4 py-2 font-semibold rounded-lg border transition-all ${
                        page === pageNum
                          ? 'bg-gradient-to-r from-primary-600 to-primary-700 text-white border-primary-500 shadow-lg shadow-primary-600/50'
                          : 'border-gray-700 text-gray-300 hover:border-primary-500 hover:text-white bg-gray-800/30 hover:bg-gray-800/50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}

                <button
                  onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                  disabled={page === data.totalPages}
                  className="px-6 py-2.5 font-semibold text-gray-300 hover:text-white bg-gray-800/50 hover:bg-gray-700 border border-gray-700 hover:border-primary-500 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-gray-800/50 disabled:hover:border-gray-700"
                >
                  Next →
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-20">
            <div className="w-16 h-16 bg-gradient-to-br from-primary-600/20 to-blue-600/20 rounded-full mx-auto mb-6 flex items-center justify-center">
              <Search className="w-8 h-8 text-primary-400" />
            </div>
            <p className="text-gray-300 text-lg font-medium">
              {isSearching ? '📚 No books found matching your search.' : '📚 No books available.'}
            </p>
            {isSearching && (
              <p className="text-gray-500 text-sm mt-2">Try searching with different keywords</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
