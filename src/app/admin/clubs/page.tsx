'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

interface Club {
  _id: string;
  name: string;
  category: string;
  description: string;
  department?: string;
  clubHead?: string;
  clubLogo?: string;
}

export default function AdminClubs() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [clubs, setClubs] = useState<Club[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (!user) router.push('/login');
      else if (user.userType !== 'admin') router.push('/dashboard');
      else {
        setReady(true);
        fetchClubs();
      }
    }
  }, [user, loading]);

  const fetchClubs = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/clubs`
      );

      const data = await res.json();

      if (res.ok) {
        setClubs(data.data.clubs || []);
      }
    } catch {
      toast.error('Failed to fetch clubs');
    }
  };

  const deleteClub = async (id: string) => {
    if (!confirm('Delete this club?')) return;

    try {
      const token = localStorage.getItem('token');

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/clubs/${id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.ok) {
        toast.success('Club deleted');
        fetchClubs();
      }
    } catch {
      toast.error('Delete failed');
    }
  };

  if (!ready) return null;

  return (
    <div className="p-8 bg-[#F5F7FB] min-h-screen">
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl text-[#253B5B] font-bold">Admin Clubs</h1>

        <button
          onClick={() => router.push('/admin/clubs/create')}
          className="bg-[#253B5B] text-white px-4 py-2 rounded"
        >
          + Create Club
        </button>
      </div>

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-[#253B5B]">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="p-3">Name</th>
              <th>Department</th>
              <th>Head</th>
              <th>Category</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {clubs.map((club) => (
              <tr key={club._id} className="border-t">
                <td className="p-3 flex items-center gap-2">
                  {club.clubLogo && (
                    <img
                      src={club.clubLogo}
                      className="w-8 h-8 rounded-full"
                    />
                  )}
                  {club.name}
                </td>

                <td>{club.department || '-'}</td>
                <td>{club.clubHead || '-'}</td>
                <td>{club.category}</td>
                <td className="max-w-sm truncate">
                  {club.description}
                </td>

                <td className="space-x-2">
                  <button
                    onClick={() =>
                      router.push(`/admin/clubs/edit/${club._id}`)
                    }
                    className="text-blue-600"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => deleteClub(club._id)}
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