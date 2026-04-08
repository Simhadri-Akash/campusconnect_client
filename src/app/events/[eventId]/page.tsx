'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeftIcon,
  CalendarIcon,
  CurrencyRupeeIcon,
  MapPinIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { startRazorpayCheckout } from '@/lib/razorpayCheckout';

interface EventDetails {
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
  eventImage?: string | null;
  availableSlots: number;
  isUserRegistered?: boolean;
  isRegistrationOpen?: boolean;
  paymentUrl?: string | null;
  paymentInstructions?: string | null;
  clubName?: string | null;
  requirements?: string[];
}

const formatDate = (dateString: string) =>
  new Date(dateString).toLocaleString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

export default function EventDetailsPage() {
  const params = useParams<{ eventId: string }>();
  const router = useRouter();
  const eventId = params?.eventId;

  const [event, setEvent] = useState<EventDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);

  useEffect(() => {
    if (eventId) {
      fetchEvent();
    }
  }, [eventId]);

  const fetchEvent = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Failed to load event details');
      }

      setEvent(result.data.event);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to load event details');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!event) return;

    const token = localStorage.getItem('token');
    if (!token) {
      const shouldLogin = window.confirm('You need to login to register for this event. Do you want to go to the login page now?');
      if (shouldLogin) {
        router.push('/login');
      }
      return;
    }

    if (!event.isRegistrationOpen) {
      window.alert('Registration is currently closed for this event.');
      return;
    }

    try {
      setRegistering(true);

      if (event.price > 0) {
        await startRazorpayCheckout({
          eventId: event._id,
          amount: event.price,
          title: event.title,
          onSuccess: async (message) => {
            window.alert(message || 'Payment confirmed and registration completed');
            toast.success(message || 'Payment confirmed and registration completed');
            await fetchEvent();
          }
        });
        return;
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/events/${event._id}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });

      const result = await response.json();

      if (!response.ok) {
        window.alert(result.error || 'Registration failed');
        return;
      }

      window.alert(result.message || 'Successfully registered for the event');
      toast.success(result.message || 'Successfully registered for the event');
      await fetchEvent();
    } catch {
      window.alert('Registration failed. Please try again.');
    } finally {
      setRegistering(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F7FB] flex items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-[#253B5B]"></div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-[#F5F7FB] flex items-center justify-center px-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-3">Event not found</h1>
          <p className="text-gray-600 mb-6">The event you opened is not available right now.</p>
          <Link
            href="/events"
            className="inline-flex items-center rounded-lg bg-[#253B5B] px-4 py-2 text-white hover:bg-[#3A5BA0]"
          >
            <ArrowLeftIcon className="h-4 w-4 mr-2" />
            Back to Events
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F7FB]">
      <div className="bg-gradient-to-r from-[#253B5B] to-[#3A5BA0] text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Link href="/events" className="inline-flex items-center text-blue-100 hover:text-white mb-6">
            <ArrowLeftIcon className="h-4 w-4 mr-2" />
            Back to Events
          </Link>

          <div className="grid gap-8 lg:grid-cols-[2fr_1fr] items-start">
            <div>
              <div className="mb-4 inline-flex rounded-full bg-white/15 px-3 py-1 text-sm capitalize">
                {event.category}
              </div>
              <h1 className="text-4xl font-bold mb-4">{event.title}</h1>
              <p className="max-w-3xl text-lg text-blue-100">{event.description}</p>
              {event.tags?.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-6">
                  {event.tags.map((tag) => (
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
                  <CalendarIcon className="h-5 w-5 mr-3" />
                  {formatDate(event.startDate)}
                </div>
                <div className="flex items-center">
                  <MapPinIcon className="h-5 w-5 mr-3" />
                  {event.location}
                </div>
                <div className="flex items-center">
                  <UserGroupIcon className="h-5 w-5 mr-3" />
                  {event.registrationCount}/{event.slotLimit} registered
                </div>
                <div className="flex items-center">
                  <CurrencyRupeeIcon className="h-5 w-5 mr-3" />
                  {event.price === 0 ? 'Free' : `₹${event.price}`}
                </div>
              </div>

              <button
                onClick={handleRegister}
                disabled={registering || !!event.isUserRegistered || !event.isRegistrationOpen}
                className={`mt-6 w-full rounded-xl px-4 py-3 font-medium transition-colors ${
                  event.isUserRegistered
                    ? 'bg-white/20 text-white/80 cursor-not-allowed'
                    : !event.isRegistrationOpen
                      ? 'bg-white/20 text-white/80 cursor-not-allowed'
                      : 'bg-white text-[#253B5B] hover:bg-blue-50'
                }`}
              >
                {event.isUserRegistered
                  ? 'Already Registered'
                  : !event.isRegistrationOpen
                    ? 'Registration Closed'
                    : registering
                      ? 'Registering...'
                      : event.price > 0
                        ? 'Pay & Register'
                        : 'Register Now'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid gap-8 lg:grid-cols-[2fr_1fr]">
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Event Details</h2>
          <div className="grid gap-4 sm:grid-cols-2 text-sm text-gray-700 mb-6">
            <div>
              <div className="font-semibold text-gray-900 mb-1">Starts</div>
              <div>{formatDate(event.startDate)}</div>
            </div>
            <div>
              <div className="font-semibold text-gray-900 mb-1">Ends</div>
              <div>{formatDate(event.endDate)}</div>
            </div>
            <div>
              <div className="font-semibold text-gray-900 mb-1">Organizer</div>
              <div>{event.organizerName}</div>
            </div>
            <div>
              <div className="font-semibold text-gray-900 mb-1">Club</div>
              <div>{event.clubName || 'Independent event'}</div>
            </div>
          </div>

          {event.requirements && event.requirements.length > 0 && (
            <>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Requirements</h3>
              <ul className="space-y-2 text-gray-700">
                {event.requirements.map((requirement, index) => (
                  <li key={`${requirement}-${index}`} className="rounded-lg bg-gray-50 px-3 py-2">
                    {requirement}
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <aside className="rounded-2xl bg-white p-6 shadow-sm h-fit">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Registration Info</h2>
          <div className="space-y-3 text-sm text-gray-700">
            <div>
              <span className="font-semibold text-gray-900">Availability:</span> {event.availableSlots} seats left
            </div>
            <div>
              <span className="font-semibold text-gray-900">Status:</span> <span className="capitalize">{event.status}</span>
            </div>
            <div>
              <span className="font-semibold text-gray-900">Registration:</span> {event.isRegistrationOpen ? 'Open' : 'Closed'}
            </div>
            {event.price > 0 && event.paymentInstructions && (
              <div className="rounded-lg bg-blue-50 p-3 text-[#253B5B]">
                <span className="font-semibold">Payment:</span> {event.paymentInstructions}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
