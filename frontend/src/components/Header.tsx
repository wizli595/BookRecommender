import React, { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Book, Home, LogOut, BarChart3, Sparkles, Menu, X } from 'lucide-react';
import { useAuth } from '@context/AuthContext';

export const Header: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-slate-900 border-b border-slate-800 backdrop-blur-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg opacity-75 group-hover:opacity-100 blur-sm transition-opacity"></div>
              <div className="relative bg-slate-900 rounded-lg p-2">
                <Book className="w-5 h-5 text-blue-400" />
              </div>
            </div>
            <h1 className="text-xl font-bold text-white">
              BookRecommender
            </h1>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-2">
            <Link
              to="/"
              className="[&.active]:text-blue-400 [&.active]:bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-800/50 flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all"
            >
              <Home className="w-4 h-4" />
              Home
            </Link>
            <Link
              to="/browse"
              className="[&.active]:text-blue-400 [&.active]:bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-800/50 flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all"
            >
              <Book className="w-4 h-4" />
              Browse
            </Link>
            <Link
              to="/recommendations"
              className="[&.active]:text-blue-400 [&.active]:bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-800/50 flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all"
            >
              <Sparkles className="w-4 h-4" />
              Discover
            </Link>
            {isAuthenticated && user?.role === 'ADMIN' && (
              <Link
                to="/admin"
                className="[&.active]:text-blue-400 [&.active]:bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-800/50 flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all"
              >
                <BarChart3 className="w-4 h-4" />
                Admin
              </Link>
            )}
          </nav>

          {/* Desktop Auth Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <Link
                  to="/profile"
                  className="[&.active]:text-blue-400 text-slate-300 hover:text-white transition-colors text-sm font-medium"
                >
                  Hey, {user?.username}! 👋
                </Link>
                <button
                  onClick={async () => {
                    await logout();
                  }}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-red-500/10 border border-slate-700 hover:border-red-500/50 rounded-lg transition-all"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-5 py-2 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-lg shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 transition-all"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-slate-400 hover:text-white transition-colors"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-slate-800">
            <nav className="flex flex-col gap-2">
              <Link
                to="/"
                className="[&.active]:text-blue-400 [&.active]:bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-800/50 flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-all"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Home className="w-4 h-4" />
                Home
              </Link>
              <Link
                to="/browse"
                className="[&.active]:text-blue-400 [&.active]:bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-800/50 flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-all"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Book className="w-4 h-4" />
                Browse
              </Link>
              <Link
                to="/recommendations"
                className="[&.active]:text-blue-400 [&.active]:bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-800/50 flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-all"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Sparkles className="w-4 h-4" />
                Discover
              </Link>
              {isAuthenticated && user?.role === 'ADMIN' && (
                <Link
                  to="/admin"
                  className="[&.active]:text-blue-400 [&.active]:bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-800/50 flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-all"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <BarChart3 className="w-4 h-4" />
                  Admin
                </Link>
              )}
            </nav>
            
            <div className="mt-4 pt-4 border-t border-slate-800 flex flex-col gap-3">
              {isAuthenticated ? (
                <>
                  <Link
                    to="/profile"
                    className="[&.active]:text-blue-400 text-slate-300 hover:text-white transition-colors text-sm font-medium px-3"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Hey, {user?.username}! 👋
                  </Link>
                  <button
                    onClick={async () => {
                      await logout();
                      setMobileMenuOpen(false);
                    }}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-red-500/10 border border-slate-700 hover:border-red-500/50 rounded-lg transition-all"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="px-4 py-2.5 text-sm font-medium text-center text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="px-4 py-2.5 text-sm font-semibold text-center text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-lg shadow-lg shadow-blue-500/20 transition-all"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};