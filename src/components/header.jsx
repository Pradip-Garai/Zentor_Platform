"use client";

import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import UserAuthNav from './user-auth-nav';
import { useAuth } from '@/context/AuthContext';

const NavLink = ({ href, children, isMobile, onClick }) => {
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
    const { user } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [headerHeight, setHeaderHeight] = useState(0);
    
    // Verify authentication status on mount and when user changes
    useEffect(() => {
        setIsAuthenticated(!!user);
    }, [user]);
    
    // Set header height CSS variable for use in padding calculations
    useEffect(() => {
        const updateHeaderHeight = () => {
            const headerElement = document.querySelector('header');
            if (headerElement) {
                const height = headerElement.offsetHeight;
                document.documentElement.style.setProperty('--header-height', `${height}px`);
                setHeaderHeight(height);
            }
        };
        
        // Run after mount and on resize
        updateHeaderHeight();
        window.addEventListener('resize', updateHeaderHeight);
        return () => window.removeEventListener('resize', updateHeaderHeight);
    }, []);

    const navigationItems = [
        // for now nothing
    ];    return (
        <header className={cn(
            'fixed top-0 w-full z-50 transition-all duration-300 bg-black/90 dark:bg-black/50 shadow-sm backdrop-blur-md py-3 sm:py-2 left-0 right-0',
        )}>
            <div className='w-full max-w-[2000px] mx-auto px-4 sm:px-6'>
                <nav className='flex items-center justify-between flex-wrap w-full'>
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
                            >
                                {item.label}
                            </NavLink>
                        ))}
                    </div>                      <div className='flex items-center gap-2 md:gap-4'>
                        {/* <ModeToggle /> */}
                        
                        {/* Custom Auth Navigation - now visible on all screen sizes */}
                        <div className="block">
                            <UserAuthNav />
                        </div>
                    </div>
                </nav>                
            </div>
        </header>
    );
}

export default Header;