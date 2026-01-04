import React, { useState, useEffect } from 'react';
import { X, Loader } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCreateBook, useUpdateBook, useBook } from '@hooks/useBooks';
import { useCategories } from '@hooks/useCategories';
import type { CreateBookRequest, UpdateBookRequest } from '@types';

interface BookManagementModalProps {
  bookId: string | null;
  onClose: () => void;
}

export const BookManagementModal: React.FC<BookManagementModalProps> = ({ bookId, onClose }) => {
  const { data: book, isLoading: bookLoading } = useBook(bookId ?? undefined);
  const { data: categories } = useCategories();
  const createMutation = useCreateBook();
  const updateMutation = useUpdateBook();

  const [formData, setFormData] = useState<CreateBookRequest>({
    title: '',
    author: '',
    description: '',
    coverUrl: '',
    publishedYear: new Date().getFullYear(),
    categoryIds: [],
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (book) {
      setFormData({
        title: book.title,
        author: book.author,
        description: book.description,
        coverUrl: book.coverUrl,
        publishedYear: book.publishedYear,
        categoryIds: book.categoryIds || [],
      });
    }
  }, [book]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'publishedYear' ? parseInt(value) : value,
    }));
  };

  const handleCategoryChange = (categoryId: string) => {
    setFormData((prev) => ({
      ...prev,
      categoryIds: prev.categoryIds.includes(categoryId)
        ? prev.categoryIds.filter((id) => id !== categoryId)
        : [...prev.categoryIds, categoryId],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validate required fields
    if (!formData.title?.trim()) {
      const msg = 'Book title is required';
      setError(msg);
      toast.error(msg);
      return;
    }

    if (!formData.author?.trim()) {
      const msg = 'Author name is required';
      setError(msg);
      toast.error(msg);
      return;
    }

    if (formData.publishedYear < 1000 || formData.publishedYear > new Date().getFullYear() + 1) {
      const msg = `Published year must be between 1000 and ${new Date().getFullYear() + 1}`;
      setError(msg);
      toast.error(msg);
      return;
    }

    try {
      if (bookId) {
        await updateMutation.mutateAsync({ id: bookId, data: formData as UpdateBookRequest });
        const msg = '📚 Book updated successfully!';
        setSuccess(msg);
        toast.success(msg);
      } else {
        await createMutation.mutateAsync(formData);
        const msg = '✨ Book created successfully!';
        setSuccess(msg);
        toast.success(msg);
        setFormData({
          title: '',
          author: '',
          description: '',
          coverUrl: '',
          publishedYear: new Date().getFullYear(),
          categoryIds: [],
        });
      }

      setTimeout(onClose, 1500);
    } catch (err) {
      console.error('Error during book save:', err);
      let errorMsg = 'Failed to save book. Please try again.';
      
      if (err instanceof Error) {
        errorMsg = err.message;
      } else if (typeof err === 'object' && err !== null) {
        const errObj = err as any;
        if (errObj.response?.data?.message) {
          errorMsg = Array.isArray(errObj.response.data.message) 
            ? errObj.response.data.message.join(', ')
            : errObj.response.data.message;
        }
      }
      
      setError(errorMsg);
      toast.error(errorMsg);
    }
  };

  const isLoading = bookLoading || createMutation.isPending || updateMutation.isPending;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gray-900 border-b border-gray-700 p-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white">
            {bookId ? 'Edit Book' : 'Add New Book'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="p-4 bg-red-600/20 border border-red-500/50 rounded-lg text-red-400">
              {error}
            </div>
          )}

          {success && (
            <div className="p-4 bg-green-600/20 border border-green-500/50 rounded-lg text-green-400">
              {success}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Book title"
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Author *</label>
              <input
                type="text"
                name="author"
                value={formData.author}
                onChange={handleChange}
                placeholder="Author name"
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Published Year</label>
              <input
                type="number"
                name="publishedYear"
                value={formData.publishedYear}
                onChange={handleChange}
                placeholder="2024"
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">Cover URL</label>
            <input
              type="url"
              name="coverUrl"
              value={formData.coverUrl}
              onChange={handleChange}
              placeholder="https://example.com/cover.jpg"
              className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Book description..."
              rows={4}
              className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-3">Categories</label>
            <div className="grid grid-cols-2 gap-3 max-h-40 overflow-y-auto p-3 bg-gray-800/50 border border-gray-700 rounded-lg">
              {categories?.map((category) => (
                <label key={category.id} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.categoryIds.includes(category.id)}
                    onChange={() => handleCategoryChange(category.id)}
                    className="w-4 h-4 rounded border-gray-700 accent-primary-600"
                  />
                  <span className="text-sm text-gray-300">{category.name}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-gray-700 text-gray-300 rounded-lg hover:border-gray-600 hover:text-white transition-colors font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-2 bg-primary-600 hover:bg-primary-700 disabled:bg-primary-600/50 text-white rounded-lg font-semibold transition-colors flex items-center gap-2"
            >
              {isLoading && <Loader className="w-4 h-4 animate-spin" />}
              {bookId ? 'Update Book' : 'Create Book'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
