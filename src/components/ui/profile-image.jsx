'use client';

import React from 'react';
import { Avatar, AvatarImage, AvatarFallback } from './avatar';

export function ProfileImage({ user, size = 'md', className = '' }) {
  const generateAvatarUrl = (name) => {
    if (!name) return '';
    const encodedName = encodeURIComponent(name);
    return `https://ui-avatars.com/api/?name=${encodedName}&background=random&color=fff&size=200`;
  };  const getInitials = (name) => {
    // If no name is provided, try to use the email
    if (!name) {
      if (user?.email) {
        const emailPrefix = user.email.split('@')[0];
        return emailPrefix.length >= 2 
          ? emailPrefix.substring(0, 2).toUpperCase()
          : emailPrefix.toUpperCase();
      }
      return 'U';
    }
    
    // For users with names, get initials
    const initials = name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase();
      
    // Return up to 2 characters, but at least 1
    return initials.length > 0 ? initials.substring(0, 2) : 'U';
  };

  // Define sizes
  const sizeClasses = {
    'sm': 'h-8 w-8',
    'md': 'h-10 w-10',
    'lg': 'h-12 w-12',
    'xl': 'h-16 w-16',
    '2xl': 'h-32 w-32',
  };

  const sizeClass = sizeClasses[size] || sizeClasses.md;  // Determine the photo URL to use
  const photoURL = user?.photoURL || 
                  (user?.displayName ? generateAvatarUrl(user?.displayName) : 
                   user?.email ? generateAvatarUrl(user.email.split('@')[0]) : null);

  return (
    <Avatar className={`${sizeClass} cursor-pointer ${className}`}>
      {photoURL && <AvatarImage src={photoURL} alt={user?.displayName || 'User'} />}
      <AvatarFallback>{getInitials(user?.displayName)}</AvatarFallback>
    </Avatar>
  );
}
