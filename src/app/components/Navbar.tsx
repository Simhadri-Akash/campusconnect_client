'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  const navLinkClass = (href: string) => {
    const isActive =
      href === '/'
        ? pathname === '/'
        : pathname === href || pathname?.startsWith(`${href}/`);

    return [
      'inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold transition-all duration-200 active:scale-[0.98]',
      isActive
        ? 'bg-[#253B5B] text-white shadow-sm'
        : 'text-slate-600 hover:bg-[#EEF3FF] hover:text-[#253B5B]'
    ].join(' ');
  };

  const actionButtonClass =
    'inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-200 active:scale-[0.98]';

  return (
    <nav className="sticky top-0 z-40 border-b border-[#E7ECF5] bg-white/95 shadow-sm backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-18 items-center justify-between gap-6 py-3">

          {/* Logo */}
          <Link href="/" className="flex items-center">
            <div className="relative">
              <div className="w-8 h-8 bg-[#253B5B] rounded-full absolute -top-1 -left-1"></div>
              <div className="w-8 h-8 bg-[#3A5BA0] rounded-full ml-3"></div>
            </div>
            <span className="ml-4 text-xl font-bold text-[#253B5B]">CampusConnect</span>
          </Link>

          {/* Navigation */}
          <div className="hidden items-center gap-2 md:flex">
            <Link
              href="/"
              className={navLinkClass('/')}
            >
              Home
            </Link>

            <Link
              href="/events"
              className={navLinkClass('/events')}
            >
              Events
            </Link>

            <Link
              href="/clubs"
              className={navLinkClass('/clubs')}
            >
              Clubs
            </Link>
            <Link href="/chat" className={navLinkClass('/chat')}>
              AI Chat
            </Link>

            {/* 🔥 STAFF & ADMIN MENU */}
            {user && (user as any).userType === 'staff' && (
              <Link
                href="/create-event"
                className={navLinkClass('/create-event')}
              >
                Create Event
              </Link>
            )}
            {/* ✅ AUTH UI */}
            {!user ? (
              <>
                <Link
                  href="/login"
                  className={`${actionButtonClass} border border-[#253B5B] text-[#253B5B] hover:bg-gray-50`}
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  className={`${actionButtonClass} bg-[#253B5B] text-white hover:bg-[#3A5BA0]`}
                >
                  Register
                </Link>
              </>
            ) : (
              <>
                {user.userType === 'student' && (
                <Link href="/dashboard" className={navLinkClass('/dashboard')}>Dashboard</Link>
                )}

                {user.userType === 'staff' && (
                <Link href="/staff" className={navLinkClass('/staff')}>Staff Panel</Link>
                )}

                {user.userType === 'admin' && (
                <Link href="/admin" className={navLinkClass('/admin')}>Admin Panel</Link>
                )}
                
                <button
                  onClick={logout}
                  className={`${actionButtonClass} bg-red-500 text-white hover:bg-red-600`}
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
