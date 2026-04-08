'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
export default function CreateClub() {
  const router = useRouter();
    const { user } = useAuth();
  const [form, setForm] = useState({
    name: '',
    description: '',
    category: '',
    department: '',
    clubHead: '',
    clubLogo: '',
  });

  const handleSubmit = async (e: any) => {
  e.preventDefault();

  try {
    const token = localStorage.getItem('token');

    if (!user) {
      toast.error('Login required');
      return;
    }

    // 🔥 match backend schema
    const payload = {
      name: form.name,
      description: form.description,
      category: form.category,

      // 🔥 backend required
      adminId: user.id,
      adminName: user.email,

      clubLogo: form.clubLogo,

      // optional extra (safe)
      department: form.department,
      clubHead: form.clubHead
    };

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/clubs`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      }
    );

    if (res.ok) {
      toast.success('Club created');
      router.push('/admin/clubs');
    } else {
      const data = await res.json();
      toast.error(data.error || 'Failed');
    }
  } catch {
    toast.error('Network error');
  }
};

  return (
    <div className="min-h-screen bg-[#F5F7FB] p-8 text-black">
      <div className="max-w-xl bg-white p-6 rounded-xl shadow">
        <h1 className="text-xl font-bold mb-4 text-[#253B5B]">
          Create Club
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Club Name */}
          <input
            placeholder="Club Name"
            className="border p-2 w-full rounded"
            onChange={(e) =>
              setForm({ ...form, name: e.target.value })
            }
          />

          {/* Department Dropdown */}
          <select
            className="border p-2 w-full rounded"
            onChange={(e) =>
              setForm({ ...form, department: e.target.value })
            }
          >
            <option value="">Select Department</option>
            <option value="CSE">CSE</option>
            <option value="ECE">ECE</option>
            <option value="IT">IT</option>
            <option value="Sports">Sports</option>
            <option value="Pharmacy">Pharmacy</option>
            <option value="Arts">Arts</option>
            <option value="Others">Others</option>
          </select>

          {/* Category Dropdown (existing schema) */}
          <select
            className="border p-2 w-full rounded"
            onChange={(e) =>
              setForm({ ...form, category: e.target.value })
            }
          >
            <option value="">Select Category</option>
            <option value="tech">Tech</option>
            <option value="sports">Sports</option>
            <option value="cultural">Cultural</option>
            <option value="academic">Academic</option>
            <option value="arts">Arts</option>
            <option value="social">Social</option>
            <option value="volunteer">Volunteer</option>
            <option value="professional">Professional</option>
          </select>

          {/* Head of Club */}
          <input
            placeholder="Head of the Club"
            className="border p-2 w-full rounded"
            onChange={(e) =>
              setForm({ ...form, clubHead: e.target.value })
            }
          />

          {/* Logo URL */}
          <input
            placeholder="Club Logo URL"
            className="border p-2 w-full rounded"
            onChange={(e) =>
              setForm({ ...form, clubLogo: e.target.value })
            }
          />

          {/* Description */}
          <textarea
            placeholder="Description"
            className="border p-2 w-full rounded"
            onChange={(e) =>
              setForm({ ...form, description: e.target.value })
            }
          />

          <button className="bg-[#253B5B] text-white px-4 py-2 rounded">
            Create Club
          </button>
        </form>
      </div>
    </div>
  );
}