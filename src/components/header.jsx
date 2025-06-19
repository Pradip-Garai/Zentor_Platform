"use client";

import Link from 'next/link';
import React from 'react';
import { useEffect, useState } from 'react';
import { Button } from './ui/button';
import Image from 'next/image';
import { ModeToggle } from './ui/modeToggle';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import UserAuthNav from './user-auth-nav';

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

    const navigationItems = [
        // for now nothing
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