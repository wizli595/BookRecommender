import React, { useMemo } from 'react';
import { Users, TrendingUp, Calendar, Shield, User as UserIcon } from 'lucide-react';
import { useUsers } from '../hooks/useUsers';
import { LoadingSpinner } from '@components/Loading';
import { ErrorMessage } from '@components/Error';
import { formatDate } from '@lib/utils';

export const AdminUsersPage: React.FC = () => {
  const { data: users, isLoading, error } = useUsers();

  // Calculate statistics
  const stats = useMemo(() => {
    if (!users) return { total: 0, admins: 0, regular: 0, recentSignups: 0 };
    
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    
    return {
      total: users.length,
      admins: users.filter(u => u.role === 'ADMIN').length,
      regular: users.filter(u => u.role === 'USER').length,
      recentSignups: users.filter(u => {
        if (!u.createdAt) return false;
        const date = new Date(u.createdAt);
        return !isNaN(date.getTime()) && date > thirtyDaysAgo;
      }).length,
    };
  }, [users]);

  // Prepare chart data (users per month)
  const chartData = useMemo(() => {
    if (!users) return [];
    
    const usersByMonth: Record<string, number> = {};
    
    users.forEach(user => {
      if (!user.createdAt) return;
      const date = new Date(user.createdAt);
      if (isNaN(date.getTime())) return;
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      usersByMonth[monthKey] = (usersByMonth[monthKey] || 0) + 1;
    });
    
    // Sort by date and get last 6 months
    const sortedMonths = Object.entries(usersByMonth)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6);
    
    // Calculate cumulative totals
    let cumulative = 0;
    return sortedMonths.map(([month, count]) => {
      cumulative += count;
      const [year, monthNum] = month.split('-');
      const monthName = new Date(parseInt(year), parseInt(monthNum) - 1).toLocaleDateString('en-US', { month: 'short' });
      return {
        month: monthName,
        count: cumulative,
        newUsers: count,
      };
    });
  }, [users]);

  // Find max value for chart scaling
  const maxCount = useMemo(() => {
    if (chartData.length === 0) return 0;
    return Math.max(...chartData.map(d => d.count));
  }, [chartData]);

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
        <ErrorMessage message="Failed to load users. Please try again." onDismiss={() => window.location.reload()} />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <LoadingSpinner message="Loading users..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900">
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-primary-600 to-blue-600 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-4xl md:text-5xl font-black text-white bg-gradient-to-r from-primary-400 to-blue-400 bg-clip-text text-transparent">
                User Management
              </h1>
              <p className="text-gray-400 mt-1">Monitor and manage platform users</p>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-xl p-6">
            <div className="flex items-center gap-4">
              <Users className="w-10 h-10 text-blue-400" />
              <div>
                <p className="text-3xl font-bold text-white">{stats.total}</p>
                <p className="text-sm text-gray-400">Total Users</p>
              </div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-xl p-6">
            <div className="flex items-center gap-4">
              <Shield className="w-10 h-10 text-purple-400" />
              <div>
                <p className="text-3xl font-bold text-white">{stats.admins}</p>
                <p className="text-sm text-gray-400">Administrators</p>
              </div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-xl p-6">
            <div className="flex items-center gap-4">
              <UserIcon className="w-10 h-10 text-green-400" />
              <div>
                <p className="text-3xl font-bold text-white">{stats.regular}</p>
                <p className="text-sm text-gray-400">Regular Users</p>
              </div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-xl p-6">
            <div className="flex items-center gap-4">
              <TrendingUp className="w-10 h-10 text-primary-400" />
              <div>
                <p className="text-3xl font-bold text-white">{stats.recentSignups}</p>
                <p className="text-sm text-gray-400">Last 30 Days</p>
              </div>
            </div>
          </div>
        </div>

        {/* User Growth Chart */}
        <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-xl p-8 mb-12">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
            <TrendingUp className="w-6 h-6 text-primary-400" />
            User Growth
          </h2>
          {chartData.length > 0 ? (
            <div className="space-y-4">
              {/* Chart */}
              <div className="flex items-end justify-between gap-4 h-64">
                {chartData.map((data, index) => {
                  const heightPercentage = maxCount > 0 ? (data.count / maxCount) * 100 : 0;
                  return (
                    <div key={index} className="flex-1 flex flex-col items-center gap-2">
                      <div className="w-full flex flex-col items-center gap-1">
                        <span className="text-xs text-gray-400 font-medium">{data.count}</span>
                        <div 
                          className="w-full bg-gradient-to-t from-primary-600 to-blue-500 rounded-t-lg transition-all duration-500 hover:from-primary-500 hover:to-blue-400 relative group cursor-pointer"
                          style={{ height: `${heightPercentage}%`, minHeight: '8px' }}
                        >
                          {/* Tooltip */}
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block">
                            <div className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-xs whitespace-nowrap shadow-xl">
                              <p className="text-primary-400 font-semibold">Total: {data.count}</p>
                              <p className="text-gray-400">New: +{data.newUsers}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                      <span className="text-sm text-gray-400 font-medium">{data.month}</span>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-center gap-6 pt-4 border-t border-gray-700">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-gradient-to-t from-primary-600 to-blue-500 rounded"></div>
                  <span className="text-sm text-gray-400">Cumulative Users</span>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-gray-400 text-center py-8">No user data available</p>
          )}
        </div>

        {/* Users List */}
        <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-xl p-8">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
            <Users className="w-6 h-6 text-primary-400" />
            All Users
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">Username</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">Email</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">Role</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">Joined</th>
                </tr>
              </thead>
              <tbody>
                {users && users.length > 0 ? (
                  users.map((user, index) => (
                    <tr 
                      key={user.id} 
                      className={`border-b border-gray-700/50 hover:bg-gray-700/30 transition-colors ${
                        index === users.length - 1 ? 'border-b-0' : ''
                      }`}
                    >
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-primary-600/20 to-blue-600/20 border border-primary-500/50 rounded-full flex items-center justify-center">
                            <UserIcon className="w-5 h-5 text-primary-400" />
                          </div>
                          <span className="text-white font-medium">{user.username}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-gray-400">{user.email}</td>
                      <td className="py-4 px-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          user.role === 'ADMIN' 
                            ? 'bg-purple-600/20 text-purple-400 border border-purple-500/50' 
                            : 'bg-green-600/20 text-green-400 border border-green-500/50'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2 text-gray-400">
                          <Calendar className="w-4 h-4" />
                          <span className="text-sm">{formatDate(user.createdAt)}</span>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-gray-400">
                      No users found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
