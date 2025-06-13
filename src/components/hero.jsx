import React from 'react'
import { Button } from './ui/button'

const HeroSection = () => {  return (
    <div className="justify-center flex items-center flex-col w-full min-h-screen mx-auto overflow-hidden">
      {/* Removed local DotBackground since it's now global in layout.js */}
      {/* First section - Hero text */}
      <section className='z-10 min-h-[50vh] mt-30 sm:mt-16 md:mt-20 px-4 sm:px-6 w-full'>
        <div className='space-y-4 sm:space-y-6 text-center max-w-6xl mx-auto'>
          <div className=''>
            <h1 className='bg-gradient-to-b from-gray-400 via-gray-200 to-gray-600 text-4xl sm:text-5xl font-extrabold tracking-tighter text-transparent bg-clip-text pr-2 md:text-6xl lg:text-7xl xl:text-8xl'>
              Built for Dreamers 
            </h1>
            <h1 className='bg-gradient-to-b from-gray-400 via-gray-200 to-gray-600 text-3xl sm:text-5xl font-extrabold tracking-tighter text-transparent bg-clip-text pb-2 pr-2 md:text-6xl lg:text-7xl xl:text-8xl'>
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

      {/* Second section - Feature cards */}
      <section className='relative min-h-screen z-10 flex flex-col justify-center items-center gap-8 px-4 sm:px-6 max-w-5xl mx-auto py-12 md:py-16 mt-20 lg:mt-0'>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
          {/* Card 1 */}
          <div className="bg-primary bg-opacity-90 backdrop-blur-sm rounded-xl p-8 w-full text-center shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1.5 border border-blue-400/10 group">
            <div className="text-5xl mb-6 p-4 mx-auto bg-gray-500/10 rounded-full w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
              🎯
            </div>
            <div className="h-px w-16 bg-gradient-to-r from-transparent via-black/30 to-transparent mx-auto mb-6">
            </div>
            <h2 className="text-xl sm:text-2xl font-bold mb-3 text-black tracking-tight">
              Placement Prep
            </h2>
            <p className="mb-7 text-black text-sm leading-relaxed px-2">
              Crack top companies like TCS, Wipro, Accenture, etc. with full prep
            </p>
            <Button className="w-full bg-primary-foreground hover:bg-muted text-white font-medium py-2.5 rounded-md transition-colors duration-300 shadow-md shadow-blue-500/20 group-hover:shadow-blue-500/30">
              Start Now
            </Button>
          </div>
          
          {/* Card 2 */}
          <div className="bg-primary bg-opacity-90 backdrop-blur-sm rounded-xl p-8 w-full text-center shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1.5 border border-blue-400/10 group">
            <div className="text-5xl mb-6 p-4 mx-auto bg-gray-500/10 rounded-full w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
              🚀
            </div>
            <div className="h-px w-16 bg-gradient-to-r from-transparent via-blue-400/30 to-transparent mx-auto mb-6">
            </div>
            <h2 className="text-xl sm:text-2xl font-bold mb-3 text-black tracking-tight">
              Explore TechStack
            </h2>
            <p className="mb-7 text-black text-sm leading-relaxed px-2">
              Learn Web Dev, DSA, MERN, Blockchain, etc, with curated resources
            </p>
            <Button className="w-full bg-primary-foreground hover:bg-muted text-white font-medium py-2.5 rounded-md transition-colors duration-300 shadow-md shadow-blue-500/20 group-hover:shadow-blue-500/30">
              Explore Now
            </Button>
          </div>
          {/* Card 2
          <div className="bg-[#1a2942]/95 bg-opacity-90 backdrop-blur-sm rounded-xl p-8 w-full text-center shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1.5 border border-blue-400/10 group">
            <div className="text-5xl mb-6 p-4 mx-auto bg-blue-500/10 rounded-full w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
              🚀
            </div>
            <div className="h-px w-16 bg-gradient-to-r from-transparent via-blue-400/30 to-transparent mx-auto mb-6">
            </div>
            <h2 className="text-xl sm:text-2xl font-bold mb-3 text-white tracking-tight">
              Explore TechStack
            </h2>
            <p className="mb-7 text-blue-100/80 text-sm leading-relaxed px-2">
              Learn Web Dev, DSA, MERN, Blockchain, etc, with curated resources
            </p>
            <Button className="w-full bg-[#3c5ea7] hover:bg-[#5e77a9b1] text-white font-medium py-2.5 rounded-md transition-colors duration-300 shadow-md shadow-blue-500/20 group-hover:shadow-blue-500/30">
              Explore Now
            </Button>
          </div> */}
        </div>
      </section>
    </div>
  )
}

export default HeroSection