'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function StaffRegistrations() {
  const router = useRouter();
  const [events, setEvents] = useState<any[]>([]);

  useEffect(() => {
    fetchMyEvents();
  }, []);

  const fetchMyEvents = async () => {
    const token = localStorage.getItem('token');

    const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/events/staff/registrations`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await res.json();
    setEvents(data.data.events || []);
    console.log(data);
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB] p-8">
      <h1 className="text-3xl font-bold text-[#253B5B] mb-8">
        Registrations
      </h1>

      <div className="bg-white rounded-xl shadow p-4">
        {events.map((event) => (
            <div key={event._id} className="border-b py-4">
                <div className="mb-3 flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-semibold text-[#253B5B]">
                    {event.title}
                    </h2>

                    <p className="text-gray-600 mb-2">
                    Participants: {event.registrationCount}
                    </p>
                  </div>

                  <Link
                    href={`/staff/registrations/${event._id}`}
                    className="rounded-lg bg-[#253B5B] px-4 py-2 text-sm font-medium text-white hover:bg-[#3A5BA0]"
                  >
                    Mark Attendance
                  </Link>
                </div>

                {/* 👇 Show list */}
                {event.participants.map((p: any) => (
                <div key={p._id} className="text-sm text-gray-500 ml-4">
                    • {p.name} ({p.email})
                </div>
                ))}
            </div>
            ))}
      </div>
    </div>
  );
}
