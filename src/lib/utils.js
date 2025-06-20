import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// Cache utilities for user data
export const userCache = {
  // Get user data from localStorage
  getUser: () => {
    try {
      const userData = localStorage.getItem('zentor_user');
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Error getting user from cache:', error);
      return null;
    }
  },
  
  // Save user data to localStorage
  setUser: (userData) => {
    try {
      if (userData) {
        localStorage.setItem('zentor_user', JSON.stringify(userData));
      } else {
        localStorage.removeItem('zentor_user');
      }
    } catch (error) {
      console.error('Error setting user in cache:', error);
    }
  },
  
  // Get user profile from localStorage
  getProfile: (userId) => {
    try {
      const profileData = localStorage.getItem(`zentor_profile_${userId}`);
      return profileData ? JSON.parse(profileData) : null;
    } catch (error) {
      console.error('Error getting profile from cache:', error);
      return null;
    }
  },
  
  // Save user profile to localStorage
  setProfile: (userId, profileData) => {
    try {
      if (profileData) {
        localStorage.setItem(`zentor_profile_${userId}`, JSON.stringify(profileData));
      } else {
        localStorage.removeItem(`zentor_profile_${userId}`);
      }
    } catch (error) {
      console.error('Error setting profile in cache:', error);
    }
  },
  
  // Clear all user-related data from cache
  clearAll: () => {
    try {
      // Clear user data
      localStorage.removeItem('zentor_user');
      
      // Find and clear all profile data
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key.startsWith('zentor_profile_')) {
          localStorage.removeItem(key);
        }
      }
    } catch (error) {
      console.error('Error clearing user cache:', error);
    }
  }
};
