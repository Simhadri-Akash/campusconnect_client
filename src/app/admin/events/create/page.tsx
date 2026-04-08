'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import toast from 'react-hot-toast';

export default function CreateEvent() {
  const router = useRouter();

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'tech',
    location: '',
    startDate: '',
    endDate: '',
    slotLimit: 100,
  });

  const submit = async () => {
    try {
      const token = localStorage.getItem('token');

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/events`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(form),
        }
      );

      if (res.ok) {
        toast.success('Event created');
        router.push('/admin/events');
      }
    } catch {
      toast.error('Failed');
    }
  };

  return (
    <div className="p-10">
      <h1 className="text-2xl mb-6 font-bold">Create Event</h1>

      <div className="space-y-4 max-w-lg">
        <input
          placeholder="Title"
          className="w-full border p-2"
          onChange={(e) =>
            setForm({ ...form, title: e.target.value })
          }
        />

        <textarea
          placeholder="Description"
          className="w-full border p-2"
          onChange={(e) =>
            setForm({ ...form, description: e.target.value })
          }
        />

        <input
          type="date"
          className="w-full border p-2"
          onChange={(e) =>
            setForm({ ...form, startDate: e.target.value })
          }
        />

        <input
          type="date"
          className="w-full border p-2"
          onChange={(e) =>
            setForm({ ...form, endDate: e.target.value })
          }
        />

        <button
          onClick={submit}
          className="bg-[#253B5B] text-white px-6 py-2 rounded"
        >
          Create
        </button>
      </div>
    </div>
  );
}