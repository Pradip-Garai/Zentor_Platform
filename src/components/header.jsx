import { SignedIn, SignedOut, SignInButton, SignUpButton, UserButton } from '@clerk/nextjs'
import Link from 'next/link'
import React from 'react'
import { Button } from './ui/button'
import Image from 'next/image'
import { ModeToggle } from './ui/modeToggle'

const Header = () => {
    return (
        <header className='fixed bg-[#3674B5] top-0 w-full dark:bg-background/80 backdrop-blur-md z-50 supports-[backdrop-filter]:bg-[#3674B5]/60 dark:supports-[backdrop-filter]:bg-background/60'>
            <nav className='container mx-auto px-4 py-3 flex items-center justify-between'>
                <Link href='/' className='flex-shrink-0'>
                    <Image
                        src='/zentor2.svg'
                        alt='Zentor Logo'
                        width={50}
                        height={50}
                        className='h-16 w-auto object-contain'
                    />
                </Link>

                <div className='hidden md:flex items-center space-x-5'>
                    <Link href='/roadmap'>
                        <span className='text-white/90 text-lg hover:text-white hover:underline transition-colors font-medium'>Roadmap</span>
                    </Link>
                    <Link href='/resource'>
                        <span className='text-white/90 text-lg hover:text-white hover:underline transition-colors font-medium'>Resource</span>
                    </Link>
                    <Link href='/dashboard'>
                          <span className='text-white/90 text-lg hover:text-white hover:underline transition-colors font-medium'>Dashboard</span>
                    </Link>
                    <Link href='/contact'>
                        <span className='text-white/90 text-lg hover:text-white hover:underline transition-colors font-medium'>Contact Us</span>
                    </Link>
                </div>

                <div className='flex items-center gap-3 md:gap-4'>
                    {/* <ModeToggle /> */}
                    <SignedOut>
                        <SignInButton>
                            <Button variant='outline' className='hidden sm:inline-flex'>Sign In</Button>
                        </SignInButton>
                        <SignUpButton>
                            <Button className='hidden sm:inline-flex'>Sign Up</Button>
                        </SignUpButton>
                    </SignedOut>
                    <SignedIn>
                        <div className="scale-155 mt-2">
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
                </div>
            </nav>
        </header>
    )
}

export default Header