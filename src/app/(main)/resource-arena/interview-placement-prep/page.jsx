"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { DotBackground } from "@/components/ui/DotBackground";
import {
  Brain,
  Code,
  Users,
  FileText,
  PenTool,
  Video,
  MessagesSquare,
  Lightbulb,
} from "lucide-react";
import { Command, CommandInput } from "@/components/ui/command";

const InterviewPlacementPrepPage = () => {
  const [searchQuery, setSearchQuery] = useState("");

  const prepCategories = [
    {
      title: "Aptitude Preparation",
      description:
        "Master quantitative aptitude, logical reasoning, and verbal ability sections with comprehensive practice materials",
      link: "/resource-arena/interview-placement-prep/aptitude-preparation",
      icon: Brain,
      features: [
        "Quantitative aptitude materials",
        "Logical reasoning practice sets",
        "Verbal ability improvement",
      ],
    },
    {
      title: "Coding Round Preparation",
      description:
        "Practice data structures, algorithms, and coding problems with solutions and explanations tailored for technical interviews",
      link: "/resource-arena/interview-placement-prep/coding-round-preparation",
      icon: Code,
      features: [
        "Data structure fundamentals",
        "Algorithm problem solving",
        "Coding challenges with solutions",
      ],
    },
    {
      title: "Technical Round Preparation",
      description:
        "Prepare for technical interviews with comprehensive subject knowledge, system design, and programming concepts",
      link: "/resource-arena/interview-placement-prep/technical-round-preparation",
      icon: FileText,
      features: [
        "Core CS concept reviews",
        "System design principles",
        "Subject-specific preparation",
      ],
    },
    {
      title: "HR Round Preparation",
      description:
        "Get ready for HR interviews with common questions, best practices, and interview etiquette guidance",
      link: "/resource-arena/interview-placement-prep/hr-round-preparation",
      icon: Users,
      features: [
        "Common HR questions and answers",
        "Behavioral interview techniques",
        "Salary negotiation strategies",
      ],
    },
  ];

  const filteredCategories =
    searchQuery === ""
      ? prepCategories
      : prepCategories.filter(
          (category) =>
            category.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            category.description
              .toLowerCase()
              .includes(searchQuery.toLowerCase())
        );

  return (
    <div className="relative mt-5 min-h-screen w-full overflow-hidden bg-black/70 flex flex-col items-center">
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
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r h-20 sm:h-15 from-white to-gray-400 text-transparent bg-clip-text">
            Interview & Placement Prep
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-8">
            Comprehensive resources and tools to help you excel in every phase
            of the interview process
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-7xl mx-auto">
          {filteredCategories.map((category, index) => {
            const Icon = category.icon;
            return (
              <motion.div
                key={category.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="relative"
              >
                <Link href={category.link}>
                  <div className="group relative overflow-hidden h-full rounded-xl transition-all duration-300 cursor-pointer hover:border-card-foreground hover:border-1 border-1 border-transparent bg-gradient-to-b from-gray-700/40 to-gray-600/50 backdrop-blur-sm p-6">
                    <h3 className="text-2xl font-bold text-white mb-4">
                      {category.title}
                    </h3>

                    <ul className="mb-6 space-y-2">
                      {category.features.map((feature, idx) => (
                        <li
                          key={idx}
                          className="flex items-center text-gray-300"
                        >
                          <span className="inline-block w-2 h-2 mr-2 mt-0.5 bg-white rounded-full"></span>
                          {feature}
                        </li>
                      ))}
                    </ul>

                    <p className="text-gray-400 text-sm">
                      {category.description}
                    </p>

                    <div className="mt-4 flex items-center text-sm">
                      <span className="text-white group-hover:text-white transition-colors">
                        Explore
                      </span>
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

export default InterviewPlacementPrepPage;
