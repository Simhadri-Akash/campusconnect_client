import axios, { AxiosInstance, AxiosResponse } from 'axios';

// Create axios instance
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

class APIService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: `${API_BASE_URL}/api`,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.client.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor to handle common errors
    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        // Handle 401 Unauthorized (token expired)
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const refreshToken = localStorage.getItem('refreshToken');
            if (refreshToken) {
              const response = await axios.post(`${API_BASE_URL}/api/auth/refresh-token`, {
                refreshToken,
              });

              const { token, refreshToken: newRefreshToken } = response.data.data;

              localStorage.setItem('token', token);
              if (newRefreshToken) {
                localStorage.setItem('refreshToken', newRefreshToken);
              }

              // Retry original request with new token
              originalRequest.headers.Authorization = `Bearer ${token}`;
              return this.client(originalRequest);
            }
          } catch (refreshError) {
            // Refresh failed, clear tokens and redirect to login
            localStorage.removeItem('token');
            localStorage.removeItem('refreshToken');
            window.location.href = '/login';
            return Promise.reject(refreshError);
          }
        }

        return Promise.reject(error);
      }
    );
  }

  // Generic GET request
  async get<T>(url: string, params?: any): Promise<T> {
    const response: AxiosResponse<T> = await this.client.get(url, { params });
    return response.data;
  }

  // Generic POST request
  async post<T>(url: string, data?: any): Promise<T> {
    const response: AxiosResponse<T> = await this.client.post(url, data);
    return response.data;
  }

  // Generic PUT request
  async put<T>(url: string, data?: any): Promise<T> {
    const response: AxiosResponse<T> = await this.client.put(url, data);
    return response.data;
  }

  // Generic PATCH request
  async patch<T>(url: string, data?: any): Promise<T> {
    const response: AxiosResponse<T> = await this.client.patch(url, data);
    return response.data;
  }

  // Generic DELETE request
  async delete<T>(url: string): Promise<T> {
    const response: AxiosResponse<T> = await this.client.delete(url);
    return response.data;
  }

  // File upload (using FormData)
  async upload<T>(url: string, file: File, additionalData?: any): Promise<T> {
    const formData = new FormData();
    formData.append('file', file);

    if (additionalData) {
      Object.keys(additionalData).forEach(key => {
        formData.append(key, additionalData[key]);
      });
    }

    const response: AxiosResponse<T> = await this.client.post(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  }

  // Set authentication token
  setToken(token: string) {
    localStorage.setItem('token', token);
    this.client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }

  // Clear authentication token
  clearToken() {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    delete this.client.defaults.headers.common['Authorization'];
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  }

  // Handle API errors consistently
  handleError(error: any): string {
    if (error.response?.data?.error) {
      return error.response.data.error;
    }
    if (error.response?.data?.message) {
      return error.response.data.message;
    }
    if (error.message) {
      return error.message;
    }
    return 'An unexpected error occurred';
  }
}

// Create and export singleton instance
const apiService = new APIService();
export default apiService;

// Export types for better TypeScript support
export interface APIResponse<T = any> {
  success: boolean;
  message?: string;
  data: T;
  error?: string;
}
export const getUserProfile = async () => {
  return axios.get(`${API_BASE_URL}/api/users/profile`, {
    withCredentials: true,
  });
};

export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// Export typed interfaces for API responses
export interface User {
  id: string;
  email: string;
  username: string;
  name: string;
  collegeName: string;
  userType: 'student' | 'staff' | 'admin';
  state?: string;
  city?: string;
  profilePicture?: string;
  bio?: string;
  interests: string[];
  joinedEvents: string[];
  joinedClubs: string[];
  eventAttendanceCount: number;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  startDate: string;
  endDate: string;
  location: string;
  organizerId: string;
  organizerName: string;
  registrationCount: number;
  slotLimit: number;
  price: number;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  eventImage?: string;
  agenda?: Array<{ time: string; activity: string }>;
  speakers?: Array<{ name: string; role: string; bio: string }>;
  requirements?: string[];
  registrationDeadline?: string;
  isUserRegistered?: boolean;
  availableSlots?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Club {
  id: string;
  name: string;
  description: string;
  category: string;
  tags: string[];
  memberCount: number;
  adminId: string;
  adminName: string;
  clubLogo?: string;
  clubBanner?: string;
  meetingLocation?: string;
  meetingSchedule?: string;
  contactEmail?: string;
  socialLinks?: {
    instagram?: string;
    discord?: string;
    website?: string;
  };
  status: 'active' | 'inactive' | 'archived';
  isUserMember?: boolean;
  isUserAdmin?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: string;
  userId: string;
  eventId: string;
  amount: number;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  paymentMethod?: string;
  transactionId?: string;
  failureReason?: string;
  refundAmount?: number;
  refundDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  relatedEventId?: string;
  relatedClubId?: string;
  isRead: boolean;
  actionUrl?: string;
  createdAt: string;
}
