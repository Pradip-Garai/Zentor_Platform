'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ProfileImage } from '@/components/ui/profile-image';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function UserAuthNav() {
  const { user, logout, loading } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await logout();
      // The logout function now handles redirection
    } catch (error) {
      console.error('Failed to logout', error);
      setIsLoggingOut(false);
    }
  };

  // Get the user's initials for avatar fallback
  const getInitials = () => {
    if (!user) return 'U'; // Default if no user

    // For email login, if no displayName is available, use the email prefix
    if (!user.displayName || user.displayName.trim() === '') {
      if (user.email) {
        const emailPrefix = user.email.split('@')[0];
        // Get first 2 characters of email prefix, or the whole prefix if it's just 1 character
        return emailPrefix.length >= 2 
          ? emailPrefix.substring(0, 2).toUpperCase() 
          : emailPrefix.toUpperCase();
      }
      return 'U';
    }

    // For users with display names, use first letter of each word
    const initials = user.displayName
      .split(' ')
      .map(name => name[0])
      .join('')
      .toUpperCase();
      
    // Return up to 2 characters, but at least 1
    return initials.length > 0 ? initials.substring(0, 2) : 'U';
  };
  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="flex items-center gap-2">
        <div className="h-9 w-9 rounded-full border-2 border-t-primary border-r-transparent border-b-primary border-l-transparent animate-spin"></div>
      </div>
    );
  }

  // Show logout in progress
  if (isLoggingOut) {
    return (
      <div className="flex items-center gap-2">
        <div className="h-9 w-9 rounded-full border-2 border-t-primary border-r-transparent border-b-primary border-l-transparent animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link href="/auth/signin">
          <Button variant="ghost" size="sm" className="text-sm">
            Sign In
          </Button>
        </Link>
        <Link href="/auth/signup">
          <Button size="sm" className="text-sm">Sign Up</Button>
        </Link>
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative md:-mr-3 md:mt-1 h-9 w-9 rounded-full p-0">
          <ProfileImage user={user} size="md" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel>
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium">
              {user.displayName ? user.displayName : user.email ? user.email.split('@')[0] : 'User'}
            </p>
            <p className="text-xs text-muted-foreground">{user.email}</p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/resource-arena">Resource Arena</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/dashboard">Dashboard</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/profile">Profile</Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem 
          onClick={isLoggingOut ? undefined : handleLogout} 
          disabled={isLoggingOut}
          className={isLoggingOut ? 'opacity-50 cursor-not-allowed' : ''}
        >
          {isLoggingOut ? 'Signing out...' : 'Sign out'}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
