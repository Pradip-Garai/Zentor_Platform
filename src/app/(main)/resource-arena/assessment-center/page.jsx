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
    <div className="relative mt-5 min-h-screen w-full overflow-hidden bg-[#0A0A0A] flex flex-col items-center">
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-7xl mx-auto">
          {filteredAssessments.map((assessment, index) => (
            <motion.div
              key={assessment.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => handleAssessmentClick(assessment.id)}
              className="group relative overflow-hidden rounded-2xl bg-gradient-to-b from-neutral-800/80 to-neutral-900/80 p-6 cursor-pointer border border-neutral-600/50 hover:border-neutral-400/50 transition-all duration-300"
            >
              <div className="relative z-10">
                <div className="mb-4">
                  <span className="inline-block p-3 rounded-2xl bg-gradient-to-br from-neutral-700 to-neutral-800 text-white">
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
                <h3 className="text-xl font-semibold text-white mb-2">
                  {assessment.name}
                </h3>
                <p className="text-sm text-gray-400 mb-4">
                  Test your knowledge in {assessment.name.toLowerCase()} with
                  our comprehensive assessments
                </p>
                <div className="flex items-center text-sm text-white">
                  <span>Start Assessment</span>
                  <svg
                    className="ml-2 w-4 h-4"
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
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AssessmentCenterPage;
