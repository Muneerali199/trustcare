import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import api from '../services/api';
import { User } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  sendOTP: (phone: string) => Promise<{ success: boolean; otp?: string }>;
  verifyOTP: (phone: string, otp: string) => Promise<void>;
  loadUser: () => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,

  sendOTP: async (phone: string) => {
    try {
      const response = await api.post('/auth/send-otp', { phone });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.detail || 'Failed to send OTP');
    }
  },

  verifyOTP: async (phone: string, otp: string) => {
    try {
      const response = await api.post('/auth/verify-otp', { phone, otp });
      const { access_token, user } = response.data;
      
      await SecureStore.setItemAsync('auth_token', access_token);
      
      set({ 
        user, 
        token: access_token, 
        isAuthenticated: true,
        isLoading: false 
      });
    } catch (error: any) {
      throw new Error(error.response?.data?.detail || 'Invalid OTP');
    }
  },

  loadUser: async () => {
    try {
      const token = await SecureStore.getItemAsync('auth_token');
      
      if (!token) {
        set({ isLoading: false, isAuthenticated: false });
        return;
      }

      const response = await api.get('/auth/me');
      set({ 
        user: response.data, 
        token, 
        isAuthenticated: true,
        isLoading: false 
      });
    } catch (error) {
      await SecureStore.deleteItemAsync('auth_token');
      set({ 
        user: null, 
        token: null, 
        isAuthenticated: false,
        isLoading: false 
      });
    }
  },

  logout: async () => {
    await SecureStore.deleteItemAsync('auth_token');
    set({ 
      user: null, 
      token: null, 
      isAuthenticated: false 
    });
  },
}));