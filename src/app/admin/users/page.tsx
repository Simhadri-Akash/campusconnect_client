'use client';

import { useEffect, useState } from 'react';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    const token = localStorage.getItem('token');

    const res = await fetch(`${API_BASE_URL}/api/admin/users`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const data = await res.json();
    setUsers(data.data || []);
  };

  const deleteUser = async (id: string) => {
    const token = localStorage.getItem('token');

    await fetch(`${API_BASE_URL}/api/admin/users/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    // Refresh list
    fetchUsers();
  };
  const filteredUsers = (users || []).filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === 'all' || user.userType === filter;

    return matchesSearch && matchesFilter;
  });
  return (
  <div className="min-h-screen bg-[#F5F7FB] p-8">
    
    <h1 className="text-3xl font-bold text-[#253B5B] mb-8">
      Manage Users
    </h1>

    <div className="bg-white rounded-xl shadow overflow-hidden">
      <div className="flex gap-4 mb-6">
        {/* Search */}
        <input
          type="text"
          placeholder="Search users..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border p-2 rounded w-full"
        />
        {/* Filter */}
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border p-2 rounded"
        >
          <option value="all">All</option>
          <option value="student">Student</option>
          <option value="staff">Staff</option>
          <option value="admin">Admin</option>
        </select>
      </div>
      <table className="w-full">
        
        <thead className="bg-gray-100 text-[#253B5B]">
          <tr>
            <th className="p-4 text-left">Name</th>
            <th className="p-4 text-left">Email</th>
            <th className="p-4 text-left">Role</th>
            <th className="p-4 text-left">Action</th>
          </tr>
        </thead>

        <tbody>
          {filteredUsers.map((user) => (
            <tr key={user._id} className="border-t hover:bg-gray-50">
              
              <td className="p-4 text-[#253B5B] font-medium">{user.name}</td>
              <td className="p-4 text-gray-700">{user.email}</td>
              <td className="p-4 text-gray-600 capitalize">{user.userType}</td>

              <td className="p-4">
                {user.userType !== 'admin' ? (
                  <button
                    onClick={() => deleteUser(user._id)}
                    className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
                  >
                    Delete
                  </button>
                ) : (
                  <span className="text-gray-400 italic">Protected</span>
                )}
              </td>

            </tr>
          ))}
        </tbody>

      </table>

    </div>
  </div>
);
}
