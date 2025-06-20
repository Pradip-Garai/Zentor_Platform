"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";

// Function to normalize company IDs
const normalizeCompanyId = (id) => {
  return id.toLowerCase().replace(/\s+/g, '-');
};

export default function CompanyPage() {
  const params = useParams();
  const router = useRouter();
  const companyId = normalizeCompanyId(params.companyId);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState("rounds");

  useEffect(() => {
    const fetchCompanyData = async () => {
      try {
        setLoading(true);
        const querySnapshot = await getDocs(collection(db, "Companies"));
        const companiesData = querySnapshot.docs.map((doc) => doc.data());
        
        const foundCompany = companiesData.find(
          (comp) => normalizeCompanyId(comp.name) === companyId
        );
        
        setCompany(foundCompany);
      } catch (error) {
        console.error("Error fetching company data:", error);
        setCompany(null); // Ensure company is null on error
      } finally {
        setLoading(false);
      }
    };

    fetchCompanyData();
  }, [companyId]); // Refetch if companyId changes

  if (loading) {
    return (
      <div className="min-h-screen bg-black/95 flex items-center justify-center">
        <div className="text-center p-8">
          <h1 className="text-3xl font-bold text-white mb-4">Loading...</h1>
          <p className="text-gray-400 mb-8">Fetching company details.</p>
        </div>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="min-h-screen bg-black/95 flex items-center justify-center">
        <div className="text-center p-8">
          <h1 className="text-3xl font-bold text-white mb-4">Company Not Found</h1>
          <p className="text-gray-400 mb-8">We couldn't find the company you're looking for.</p>
          <Link href="/resource-arena/explore-companies-tech/company-profiles">
            <motion.button
              className="inline-flex items-center text-blue-400 hover:text-blue-300 transition-colors text-lg"
              whileHover={{ x: -4 }}
              whileTap={{ scale: 0.95 }}
            >
              <svg
                className="w-5 h-5 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              Back to Companies List
            </motion.button>
          </Link>
        </div>
      </div>
    );
  }

  // Define the desired order of sections
  const sectionOrder = ['about', 'portal', 'rounds', 'syllabus', 'cutoff', 'questions', 'prep'];

  // Create sidebar items based on the desired order and fetched company data
  const sidebarItems = company ? sectionOrder
    .filter(key => company.sections && company.sections[key]) // Filter out keys that don't exist in company.sections
    .map(key => ({
      id: key,
      ...company.sections[key]
    })) : [];

  const renderSectionContent = () => {
    if (!company || !company.sections || !company.sections[activeSection]) {
      return null; // Or a default message/component
    }

    const currentSection = company.sections[activeSection];

    if (activeSection === 'about') {
      return (
        <div className="space-y-6">
          <h2 className="text-2xl font-semibold mb-6 text-white">{currentSection.title}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-800/50 p-4 rounded-md">
              <h3 className="text-lg font-medium text-blue-400 mb-2">Origin</h3>
              <p className="text-gray-300 text-sm">{currentSection.content.origin}</p>
            </div>
            <div className="bg-gray-800/50 p-4 rounded-md">
              <h3 className="text-lg font-medium text-blue-400 mb-2">Services</h3>
              <p className="text-gray-300 text-sm">{currentSection.content.services}</p>
            </div>
            <div className="bg-gray-800/50 p-4 rounded-md">
              <h3 className="text-lg font-medium text-blue-400 mb-2">Locations</h3>
              <ul className="list-disc pl-5 text-gray-300 text-sm space-y-1">
                {currentSection.content.locations.split(',').map((location, idx) => (
                  <li key={idx}>{location.trim()}</li>
                ))}
              </ul>
            </div>
            <div className="bg-gray-800/50 p-4 rounded-md">
              <h3 className="text-lg font-medium text-blue-400 mb-2">Job Roles</h3>
              <ul className="list-disc pl-5 text-gray-300 text-sm space-y-1">
                {currentSection.content.jobRoles.map((role, idx) => (
                  <li key={idx}>{role}</li>
                ))}
              </ul>
            </div>
            <div className="bg-gray-800/50 p-4 rounded-md">
              <h3 className="text-lg font-medium text-blue-400 mb-2">Tech Stack</h3>
              <ul className="list-disc pl-5 text-gray-300 text-sm space-y-1">
                {currentSection.content.techStack.map((tech, idx) => (
                  <li key={idx}>{tech}</li>
                ))}
              </ul>
            </div>
            <div className="bg-gray-800/50 p-4 rounded-md">
              <h3 className="text-lg font-medium text-blue-400 mb-2">Work Culture</h3>
              <ul className="list-disc pl-5 text-gray-300 text-sm space-y-1">
                {currentSection.content.workCulture.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      );
    } else if (activeSection === 'portal') {
      return (
        <div className="space-y-6">
          <h2 className="text-2xl font-semibold mb-6 text-white">{currentSection.title}</h2>
           <a
              href={currentSection.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center text-blue-400 hover:text-blue-300 transition-colors text-base md:text-lg font-medium"
            >
              Visit Career Portal
              <svg
                className="w-5 h-5 md:w-6 md:h-6 ml-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                />
              </svg>
            </a>
        </div>
      );
    } else if (activeSection === "prep") {
       return (
         <div className="space-y-6">
          <h2 className="text-2xl font-semibold mb-6 text-white">{currentSection.title}</h2>
            <Link href="/resource-arena/interview-placement-prep">
              <motion.button
                className="inline-flex items-center justify-center w-full px-6 py-3 text-base font-medium text-white bg-blue-600 rounded-lg shadow-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Start Your Preparation Journey
                <svg
                  className="w-5 h-5 ml-2 -mr-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                  />
                </svg>
              </motion.button>
            </Link>
         </div>
      );
    } else {
      return (
        <div className="space-y-6">
          <h2 className="text-2xl font-semibold mb-6 text-white">{currentSection.title}</h2>
          <ul className="space-y-4">
            {currentSection.content.map((item, index) => (
              <motion.li
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-start bg-gray-800/50 p-4 rounded-md border border-gray-700"
              >
                <span className="text-blue-400 mr-3 shrink-0 text-lg">•</span>
                <span className="text-gray-300 text-base">{item}</span>
              </motion.li>
            ))}
          </ul>
        </div>
      );
    }
  };

  return (
    <div className="min-h-screen bg-black">
      <div className="sticky top-0 z-10 w-full bg-background px-4 py-4 md:py-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center mb-4">
            <Link href="/resource-arena/explore-companies-tech/company-profiles">
              <motion.button
                className="inline-flex items-center text-gray-400 hover:text-white transition-colors text-sm md:text-base group"
                whileHover={{ x: -4 }}
                whileTap={{ scale: 0.95 }}
              >
                <svg
                  className="w-4 h-4 md:w-5 md:h-5 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
                Back to Companies
              </motion.button>
            </Link>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
            <div className="w-16 h-16 md:w-20 md:h-20 relative">
              <Image
                src={company.logo}
                alt={`${company.name} logo`}
                fill
                style={{ objectFit: "contain" }}
                priority
              />
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl text-center sm:text-left font-bold bg-gradient-to-r from-white to-gray-400 text-transparent bg-clip-text">
              {company.name}
            </h1>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 md:px-6 md:py-8">
        <div className="flex flex-col lg:flex-row gap-6 md:gap-8">
  
          <div className="lg:w-64 flex lg:flex-col gap-2 overflow-x-auto lg:overflow-x-visible pb-4 lg:pb-0">
            <div className="flex lg:flex-col ite gap-2 min-w-max lg:min-w-0">                
              {sidebarItems.map((item) => {
                const isActive = activeSection === item.id;
                const baseClasses = "w-full px-4 py-2.5 md:py-3 rounded-lg transition-all whitespace-nowrap text-sm md:text-base";
                const activeClasses = "bg-blue-500/60 text-white shadow-lg shadow-blue-900/20";
                const inactiveClasses = "bg-gray-900 text-gray-300 hover:bg-gray-800";
                const prepClasses = "bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-900/20";

                if (item.id === "prep") {
                  return (
                    <Link href="/resource-arena/interview-placement-prep" key={item.id}>
                      <motion.button
                        className={`${baseClasses} ${prepClasses}`}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <span className="flex items-center justify-center">
                          {item.title}
                          <svg
                            className="w-4 h-4 ml-2"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M13 7l5 5m0 0l-5 5m5-5H6"
                            />
                          </svg>
                        </span>
                      </motion.button>
                    </Link>
                  );
                } else {
                  return (
                    <motion.button
                      key={item.id}
                      onClick={() => setActiveSection(item.id)}
                      className={`${baseClasses} ${isActive ? activeClasses : inactiveClasses}`}
                      whileTap={{ scale: 0.98 }}
                    >
                      {item.title}
                    </motion.button>
                  );
                }
              })}
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSection}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-gradient-to-br from-gray-900 to-black rounded-lg border border-gray-800 p-4 md:p-6"
              >
                {renderSectionContent()}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
