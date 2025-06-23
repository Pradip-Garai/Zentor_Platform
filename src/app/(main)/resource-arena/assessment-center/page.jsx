"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { DotBackground } from "@/components/ui/DotBackground";
import { assessmentCategories } from "@/data/assessment";

import { useRouter } from "next/navigation";

const AssessmentCenterPage = () => {
  const [searchQuery, setSearchQuery] = useState("");

  const assessments = assessmentCategories;
  console.log("assessmentCategories:", assessmentCategories); // Log the imported data

  const filteredAssessments =
    searchQuery === ""
      ? assessments
      : assessments.filter((assessment) =>
          assessment.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
  console.log("filteredAssessments:", filteredAssessments); // Log the filtered data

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
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-7xl mx-auto">
          {filteredAssessments.map((assessment, index) => {
            return (
              <motion.div
                key={assessment.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="relative"
              >
                <button onClick={() => handleAssessmentClick(assessment.id)}>
                  <div className="group relative overflow-hidden h-full rounded-xl transition-all duration-300 cursor-pointer hover:border-card-foreground hover:border-1 border-1 border-transparent bg-gradient-to-b from-gray-700/40 to-gray-600/50 backdrop-blur-sm p-6">
                    <h3 className="text-2xl font-bold text-white mb-4">
                      {assessment.name}
                    </h3>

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
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default AssessmentCenterPage;
