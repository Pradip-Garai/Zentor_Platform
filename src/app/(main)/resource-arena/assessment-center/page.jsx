"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { DotBackground } from "@/components/ui/DotBackground";
import { assessmentCategories } from "@/data/assessment";
import { useRouter } from "next/navigation";

const AssessmentCenterPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const assessments = assessmentCategories;

  const filteredAssessments =
    searchQuery === ""
      ? assessments
      : assessments.filter((assessment) =>
          assessment.name.toLowerCase().includes(searchQuery.toLowerCase())
        );

  const router = useRouter();
  const handleAssessmentClick = (assessmentId) => {
    router.push(`/resource-arena/assessment-center/${assessmentId}`);
  };

  return (
    <div className="relative mt-5 min-h-screen w-full overflow-hidden bg-black/80 flex flex-col items-center">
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
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-white to-gray-400 text-transparent bg-clip-text">
            Assessment Center
          </h1>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Test your knowledge and track your progress with our comprehensive
            assessment tools
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {filteredAssessments.map((assessment, index) => (
            <motion.div
              key={assessment.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => handleAssessmentClick(assessment.id)}
              className="group relative overflow-hidden h-full rounded-xl transition-all duration-300 cursor-pointer hover:border-card-foreground hover:border-1 border-1 border-transparent bg-gradient-to-b from-gray-700/40 to-gray-600/50 backdrop-blur-sm p-6"
            >
              <div className="relative z-10">
                <div className="mb-4">
                  <span className="inline-block p-3 rounded-2xl bg-white/10 text-white">
                    {/* Icon would go here */}
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </span>
                </div>
                <h3 className="text-2xl font-bold text-white mb-4">
                  {assessment.name}
                </h3>
                <ul className="mb-6 space-y-2">
                  <li className="flex items-center text-gray-300">
            
                    Test your knowledge in {assessment.name.toLowerCase()} with our comprehensive assessments
                  </li>
                </ul>
                <div className="mt-4 flex items-center text-sm">
                  <span className="text-white group-hover:text-white transition-colors">
                    Start Assessment
                  </span>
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
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AssessmentCenterPage;
