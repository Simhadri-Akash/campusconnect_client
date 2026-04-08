'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

export default function CreateEvent() {
  const { user } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'tech',
    location: '',
    startDate: '',
    endDate: '',
    slotLimit: 100,
    price: 0,

    // 🔥 NEW FIELDS
    creditType: '',
    isPaid: false,
    paymentUrl: '',
    paymentInstructions: '',
    isTeamEvent: false,
    teamSize: 1
  });

  useEffect(() => {
    if (!user || user.userType !== 'staff') {
      router.push('/');
    }
  }, [user]);

  const handleChange = (e: any) => {
    const { name, value, type, checked } = e.target;

    setForm({
      ...form,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const createEvent = async (e: any) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem('token');

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/events`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(form)
        }
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || 'Failed to create event');
        return;
      }

      toast.success(
        'Event submitted for AI verification 🚀'
      );

      setTimeout(() => {
        router.push('/staff');
      }, 2000);

    } catch {
      toast.error('Network error');
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB] flex justify-center p-8">
      <form
        onSubmit={createEvent}
        className="bg-white p-8 rounded-xl shadow w-full max-w-2xl"
      >
        <h1 className="text-2xl font-bold mb-6 text-[#253B5B]">
          Create Event
        </h1>

        {/* BASIC */}
        <input name="title" placeholder="Event Title"
          className="w-full border p-3 rounded mb-4"
          onChange={handleChange}
        />

        <textarea name="description" placeholder="Description"
          className="w-full border p-3 rounded mb-4"
          onChange={handleChange}
        />

        <select name="category"
          className="w-full border p-3 rounded mb-4"
          onChange={handleChange}
        >
          <option value="tech">Tech</option>
          <option value="sports">Sports</option>
          <option value="cultural">Cultural</option>
          <option value="workshop">Workshop</option>
          <option value="academic">Academic</option>
        </select>

        {/* 🔥 CREDIT TYPE */}
        <select
          name="creditType"
          className="w-full border p-3 rounded mb-4"
          onChange={handleChange}
        >
          <option value="">Select Credit Type</option>
          <option value="experimental elective">Experimental Elective</option>
          <option value="universal elective">Universal Elective</option>
          <option value="core">Core</option>
          <option value="group1">Group 1</option>
          <option value="group2">Group 2</option>
          <option value="group3">Group 3</option>
        </select>

        <input name="location" placeholder="Location"
          className="w-full border p-3 rounded mb-4"
          onChange={handleChange}
        />

        <input type="datetime-local" name="startDate"
          className="w-full border p-3 rounded mb-4"
          onChange={handleChange}
        />

        <input type="datetime-local" name="endDate"
          className="w-full border p-3 rounded mb-4"
          onChange={handleChange}
        />

        <input type="number" name="slotLimit"
          placeholder="Slots"
          className="w-full border p-3 rounded mb-4"
          onChange={handleChange}
        />

        {/* 🔥 PAID EVENT */}
        <label className="flex items-center mb-2">
          <input type="checkbox" name="isPaid" onChange={handleChange} />
          <span className="ml-2">Paid Event</span>
        </label>

        {form.isPaid && (
          <>
            <input
              type="number"
              name="price"
              placeholder="Price"
              className="w-full border p-3 rounded mb-4"
              onChange={handleChange}
            />

            <input
              name="paymentUrl"
              placeholder="RuPay payment URL"
              className="w-full border p-3 rounded mb-4"
              onChange={handleChange}
            />

            <textarea
              name="paymentInstructions"
              placeholder="Optional payment instructions"
              className="w-full border p-3 rounded mb-4"
              onChange={handleChange}
            />
          </>
        )}

        {/* 🔥 TEAM EVENT */}
        <label className="flex items-center mb-2">
          <input type="checkbox" name="isTeamEvent" onChange={handleChange} />
          <span className="ml-2">Team Event</span>
        </label>

        {form.isTeamEvent && (
          <input
            type="number"
            name="teamSize"
            placeholder="Team size"
            className="w-full border p-3 rounded mb-4"
            onChange={handleChange}
          />
        )}

        <button className="w-full bg-[#253B5B] text-white p-3 rounded">
          Submit for AI Review
        </button>
      </form>
    </div>
  );
}
