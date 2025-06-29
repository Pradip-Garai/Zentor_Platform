"use client";

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { DotBackground } from '@/components/ui/DotBackground';
import ProtectedRoute from '@/components/protected-route';

const TechnicalRoundPage = () => {
  const resources = [
    {
      title: "Technical Interview Preparation",
      description: "Comprehensive guides and practice material to prepare for technical interviews",
      link: "technical-round-preparation/technical-interview-preperation",
      features: [
        "Data Structures & Algorithms",
        "System Design Basics",
        "Programming Language Fundamentals",
        "Mock Technical Interview Sessions"
      ]
    },
    {
      title: "Technical Interview Resources",
      description: "Curated resources to help you excel in your technical interviews",
      link: "technical-round-preparation/technical-interview-resources",
      features: [
        "Interview Question Bank",
        "Company-specific Tech Patterns",
        "Reference Materials Library",
        "Problem Solving Techniques"
      ]
    }
  ];
  
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-black/70 flex flex-col items-center">
      <DotBackground className="absolute inset-0" />
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-blue-500/20 rounded-full blur-3xl opacity-20"></div>
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-purple-500/20 rounded-full blur-3xl opacity-20"></div>
      
      <div className="container max-w-7xl mx-auto px-4 md:px-8 py-16 relative z-10">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl h-20 sm:h-15 md:text-5xl font-bold mb-4 bg-gradient-to-r from-white to-gray-400 text-transparent bg-clip-text">
            Technical Round Preparation
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-8">
            Master technical interviews with our comprehensive preparation resources and guides
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {resources.map((resource, index) => (
            <motion.div
              key={resource.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="relative"
            >                
              <Link href={resource.link}>
                <div className="group relative overflow-hidden h-full rounded-xl transition-all duration-300 cursor-pointer hover:border-card-foreground hover:border-1 border-1 border-transparent bg-gradient-to-b from-gray-700/40 to-gray-600/50 backdrop-blur-sm p-6">
                  <h3 className="text-2xl font-bold text-white mb-4">
                    {resource.title}
                  </h3>
                  
                  <ul className="mb-6 space-y-2">
                    {resource.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center text-gray-300">
                        <span className="inline-block w-2 h-2 mr-2 mt-0.5 bg-white rounded-full"></span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                  
                  <p className="text-gray-400 text-sm">
                    {resource.description}
                  </p>
                  
                  <div className="mt-4 flex items-center text-sm">
                    <span className="text-white group-hover:text-white transition-colors">Explore</span>
                    <svg
                      className="ml-2 w-4 h-4 mt-1 text-white group-hover:text-white transition-colors"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M17 8l4 4m0 0l-4 4m4-4H3"
                      />
                    </svg>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

const ProtectedTechnicalRoundPage = () => (
  <ProtectedRoute requireProfile={true}>
    <TechnicalRoundPage />
  </ProtectedRoute>
);

export default ProtectedTechnicalRoundPage;