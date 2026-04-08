'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

// Form validation schema
const registerSchema = z.object({
  username: z.string()
    .min(3, 'Username must be at least 3 characters')
    .max(50, 'Username cannot exceed 50 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
      'Password must contain at least 1 uppercase, 1 lowercase, 1 number, and 1 special character'),
  confirmPassword: z.string(),
  name: z.string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name cannot exceed 100 characters')
    .regex(/^[a-zA-Z\s]+$/, 'Name can only contain letters and spaces'),
  collegeName: z.string()
    .min(2, 'College name is required')
    .max(200, 'College name cannot exceed 200 characters'),
  userType: z.enum(['student', 'staff']),
  state: z.string().optional(),
  city: z.string().optional(),

}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type RegisterFormData = z.infer<typeof registerSchema>;

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
     // 🔥 IMPORTANT
      userType: "student", 
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);
    
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/auth/register`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        }
      );


      const result = await response.json();

      if (!response.ok) {
        if (result.details) {
          // Handle validation errors
          result.details.forEach((error: any) => {
            setError(error.field as keyof RegisterFormData, {
              message: error.message
            });
          });
        } else {
          console.log(result);
          toast.error(result.error || JSON.stringify(result));
        }
        return;
      }

      toast.success('Registration successful! Please check your email for verification.');

      // Redirect to verification page
      setTimeout(() => {
        router.push(`/verify-otp?email=${data.email}`);
      }, 2000);

    } catch (error) {
      toast.error('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    // TODO: Implement Google OAuth
    toast.error('Google OAuth coming soon!');
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB]">


      {/* Registration Form */}
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">

            {/* Left Side - Form */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h2 className="text-3xl font-bold text-[#253B5B] mb-6 text-center">
                Create Your New Account
              </h2>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {/* Username */}
                <div>
                  <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                    Username
                  </label>
                  <input
                    id="username"
                    type="text"
                    {...register('username')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#253B5B] focus:border-transparent"
                    placeholder="johndoe123"
                  />
                  {errors.username && (
                    <p className="mt-1 text-sm text-red-600">{errors.username.message}</p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    {...register('email')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#253B5B] focus:border-transparent"
                    placeholder="you@college.edu"
                  />
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                  )}
                </div>

                {/* Password */}
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      {...register('password')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#253B5B] focus:border-transparent pr-10"
                      placeholder="Enter strong password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 px-3 flex items-center"
                    >
                      {showPassword ? (
                        <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                      ) : (
                        <EyeIcon className="h-5 w-5 text-gray-400" />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
                  )}
                </div>

                {/* Confirm Password */}
                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      id="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      {...register('confirmPassword')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#253B5B] focus:border-transparent pr-10"
                      placeholder="Confirm your password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute inset-y-0 right-0 px-3 flex items-center"
                    >
                      {showConfirmPassword ? (
                        <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                      ) : (
                        <EyeIcon className="h-5 w-5 text-gray-400" />
                      )}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="mt-1 text-sm text-red-600">{errors.confirmPassword.message}</p>
                  )}
                </div>

                {/* Full Name */}
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name
                  </label>
                  <input
                    id="name"
                    type="text"
                    {...register('name')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#253B5B] focus:border-transparent"
                    placeholder="John Doe"
                  />
                  {errors.name && (
                    <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                  )}
                </div>

                {/* College Name */}
                <div>
                  <label htmlFor="collegeName" className="block text-sm font-medium text-gray-700 mb-1">
                    College Name
                  </label>
                  <input
                    id="collegeName"
                    type="text"
                    {...register('collegeName')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#253B5B] focus:border-transparent"
                    placeholder="Your College Name"
                  />
                  {errors.collegeName && (
                    <p className="mt-1 text-sm text-red-600">{errors.collegeName.message}</p>
                  )}
                </div>

                {/* User Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    User Type
                  </label>
                  <div className="flex space-x-4">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        {...register('userType')}
                        value="student"
                        defaultChecked
                        className="mr-2"
                      />
                      <span className="text-sm">Student</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        {...register('userType')}
                        value="staff"
                        className="mr-2"
                      />
                      <span className="text-sm">Staff</span>
                    </label>
                  
                  </div>
                  {errors.userType && (
                    <p className="mt-1 text-sm text-red-600">{errors.userType.message}</p>
                  )}
                </div>

                {/* State and City */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-1">
                      State
                    </label>
                    <select
                      id="state"
                      {...register('state')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#253B5B] focus:border-transparent"
                    >
                      <option value="">Select State</option>
                      <option value="Andhra Pradesh">Andhra Pradesh</option>
                      <option value="Arunachal Pradesh">Arunachal Pradesh</option>
                      <option value="Assam">Assam</option>
                      <option value="Bihar">Bihar</option>
                      <option value="Gujarat">Gujarat</option>
                      <option value="Karnataka">Karnataka</option>
                      <option value="Kerala">Kerala</option>
                      <option value="Maharashtra">Maharashtra</option>
                      <option value="Tamil Nadu">Tamil Nadu</option>
                      <option value="Uttar Pradesh">Uttar Pradesh</option>
                      <option value="West Bengal">West Bengal</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
                      City
                    </label>
                    <input
                      id="city"
                      type="text"
                      {...register('city')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#253B5B] focus:border-transparent"
                      placeholder="Your City"
                    />
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-[#253B5B] text-white py-3 rounded-md font-semibold hover:bg-[#3A5BA0] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Creating Account...' : 'Create Account'}
                </button>

                {/* Divider */}
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">or</span>
                  </div>
                </div>

                {/* Google OAuth Button */}
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  className="w-full border border-gray-300 text-gray-700 py-3 rounded-md font-medium hover:bg-gray-50 transition-colors flex items-center justify-center"
                >
                  <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Sign up with your Google account
                </button>
              </form>
            </div>

            {/* Right Side - Promotional Content */}
            <div className="hidden lg:block">
              <div className="text-center">
                <h2 className="text-4xl font-bold text-[#253B5B] mb-6">
                  Join CampusConnect!
                </h2>
                <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                  Discover events & clubs, connect with classmates, grow your network, and make the most of campus life.
                </p>

                {/* Student Images Collage */}
                <div className="relative h-96 flex items-center justify-center">
                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-2">
                      <div className="w-24 h-32 bg-gray-300 rounded-lg">
                         <img
                        src="https://res.cloudinary.com/YOUR_CLOUD/image/upload/vXXXX/events.jpg"
                        className="w-full h-32 object-cover"
                        alt="Events"
                      />
                      </div>
                      <div className="w-24 h-24 bg-gray-300 rounded-lg">
                        <img
                        src="https://res.cloudinary.com/YOUR_CLOUD/image/upload/vXXXX/events.jpg"
                        className="w-full h-32 object-cover"
                        alt="Events"
                      />
                      </div>
                    </div>
                    <div className="space-y-2 mt-8">
                      <div className="w-24 h-40 bg-gray-300 rounded-lg">
                        <img
                        src="https://res.cloudinary.com/YOUR_CLOUD/image/upload/vXXXX/events.jpg"
                        className="w-full h-32 object-cover"
                        alt="Events"
                      />
                      </div>
                      <div className="w-24 h-16 bg-gray-300 rounded-lg">
                        <img
                        src="https://res.cloudinary.com/YOUR_CLOUD/image/upload/vXXXX/events.jpg"
                        className="w-full h-32 object-cover"
                        alt="Events"
                      />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="w-24 h-28 bg-gray-300 rounded-lg">
                        <img
                        src="https://res.cloudinary.com/YOUR_CLOUD/image/upload/vXXXX/events.jpg"
                        className="w-full h-32 object-cover"
                        alt="Events"
                      />
                      </div>
                      <div className="w-24 h-28 bg-gray-300 rounded-lg">
                        <img
                        src="https://res.cloudinary.com/YOUR_CLOUD/image/upload/vXXXX/events.jpg"
                        className="w-full h-32 object-cover"
                        alt="Events"
                      />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-8 text-left max-w-md mx-auto">
                  <h3 className="font-semibold text-[#253B5B] mb-3">Why Join CampusConnect?</h3>
                  <ul className="space-y-2 text-gray-600">
                    <li className="flex items-start">
                      <span className="text-green-500 mr-2">✓</span>
                      <span>Personalized event recommendations</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-green-500 mr-2">✓</span>
                      <span>Join clubs that match your interests</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-green-500 mr-2">✓</span>
                      <span>Secure online event payments</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-green-500 mr-2">✓</span>
                      <span>Connect with campus community</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-green-500 mr-2">✓</span>
                      <span>Never miss important campus events</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}