import React from 'react';
import { motion } from 'framer-motion';
import { DotBackground } from './DotBackground';
import Image from 'next/image';

export function LoadingScreen({ message = 'Loading...' }) {
  return (
    <div className="min-h-screen bg-[#0a0e17] flex items-center justify-center overflow-hidden">
      <DotBackground className="opacity-10" />
      
      <div className="relative z-10 flex flex-col items-center justify-center">
        {/* Clean and minimal logo animation */}
        <div className="mb-8 relative">
          <div className="w-20 h-20 relative">
            <Image
              src="/zentor2.svg"
              alt="Zentor Logo"
              fill
              className="object-contain"
              priority
            />
            {/* Subtle pulse effect around the logo */}
            <motion.div
              animate={{
                opacity: [0.2, 0.5, 0.2],
                scale: [1, 1.1, 1],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute inset-0 rounded-full bg-blue-500/10 -z-10"
            />
          </div>
          {/* Simple loading spinner */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "linear"
            }}
            className="absolute w-24 h-24 border-t-2 border-gray-200/60 rounded-full top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
          />
        </div>
        
        {/* Simple message text */}
        <div className="text-gray-300 text-sm font-medium tracking-wider">
          {message}
        </div>
      </div>
    </div>
  );
}