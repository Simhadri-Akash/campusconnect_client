'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function StaffDashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/login');
      } else if (user.userType !== 'staff') {
        router.push('/dashboard');
      } else {
        setReady(true);
      }
    }
  }, [user, loading, router]);

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F7FB] p-8">
      <h1 className="text-3xl font-bold text-[#253B5B] mb-8">
        Staff Panel
      </h1>

      <div className="grid md:grid-cols-3 gap-6">
        <Link
          href="/staff/events/create"
          className="bg-white p-6 rounded-xl shadow hover:shadow-lg"
        >
          <h2 className="text-xl text-[#253B5B] font-semibold">Create Event</h2>
          <p className="text-gray-500 mt-2">
            Organize new campus events
          </p>
        </Link>

        <Link
          href="/staff/events"
          className="bg-white p-6 rounded-xl shadow hover:shadow-lg"
        >
          <h2 className="text-xl text-[#253B5B] font-semibold">My Events</h2>
          <p className="text-gray-500 mt-2">
            Edit and manage your events
          </p>
        </Link>

        <Link
          href="/staff/registrations"
          className="bg-white p-6 rounded-xl shadow hover:shadow-lg"
        >
          <h2 className="text-xl text-[#253B5B] font-semibold">Registrations</h2>
          <p className="text-gray-500 mt-2">
            View participants
          </p>
        </Link>
      </div>
    </div>
  );
}