'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

interface Event {
  _id: string;
  title: string;
  category: string;
  location: string;
  startDate: string;
  verificationStatus: string;
}

export default function AdminEvents() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [events, setEvents] = useState<Event[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (!user) router.push('/login');
      else if (user.userType !== 'admin') router.push('/dashboard');
      else {
        setReady(true);
        fetchEvents();
      }
    }
  }, [user, loading]);

  const fetchEvents = async () => {
    try {
      const token = localStorage.getItem('token');

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/admin/events`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();

      if (res.ok) {
        setEvents(data.data);
      }
    } catch {
      toast.error('Failed to fetch events');
    }
  };

  const deleteEvent = async (id: string) => {
    const confirmDelete = confirm('Delete this event?');

    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem('token');

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/events/${id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.ok) {
        toast.success('Event deleted');
        fetchEvents();
      }
    } catch {
      toast.error('Delete failed');
    }
  };
  const approveEvent = async (id: string) => {
    const token = localStorage.getItem('token');
    await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/admin/events/${id}/approve`,
      {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    fetchEvents();
  };

  const rejectEvent = async (id: string) => {
    const token = localStorage.getItem('token');

    await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/admin/events/${id}/reject`,
      {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    fetchEvents();
  };

  // 🔥 FIX: do not return null
  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="p-8 bg-[#F5F7FB] min-h-screen">
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl text-[#253B5B] font-bold">Admin Events</h1>

        <button
          onClick={() => router.push('/admin/events/create')}
          className="bg-[#253B5B] text-white px-4 py-2 rounded"
        >
          + Create Event
        </button>
      </div>

      <div className="bg-white rounded-xl text-[#253B5B] shadow">
        <table className="w-full">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="p-3">Status</th>
              <th className="p-3">Title</th>
              <th className="p-3">Category</th>
              <th className="p-3">Location</th>
              <th className="p-3">Date</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>

          <tbody>
            {events.map((event) => (
              <tr key={event._id} className="border-t">
                <td className="p-3">
                  <span className={`px-2 py-1 rounded text-sm ${
                    event.verificationStatus === 'approved'
                      ? 'bg-green-100 text-green-600'
                      : event.verificationStatus === 'rejected'
                      ? 'bg-red-100 text-red-600'
                      : 'bg-yellow-100 text-yellow-600'
                  }`}>
                    {event.verificationStatus}
                  </span>
                </td>
                <td className="p-3">{event.title}</td>
                <td className="p-3">{event.category}</td>
                <td className="p-3">{event.location}</td>
                <td className="p-3">
                  {new Date(event.startDate).toLocaleDateString()}
                </td>
                <td className="p-3 space-x-2">

                  <button
                    onClick={() =>
                      router.push(`/admin/events/edit/${event._id}`)
                    }
                    className="text-blue-600"
                  >
                    Edit
                  </button>

                  {event.verificationStatus === 'pending' && (
                    <>
                      <button
                        onClick={() => approveEvent(event._id)}
                        className="text-green-600"
                      >
                        Approve
                      </button>

                      <button
                        onClick={() => rejectEvent(event._id)}
                        className="text-red-600"
                      >
                        Reject
                      </button>
                    </>
                  )}

                  <button
                    onClick={() => deleteEvent(event._id)}
                    className="text-red-600"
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
