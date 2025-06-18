'use client';

import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export function ProfileImage({ user, size = "md", className = "" }) {
  // Define size classes
  const sizeClasses = {
    sm: "h-8 w-8",
    md: "h-10 w-10",
    lg: "h-16 w-16", 
    xl: "h-24 w-24",
    "2xl": "h-32 w-32"
  };
  
  // Get the user's initials for avatar fallback
  const getInitials = () => {
    if (!user) return 'U'; // Default if no user

    // For email login, if no displayName is available, use the email prefix
    if (!user.displayName || user.displayName.trim() === '') {
      if (user.email) {
        const emailPrefix = user.email.split('@')[0];
        return emailPrefix.substring(0, 2).toUpperCase();
      }
      return 'U';
    }

    // For users with display names, use first letter of each word
    return user.displayName
      .split(' ')
      .map(name => name[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };
  
  // Generate a consistent color based on user ID or email
  const getConsistentColor = () => {
    if (!user) return 'bg-primary/10';
    
    // Use uid or email to generate a consistent hash
    const str = user.uid || user.email || 'user';
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash |= 0; // Convert to 32bit integer
    }
    
    // List of tailwind-compatible colors
    const colors = [
      'bg-red-500/20 text-red-600',
      'bg-blue-500/20 text-blue-600',
      'bg-green-500/20 text-green-600',
      'bg-yellow-500/20 text-yellow-600',
      'bg-purple-500/20 text-purple-600',
      'bg-pink-500/20 text-pink-600',
      'bg-indigo-500/20 text-indigo-600',
      'bg-teal-500/20 text-teal-600',
      'bg-orange-500/20 text-orange-600',
      'bg-cyan-500/20 text-cyan-600',
    ];
    
    // Get a color based on the hash
    const colorIndex = Math.abs(hash) % colors.length;
    return colors[colorIndex];
  };
  
  return (
    <Avatar className={`${sizeClasses[size] || sizeClasses.md} border border-primary/20 ${className}`}>
      {user?.photoURL ? (
        <AvatarImage
          src={user.photoURL}
          alt={user.displayName || 'User'}
          referrerPolicy="no-referrer"
          onError={(e) => {
            console.log('Failed to load profile image, falling back to initials');
            e.target.style.display = 'none'; // Hide the image on error
          }}
        />
      ) : null}
      <AvatarFallback className={`${getConsistentColor()}`}>
        {getInitials()}
      </AvatarFallback>
    </Avatar>
  );
}
