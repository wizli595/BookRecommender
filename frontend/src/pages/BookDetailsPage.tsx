import React from 'react';
import { useParams } from '@tanstack/react-router';
import { Star, Calendar, BookOpen, User } from 'lucide-react';
import { useBook } from '@hooks/useBooks';
import { useSimilarBooks } from '@hooks/useRecommendations';
import { ReactionButtons } from '@components/ReactionButtons';
import { BookCard } from '@components/BookCard';
import { LoadingSpinner, LoadingOverlay } from '@components/Loading';
import { ErrorMessage } from '@components/Error';
import { useAuth } from '@context/AuthContext';

export const BookDetailsPage: React.FC = () => {
  const { id } = useParams({ from: '/books/$id' });
  const { isAuthenticated } = useAuth();

  const bookQuery = useBook(id);
  const similarQuery = useSimilarBooks(id, { page: 1, limit: 8 });

  if (bookQuery.isLoading) return <LoadingSpinner message="Loading book details..." />;

  if (bookQuery.error)
    return (
      <ErrorMessage
        message="Failed to load book details. Please try again."
        onDismiss={() => window.location.reload()}
      />
    );

  const book = bookQuery.data;
  if (!book)
    return (
      <ErrorMessage
        title="Book Not Found"
        message="The book you're looking for doesn't exist."
      />
    );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Main Content */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <div className="grid md:grid-cols-3 gap-8">
            {/* Cover */}
            <div className="md:col-span-1">
              {book.coverUrl ? (
                <img
                  src={book.coverUrl}
                  alt={book.title}
                  className="w-full rounded-lg shadow-md"
                />
              ) : (
                <div className="w-full aspect-[9/12] bg-gradient-to-br from-primary-100 to-primary-200 rounded-lg flex items-center justify-center">
                  <BookOpen className="w-16 h-16 text-primary-400" />
                </div>
              )}
            </div>

            {/* Details */}
            <div className="md:col-span-2">
              <h1 className="text-4xl font-bold text-gray-900 mb-2">{book.title}</h1>

              <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-200">
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  <span className="text-lg font-semibold text-gray-700">
                    {book.rating ? book.rating.toFixed(1) : 'N/A'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <User className="w-4 h-4" />
                  <span>{book.author}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span>{book.publishedYear}</span>
                </div>
              </div>

              <p className="text-lg text-gray-600 mb-6 leading-relaxed">
                {book.description}
              </p>

              {/* Metadata */}
              <div className="mb-6 space-y-3">
                <div>
                  <span className="text-sm font-medium text-gray-500">ISBN</span>
                  <p className="text-gray-900 font-mono">{book.isbn}</p>
                </div>
                {book.categories && book.categories.length > 0 && (
                  <div>
                    <span className="text-sm font-medium text-gray-500">Categories</span>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {book.categories.map((cat) => (
                        <span
                          key={cat.id}
                          className="bg-primary-100 text-primary-800 px-3 py-1 rounded-full text-sm font-medium"
                        >
                          {cat.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Reactions */}
              {isAuthenticated && (
                <LoadingOverlay isLoading={bookQuery.isLoading}>
                  <ReactionButtons book={book} size="lg" showLabels={true} />
                </LoadingOverlay>
              )}

              {!isAuthenticated && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-blue-800">
                    Sign in to react to this book and get personalized recommendations
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Similar Books */}
        {similarQuery.data?.data && similarQuery.data.data.length > 0 && (
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Similar Books</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {similarQuery.data.data.map((recBook) => (
                <BookCard
                  key={recBook.id}
                  book={{
                    ...recBook,
                  } as any}
                  showReactions={false}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
