import { SignedIn, SignedOut, SignInButton, SignUpButton, UserButton } from '@clerk/nextjs'
import Link from 'next/link'
import React from 'react'
import { Button } from './ui/button'
import Image from 'next/image'
import { ModeToggle } from './ui/modeToggle'

const Header = () => {
    return (
        <header className='fixed bg-[#3674B5] top-0 w-full dark:border-b dark:bg-background/80 backdrop-blur-md z-50 supports-[backdrop-filter]:bg-[#3674B5]/60 dark:supports-[backdrop-filter]:bg-background/60'>
            <nav className='container mx-auto -mt-1 px-4 h-19 flex items-center justify-between'>
                <Link href='/' >
                    <Image
                        src='/zentor2.svg'
                        alt='Zentor Logo'
                        width={50}
                        height={50}
                        className='h-24 w-30 md:w-full py-2 mt-1 object-contain'
                    />
                </Link>


                <Link href='/service'>
                  <h2 className='text-white text-2xl font-semibold hover:underline'>Service</h2>
                </Link>

                {/* <Link href='/service'>
                  <h2 className='text-white text-2xl font-semibold hover:underline'>Service</h2>
                </Link> */}



                <div className='flex items-center space-x-2 md:space-x-4 '>
                    <ModeToggle />
                    <SignedIn>
                        <Link href={'/prodip'}>
                            <Button variant='outline'>
                            
                            </Button>
                        </Link>
                    </SignedIn>
                    <SignedOut>
                        <SignInButton>
                            <Button variant='outline'>Sign In</Button>
                        </SignInButton>
                        <SignUpButton>
                            <Button>Sign Up</Button>
                        </SignUpButton>
                    </SignedOut>
                    <SignedIn>
                        <div className="scale-150 50 mt-2">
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