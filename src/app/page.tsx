'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  AcademicCapIcon,
  UserGroupIcon,
  ShieldCheckIcon,
  GlobeAltIcon
} from '@heroicons/react/24/outline';

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // ✅ check login
  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsLoggedIn(!!token);
  }, []);

  // ✅ logout
  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.href = '/login';
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB]">
      {/* Navigation Bar */}
      

      {/* Hero Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="bg-[#E8EFFF] rounded-3xl p-12">
              <h1 className="text-5xl font-bold text-[#253B5B] mb-6">
                Stay Connected, Stay Involved
              </h1>
              <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                Discover campus events, join clubs, check slot availability, make payments, and receive AI-powered event and club recommendations tailored to your interests. Your gateway to campus life, simplified.
              </p>
              <Link href="/events" className="inline-block bg-[#253B5B] text-white px-8 py-4 rounded-full text-lg font-semibold hover:bg-[#3A5BA0] transition-colors">
                Explore Now
              </Link>
            </div>

            {/* Right Content - Image Collage */}
            <div className="relative h-96 lg:h-full">
              <div className="absolute inset-0 flex items-center justify-center">
                {/* Background shapes */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-200 rounded-full opacity-50"></div>
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-purple-200 rounded-full opacity-50"></div>
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-indigo-200 rounded-full opacity-30"></div>

                {/* Placeholder images - in real implementation, use actual campus photos */}
                <div className="relative z-10 grid grid-cols-2 gap-4">
                   <div className="w-40 h-40 rounded-xl overflow-hidden shadow-lg">
                    <img
                      src="https://res.cloudinary.com/dgu2swfnc/image/upload/v1765436618/education_jnaa3g.jpg"
                      alt="Students"
                      className="w-full h-full object-cover"
                    />
                  </div>
                   {/* Campus */}
                  <div className="w-40 h-40 rounded-xl overflow-hidden shadow-lg">
                    <img
                      src="https://res.cloudinary.com/dgu2swfnc/image/upload/v1772055106/uc-san-diego-washington-monthly_r90xqo.jpg"
                      alt="Campus"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Events */}
                  <div className="w-40 h-40 rounded-xl overflow-hidden shadow-lg">
                    <img
                      src="https://res.cloudinary.com/dgu2swfnc/image/upload/v1772058974/iStock-476949098-1800x700_mvedzi.jpg"
                      alt="Events"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Clubs */}
                  <div className="w-40 h-40 rounded-xl overflow-hidden shadow-lg">
                    <img
                      src="https://res.cloudinary.com/dgu2swfnc/image/upload/v1772055106/uc-san-diego-washington-monthly_r90xqo.jpg"
                      alt="Clubs"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="flex justify-center mb-4">
                  <AcademicCapIcon className="w-12 h-12 text-[#253B5B]" />
                </div>
                <h3 className="font-semibold text-[#253B5B] mb-2">Personalized Recommendations</h3>
                <p className="text-gray-600 text-sm">AI-powered suggestions based on your interests and activities</p>
              </div>
              <div className="text-center">
                <div className="flex justify-center mb-4">
                  <UserGroupIcon className="w-12 h-12 text-[#253B5B]" />
                </div>
                <h3 className="font-semibold text-[#253B5B] mb-2">Discover Clubs & Groups</h3>
                <p className="text-gray-600 text-sm">Find and join communities that match your interests</p>
              </div>
              <div className="text-center">
                <div className="flex justify-center mb-4">
                  <ShieldCheckIcon className="w-12 h-12 text-[#253B5B]" />
                </div>
                <h3 className="font-semibold text-[#253B5B] mb-2">Trustworthy Platform</h3>
                <p className="text-gray-600 text-sm">Secure payments and verified event organizers</p>
              </div>
              <div className="text-center">
                <div className="flex justify-center mb-4">
                  <GlobeAltIcon className="w-12 h-12 text-[#253B5B]" />
                </div>
                <h3 className="font-semibold text-[#253B5B] mb-2">Connect & Collaborate</h3>
                <p className="text-gray-600 text-sm">Network with students who share your passions</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Steps Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-[#253B5B] text-center mb-12">
            Get Connected in 4 Simple Steps
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
            {/* Connecting line */}
            <div className="hidden md:block absolute top-12 left-12 right-12 h-0.5 bg-gray-300 z-0"></div>

            <div className="relative z-10 text-center">
              <div className="w-24 h-24 bg-[#253B5B] text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                1
              </div>
              <h3 className="font-semibold text-[#253B5B] mb-2">Create Your Profile</h3>
              <p className="text-gray-600 text-sm">Tell us about your interests</p>
            </div>

            <div className="relative z-10 text-center">
              <div className="w-24 h-24 bg-[#253B5B] text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                2
              </div>
              <h3 className="font-semibold text-[#253B5B] mb-2">Explore Events & Clubs</h3>
              <p className="text-gray-600 text-sm">Personalized recommendations just for you</p>
            </div>

            <div className="relative z-10 text-center">
              <div className="w-24 h-24 bg-[#253B5B] text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                3
              </div>
              <h3 className="font-semibold text-[#253B5B] mb-2">Connect</h3>
              <p className="text-gray-600 text-sm">Join events and meet people who share your interests</p>
            </div>

            <div className="relative z-10 text-center">
              <div className="w-24 h-24 bg-[#253B5B] text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                4
              </div>
              <h3 className="font-semibold text-[#253B5B] mb-2">Stay Updated</h3>
              <p className="text-gray-600 text-sm">Never miss what's happening on campus</p>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-[#253B5B] text-center mb-12">
            Discover What CampusConnect Can Do for You
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
            {/* Personalized Event Feed */}
            <div className="flex items-center">
              <div>
                <h3 className="text-2xl font-semibold text-[#253B5B] mb-4">Personalized Event Feed</h3>
                <p className="text-gray-600 mb-4">
                  Get event recommendations tailored to your interests. Our AI algorithm learns from your preferences and activities to suggest the most relevant campus events.
                </p>
                <ul className="space-y-2 text-gray-600">
                  <li>• Smart filtering based on your interests</li>
                  <li>• Real-time updates on event availability</li>
                  <li>• Easy registration and payment processing</li>
                </ul>
              </div>
            </div>
            <div className="flex items-center justify-center">
              <div className="w-64 h-64 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-lg flex items-center justify-center">
                <AcademicCapIcon className="w-32 h-32 text-blue-500" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Campus Clubs & Networking */}
            <div className="flex items-center justify-center order-2 lg:order-1">
              <div className="w-64 h-64 bg-gradient-to-br from-purple-100 to-pink-100 rounded-lg flex items-center justify-center">
                <UserGroupIcon className="w-32 h-32 text-purple-500" />
              </div>
            </div>
            <div className="flex items-center order-1 lg:order-2">
              <div>
                <h3 className="text-2xl font-semibold text-[#253B5B] mb-4">Campus Clubs & Networking</h3>
                <p className="text-gray-600 mb-4">
                  Discover and join clubs that match your interests. Connect with like-minded students and expand your campus network.
                </p>
                <ul className="space-y-2 text-gray-600">
                  <li>• Browse clubs by category and interests</li>
                  <li>• Connect with club members directly</li>
                  <li>• Stay updated on club activities</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Your Campus Hub Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="relative">
              <div className="w-full h-64 bg-gradient-to-br from-indigo-200 to-purple-200 rounded-3xl flex items-center justify-center">
                <span className="text-gray-600 text-lg">Student studying illustration</span>
              </div>
            </div>
            <div>
              <h2 className="text-3xl font-bold text-[#253B5B] mb-4">Your Personalized Campus Hub</h2>
              <p className="text-lg text-gray-600 mb-6">
                Stay updated with everything happening on campus. From academic workshops to cultural festivals, never miss an opportunity to engage and grow.
              </p>
              <Link href="/register" className="inline-block bg-[#253B5B] text-white px-8 py-4 rounded-full text-lg font-semibold hover:bg-[#3A5BA0] transition-colors">
                Get Started Now
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-16 bg-gradient-to-r from-[#253B5B] to-[#3A5BA0]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Stay Connected with Your Campus
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Discover Events, Clubs & Networking Opportunities!
          </p>
          <Link href="/events" className="inline-block bg-white text-[#253B5B] px-8 py-4 rounded-full text-lg font-semibold hover:bg-gray-100 transition-colors">
            Explore Now
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Contact Info */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Contact Info</h3>
              <p className="text-gray-300 mb-2">Get notified instantly about campus events and activities</p>
              <div className="flex space-x-4 mt-4">
                {/* Social media icons would go here */}
                <div className="w-8 h-8 bg-gray-700 rounded-full"></div>
                <div className="w-8 h-8 bg-gray-700 rounded-full"></div>
                <div className="w-8 h-8 bg-gray-700 rounded-full"></div>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2">
                <li><Link href="/" className="text-gray-300 hover:text-white">Home</Link></li>
                <li><Link href="/about" className="text-gray-300 hover:text-white">About Us</Link></li>
                <li><Link href="/events" className="text-gray-300 hover:text-white">Explore All</Link></li>
                <li><Link href="/contact" className="text-gray-300 hover:text-white">Contact Us</Link></li>
              </ul>
            </div>

            {/* Support Form */}
            <div>
              <h3 className="text-lg font-semibold mb-4">CampusConnect Support</h3>
              <form className="space-y-2">
                <input
                  type="text"
                  placeholder="Name"
                  className="w-full px-3 py-2 bg-gray-800 rounded-md text-white placeholder-gray-400"
                />
                <input
                  type="email"
                  placeholder="Email"
                  className="w-full px-3 py-2 bg-gray-800 rounded-md text-white placeholder-gray-400"
                />
                <textarea
                  placeholder="Message"
                  rows={3}
                  className="w-full px-3 py-2 bg-gray-800 rounded-md text-white placeholder-gray-400"
                ></textarea>
                <button
                  type="submit"
                  className="w-full bg-[#253B5B] text-white px-4 py-2 rounded-md hover:bg-[#3A5BA0] transition-colors"
                >
                  Submit
                </button>
              </form>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center">
            <p className="text-gray-400">
              © 2024 CampusConnect. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}