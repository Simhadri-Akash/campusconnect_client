'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  MagnifyingGlassIcon,
  AdjustmentsHorizontalIcon,
  CalendarIcon,
  MapPinIcon,
  CurrencyRupeeIcon,
  UserGroupIcon,
  ChevronRightIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { startRazorpayCheckout } from '@/lib/razorpayCheckout';

interface Event {
  _id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  startDate: string;
  endDate: string;
  location: string;
  organizerName: string;
  registrationCount: number;
  slotLimit: number;
  price: number;
  status: string;
  eventImage?: string;
  availableSlots: number;
  isUserRegistered?: boolean;
  isRegistrationOpen?: boolean;
}

interface AiEventSearchResponse {
  reply?: string;
  events?: Array<{
    id: string;
    title: string;
    category: string;
    location: string;
    startDate: string;
    price: number;
    availableSlots: number;
  }>;
  suggestions?: string[];
}

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [priceRange, setPriceRange] = useState('');
  const [sortBy, setSortBy] = useState('date_asc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [aiQuery, setAiQuery] = useState('');
  const [aiReply, setAiReply] = useState('');
  const [aiResults, setAiResults] = useState<NonNullable<AiEventSearchResponse['events']>>([]);
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [aiLoading, setAiLoading] = useState(false);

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

  const categories = [
    'tech', 'sports', 'cultural', 'workshop', 'academic', 'social', 'volunteer', 'career'
  ];

  const priceRanges = [
    { value: 'free', label: 'Free Events' },
    { value: '0-500', label: '₹0 - ₹500' },
    { value: '500-1000', label: '₹500 - ₹1000' },
    { value: '1000+', label: '₹1000+' }
  ];

  const sortOptions = [
    { value: 'date_asc', label: 'Date (Earliest First)' },
    { value: 'date_desc', label: 'Date (Latest First)' },
    { value: 'popularity', label: 'Most Popular' },
    { value: 'upcoming', label: 'Upcoming Events' }
  ];

  useEffect(() => {
    fetchEvents();
  }, [search, category, priceRange, sortBy, page]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '12',
        sortBy,
        ...(search && { search }),
        ...(category && { category }),
        ...(priceRange && { priceRange })
      });

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/events?${params}`
      );
      const result = await response.json();

      if (response.ok) {
        setEvents(result.data.events);
        setTotalPages(result.data.pagination.pages);
      } else {
        toast.error(result.error || 'Failed to fetch events');
      }
    } catch {
      toast.error('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (eventId: string) => {
    try {
      const selectedEvent = events.find((item) => item._id === eventId) || aiResults.find((item) => item.id === eventId);
      const token = localStorage.getItem('token');
      if (!token) {
        const shouldLogin = window.confirm('You need to login to register for events. Do you want to go to the login page now?');
        if (shouldLogin) {
          window.location.href = '/login';
        }
        return;
      }

      if (selectedEvent && selectedEvent.price > 0) {
        await startRazorpayCheckout({
          eventId,
          amount: selectedEvent.price,
          title: selectedEvent.title,
          onSuccess: async (message) => {
            window.alert(message || 'Payment confirmed and registration completed');
            toast.success(message || 'Payment confirmed and registration completed');
            await fetchEvents();
          }
        });
        return;
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      const result = await response.json();

      if (!response.ok) {
        window.alert(result.error || 'Registration failed');
        toast.error(result.error || 'Registration failed');
        return;
      }

      window.alert(result.message || 'Successfully registered!');
      toast.success(result.message || 'Successfully registered!');
      fetchEvents(); // Refresh events list
    } catch (error) {
      toast.error('Registration failed. Please try again.');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      tech: 'bg-blue-100 text-blue-800',
      sports: 'bg-green-100 text-green-800',
      cultural: 'bg-purple-100 text-purple-800',
      workshop: 'bg-yellow-100 text-yellow-800',
      academic: 'bg-red-100 text-red-800',
      social: 'bg-pink-100 text-pink-800',
      volunteer: 'bg-indigo-100 text-indigo-800',
      career: 'bg-gray-100 text-gray-800'
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  const handleAiSearch = async (queryOverride?: string) => {
    const query = (queryOverride || aiQuery).trim();
    if (!query) return;

    try {
      setAiLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ message: query })
      });

      const result: AiEventSearchResponse & { error?: string } = await response.json();

      if (!response.ok) {
        toast.error(result.error || 'AI search failed');
        return;
      }

      setAiQuery(query);
      setAiReply(result.reply || 'Here are some events that match your request.');
      setAiResults(Array.isArray(result.events) ? result.events : []);
      setAiSuggestions(Array.isArray(result.suggestions) ? result.suggestions : []);
    } catch {
      toast.error('AI search is unavailable right now');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB]">
      
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#253B5B] to-[#3A5BA0] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-4">Discover Campus Events</h1>
          <p className="text-xl text-blue-100 mb-8">Find and register for exciting events happening on your campus</p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
          <div className="mb-6 rounded-xl border border-blue-100 bg-blue-50 p-4">
            <div className="flex flex-col gap-3 lg:flex-row">
              <div className="flex-1">
                <div className="text-sm font-semibold text-[#253B5B] mb-2">AI Event Search</div>
                <input
                  type="text"
                  placeholder="Ask AI: free tech workshops this week"
                  value={aiQuery}
                  onChange={(e) => setAiQuery(e.target.value)}
                  className="w-full rounded-lg border border-blue-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#253B5B]"
                />
              </div>
              <button
                onClick={() => handleAiSearch()}
                disabled={aiLoading}
                className="rounded-lg bg-[#253B5B] px-5 py-2 text-white hover:bg-[#3A5BA0] disabled:opacity-60"
              >
                {aiLoading ? 'Searching...' : 'Ask AI'}
              </button>
            </div>

            {aiSuggestions.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {aiSuggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => handleAiSearch(suggestion)}
                    className="rounded-full border border-blue-200 bg-white px-3 py-1 text-sm text-[#253B5B] hover:bg-blue-100"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Search Bar */}
          <div className="flex flex-col lg:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search events..."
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6 border-t border-gray-200">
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
                <label className="block text-sm font-medium text-gray-700 mb-2">Price Range</label>
                <select
                  value={priceRange}
                  onChange={(e) => setPriceRange(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#253B5B]"
                >
                  <option value="">All Prices</option>
                  {priceRanges.map(range => (
                    <option key={range.value} value={range.value}>
                      {range.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#253B5B]"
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

        {/* Events Grid */}
        {aiReply && (
          <div className="mb-8 rounded-xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-2">AI Suggestions</h2>
            <p className="text-gray-600 mb-4">{aiReply}</p>
            {aiResults.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {aiResults.map((event) => (
                  <div key={`ai-${event.id}`} className="rounded-xl border border-gray-200 p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-gray-900">{event.title}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(event.category)}`}>
                        {event.category}
                      </span>
                    </div>
                    <div className="space-y-1 text-sm text-gray-600 mb-4">
                      <div>{formatDate(event.startDate)}</div>
                      <div>{event.location}</div>
                      <div>{event.price === 0 ? 'Free' : `₹${event.price}`}</div>
                    </div>
                    <div className="flex gap-2">
                      <Link
                        href={`/events/${event.id}`}
                        className="flex-1 flex items-center justify-center px-4 py-2 border border-[#253B5B] text-[#253B5B] rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                      >
                        View Details
                      </Link>
                      <button
                        onClick={() => handleRegister(event.id)}
                        className="flex-1 px-4 py-2 bg-[#253B5B] text-white rounded-lg hover:bg-[#3A5BA0] transition-colors text-sm font-medium"
                      >
                        Register
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">Try another natural-language prompt like “sports events this week” or “free workshops”.</p>
            )}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, index) => (
              <div key={index} className="bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="h-48 bg-gray-200 animate-pulse"></div>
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
              {events.map((event) => (
                <div
                  key={event._id}
                  className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1"
                >
                  {/* Event Image */}
                  <div className="h-48 bg-gradient-to-br from-blue-400 to-indigo-500 relative">
                    {event.eventImage ? (
                      <img
                        src={event.eventImage}
                        alt={event.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <CalendarIcon className="h-16 w-16 text-white opacity-50" />
                      </div>
                    )}
                    <div className="absolute top-3 left-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(event.category)}`}>
                        {event.category}
                      </span>
                    </div>
                    {event.availableSlots === 0 && (
                      <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                        <span className="text-white font-semibold text-lg">Event Full</span>
                      </div>
                    )}
                  </div>

                  {/* Event Details */}
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2">
                      {event.title}
                    </h3>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                      {event.description}
                    </p>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-sm text-gray-500">
                        <CalendarIcon className="h-4 w-4 mr-2" />
                        {formatDate(event.startDate)}
                      </div>
                      <div className="flex items-center text-sm text-gray-500">
                        <MapPinIcon className="h-4 w-4 mr-2" />
                        {event.location}
                      </div>
                      <div className="flex items-center text-sm text-gray-500">
                        <UserGroupIcon className="h-4 w-4 mr-2" />
                        {event.registrationCount}/{event.slotLimit} registered
                      </div>
                      <div className="flex items-center text-sm text-gray-500">
                        <CurrencyRupeeIcon className="h-4 w-4 mr-2" />
                        {event.price === 0 ? 'Free' : `₹${event.price}`}
                      </div>
                    </div>

                    {/* Tags */}
                    {event.tags && event.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-4">
                        {event.tags.slice(0, 3).map((tag, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                        {event.tags.length > 3 && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                            +{event.tags.length - 3}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <Link
                        href={`/events/${event._id}`}
                        className="flex-1 flex items-center justify-center px-4 py-2 border border-[#253B5B] text-[#253B5B] rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                      >
                        View Details
                        <ChevronRightIcon className="h-4 w-4 ml-1" />
                      </Link>
                      {event.isUserRegistered ? (
                        <button
                          disabled
                          className="flex-1 px-4 py-2 bg-gray-100 text-gray-500 rounded-lg text-sm font-medium cursor-not-allowed"
                        >
                          Registered
                        </button>
                      ) : (
                        <button
                          onClick={() => handleRegister(event._id)}
                          disabled={event.availableSlots === 0 || event.isRegistrationOpen === false}
                          className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                            event.availableSlots === 0 || event.isRegistrationOpen === false
                              ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
                              : 'bg-[#253B5B] text-white hover:bg-[#3A5BA0]'
                          }`}
                        >
                          {event.availableSlots === 0
                            ? 'Full'
                            : event.isRegistrationOpen === false
                              ? 'Closed'
                              : 'Register'}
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

            {/* No Events Found */}
            {events.length === 0 && !loading && (
              <div className="text-center py-12">
                <CalendarIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No events found</h3>
                <p className="text-gray-600 mb-4">
                  Try adjusting your search criteria or check back later for new events.
                </p>
                <button
                  onClick={() => {
                    setSearch('');
                    setCategory('');
                    setPriceRange('');
                    setSortBy('date_asc');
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
