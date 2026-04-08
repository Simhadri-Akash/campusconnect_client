'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import toast from 'react-hot-toast';

interface Participant {
  _id: string;
  name: string;
  email: string;
  hasAttended?: boolean;
}

export default function EventParticipants() {
  const { eventId } = useParams();
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [title, setTitle] = useState('');
  const [selectedAttendees, setSelectedAttendees] = useState<string[]>([]);
  const [creditsConfigured, setCreditsConfigured] = useState(false);
  const [creditType, setCreditType] = useState('');
  const [creditValue, setCreditValue] = useState(0);
  const [eventStatus, setEventStatus] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchParticipants();
  }, []);

  const fetchParticipants = async () => {
    const token = localStorage.getItem('token');

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/participants`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await res.json();

    if (res.ok) {
      const nextParticipants = data.data.participants || [];
      setParticipants(nextParticipants);
      setSelectedAttendees(
        nextParticipants.filter((participant: Participant) => participant.hasAttended).map((participant: Participant) => participant._id)
      );
      setTitle(data.data.eventTitle);
      setCreditsConfigured(Boolean(data.data.creditsConfigured));
      setCreditType(data.data.creditType || '');
      setCreditValue(data.data.creditValue || 0);
      setEventStatus(data.data.eventStatus || '');
    }
  };

  const toggleAttendance = (userId: string) => {
    setSelectedAttendees((current) =>
      current.includes(userId)
        ? current.filter((id) => id !== userId)
        : [...current, userId]
    );
  };

  const saveAttendance = async () => {
    try {
      setSaving(true);
      const token = localStorage.getItem('token');
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/attendance`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ attendedUserIds: selectedAttendees })
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to save attendance');
      }

      toast.success('Attendance saved');
      await fetchParticipants();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save attendance');
    } finally {
      setSaving(false);
    }
  };

  const completeEvent = async () => {
    try {
      setSaving(true);
      const token = localStorage.getItem('token');
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/complete`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to complete event');
      }

      toast.success(data.message || 'Event completed');
      await fetchParticipants();
    } catch (error: any) {
      toast.error(error.message || 'Failed to complete event');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB] p-8">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#253B5B]">{title} - Participants</h1>
          <p className="mt-2 text-sm text-slate-600">
            Mark who actually attended the event. Credits are awarded only to marked attendees when the event is completed.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={saveAttendance}
            disabled={saving || eventStatus === 'completed'}
            className="rounded-xl border border-[#253B5B] px-4 py-2 text-sm font-semibold text-[#253B5B] transition-all duration-200 hover:bg-[#EEF3FF] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Save Attendance
          </button>
          <button
            onClick={completeEvent}
            disabled={saving || eventStatus === 'completed'}
            className="rounded-xl bg-[#253B5B] px-4 py-2 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#3A5BA0] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {eventStatus === 'completed' ? 'Event Completed' : 'Complete Event'}
          </button>
        </div>
      </div>

      {creditsConfigured && (
        <div className="mb-6 rounded-2xl border border-[#D9E6FF] bg-white p-4 shadow-sm">
          <p className="text-sm font-medium text-slate-700">
            Credit rule: <span className="font-semibold text-[#253B5B]">{creditValue} {creditType}</span> credit{creditValue > 1 ? 's' : ''} per attendee
          </p>
        </div>
      )}

      <div className="rounded-2xl bg-white p-4 shadow-sm">
        {participants.length === 0 ? (
          <p className="text-gray-500">No participants yet</p>
        ) : (
          <div className="space-y-3">
            {participants.map((user) => {
              const checked = selectedAttendees.includes(user._id);

              return (
                <label
                  key={user._id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 transition-colors hover:bg-slate-50"
                >
                  <div>
                    <p className="font-semibold text-[#253B5B]">{user.name}</p>
                    <p className="text-sm text-gray-600">{user.email}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${checked ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>
                      {checked ? 'Attended' : 'Absent'}
                    </span>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAttendance(user._id)}
                      disabled={eventStatus === 'completed'}
                      className="h-5 w-5"
                    />
                  </div>
                </label>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
