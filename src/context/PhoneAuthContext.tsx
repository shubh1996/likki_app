import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';

interface UserProfile {
  id: number;
  phone: string;
  fullName: string;
  email: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  createdAt: string;
  updatedAt: string;
}

interface PhoneAuthContextType {
  // User state
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  token: string | null;

  // OTP flow
  phoneNumber: string;
  setPhoneNumber: (phone: string) => void;
  sendOtp: (phone: string) => Promise<{ success: boolean }>;
  verifyOtp: (phone: string, otp: string) => Promise<{ success: boolean; isNewUser: boolean; token?: string }>;

  // Account creation
  createAccount: (data: {
    phoneNumber: string;
    otp: string;
    fullName: string;
    email: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
  }) => Promise<{ success: boolean; token: string; userId: number }>;

  // Profile management
  getProfile: () => Promise<UserProfile | null>;
  updateProfile: (data: Partial<UserProfile>) => Promise<{ success: boolean; message: string }>;

  // Auth management
  logout: () => void;
  clearError: () => void;
}

const PhoneAuthContext = createContext<PhoneAuthContextType | undefined>(undefined);

const API_BASE_URL = import.meta.env.DEV ? '/api' : import.meta.env.VITE_API_URL || '/api';

export function PhoneAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [token, setToken] = useState<string | null>(null);

  // Initialize auth state from localStorage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem('userToken');
    const storedUser = localStorage.getItem('userProfile');

    if (storedToken) {
      setToken(storedToken);
      setIsAuthenticated(true);

      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch (e) {
          console.error('Failed to parse stored user profile:', e);
        }
      }

      // Verify token is still valid by fetching profile
      verifyTokenAndFetchProfile(storedToken);
    }
  }, []);

  const verifyTokenAndFetchProfile = async (authToken: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/profile`, {
        headers: {
          Authorization: `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
        localStorage.setItem('userProfile', JSON.stringify(userData));
      } else {
        // Token invalid or expired
        logout();
      }
    } catch (err) {
      console.error('Failed to verify token:', err);
      // Don't logout here, just log the error
    }
  };

  const sendOtp = async (phone: string): Promise<{ success: boolean }> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber: phone }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to send OTP');
      }

      await response.json();
      setPhoneNumber(phone);
      setIsLoading(false);
      return { success: true };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send OTP';
      setError(errorMessage);
      setIsLoading(false);
      return { success: false };
    }
  };

  const verifyOtp = async (
    phone: string,
    otp: string
  ): Promise<{ success: boolean; isNewUser: boolean; token?: string }> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber: phone, otp }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to verify OTP');
      }

      const data = await response.json();
      setPhoneNumber(phone);

      if (!data.isNewUser && data.token) {
        // Existing user - login successful
        setToken(data.token);
        localStorage.setItem('userToken', data.token);
        setIsAuthenticated(true);
        setIsLoading(false);

        // Fetch user profile
        await verifyTokenAndFetchProfile(data.token);

        return { success: true, isNewUser: false, token: data.token };
      } else {
        // New user - needs to create account
        setIsLoading(false);
        return { success: true, isNewUser: true };
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to verify OTP';
      setError(errorMessage);
      setIsLoading(false);
      return { success: false, isNewUser: false };
    }
  };

  const createAccount = async (data: {
    phoneNumber: string;
    otp: string;
    fullName: string;
    email: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
  }): Promise<{ success: boolean; token: string; userId: number }> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/create-account`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create account');
      }

      const result = await response.json();

      // Save token and authenticate
      setToken(result.token);
      localStorage.setItem('userToken', result.token);
      setIsAuthenticated(true);
      setPhoneNumber(data.phoneNumber);

      // Fetch full profile
      await verifyTokenAndFetchProfile(result.token);

      setIsLoading(false);
      return { success: true, token: result.token, userId: result.userId };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create account';
      setError(errorMessage);
      setIsLoading(false);
      return { success: false, token: '', userId: 0 };
    }
  };

  const getProfile = async (): Promise<UserProfile | null> => {
    if (!token) {
      setError('Not authenticated');
      return null;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch profile');
      }

      const profileData = await response.json();
      setUser(profileData);
      localStorage.setItem('userProfile', JSON.stringify(profileData));
      setIsLoading(false);
      return profileData;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch profile';
      setError(errorMessage);
      setIsLoading(false);
      return null;
    }
  };

  const updateProfile = async (data: Partial<UserProfile>): Promise<{ success: boolean; message: string }> => {
    if (!token) {
      return { success: false, message: 'Not authenticated' };
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update profile');
      }

      const updatedProfile = await response.json();
      setUser(updatedProfile);
      localStorage.setItem('userProfile', JSON.stringify(updatedProfile));
      setIsLoading(false);
      return { success: true, message: 'Profile updated successfully' };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update profile';
      setError(errorMessage);
      setIsLoading(false);
      return { success: false, message: errorMessage };
    }
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    setToken(null);
    setPhoneNumber('');
    setError(null);
    localStorage.removeItem('userToken');
    localStorage.removeItem('userProfile');
  };

  const clearError = () => setError(null);

  return (
    <PhoneAuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        error,
        token,
        phoneNumber,
        setPhoneNumber,
        sendOtp,
        verifyOtp,
        createAccount,
        getProfile,
        updateProfile,
        logout,
        clearError,
      }}
    >
      {children}
    </PhoneAuthContext.Provider>
  );
}

export function usePhoneAuth() {
  const context = useContext(PhoneAuthContext);
  if (context === undefined) {
    throw new Error('usePhoneAuth must be used within a PhoneAuthProvider');
  }
  return context;
}
