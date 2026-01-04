import React, { useState, useEffect } from 'react';
import { X, Loader } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCreateCategory, useUpdateCategory, useCategory } from '@hooks/useCategories';
import type { CreateCategoryRequest } from '@types';

interface CategoryManagementModalProps {
  categoryId: string | null;
  onClose: () => void;
}

export const CategoryManagementModal: React.FC<CategoryManagementModalProps> = ({ categoryId, onClose }) => {
  const { data: category, isLoading: categoryLoading } = useCategory(categoryId ?? undefined);
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();

  const [formData, setFormData] = useState<CreateCategoryRequest>({
    name: '',
    description: '',
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (category) {
      setFormData({
        name: category.name,
        description: category.description,
      });
    }
  }, [category]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.name?.trim()) {
      const msg = 'Category name is required';
      setError(msg);
      toast.error(msg);
      return;
    }

    if (formData.name.length < 2) {
      const msg = 'Category name must be at least 2 characters';
      setError(msg);
      toast.error(msg);
      return;
    }

    try {
      if (categoryId) {
        await updateMutation.mutateAsync({ id: categoryId, data: formData });
        const msg = '🏷️ Category updated successfully!';
        setSuccess(msg);
        toast.success(msg);
      } else {
        await createMutation.mutateAsync(formData);
        const msg = '✨ Category created successfully!';
        setSuccess(msg);
        toast.success(msg);
        setFormData({
          name: '',
          description: '',
        });
      }

      setTimeout(onClose, 1500);
    } catch (err) {
      console.error('Error during category save:', err);
      let errorMsg = 'Failed to save category. Please try again.';
      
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

  const isLoading = categoryLoading || createMutation.isPending || updateMutation.isPending;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-md">
        {/* Header */}
        <div className="border-b border-gray-700 p-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white">
            {categoryId ? 'Edit Category' : 'Add New Category'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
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

          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">Category Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g., Science Fiction, Romance"
              className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Category description..."
              rows={4}
              className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 resize-none"
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-3 justify-end pt-4">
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
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white rounded-lg font-semibold transition-colors flex items-center gap-2"
            >
              {isLoading && <Loader className="w-4 h-4 animate-spin" />}
              {categoryId ? 'Update Category' : 'Create Category'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
