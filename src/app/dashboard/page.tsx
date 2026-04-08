'use client';

import { useState, useEffect } from 'react';
import { useRouter } from "next/navigation";
import Link from 'next/link';
import {
  CalendarIcon,
  UserGroupIcon,
  BellIcon,
  UserIcon,
  ArrowRightIcon,
  PlusIcon,
  ClockIcon,
  MapPinIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';

interface DashboardData {
  user: {
    name: string;
    email: string;
    username: string;
    profilePicture?: string;
    eventAttendanceCount: number;
    joinedEventsCount: number;
    joinedClubsCount: number;
  };
  upcomingEvents: Array<{
    _id: string;
    title: string;
    startDate: string;
    location: string;
    eventImage?: string;
  }>;
  recentNotifications: Array<{
    id: string;
    title: string;
    message: string;
    timeAgo: string;
    type: string;
    isRead?: boolean;
  }>;
  userClubs: Array<{
    id: string;
    name: string;
    clubLogo?: string;
    category: string;
    memberCount: number;
  }>;
}

interface RecommendedEvent {
  id: string;
  title: string;
  category: string;
  location: string;
  startDate: string;
  price: number;
  availableSlots: number;
}

export default function Dashboard() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [credits, setCredits] = useState<any>(null);
  const [recommendedEvents, setRecommendedEvents] = useState<RecommendedEvent[]>([]);

  useEffect(() => {
    if (authLoading) return;

    if (user?.userType === 'admin') {
      router.push('/admin');
      return;
    }

    fetchDashboardData();
    fetchCredits();
    fetchRecommendations();
  }, [authLoading, user?.userType]);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');

      if (!token) {
        router.push('/login');
        return;
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/users/dashboard`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const result = await response.json();

      if (response.ok) {
        setDashboardData(result.data);
      } else {
        toast.error(result.error || 'Failed to load dashboard');

        if (response.status === 401) {
          localStorage.removeItem('token');
          router.push('/login');
        }
      }
    } catch {
      toast.error('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchCredits = async () => {
    try {
      const token = localStorage.getItem('token');

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/users/credits`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await res.json();
      setCredits(data.data);
    } catch {
      toast.error('Failed to load credits');
    }
  };

  const fetchRecommendations = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/recommendations/events?limit=4`,
        {
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {})
          }
        }
      );

      const result = await response.json();
      if (response.ok) {
        setRecommendedEvents(result.data?.events || []);
      }
    } catch {
      // Keep dashboard usable even if recommendations fail
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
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
      career: 'bg-gray-100 text-gray-800',
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F7FB] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#253B5B]"></div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="min-h-screen bg-[#F5F7FB] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Unable to load dashboard
          </h2>
          <Link href="/login" className="text-[#253B5B] hover:text-[#3A5BA0]">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 rounded-2xl bg-gradient-to-r from-[#253B5B] to-[#3A5BA0] p-8 text-white shadow-sm">
          <div className="flex items-center justify-between gap-6">
            <div>
              <h1 className="mb-2 text-3xl font-bold">
                Welcome back, {dashboardData.user.name}!
              </h1>
              <p className="text-blue-100">
                Here&apos;s what&apos;s happening in your campus community
              </p>
            </div>
            <div className="hidden lg:block">
              {dashboardData.user.profilePicture ? (
                <img
                  src={dashboardData.user.profilePicture}
                  alt="Profile"
                  className="h-20 w-20 rounded-full border-4 border-white/20"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/20">
                  <UserIcon className="h-10 w-10 text-white" />
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-[#E7ECF5] bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <div className="mb-4 flex items-center justify-between">
              <div className="rounded-2xl bg-blue-50 p-3">
                <CalendarIcon className="h-6 w-6 text-blue-600" />
              </div>
              <span className="text-3xl font-bold text-slate-900">
                {dashboardData.user.joinedEventsCount}
              </span>
            </div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
              Events Joined
            </h3>
          </div>

          <div className="rounded-2xl border border-[#E7ECF5] bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <div className="mb-4 flex items-center justify-between">
              <div className="rounded-2xl bg-green-50 p-3">
                <UserGroupIcon className="h-6 w-6 text-green-600" />
              </div>
              <span className="text-3xl font-bold text-slate-900">
                {dashboardData.user.joinedClubsCount}
              </span>
            </div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
              Clubs Joined
            </h3>
          </div>

          <div className="rounded-2xl border border-[#E7ECF5] bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <div className="mb-4 flex items-center justify-between">
              <div className="rounded-2xl bg-purple-50 p-3">
                <ClockIcon className="h-6 w-6 text-purple-600" />
              </div>
              <span className="text-3xl font-bold text-slate-900">
                {dashboardData.user.eventAttendanceCount}
              </span>
            </div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
              Events Attended
            </h3>
          </div>
        </div>

        <div className="mb-8 rounded-2xl border border-[#E7ECF5] bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-xl font-bold text-slate-900">Academic Credits</h2>
            <span className="rounded-full bg-[#EEF3FF] px-3 py-1 text-xs font-semibold text-[#253B5B]">
              Progress Snapshot
            </span>
          </div>

          <div className="mb-6 rounded-2xl border border-[#D9E6FF] bg-[#F7FAFF] p-4">
            <h3 className="text-sm font-semibold text-[#253B5B]">How credits are earned</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Credits are awarded only after a staff member marks your attendance and completes a credit-enabled event.
              Registering alone does not add credits.
            </p>
          </div>

          {credits ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-7">
              <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4 transition-colors hover:border-blue-200">
                <p className="text-sm font-medium text-slate-600">Total</p>
                <p className="mt-2 text-2xl font-bold text-slate-900">{credits.total}</p>
              </div>
              <div className="rounded-2xl border border-green-100 bg-green-50 p-4 transition-colors hover:border-green-200">
                <p className="text-sm font-medium text-slate-600">Experimental</p>
                <p className="mt-2 text-2xl font-bold text-slate-900">{credits.experimental}</p>
              </div>
              <div className="rounded-2xl border border-purple-100 bg-purple-50 p-4 transition-colors hover:border-purple-200">
                <p className="text-sm font-medium text-slate-600">Universal</p>
                <p className="mt-2 text-2xl font-bold text-slate-900">{credits.universal}</p>
              </div>
              <div className="rounded-2xl border border-yellow-100 bg-yellow-50 p-4 transition-colors hover:border-yellow-200">
                <p className="text-sm font-medium text-slate-600">Core</p>
                <p className="mt-2 text-2xl font-bold text-slate-900">{credits.core}</p>
              </div>
              <div className="rounded-2xl border border-pink-100 bg-pink-50 p-4 transition-colors hover:border-pink-200">
                <p className="text-sm font-medium text-slate-600">Group 1</p>
                <p className="mt-2 text-2xl font-bold text-slate-900">{credits.group1}</p>
              </div>
              <div className="rounded-2xl border border-indigo-100 bg-indigo-50 p-4 transition-colors hover:border-indigo-200">
                <p className="text-sm font-medium text-slate-600">Group 2</p>
                <p className="mt-2 text-2xl font-bold text-slate-900">{credits.group2}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 transition-colors hover:border-slate-300">
                <p className="text-sm font-medium text-slate-600">Group 3</p>
                <p className="mt-2 text-2xl font-bold text-slate-900">{credits.group3}</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">Loading credits...</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="rounded-2xl border border-[#E7ECF5] bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-900">Upcoming Events</h2>
                <Link
                  href="/events"
                  className="flex items-center text-sm font-semibold text-[#253B5B] transition-colors hover:text-[#3A5BA0]"
                >
                  View All
                  <ArrowRightIcon className="ml-1 h-4 w-4" />
                </Link>
              </div>

              {dashboardData.upcomingEvents.length > 0 ? (
                <div className="space-y-4">
                  {dashboardData.upcomingEvents.map((event) => (
                    <div
                      key={event._id}
                      className="flex flex-col gap-4 rounded-2xl border border-gray-200 p-4 transition-all duration-200 hover:border-[#C7D5EE] hover:bg-[#FAFCFF] sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-400 to-indigo-500">
                          <CalendarIcon className="h-8 w-8 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-900">{event.title}</h3>
                          <div className="mt-1 flex flex-col gap-1 text-sm text-slate-500 sm:flex-row sm:items-center sm:gap-4">
                            <div className="flex items-center">
                              <ClockIcon className="mr-1 h-4 w-4" />
                              {formatDate(event.startDate)}
                            </div>
                            <div className="flex items-center">
                              <MapPinIcon className="mr-1 h-4 w-4" />
                              {event.location}
                            </div>
                          </div>
                        </div>
                      </div>
                      <Link
                        href={`/events/${event._id}`}
                        className="rounded-xl bg-[#253B5B] px-4 py-2 text-center text-sm font-medium text-white transition-all duration-200 hover:bg-[#3A5BA0] active:scale-[0.98]"
                      >
                        View Details
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center">
                  <CalendarIcon className="mx-auto mb-4 h-12 w-12 text-gray-300" />
                  <h3 className="mb-2 text-lg font-medium text-slate-900">No upcoming events</h3>
                  <p className="mb-4 text-slate-600">You haven&apos;t registered for any upcoming events yet.</p>
                  <Link
                    href="/events"
                    className="inline-flex items-center rounded-xl bg-[#253B5B] px-4 py-2 text-white transition-all duration-200 hover:bg-[#3A5BA0] active:scale-[0.98]"
                  >
                    <PlusIcon className="mr-2 h-4 w-4" />
                    Browse Events
                  </Link>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="rounded-2xl border border-[#E7ECF5] bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-900">Recent Notifications</h2>
                <div className="relative">
                  <BellIcon className="h-5 w-5 text-gray-400" />
                  {dashboardData.recentNotifications.filter((n) => !n.isRead).length > 0 && (
                    <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-red-500"></span>
                  )}
                </div>
              </div>

              {dashboardData.recentNotifications.length > 0 ? (
                <div className="space-y-3">
                  {dashboardData.recentNotifications.map((notification) => (
                    <div
                      key={notification.id}
                      className="rounded-2xl border border-gray-200 p-3 transition-colors hover:bg-gray-50"
                    >
                      <h4 className="mb-1 text-sm font-medium text-slate-900">{notification.title}</h4>
                      <p className="mb-2 text-xs text-slate-600">{notification.message}</p>
                      <p className="text-xs text-slate-400">{notification.timeAgo}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center">
                  <BellIcon className="mx-auto mb-4 h-12 w-12 text-gray-300" />
                  <h3 className="mb-2 text-lg font-medium text-slate-900">No notifications</h3>
                  <p className="text-sm text-slate-600">You&apos;re all caught up!</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8">
          <div className="rounded-2xl border border-[#E7ECF5] bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">Your Clubs</h2>
              <Link
                href="/clubs"
                className="flex items-center text-sm font-semibold text-[#253B5B] transition-colors hover:text-[#3A5BA0]"
              >
                Browse More
                <ArrowRightIcon className="ml-1 h-4 w-4" />
              </Link>
            </div>

            {dashboardData.userClubs.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                {dashboardData.userClubs.map((club, index) => (
                  <div
                    key={club.id || `${club.name}-${club.category}-${index}`}
                    className="flex items-center space-x-3 rounded-2xl border border-gray-200 p-3 transition-all duration-200 hover:border-[#C7D5EE] hover:bg-[#FAFCFF]"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-purple-400 to-pink-500">
                      {club.clubLogo ? (
                        <img src={club.clubLogo} alt={club.name} className="h-12 w-12 rounded-xl object-cover" />
                      ) : (
                        <UserGroupIcon className="h-6 w-6 text-white" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="truncate font-medium text-slate-900">{club.name}</h4>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className={`rounded-full px-2 py-1 ${getCategoryColor(club.category)}`}>
                          {club.category}
                        </span>
                        <span>{club.memberCount} members</span>
                      </div>
                    </div>
                    <Link
                      href={`/clubs/${club.id}`}
                      className="text-[#253B5B] transition-colors hover:text-[#3A5BA0]"
                    >
                      <ArrowRightIcon className="h-4 w-4" />
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center">
                <UserGroupIcon className="mx-auto mb-4 h-12 w-12 text-gray-300" />
                <h3 className="mb-2 text-lg font-medium text-slate-900">No clubs joined</h3>
                <p className="mb-4 text-slate-600">Join clubs to connect with like-minded students.</p>
                <Link
                  href="/clubs"
                  className="inline-flex items-center rounded-xl bg-[#253B5B] px-4 py-2 text-white transition-all duration-200 hover:bg-[#3A5BA0] active:scale-[0.98]"
                >
                  <PlusIcon className="mr-2 h-4 w-4" />
                  Browse Clubs
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="mt-8">
          <div className="rounded-2xl border border-[#E7ECF5] bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">Recommended For You</h2>
              <Link
                href="/events"
                className="flex items-center text-sm font-semibold text-[#253B5B] transition-colors hover:text-[#3A5BA0]"
              >
                Explore Events
                <ArrowRightIcon className="ml-1 h-4 w-4" />
              </Link>
            </div>

            {recommendedEvents.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {recommendedEvents.map((event) => (
                  <div
                    key={event.id}
                    className="rounded-2xl border border-gray-200 p-4 transition-all duration-200 hover:border-[#C7D5EE] hover:bg-[#FAFCFF]"
                  >
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <h3 className="font-semibold text-slate-900">{event.title}</h3>
                      <span className={`rounded-full px-2 py-1 text-xs ${getCategoryColor(event.category)}`}>
                        {event.category}
                      </span>
                    </div>
                    <div className="space-y-1 text-sm text-slate-600">
                      <div>{formatDate(event.startDate)}</div>
                      <div>{event.location}</div>
                      <div>{event.price === 0 ? 'Free' : `Rs ${event.price}`}</div>
                      <div>{event.availableSlots} slots left</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-600">Recommendations will appear here as more approved events become available.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
