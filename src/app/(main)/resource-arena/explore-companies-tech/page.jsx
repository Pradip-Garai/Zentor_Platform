"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { DotBackground } from '@/components/ui/DotBackground';
import { Building2, BookOpen, Code, Briefcase, TrendingUp, Database } from 'lucide-react';
import { Command, CommandInput } from "@/components/ui/command";

const ExploreCompaniesPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  
  const companyCategories = [
    {
      title: "Company Profiles",
      description: "Detailed information about top tech companies, their history, culture, and work environment",
      link: "/resource-arena/explore-companies-tech/company-profiles",
      features: [
        "Company profiles and overviews",
        "Leadership and organizational structure",
        "Company values and mission"
      ]
    },
    {
      title: "Industry Insights",
      description: "Stay updated with the latest trends, market analysis, and future prospects across different tech sectors",
      link: "/resource-arena/explore-companies-tech/industry-insights",
      features: [
        "Market trends and industry reports",
        "Emerging technologies and innovations",
        "Industry challenges and opportunities"
      ]
    },
    {
      title: "Tech Stacks",
      description: "Discover the technologies and tools used by different companies and learn how they build their products",
      link: "/resource-arena/explore-companies-tech/tech-stacks",
      features: [
        "Technology stacks by company",
        "Programming languages and frameworks",
        "Development tools and platforms"
      ]
    },
  ];
  
  const filteredCategories = searchQuery === "" ? companyCategories : companyCategories.filter(category =>
    category.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    category.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
            Explore Companies & Tech
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-8">
            Learn about company structures, technologies, and industry landscapes to prepare for your career
          </p>
        </motion.div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {filteredCategories.map((category, index) => {
            return (
              <motion.div
                key={category.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="relative"
              >                
              <Link href={category.link}>
                  <div className="group relative overflow-hidden h-full rounded-xl transition-all duration-300 cursor-pointer hover:border-card-foreground hover:border-1 border-1 border-transparent bg-gradient-to-b
                  from-gray-700/40 to-gray-600/50 backdrop-blur-sm p-6">
                    <h3 className="text-2xl font-bold text-white mb-4">
                      {category.title}
                    </h3>
                    
                    <ul className="mb-6 space-y-2">
                      {category.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center text-gray-300">
                          <span className="inline-block w-2 h-2 mr-2 mt-0.5 bg-white rounded-full"></span>
                          {feature}
                        </li>
                      ))}
                    </ul>
                    
                    <p className="text-gray-400 text-sm">
                      {category.description}
                    </p>
                    
                    <div className="mt-4 flex items-center text-sm">
                      <span className="text-white group-hover:text-white transition-colors">Explore</span>
                      <svg
                        className={`ml-2 w-4 h-4 mt-1 text-white group-hover:text-white transition-colors`}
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
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ExploreCompaniesPage;