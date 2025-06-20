"use client";

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { DotBackground } from '@/components/ui/DotBackground';
import { FileText, ArrowLeft, FileCheck, BookOpen } from 'lucide-react';

const tools = [
  {
    title: "Cover Letter Generator",
    description: "Generate tailored cover letters for different job applications and companies",
    link: "/resource-arena/resume-cover-tools/cover-letter-generator",
    features: [
      "Company-specific templates",
      "Role-based customization",
      "Professional formatting options",
      "Multiple export formats"
    ]
  },
  {
    title: "Resume Builder",
    description: "Build a professional resume with our easy-to-use tools and templates",
    link: "/resource-arena/resume-cover-tools/resume-builder",
    features: [
      "Industry-specific templates",
      "Skills and experience optimization",
      "Export to multiple formats",
      "Real-time preview"
    ]
  },
  {
    title: "ATS Resume Checker",
    description: "Check your resume against Applicant Tracking Systems to ensure it gets through filters",
    link: "/resource-arena/resume-cover-tools/ats-checker",
    features: [
      "Keyword optimization",
      "Format compatibility checking",
      "Improvement suggestions",
      "Score analytics"
    ]
  }
];

const ResumeCoverToolsPage = () => {
  return (
    <div className="relative -mt-5 min-h-screen w-full overflow-hidden bg-[#0A0A0A] flex flex-col items-center">
      <DotBackground className="absolute inset-0" />
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-blue-500/20 rounded-full blur-3xl opacity-20"></div>
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-purple-500/20 rounded-full blur-3xl opacity-20"></div>
      
      <div className="container max-w-7xl mx-auto px-4 md:px-8 py-16 relative z-10">
        <div className="mb-8">
          <Link href="/resource-arena">
            <motion.button 
              className="inline-flex items-center text-gray-400 hover:text-white transition-colors text-sm md:text-base group"
              whileHover={{ x: -4 }}
              whileTap={{ scale: 0.95 }}
            >
              <ArrowLeft className="w-5 h-5 mr-2 group-hover:mr-3 transition-all" />
              Back to Resource Arena
            </motion.button>
          </Link>
        </div>

        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-white to-gray-400 text-transparent bg-clip-text">
            Resume & Cover Letter Tools
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-8">
            Professional tools to create, optimize, and track your job application materials
          </p>
        </motion.div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {tools.map((tool, index) => (
            <motion.div
              key={tool.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="relative"
            >                
              <Link href={tool.link}>
                <div className="group relative overflow-hidden h-full rounded-xl transition-all duration-300 cursor-pointer hover:border-card-foreground hover:border-1 border-1 border-transparent bg-gradient-to-b from-gray-700/40 to-gray-600/50 backdrop-blur-sm p-6">
                  <h3 className="text-2xl font-bold text-white mb-4">
                    {tool.title}
                  </h3>
                  
                  <ul className="mb-6 space-y-2">
                    {tool.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center text-gray-300">
                        <span className="inline-block w-2 h-2 mr-2 mt-0.5 bg-white rounded-full"></span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                  
                  <p className="text-gray-400 text-sm">
                    {tool.description}
                  </p>
                  
                  <div className="mt-4 flex items-center text-sm">
                    <span className="text-white group-hover:text-white transition-colors">Get Started</span>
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

export default ResumeCoverToolsPage;