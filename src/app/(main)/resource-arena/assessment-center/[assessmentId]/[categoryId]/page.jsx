"use client";

import React from "react";
import { useRouter, useParams } from "next/navigation";
import { assessmentCategories } from "../../../../../../data/assessment";
import { motion } from "framer-motion";

const AssessmentSubcategoriesPage = () => {
  const router = useRouter();
  const params = useParams();
  const { assessmentId, categoryId } = params;

  // Decode the categoryId from URL to handle special characters like '+' in 'c++'
  const decodedCategoryId = decodeURIComponent(categoryId);
  
  const assessment = assessmentCategories.find(
    (cat) => cat.id === assessmentId
  );
  const category = assessment?.category.find(
    (subCat) => subCat.id === decodedCategoryId
  );

  if (!assessment || !category) {
    return (
      <div className="mt-30 text-3xl text-red-500 bg-black/80 min-h-screen">
        Category not found
      </div>
    );
  }

  const handleSubcategoryClick = (subcategoryId) => {
    // Properly encode the IDs to handle special characters in the URL
    const encodedCategoryId = encodeURIComponent(categoryId);
    const encodedSubcategoryId = encodeURIComponent(subcategoryId);
    
    router.push(
      `/resource-arena/assessment-center/${assessmentId}/${encodedCategoryId}/${encodedSubcategoryId}`
    );
  };

  return (
    <div className="relative mt-5 min-h-screen w-full overflow-hidden bg-black/80 flex flex-col items-center py-16">
      {/* Background elements */}
      <div className="absolute inset-0 bg-dot-pattern opacity-10"></div>
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-blue-500/20 rounded-full blur-3xl opacity-20"></div>
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-purple-500/20 rounded-full blur-3xl opacity-20"></div>

      <div className="container max-w-7xl mx-auto px-4 md:px-8 relative z-10">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl h-12 sm:h-15  md:text-5xl font-bold mb-4 bg-gradient-to-r from-white to-gray-400 text-transparent bg-clip-text">
            {category.name} Topics
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-8">
            Select a topic to view the test syllabus.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {category.subcategories.map((subcategory, index) => (
            <motion.div
              key={subcategory.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <button
                onClick={() => handleSubcategoryClick(subcategory.id)}
                className="w-full text-left"
              >
                <div className="group relative overflow-hidden h-full rounded-xl transition-all duration-300 cursor-pointer hover:border-card-foreground hover:border-1 border-1 border-transparent bg-gradient-to-b from-gray-700/40 to-gray-600/50 backdrop-blur-sm p-6">
                  <h3 className="text-2xl font-bold text-white mb-2">
                    {subcategory.name}
                  </h3>
                  <div className="mt-4 flex items-center text-sm">
                    <span className="text-white group-hover:text-white transition-colors">
                      View Syllabus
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
          ))}
        </div>
      </div>
    </div>
  );
};

export default AssessmentSubcategoriesPage;
