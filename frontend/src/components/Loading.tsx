import React from 'react';
import { Loader } from 'lucide-react';

export const LoadingSpinner: React.FC<{ message?: string }> = ({ message = 'Loading...' }) => (
  <div className="flex items-center justify-center min-h-96">
    <div className="text-center">
      <div className="relative w-16 h-16 mx-auto mb-6">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-600 to-blue-600 rounded-full opacity-20 animate-pulse"></div>
        <Loader className="w-8 h-8 animate-spin text-primary-400 mx-auto absolute inset-4" />
      </div>
      <p className="text-gray-400 font-medium">{message}</p>
    </div>
  </div>
);

export const LoadingOverlay: React.FC<{ isLoading: boolean; children: React.ReactNode }> = ({
  isLoading,
  children,
}) => (
  <div className="relative">
    {isLoading && (
      <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center rounded-lg z-50 border border-primary-600/20">
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-primary-600 to-blue-600 rounded-full opacity-20 blur-md"></div>
          <Loader className="w-8 h-8 animate-spin text-primary-400 relative" />
        </div>
      </div>
    )}
    {children}
  </div>
);
