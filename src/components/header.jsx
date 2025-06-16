"use client";

import { SignedIn, SignedOut, SignInButton, SignUpButton, UserButton } from '@clerk/nextjs';
import Link from 'next/link';
import React from 'react';
import { useEffect, useState } from 'react';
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
                'px-4 py-2 rounded-md text-md font-medium transition-colors', 
                isMobile ? 'block w-full text-left text-gray-200' : 'text-center text-gray-200 hover:text-primary'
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
        { label: 'Home', href: '/' },
        { label: 'Resource Arena', href: '/resource-arena' },
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Contact', href: '/contact' }
    ];

    return (
        <header className={cn(
            'fixed top-0 w-full z-50 transition-all duration-300 bg-black/90 dark:bg-black/50 shadow-sm backdrop-blur-md py-3 sm:py-2',
        )}>            
        <div className='container mx-auto px-4 sm:px-6'>
                <nav className='flex items-center justify-between'>
                    <div className="flex items-center">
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
                                            'h-10 w-auto object-contain transition-all',
                                            isScrolled ? 'h-8' : 'h-10'
                                        )}
                                    />
                                </motion.div>
                            </div>
                        </Link>
                    </div>                    
                    <div className='hidden md:flex items-center justify-center mx-auto space-x-4'>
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

                    <div className='flex items-center gap-2 md:gap-4'>
                        {/* <ModeToggle /> */}

                        <SignedOut>
                            <SignInButton>
                                <Button
                                    variant='default'
                                    size="sm"
                                    className='hidden sm:inline-flex text-sm'
                                >
                                    Sign In
                                </Button>
                            </SignInButton>
                            <SignUpButton>
                                <Button
                                    variant='outline'
                                    size="sm"
                                    className='hidden sm:inline-flex text-sm'
                                >
                                    Sign Up
                                </Button>
                            </SignUpButton>
                        </SignedOut>                        
                        <SignedIn>
                            <div className="scale-150 mt-2">
                            <UserButton
                                appearance={{
                                    elements: {
                                        userButtonPopoverCard: "shadow-xl",
                                        userPreviewMainIdentifier: "font-semibold"
                                    },
                                }}
                                afterSignOutUrl='/'
                            />
                            </div>                        
                            </SignedIn>
                        
                        <button
                            className="inline-flex md:hidden items-center justify-center p-2 rounded-md focus:outline-none"
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        >
                            <span className="sr-only">Open main menu</span>
                            {!isMobileMenuOpen ? (
                                <svg
                                    className="h-6 w-6 text-white"
                                    stroke="currentColor"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                                </svg>
                            ) : (
                                <svg
                                    className="h-6 w-6 text-white"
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
                        className="md:hidden mt-2 py-2 absolute left-0 right-0 top-full"
                    >
                        <div className="mx-4 px-4 pt-3 pb-4 space-y-2 rounded-lg shadow-xl bg-black/70 backdrop-blur-xl border border-gray-200/30">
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
                            <div className="mt-4 pt-4 border-t border-gray-200/30">
                                <SignedOut>
                                    <div className="flex flex-col space-y-3">
                                        <SignInButton>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className='w-full text-gray-200 border-gray-600'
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