'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  AcademicCapIcon,
  ArrowLeftIcon,
  CalendarDaysIcon,
  ClockIcon,
  MapPinIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

interface ClubMember {
  _id: string;
  name: string;
  username: string;
  profilePicture?: string | null;
  userType?: string;
}

interface ClubEvent {
  _id: string;
  title: string;
  category: string;
  startDate: string;
  endDate: string;
  location: string;
  price: number;
  status: string;
  registrationCount: number;
  slotLimit: number;
  eventImage?: string | null;
}

interface ClubDetails {
  _id: string;
  name: string;
  description: string;
  category: string;
  tags: string[];
  memberCount: number;
  adminName: string;
  meetingLocation?: string;
  meetingSchedule?: string;
  contactEmail?: string;
  department?: string;
  clubHead?: string;
  status: string;
  clubLogo?: string | null;
  clubBanner?: string | null;
  members: ClubMember[];
  events: ClubEvent[];
  isUserMember?: boolean;
  isUserAdmin?: boolean;
}

const formatDate = (dateString: string) =>
  new Date(dateString).toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

export default function ClubDetailsPage() {
  const params = useParams<{ clubId: string }>();
  const router = useRouter();
  const clubId = params?.clubId;

  const [club, setClub] = useState<ClubDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (clubId) {
      fetchClub();
    }
  }, [clubId]);

  const fetchClub = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/clubs/${clubId}`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to fetch club details');
      }

      setClub(result.data.club);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to fetch club details');
    } finally {
      setLoading(false);
    }
  };

  const handleMembershipAction = async () => {
    if (!club) return;

    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('Please login to manage club membership');
      router.push('/login');
      return;
    }

    const endpoint = club.isUserMember
      ? `${process.env.NEXT_PUBLIC_API_URL}/api/clubs/${club._id}/leave`
      : `${process.env.NEXT_PUBLIC_API_URL}/api/clubs/${club._id}/join`;

    try {
      setActionLoading(true);
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Unable to update membership');
      }

      toast.success(result.message || 'Membership updated');
      await fetchClub();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to update membership');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F7FB] flex items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-[#253B5B]"></div>
      </div>
    );
  }

  if (!club) {
    return (
      <div className="min-h-screen bg-[#F5F7FB] flex items-center justify-center px-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-3">Club not found</h1>
          <p className="text-gray-600 mb-6">The club you opened is not available right now.</p>
          <Link
            href="/clubs"
            className="inline-flex items-center rounded-lg bg-[#253B5B] px-4 py-2 text-white hover:bg-[#3A5BA0]"
          >
            <ArrowLeftIcon className="h-4 w-4 mr-2" />
            Back to Clubs
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F7FB]">
      <div className="bg-gradient-to-r from-[#253B5B] to-[#3A5BA0] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Link href="/clubs" className="inline-flex items-center text-blue-100 hover:text-white mb-6">
            <ArrowLeftIcon className="h-4 w-4 mr-2" />
            Back to Clubs
          </Link>
          <div className="grid gap-8 lg:grid-cols-[2fr_1fr] items-start">
            <div>
              <div className="mb-4 inline-flex rounded-full bg-white/15 px-3 py-1 text-sm capitalize">
                {club.category}
              </div>
              <h1 className="text-4xl font-bold mb-4">{club.name}</h1>
              <p className="max-w-3xl text-lg text-blue-100">{club.description}</p>
              {club.tags?.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-6">
                  {club.tags.map((tag) => (
                    <span key={tag} className="rounded-full bg-white/15 px-3 py-1 text-sm">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-white/10 p-6 backdrop-blur-sm">
              <div className="space-y-4 text-sm">
                <div className="flex items-center">
                  <UserGroupIcon className="h-5 w-5 mr-3" />
                  {club.memberCount} members
                </div>
                <div className="flex items-center">
                  <AcademicCapIcon className="h-5 w-5 mr-3" />
                  Admin: {club.adminName}
                </div>
                {club.meetingLocation && (
                  <div className="flex items-center">
                    <MapPinIcon className="h-5 w-5 mr-3" />
                    {club.meetingLocation}
                  </div>
                )}
                {club.meetingSchedule && (
                  <div className="flex items-center">
                    <ClockIcon className="h-5 w-5 mr-3" />
                    {club.meetingSchedule}
                  </div>
                )}
              </div>

              <button
                onClick={handleMembershipAction}
                disabled={actionLoading || !!club.isUserAdmin}
                className={`mt-6 w-full rounded-xl px-4 py-3 font-medium transition-colors ${
                  club.isUserAdmin
                    ? 'bg-white/20 text-white/80 cursor-not-allowed'
                    : club.isUserMember
                      ? 'border border-white/40 text-white hover:bg-white/10'
                      : 'bg-white text-[#253B5B] hover:bg-blue-50'
                }`}
              >
                {club.isUserAdmin
                  ? 'You are the admin'
                  : actionLoading
                    ? 'Please wait...'
                    : club.isUserMember
                      ? 'Leave Club'
                      : 'Join Club'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid gap-8 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-8">
          <section className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">About This Club</h2>
            <div className="grid gap-4 sm:grid-cols-2 text-sm text-gray-700">
              <div>
                <div className="font-semibold text-gray-900 mb-1">Department</div>
                <div>{club.department || 'Not specified'}</div>
              </div>
              <div>
                <div className="font-semibold text-gray-900 mb-1">Club Head</div>
                <div>{club.clubHead || club.adminName}</div>
              </div>
              <div>
                <div className="font-semibold text-gray-900 mb-1">Contact Email</div>
                <div>{club.contactEmail || 'Not available'}</div>
              </div>
              <div>
                <div className="font-semibold text-gray-900 mb-1">Status</div>
                <div className="capitalize">{club.status}</div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-900">Club Events</h2>
              <Link href="/events" className="text-sm font-medium text-[#253B5B] hover:text-[#3A5BA0]">
                Browse all events
              </Link>
            </div>

            {club.events.length > 0 ? (
              <div className="space-y-4">
                {club.events.map((event) => (
                  <div key={event._id} className="rounded-xl border border-gray-200 p-4">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">{event.title}</h3>
                          <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium capitalize text-blue-700">
                            {event.category}
                          </span>
                        </div>
                        <div className="space-y-1 text-sm text-gray-600">
                          <div className="flex items-center">
                            <CalendarDaysIcon className="h-4 w-4 mr-2" />
                            {formatDate(event.startDate)}
                          </div>
                          <div className="flex items-center">
                            <MapPinIcon className="h-4 w-4 mr-2" />
                            {event.location}
                          </div>
                          <div>
                            {event.price === 0 ? 'Free entry' : `Rs ${event.price}`} | {event.slotLimit - event.registrationCount} seats left
                          </div>
                        </div>
                      </div>

                      <Link
                        href="/events"
                        className="inline-flex items-center justify-center rounded-lg bg-[#253B5B] px-4 py-2 text-sm font-medium text-white hover:bg-[#3A5BA0]"
                      >
                        Explore Events
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600">No approved events are linked to this club yet.</p>
            )}
          </section>
        </div>

        <aside className="rounded-2xl bg-white p-6 shadow-sm h-fit">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Members</h2>
          {club.members.length > 0 ? (
            <div className="space-y-3">
              {club.members.map((member) => (
                <div key={member._id} className="flex items-center gap-3 rounded-xl border border-gray-100 p-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-purple-400 to-pink-500 text-white font-semibold">
                    {member.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="font-medium text-gray-900 truncate">{member.name}</div>
                    <div className="text-sm text-gray-500 truncate">
                      @{member.username}{member.userType ? ` | ${member.userType}` : ''}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-600">No members to display yet.</p>
          )}
        </aside>
      </div>
    </div>
  );
}
