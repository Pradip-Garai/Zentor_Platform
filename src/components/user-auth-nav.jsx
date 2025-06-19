'use client';

import React from 'react';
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
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      // No need to redirect here, the middleware will handle it
    } catch (error) {
      console.error('Failed to logout', error);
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
        <Button variant="ghost" className="relative h-9 w-9 rounded-full p-0">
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
          <Link href="/dashboard">Dashboard</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/profile">Profile</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/settings">Settings</Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout}>
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
