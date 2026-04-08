'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function CreateEvent() {
  const { user } = useAuth();
  const router = useRouter();

  const [clubs, setClubs] = useState<Array<{ _id: string; name: string }>>([]);

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    location: '',
    startDate: '',
    endDate: '',
    slotLimit: 50,
    price: 0,
    paymentUrl: '',
    paymentInstructions: '',
    clubId: '',
    clubName: '',
  });

  const [loading, setLoading] = useState(false);

  // 🔥 Fetch clubs
  useEffect(() => {
    const fetchClubs = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/clubs`
        );
        const data = await res.json();

        if (res.ok) {
          setClubs(data.data.clubs || []);
        }
      } catch (err) {
        console.log(err);
      }
    };

    fetchClubs();
  }, []);

  if (!user || user.userType !== 'staff') {
    return <div className="p-10">Unauthorized</div>;
  }

  const handleChange = (e: any) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // 🔥 Club selection
  const handleClubChange = (e: any) => {
    const selected = clubs.find(
      (club) => club._id === e.target.value
    );

    setForm({
      ...form,
      clubId: selected?._id || '',
      clubName: selected?.name || '',
    });
  };

  const createEvent = async (e: any) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem('token');

      const formattedForm = {
        ...form,
        isPaid: Number(form.price) > 0,
        startDate: new Date(form.startDate),
        endDate: new Date(form.endDate),
        slotLimit: Number(form.slotLimit),
        price: Number(form.price),
      };

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/events`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(formattedForm),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || 'Error creating event');
        return;
      }

      const aiReview = data.data?.aiReview;
      alert(
        aiReview?.status
          ? `Event saved. AI review status: ${aiReview.status}${aiReview.issues?.length ? `\nIssues: ${aiReview.issues.join(', ')}` : ''}`
          : 'Event created successfully'
      );
      router.push('/staff/events');
    } catch {
      alert('Network error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB] p-8">
      <h1 className="text-2xl font-bold mb-6 text-[#253B5B]">
        Create New Event
      </h1>

      <form
        onSubmit={createEvent}
        className="bg-white p-8 rounded-xl shadow max-w-3xl space-y-4"
      >
        {/* Title */}
        <input
          name="title"
          placeholder="Event title"
          className="w-full border p-2 rounded"
          onChange={handleChange}
          required
        />

        {/* Description */}
        <textarea
          name="description"
          placeholder="Event description"
          className="w-full border p-2 rounded"
          onChange={handleChange}
          required
        />

        {/* Category */}
        <select
          name="category"
          className="w-full border p-2 rounded"
          onChange={handleChange}
          required
        >
          <option value="">Select category</option>
          <option value="tech">Tech</option>
          <option value="sports">Sports</option>
          <option value="cultural">Cultural</option>
          <option value="workshop">Workshop</option>
          <option value="career">Career</option>
        </select>

        {/* 🔥 Club dropdown */}
        <select
          className="w-full border p-2 rounded"
          onChange={handleClubChange}
        >
          <option value="">Select Club (optional)</option>
          {clubs.map((club: any) => (
            <option key={club._id} value={club._id}>
              {club.name}
            </option>
          ))}
        </select>

        {/* Location */}
        <input
          name="location"
          placeholder="Event location"
          className="w-full border p-2 rounded"
          onChange={handleChange}
          required
        />

        {/* Dates */}
        <div className="grid grid-cols-2 gap-4">
          <input
            type="datetime-local"
            name="startDate"
            className="border p-2 rounded"
            onChange={handleChange}
            required
          />
          <input
            type="datetime-local"
            name="endDate"
            className="border p-2 rounded"
            onChange={handleChange}
            required
          />
        </div>

        {/* Seats */}
        <input
          type="number"
          name="slotLimit"
          placeholder="Seats"
          className="w-full border p-2 rounded"
          onChange={handleChange}
        />

        {/* Price */}
        <input
          type="number"
          name="price"
          placeholder="Price (0 for free)"
          className="w-full border p-2 rounded"
          onChange={handleChange}
        />

        {Number(form.price) > 0 && (
          <>
            <input
              name="paymentUrl"
              placeholder="RuPay payment URL"
              className="w-full border p-2 rounded"
              onChange={handleChange}
              required
            />

            <textarea
              name="paymentInstructions"
              placeholder="Optional payment instructions for students"
              className="w-full border p-2 rounded"
              onChange={handleChange}
            />
          </>
        )}

        {/* Submit */}
        <button
          disabled={loading}
          className="bg-[#253B5B] text-white px-6 py-2 rounded"
        >
          {loading ? 'Creating...' : 'Create Event'}
        </button>
      </form>
    </div>
  );
}
