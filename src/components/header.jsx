"use client";

import { SignedIn, SignedOut, SignInButton, SignUpButton, UserButton } from '@clerk/nextjs';
import Link from 'next/link';
import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import Image from 'next/image';
import { ModeToggle } from './ui/modeToggle';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const NavLink = ({ href, children, isScrolled, isMobile, onClick }) => {
    return (
        <Link
            href={href}
            onClick={onClick}
            className={cn(
                'px-3 py-2 rounded-md text-sm font-medium transition-colors', isScrolled
                ? 'text-gray-700 hover:text-primary hover:bg-gray-100/50 dark:text-gray-200 dark:hover:bg-gray-800/50'
                : 'text-white/90 hover:text-white hover:bg-white/10',
                isMobile && 'block w-full text-left'
            )}
        >
            {children}
        </Link>
    );
};

const Header = () => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 10) {
                setIsScrolled(false);
            } else {
                setIsScrolled(false);
            }
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const navigationItems = [
        { label: 'Roadmap', href: '/roadmap' },
        { label: 'Resources', href: '/resource' },
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Contact', href: '/contact' }
    ];

    return (
        <header className={cn(
            'fixed top-0 w-full z-50 transition-all duration-300',
            isScrolled
                ? 'bg-black/90 dark:bg-black/50 shadow-sm backdrop-blur-md py-3 sm:py-2'
                : 'bg-black/90 dark:bg-black/50 backdrop-blur-md py-4 sm:py-3'
        )}>
            <div className='container mx-auto px-4 sm:px-6'>
                <nav className='flex items-center justify-between'>
                    <Link href='/' className='flex-shrink-0 relative z-20'>
                        <div className="flex items-center gap-2">
                            <motion.div
                                whileHover={{ rotate: [0, -10, 10, -10, 0], transition: { duration: 0.5 } }}
                            >
                                <Image
                                    src='/zentor2.svg'
                                    alt='Zentor Logo'
                                    width={50}
                                    height={50}
                                    className={cn(
                                        'h-12 w-auto object-contain transition-all',
                                        isScrolled ? 'h-10' : 'h-12'
                                    )}
                                />
                            </motion.div>
                        </div>
                    </Link>

                    <div className='hidden md:flex items-center space-x-1'>
                        {navigationItems.map((item) => (
                            <NavLink
                                key={item.href}
                                href={item.href}
                                isScrolled={isScrolled}
                            >
                                {item.label}
                            </NavLink>
                        ))}
                    </div>

                    <div className='flex items-center gap-3 md:gap-4'>
                        {/* <ModeToggle /> */}

                        <SignedOut>
                            <SignInButton>
                                <Button
                                    variant={isScrolled ? 'outline' : 'secondary'}
                                    size="sm"
                                    className='hidden sm:inline-flex text-sm'
                                >
                                    Sign In
                                </Button>
                            </SignInButton>
                            <SignUpButton>
                                <Button
                                    variant={isScrolled ? 'default' : 'secondary'}
                                    size="sm"
                                    className='hidden sm:inline-flex text-sm'
                                >
                                    Sign Up
                                </Button>
                            </SignUpButton>
                        </SignedOut>

                        <SignedIn>
                            <UserButton
                                appearance={{
                                    elements: {
                                        userButtonAvatarBox: "h-9 w-9",
                                        userButtonPopoverCard: "shadow-lg border border-gray-200 dark:border-gray-800",
                                        userPreviewMainIdentifier: "font-semibold"
                                    },
                                }}
                                afterSignOutUrl='/'
                            />
                        </SignedIn>

                        <button
                            className="inline-flex md:hidden items-center justify-center p-2 rounded-md focus:outline-none"
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        >
                            <span className="sr-only">Open main menu</span>
                            {!isMobileMenuOpen ? (
                                <svg
                                    className={cn(
                                        "h-6 w-6",
                                        isScrolled ? "text-gray-700 dark:text-gray-200" : "text-white"
                                    )}
                                    stroke="currentColor"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7" />
                                </svg>
                            ) : (
                                <svg
                                    className={cn(
                                        "h-6 w-6",
                                        isScrolled ? "text-gray-700 dark:text-gray-200" : "text-white"
                                    )}
                                    stroke="currentColor"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            )}
                        </button>
                    </div>
                </nav>

                {isMobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="md:hidden mt-2 py-2"
                    >
                        <div className="px-2 pt-2 pb-3 space-y-1 rounded-lg shadow-lg">
                            {navigationItems.map((item) => (
                                <NavLink
                                    key={item.href}
                                    href={item.href}
                                    isScrolled={true}
                                    isMobile={true}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                >
                                    {item.label}
                                </NavLink>
                            ))}
                            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                                <SignedOut>
                                    <div className="flex flex-col space-y-2">
                                        <SignInButton>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className='w-full'
                                            >
                                                Sign In
                                            </Button>
                                        </SignInButton>
                                        <SignUpButton>
                                            <Button
                                                variant="default"
                                                size="sm"
                                                className='w-full'
                                            >
                                                Sign Up
                                            </Button>
                                        </SignUpButton>
                                    </div>
                                </SignedOut>
                            </div>
                        </div>
                    </motion.div>
                )}
            </div>
        </header>
    );
}

export default Header