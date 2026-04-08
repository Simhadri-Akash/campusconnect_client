'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

export default function StaffEvents() {
  const { user } = useAuth();
  const router = useRouter();
  const [events, setEvents] = useState([]);

  useEffect(() => {
    if (!user || user.userType !== 'staff') {
      router.push('/');
    } else {
      fetchEvents();
    }
  }, [user]);

  const fetchEvents = async () => {
    const token = localStorage.getItem('token');

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/events`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await res.json();

    // ✅ FIX: backend returns { data: { events: [] } }
    setEvents(data.data?.events || []);
  };
  const deleteEvent = async (id: string) => {
  const token = localStorage.getItem('token');
    await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/events/${id}`,
        {
            method: 'DELETE',
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );
    fetchEvents();
  };
  return (
    <div className="p-8 bg-[#F5F7FB] text-gray-800 min-h-screen">
      <h1 className="text-2xl font-bold mb-6">Manage Events</h1>

      <button
        onClick={() => router.push('/staff/events/create')}
        className="mb-6 bg-[#253B5B] text-white px-4 py-2 rounded"
      >
        + Create Event
      </button>

      <div className="bg-white rounded-xl shadow text-gray-800">
        <table className="w-full">
          <thead>
            <tr className="border-b text-gray-800">
              <th className="p-3">Category</th>
              <th className="p-3">Location</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <thead>
            <tr className="border-b bg-gray-50">
              <th className="p-3 text-left text-gray-800">Title</th>
              <th className="p-3 text-left text-gray-800">Category</th>
              <th className="p-3 text-left text-gray-800">AI Status</th>
              <th className="p-3 text-left text-gray-800">Location</th>
              <th className="p-3 text-left text-gray-800">Actions</th>
            </tr>
          </thead>

          <tbody>
            {events.map((event: any) => (
              <tr key={event._id} className="border-b hover:bg-gray-50">
                <td className="p-3 text-gray-800">{event.title}</td>
                <td className="p-3 text-gray-800">{event.category}</td>
                <td className="p-3">
                  <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                    event.verificationStatus === 'approved'
                      ? 'bg-green-100 text-green-700'
                      : event.verificationStatus === 'rejected'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {event.verificationStatus || 'pending'}
                  </span>
                </td>
                <td className="p-3 text-gray-800">{event.location}</td>
                <td className="p-3 space-x-2">
                  <button
                    onClick={() =>
                      router.push(`/staff/events/edit/${event._id}`)
                    }
                    className="text-blue-600 font-medium"
                  >
                    Edit
                  </button>

                  <button
                    className="text-red-600 font-medium"
                    onClick={() => deleteEvent(event._id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
