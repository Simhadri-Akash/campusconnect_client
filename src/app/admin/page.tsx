'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function AdminDashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [stats, setStats] = useState<any>(null);
  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/login');
      } else if (user.userType !== 'admin') {
        router.push('/dashboard');
      } else {
        setReady(true);

        // 🔥 FETCH ADMIN STATS
        const fetchStats = async () => {
          try {
            const token = localStorage.getItem('token');

            const res = await fetch(`${API_BASE_URL}/api/admin/dashboard`, {
              headers: {
                Authorization: `Bearer ${token}`
              }
            });

            const data = await res.json();
            setStats(data.data);
          } catch (error) {
            console.error(error);
          }
        };

        fetchStats();
      }
    }
  }, [user, loading]);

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
        Admin Dashboard
      </h1>
      {/* Stats */}
      {stats && (
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          
          <div className="bg-white p-4 rounded-xl shadow">
            <p className="text-gray-500">Total Users</p>
            <h2 className="text-2xl font-bold">{stats.totalUsers}</h2>
          </div>

          <div className="bg-white p-4 rounded-xl shadow">
            <p className="text-gray-500">Students</p>
            <h2 className="text-2xl font-bold">{stats.totalStudents}</h2>
          </div>

          <div className="bg-white p-4 rounded-xl shadow">
            <p className="text-gray-500">Staff</p>
            <h2 className="text-2xl font-bold">{stats.totalStaff}</h2>
          </div>

          <div className="bg-white p-4 rounded-xl shadow">
            <p className="text-gray-500">Events</p>
            <h2 className="text-2xl font-bold">{stats.totalEvents}</h2>
          </div>

        </div>
      )}
      {/* Admin cards */}
      <div className="grid md:grid-cols-3 gap-6">

        {/* Events */}
        <Link
          href="/admin/events"
          className="bg-white p-6 rounded-xl shadow hover:shadow-xl hover:-translate-y-1 transition-all duration-200"
        >
          <h2 className="text-xl font-semibold text-[#253B5B]">
            Manage Events
          </h2>
          <p className="text-gray-700 mt-2">
            Create, edit and delete events
          </p>
        </Link>

        {/* Clubs */}
        <Link
          href="/admin/clubs"
          className="bg-white p-6 rounded-xl shadow hover:shadow-xl hover:-translate-y-1 transition-all duration-200"
        >
          <h2 className="text-xl font-semibold text-[#253B5B]">
            Manage Clubs
          </h2>
          <p className="text-gray-700 mt-2">
            Control campus clubs
          </p>
        </Link>

        {/* Users */}
        <Link
          href="/admin/users"
          className="bg-white p-6 rounded-xl shadow hover:shadow-xl hover:-translate-y-1 transition-all duration-200"
        >
          <h2 className="text-xl font-semibold text-[#253B5B]">
            Manage Users
          </h2>
          <p className="text-gray-700 mt-2">
            View and control users
          </p>
        </Link>

      </div>
    </div>
  );
}
