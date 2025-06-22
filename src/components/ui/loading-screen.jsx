'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DotBackground } from './DotBackground';
import Image from 'next/image';

export function LoadingScreen({ message = 'Loading...' }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key="loading-screen"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/70 backdrop-blur-md"
      >
        <div className="relative flex flex-col items-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center space-y-4"
          >
            <div className="relative w-20 h-20 mt-1.5">
              <Image
                src="/zentor2.svg"
                alt="Zentor Logo"
                fill
                className="object-contain"
                priority
              />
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
            <motion.div
              animate={{ rotate: 360 }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "linear"
              }}
              className="absolute w-24 h-24 border-t-2 border-gray-200/60 rounded-full -z-10"
            />
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ delay: 0.2 }}
              className="text-foreground/80 font-medium mt-8"
            >
              {message}
            </motion.p>
          </motion.div>
          <DotBackground className="absolute inset-0 -z-10 opacity-50" />
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
