import { SignedIn, SignedOut, SignInButton, SignUpButton, UserButton } from '@clerk/nextjs'
import Link from 'next/link'
import React from 'react'
import { Button } from './ui/button'
import Image from 'next/image'
import { ModeToggle } from './ui/modeToggle'

const Header = () => {
    return (
        <header className='fixed bg-[#3674B5] top-0 w-full dark:border-b dark:bg-background/80 backdrop-blur-md z-50 supports-[backdrop-filter]:bg-[#3674B5]/60 dark:supports-[backdrop-filter]:bg-background/60'>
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

                <div className='ml-12 hidden md:flex items-center space-x-8'>
                    <Link href='/'>
                        <span className='text-white/90 text-lg hover:text-white hover:underline transition-colors font-medium'>Home</span>
                    </Link>
                    <Link href='/service'>
                        <span className='text-white/90 text-lg hover:text-white hover:underline transition-colors font-medium'>Service</span>
                    </Link>
                    <Link href='/blog'>
                        <span className='text-white/90 text-lg hover:text-white hover:underline transition-colors font-medium'>Blog</span>
                    </Link>
                    <Link href='/contact'>
                        <span className='text-white/90 text-lg hover:text-white hover:underline transition-colors font-medium'>Contact</span>
                    </Link>
                    <Link href='/contact'>
                        <span className='text-white/90 text-lg hover:text-white hover:underline transition-colors font-medium'>Contact</span>
                    </Link>
                </div>

                <div className='flex items-center gap-3 md:gap-4'>
                    <ModeToggle />
                    <SignedIn>
                        <Link href={'/prodip'}>
                            <Button variant='outline' className='hidden md:inline-flex'>
                                Dashboard
                            </Button>
                        </Link>
                    </SignedIn>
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