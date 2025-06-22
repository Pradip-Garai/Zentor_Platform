import React from 'react'
import { Button } from './ui/button'
import Link from 'next/link';

const HeroSection = () => {  return (
    <div className="justify-center mt-20 md:mt-15 flex items-center flex-col w-full min-h-screen mx-auto overflow-hidden">
      <section className='z-10 min-h-[50vh] px-4 sm:px-6 w-full'>
        <div className='space-y-4 sm:space-y-6 text-center max-w-6xl mx-auto'>
          <div className=''>
            <h1 className='bg-gradient-to-b from-gray-400 via-gray-200 to-gray-600 text-4xl sm:text-5xl font-extrabold tracking-tighter text-transparent bg-clip-text pr-2 md:text-6xl lg:text-7xl xl:text-8xl'>
              Built for Dreamers 
            </h1>
            <h1 className='bg-gradient-to-b from-gray-400 via-gray-200 to-gray-600 text-3xl sm:text-5xl font-extrabold tracking-tighter text-transparent bg-clip-text pb-4 pr-2 md:text-6xl lg:text-7xl xl:text-8xl'>
                 Designed For Achievers
            </h1>
            <div className='text-gray-500 dark:text-gray-400 text-lg max-w-3xl mx-auto'>
              <h2 className='italic text-gray-400 dark:text-gray-300 mx-auto mt-5 md:md-0 text-md sm:text-2xl mb-1'>
                Crack Every Round with Confidence
              </h2>
             <p className="text-base sm:text-lg px-2 text-center">
                Get access to curated resources, real interview questions, and structured practice everything you need to clear aptitude, technical, and HR rounds with ease
             </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default HeroSection