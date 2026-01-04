import React, { useState } from 'react';
import { BookOpen, Tag, Users, Plus, Edit2, Trash2 } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { useBooks, useDeleteBook } from '@hooks/useBooks';
import { useCategories, useDeleteCategory } from '@hooks/useCategories';
import { BookManagementModal } from '../components/admin/BookManagementModal';
import { CategoryManagementModal } from '../components/admin/CategoryManagementModal';

export const AdminPage: React.FC = () => {
  const booksQuery = useBooks({ page: 1, limit: 100 });
  const categoriesQuery = useCategories();
  const deleteBookMutation = useDeleteBook();
  const deleteCategoryMutation = useDeleteCategory();
  
  const [showBookModal, setShowBookModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingBook, setEditingBook] = useState<string | null>(null);
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [deletingBookId, setDeletingBookId] = useState<string | null>(null);
  const [deletingCategoryId, setDeletingCategoryId] = useState<string | null>(null);

  const totalBooks = booksQuery.data?.total ?? 0;
  const totalCategories = categoriesQuery.data?.length ?? 0;

  const handleAddBook = () => {
    setEditingBook(null);
    setShowBookModal(true);
  };

  const handleEditBook = (bookId: string) => {
    setEditingBook(bookId);
    setShowBookModal(true);
  };

  const handleDeleteBook = async (bookId: string) => {
    if (window.confirm('Are you sure you want to delete this book?')) {
      setDeletingBookId(bookId);
      try {
        await deleteBookMutation.mutateAsync(bookId);
      } finally {
        setDeletingBookId(null);
      }
    }
  };

  const handleAddCategory = () => {
    setEditingCategory(null);
    setShowCategoryModal(true);
  };

  const handleEditCategory = (categoryId: string) => {
    setEditingCategory(categoryId);
    setShowCategoryModal(true);
  };

  const handleDeleteCategory = async (categoryId: string) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      setDeletingCategoryId(categoryId);
      try {
        await deleteCategoryMutation.mutateAsync(categoryId);
      } finally {
        setDeletingCategoryId(null);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900">
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl md:text-5xl font-black text-white mb-4 bg-gradient-to-r from-primary-400 to-blue-400 bg-clip-text text-transparent">
            Admin Dashboard
          </h1>
          <p className="text-gray-400 text-lg">Manage books, categories, and site content</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-gray-400 text-sm font-medium">Total Books</p>
                <p className="text-4xl font-bold text-white mt-2">{totalBooks}</p>
              </div>
              <BookOpen className="w-12 h-12 text-primary-400 opacity-50" />
            </div>
            <button
              onClick={handleAddBook}
              className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-semibold transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Book
            </button>
          </div>

          <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-gray-400 text-sm font-medium">Total Categories</p>
                <p className="text-4xl font-bold text-white mt-2">{totalCategories}</p>
              </div>
              <Tag className="w-12 h-12 text-blue-400 opacity-50" />
            </div>
            <button
              onClick={handleAddCategory}
              className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Category
            </button>
          </div>

          <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-gray-400 text-sm font-medium">User Management</p>
                <p className="text-4xl font-bold text-white mt-2">👥</p>
              </div>
              <Users className="w-12 h-12 text-green-400 opacity-50" />
            </div>
            <Link to="/admin/users">
              <button
                className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors"
              >
                <Users className="w-4 h-4" />
                View Users
              </button>
            </Link>
          </div>
        </div>

        {/* Books Section */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
              <BookOpen className="w-6 h-6 text-primary-400" />
              Recent Books
            </h2>
            <button
              onClick={handleAddBook}
              className="flex items-center gap-2 px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-semibold transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Book
            </button>
          </div>

          <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700 bg-gray-900/50">
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Title</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Author</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Year</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Rating</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-300">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {booksQuery.data?.data?.slice(0, 10).map((book) => {
                    // Calculate simple rating from reactions
                    const reactionTotal = (book.reactionStats?.likes ?? 0) + (book.reactionStats?.loves ?? 0) * 2 + (book.reactionStats?.hates ?? 0) * -1;
                    const reactionCount = (book.reactionStats?.likes ?? 0) + (book.reactionStats?.loves ?? 0) + (book.reactionStats?.hates ?? 0);
                    const rating = reactionCount > 0 ? (reactionTotal / reactionCount / 2 + 2.5).toFixed(1) : 'No votes';
                    
                    return (
                    <tr key={book.id} className="border-b border-gray-700 hover:bg-gray-800/50 transition-colors">
                      <td className="px-6 py-4 text-sm text-white font-medium">{book.title}</td>
                      <td className="px-6 py-4 text-sm text-gray-400">{book.author}</td>
                      <td className="px-6 py-4 text-sm text-gray-400">{book.publishedYear}</td>
                      <td className="px-6 py-4 text-sm text-gray-400">{rating}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <button
                            onClick={() => handleEditBook(book.id)}
                            className="p-2 hover:bg-gray-700 rounded-lg transition-colors text-blue-400 hover:text-blue-300"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteBook(book.id)}
                            disabled={deletingBookId === book.id}
                            className="p-2 hover:bg-gray-700 rounded-lg transition-colors text-red-400 hover:text-red-300 disabled:opacity-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                  })}
                </tbody>
              </table>
            </div>
            {booksQuery.data?.data && booksQuery.data.data.length > 10 && (
              <div className="px-6 py-4 border-t border-gray-700 text-center text-sm text-gray-400">
                Showing 10 of {totalBooks} books
              </div>
            )}
          </div>
        </div>

        {/* Categories Section */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
              <Tag className="w-6 h-6 text-blue-400" />
              All Categories
            </h2>
            <button
              onClick={handleAddCategory}
              className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Category
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categoriesQuery.data?.map((category) => (
              <div key={category.id} className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-xl p-6 hover:border-blue-500/50 transition-colors">
                <h3 className="text-lg font-bold text-white mb-2">{category.name}</h3>
                <p className="text-sm text-gray-400 mb-4 line-clamp-2">{category.description}</p>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleEditCategory(category.id)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/50 text-blue-400 rounded-lg font-semibold transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteCategory(category.id)}
                    disabled={deletingCategoryId === category.id}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-600/20 hover:bg-red-600/30 border border-red-500/50 text-red-400 rounded-lg font-semibold transition-colors disabled:opacity-50"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modals */}
      {showBookModal && (
        <BookManagementModal
          bookId={editingBook}
          onClose={() => {
            setShowBookModal(false);
            setEditingBook(null);
          }}
        />
      )}

      {showCategoryModal && (
        <CategoryManagementModal
          categoryId={editingCategory}
          onClose={() => {
            setShowCategoryModal(false);
            setEditingCategory(null);
          }}
        />
      )}
    </div>
  );
};
