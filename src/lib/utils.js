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

// Gemini API key rotation utilities
export const geminiApiKeyManager = {
  currentKeyIndex: 0,
  failedKeys: new Set(),
  
  // Get all available API keys
  getAllKeys: () => {
    const keys = [];
    for (let i = 1; i <= 10; i++) {
      const key = process.env[`GEMINI_API_KEY_${i}`];
      if (key && key.trim() !== '') {
        keys.push(key);
      }
    }
    // Fallback to legacy key if needed
    if (keys.length === 0 && process.env.GOOGLE_API_KEY) {
      keys.push(process.env.GOOGLE_API_KEY);
    }
    return keys;
  },
  
  // Get the next available key
  getNextKey: () => {
    const keys = geminiApiKeyManager.getAllKeys();
    if (keys.length === 0) {
      throw new Error('No valid Gemini API keys found');
    }
    
    // Handle case where all keys have failed
    if (geminiApiKeyManager.failedKeys.size >= keys.length) {
      geminiApiKeyManager.failedKeys.clear(); // Reset and try again
    }
    
    // Find the next non-failed key
    let attempts = 0;
    while (attempts < keys.length) {
      geminiApiKeyManager.currentKeyIndex = (geminiApiKeyManager.currentKeyIndex + 1) % keys.length;
      const key = keys[geminiApiKeyManager.currentKeyIndex];
      if (!geminiApiKeyManager.failedKeys.has(key)) {
        return key;
      }
      attempts++;
    }
    
    // If all attempts failed, return the first key
    return keys[0];
  },
  
  // Mark a key as failed
  markKeyAsFailed: (key) => {
    geminiApiKeyManager.failedKeys.add(key);
  },
  
  // Reset failed keys
  resetFailedKeys: () => {
    geminiApiKeyManager.failedKeys.clear();
  }
};

// Loading portal utilities
export const loadingPortal = {
  // Reset the loading portal state (stop blocking UI)
  reset: () => {
    if (typeof document === 'undefined') return;
    
    const portal = document.getElementById('zentor-loading-portal');
    if (portal) {
      portal.style.pointerEvents = 'none';
      portal.style.display = 'none';
      
      // Re-enable after a tiny delay to ensure proper cleanup
      setTimeout(() => {
        portal.style.display = '';
      }, 10);
    }
    
    // Enable body scrolling and interactions
    document.body.style.overflow = '';
    document.body.classList.remove('loading-portal-active');
    
    console.log('Loading portal reset (utils)');
  },
  
  // Force reset all loading states and portals, emergency use
  forceReset: () => {
    if (typeof document === 'undefined') return;
    
    document.body.style.overflow = '';
    document.body.classList.remove('loading-portal-active');
    
    // Find and reset any loading portal
    const portal = document.getElementById('zentor-loading-portal');
    if (portal) {
      portal.style.pointerEvents = 'none';
      portal.style.zIndex = '-1';
      
      // Reset and restore proper z-index
      setTimeout(() => {
        portal.style.zIndex = '999999';
      }, 500);
    }
    
    // Find any other elements that might be blocking and reset them
    const blockers = document.querySelectorAll('.fixed, .absolute');
    blockers.forEach(el => {
      if (getComputedStyle(el).zIndex > 100) {
        el.style.pointerEvents = 'none';
        setTimeout(() => {
          el.style.pointerEvents = '';
        }, 1000);
      }
    });
    
    console.log('Loading portal force reset');
  }
};
