// Analytics utility functions
import { track } from '@vercel/analytics';

/**
 * Track custom events with Vercel Analytics
 * @param {string} eventName - Name of the event
 * @param {Object} props - Additional event properties
 */
export const trackEvent = (eventName, props = {}) => {
  try {
    track(eventName, props);
  } catch (error) {
    console.error('Error tracking event:', error);
  }
};

// Common events
export const ANALYTICS_EVENTS = {
  // User events
  USER_SIGNUP: 'user_signup',
  USER_LOGIN: 'user_login',
  USER_LOGOUT: 'user_logout',
  
  // Resume events
  RESUME_CREATED: 'resume_created',
  RESUME_DOWNLOADED: 'resume_downloaded',
  RESUME_SHARED: 'resume_shared',
  
  // Cover letter events
  COVER_LETTER_CREATED: 'cover_letter_created',
  COVER_LETTER_DOWNLOADED: 'cover_letter_downloaded',
  
  // Feature usage events
  FEATURE_USED: 'feature_used',
  
  // Navigation events
  PAGE_NAVIGATION: 'page_navigation',
};
