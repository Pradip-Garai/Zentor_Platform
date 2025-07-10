"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { assessmentCategories } from "../../../../../../../data/assessment";
import { motion } from "framer-motion";

const SyllabusPage = () => {
  const params = useParams();
  const router = useRouter();
  const { assessmentId, categoryId, subcategoryId } = params;

  // Decode URL parameters to handle special characters
  const decodedCategoryId = decodeURIComponent(categoryId);
  const decodedSubcategoryId = decodeURIComponent(subcategoryId);

  const assessment = assessmentCategories.find(
    (cat) => cat.id === assessmentId
  );
  const category = assessment?.category.find(
    (subCat) => subCat.id === decodedCategoryId
  );
  const subcategory = category?.subcategories.find(
    (item) => item.id === decodedSubcategoryId
  );

  if (!assessment || !category || !subcategory) {
    return (
      <div className="mt-30 text-3xl text-red-500 bg-black/80 min-h-screen">
        Syllabus not found
      </div>
    );
  }

  const handleTopicClick = (topic) => {
    // Generate a slug for the topic
    const topicId = topic
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
      
    // Properly encode all IDs for the URL
    const encodedCategoryId = encodeURIComponent(categoryId);
    const encodedSubcategoryId = encodeURIComponent(subcategoryId);
    const encodedTopicId = encodeURIComponent(topicId);
    
    router.push(
      `/resource-arena/assessment-center/${assessmentId}/${encodedCategoryId}/${encodedSubcategoryId}/${encodedTopicId}`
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
          <h1 className="text-4xl md:text-5xl h-22 sm:h-15 font-bold mb-4 bg-gradient-to-r from-white to-gray-400 text-transparent bg-clip-text">
            {subcategory.name} Syllabus
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-8">
            Detailed topics for {subcategory.name}. Click on a topic to start a
            test.
          </p>
        </motion.div>

        <div className="bg-gray-800/50 rounded-xl p-6 max-w-3xl mx-auto">
          <ul className="list-disc list-inside text-gray-300 space-y-2">
            {subcategory.syllabus.map((item, index) => (
              <li key={index}>
                <button
                  onClick={() => handleTopicClick(item)}
                  className="text-blue-400 hover:underline focus:outline-none"
                >
                  {item}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default SyllabusPage;
