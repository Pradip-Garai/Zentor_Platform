import React from 'react'
import { DotBackground } from './ui/DotBackground'

const HeroSection = () => {
  return (
    <div className='w-full min-h-screen relative'>
      <div className="absolute inset-0 z-0">
        <DotBackground />
      </div>
      
      <div className='relative z-10 w-full min-h-screen pt-36 md:pt-48 pb-10'>
          <div className='space-y-8 text-center'>
                <div className='space-y-6 mx-auto'>
                    <h1 className='bg-gradient-to-b from-gray-400 via-gray-200 to-gray-600 text-5xl font-extrabold tracking-tighter text-transparent bg-clip-text pb-2 pr-2 md:text-6xl lg:text-7xl xl:text-8xl'>
                        Unlock Your Dream Career
                        <br />
                        with
                        <br />
                        Your Personal AI Mentor
                    </h1>
                    <p>
                        Unlock your potential with tailored career advice, smart interview prep, and intelligent tools to help you land your dream job.
                    </p>
                </div>
                <div className='space-y-6 mx-auto'>
                    <h1 className='bg-gradient-to-b from-gray-400 via-gray-200 to-gray-600 text-5xl font-extrabold tracking-tighter text-transparent bg-clip-text pb-2 pr-2 md:text-6xl lg:text-7xl xl:text-8xl'>
                        Unlock Your Dream Career
                        <br />
                        with
                        <br />
                        Your Personal AI Mentor
                    </h1>
                    <p>
                        Unlock your potential with tailored career advice, smart interview prep, and intelligent tools to help you land your dream job.
                    </p>
                </div>

                <div className='flex justify-center space-x-4'>
                </div>
                <div className="hero-image-wrapper mt-5 md:-mt-10">
                </div>
            </div>
      </div>
    </div>
  )
}

export default HeroSection