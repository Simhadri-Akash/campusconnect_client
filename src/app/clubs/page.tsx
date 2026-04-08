'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  MagnifyingGlassIcon,
  AdjustmentsHorizontalIcon,
  UserGroupIcon,
  MapPinIcon,
  ClockIcon,
  AcademicCapIcon,
  ChevronRightIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
interface Club {
  _id: string;
  name: string;
  description: string;
  category: string;
  tags: string[];
  memberCount: number;
  adminName: string;
  clubLogo?: string;
  meetingLocation?: string;
  meetingSchedule?: string;
  status: 'active' | 'inactive' | 'archived';
  isUserMember?: boolean;
  isUserAdmin?: boolean;
  createdAt: string;
}

export default function ClubsPage() {
  const [clubs, setClubs] = useState<Club[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sortBy, setSortBy] = useState('members_desc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const categories = [
    'tech', 'sports', 'cultural', 'academic', 'arts', 'social', 'volunteer', 'professional'
  ];

  const sortOptions = [
    { value: 'members_desc', label: 'Most Members' },
    { value: 'name_asc', label: 'Name (A-Z)' },
    { value: 'recent', label: 'Recently Created' }
  ];

  useEffect(() => {
    fetchClubs();
  }, [search, category, sortBy, page]);
  // ✅ auth state
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsLoggedIn(!!token);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.href = '/login';
  };
  const fetchClubs = async () => {
  try {
    setLoading(true);

    const params = new URLSearchParams({
      page: page.toString(),
      limit: '12',
      sortBy,
      ...(search && { search }),
      ...(category && { category })
    });

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/clubs?${params}`
    );

    const result = await response.json();

    if (response.ok) {
      setClubs(result.data.clubs);
      setTotalPages(result.data.pagination.pages);
    } else {
      toast.error(result.error || 'Failed to fetch clubs');
    }
  } catch {
    toast.error('Network error. Please try again.');
  } finally {
    setLoading(false);
  }
};

  const handleJoinClub = async (clubId: string) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Please login to join clubs');
        return;
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/clubs/${clubId}/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      const result = await response.json();

      if (response.ok) {
        toast.success(result.message || 'Successfully joined club!');
        fetchClubs(); // Refresh clubs list
      } else {
        toast.error(result.error || 'Failed to join club');
      }
    } catch (error) {
      toast.error('Failed to join club. Please try again.');
    }
  };

  const handleLeaveClub = async (clubId: string) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Please login to leave clubs');
        return;
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/clubs/${clubId}/leave`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      const result = await response.json();

      if (response.ok) {
        toast.success(result.message || 'Successfully left club!');
        fetchClubs(); // Refresh clubs list
      } else {
        toast.error(result.error || 'Failed to leave club');
      }
    } catch (error) {
      toast.error('Failed to leave club. Please try again.');
    }
  };

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      tech: 'bg-blue-100 text-blue-800',
      sports: 'bg-green-100 text-green-800',
      cultural: 'bg-purple-100 text-purple-800',
      academic: 'bg-red-100 text-red-800',
      arts: 'bg-yellow-100 text-yellow-800',
      social: 'bg-pink-100 text-pink-800',
      volunteer: 'bg-indigo-100 text-indigo-800',
      professional: 'bg-gray-100 text-gray-800'
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  const formatMemberCount = (count: number) => {
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}k`;
    }
    return count.toString();
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB]">
    {/* Navigation */}
    
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#253B5B] to-[#3A5BA0] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-4">Discover Campus Clubs</h1>
          <p className="text-xl text-blue-100 mb-8">Find communities that match your interests and connect with like-minded students</p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
          {/* Search Bar */}
          <div className="flex flex-col lg:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search clubs..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#253B5B] focus:border-transparent"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <AdjustmentsHorizontalIcon className="h-5 w-5 mr-2" />
              Filters
            </button>
          </div>

          {/* Filters */}
          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-6 border-t border-gray-200">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#253B5B]"
                >
                  <option value="">All Categories</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="black text-sm font-medium text-black-700 mb-2">Sort By</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full px-3 py-2 border border-black-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#253B5B]"
                >
                  {sortOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Clubs Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, index) => (
              <div key={index} className="bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="h-32 bg-gray-200 animate-pulse"></div>
                <div className="p-6">
                  <div className="h-6 bg-gray-200 rounded mb-2 animate-pulse"></div>
                  <div className="h-4 bg-gray-200 rounded mb-4 animate-pulse"></div>
                  <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {clubs.map((club) => (
                <div
                  key={club._id}
                  className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1"
                >
                  {/* Club Header */}
                  <div className="h-32 bg-gradient-to-br from-purple-400 to-pink-500 relative">
                    {club.clubLogo ? (
                      <img
                        src={club.clubLogo}
                        alt={club.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <UserGroupIcon className="h-16 w-16 text-white opacity-50" />
                      </div>
                    )}
                    <div className="absolute top-3 left-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(club.category)}`}>
                        {club.category}
                      </span>
                    </div>
                  </div>

                  {/* Club Details */}
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      {club.name}
                    </h3>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                      {club.description}
                    </p>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-sm text-gray-500">
                        <UserGroupIcon className="h-4 w-4 mr-2" />
                        {formatMemberCount(club.memberCount)} members
                      </div>
                      <div className="flex items-center text-sm text-gray-500">
                        <AcademicCapIcon className="h-4 w-4 mr-2" />
                        Admin: {club.adminName}
                      </div>
                      {club.meetingLocation && (
                        <div className="flex items-center text-sm text-gray-500">
                          <MapPinIcon className="h-4 w-4 mr-2" />
                          {club.meetingLocation}
                        </div>
                      )}
                      {club.meetingSchedule && (
                        <div className="flex items-center text-sm text-gray-500">
                          <ClockIcon className="h-4 w-4 mr-2" />
                          {club.meetingSchedule}
                        </div>
                      )}
                    </div>

                    {/* Tags */}
                    {club.tags && club.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-4">
                        {club.tags.slice(0, 3).map((tag, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                        {club.tags.length > 3 && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                            +{club.tags.length - 3}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <Link
                        href={`/clubs/${club._id}`}
                        className="flex-1 flex items-center justify-center px-4 py-2 border border-[#253B5B] text-[#253B5B] rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                      >
                        View Details
                        <ChevronRightIcon className="h-4 w-4 ml-1" />
                      </Link>
                      {club.isUserMember ? (
                        <button
                          onClick={() => handleLeaveClub(club._id)}
                          disabled={club.isUserAdmin}
                          className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                            club.isUserAdmin
                              ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
                              : 'border border-red-300 text-red-600 hover:bg-red-50'
                          }`}
                        >
                          {club.isUserAdmin ? 'Admin' : 'Leave'}
                        </button>
                      ) : (
                        <button
                          onClick={() => handleJoinClub(club._id)}
                          className="flex-1 px-4 py-2 bg-[#253B5B] text-white rounded-lg hover:bg-[#3A5BA0] transition-colors text-sm font-medium"
                        >
                          Join
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center space-x-2 mt-8">
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <span className="px-4 py-2 text-sm text-gray-600">
                  Page {page} of {totalPages}
                </span>
                <button
                  onClick={() => setPage(Math.min(totalPages, page + 1))}
                  disabled={page === totalPages}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            )}

            {/* No Clubs Found */}
            {clubs.length === 0 && !loading && (
              <div className="text-center py-12">
                <UserGroupIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No clubs found</h3>
                <p className="text-gray-600 mb-4">
                  Try adjusting your search criteria or check back later for new clubs.
                </p>
                <button
                  onClick={() => {
                    setSearch('');
                    setCategory('');
                    setSortBy('members_desc');
                  }}
                  className="px-6 py-2 bg-[#253B5B] text-white rounded-lg hover:bg-[#3A5BA0] transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
