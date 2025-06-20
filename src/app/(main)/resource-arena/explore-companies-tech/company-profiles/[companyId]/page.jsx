"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { LoadingScreen } from "@/components/ui/loading-screen";
import { 
  Globe, 
  Building, 
  Briefcase, 
  Code, 
  Users, 
  Calendar,
  MapPin
} from "lucide-react";

// Function to normalize company IDs
const normalizeCompanyId = (id) => {
  return id.toLowerCase().replace(/\s+/g, '-');
};

export default function CompanyPage() {
  const params = useParams();
  const router = useRouter();  const companyId = normalizeCompanyId(params.companyId);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState("about");
  useEffect(() => {
    const fetchCompanyData = async () => {
      try {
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

    fetchCompanyData();  }, [companyId]); // Refetch if companyId changes
    // Show loading screen during loading
  if (loading) {
    return <LoadingScreen message="Loading company profile..." />;
  }
  
  // Only show "Company Not Found" when loading is complete and there's no company
  if (!company) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-black to-gray-900 flex items-center justify-center">
        <div className="text-center p-8 max-w-md w-full">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
          >
            <div className="w-24 h-24 rounded-full bg-red-500/20 mx-auto flex items-center justify-center">
              <motion.div
                animate={{
                  scale: [1, 1.1, 1],
                  opacity: [0.5, 1, 0.5],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                <svg
                  className="w-12 h-12 text-red-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </motion.div>
            </div>
            <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-white">Company Not Found</h1>
            <div className="bg-gray-800/50 rounded-lg p-4 backdrop-blur-sm border border-gray-700/50">
              <p className="text-gray-300 mb-4">We couldn't find the company you're looking for. It may have been removed or the URL might be incorrect.</p>
              <Link href="/resource-arena/explore-companies-tech/company-profiles">
                <motion.button
                  className="inline-flex items-center justify-center px-5 py-3 bg-blue-600/80 hover:bg-blue-600 text-white rounded-lg transition-colors text-base w-full"
                  whileHover={{ y: -2 }}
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
          </motion.div>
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
        <div className="space-y-8">
          <div className="text-center space-y-3">
            <motion.h2 
              className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-white text-transparent bg-clip-text pb-1"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {currentSection.title}
            </motion.h2>
            <motion.div 
              className="h-1 w-24 bg-gradient-to-r from-blue-500 to-blue-300 rounded-full mx-auto"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 96, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.7 }}
            />
          </div>
          
          {/* Company Origin and Services */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">            <motion.div 
              className="bg-gradient-to-br from-gray-800/80 to-gray-900/90 p-6 rounded-xl border border-gray-700/50 shadow-lg backdrop-blur-sm"
              whileHover={{ y: -5, boxShadow: "0 10px 25px -5px rgba(59, 130, 246, 0.1)" }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: 0.1 }}
            >
              <div className="flex items-center mb-4">
                <div className="p-2.5 bg-blue-500/20 rounded-lg mr-4">
                  <Building className="h-6 w-6 text-blue-400" />
                </div>
                <h3 className="text-xl font-semibold text-white">Company Origin</h3>
              </div>
              <p className="text-gray-300 leading-relaxed">{currentSection.content.origin}</p>
            </motion.div>
              <motion.div 
              className="bg-gradient-to-br from-gray-800/80 to-gray-900/90 p-6 rounded-xl border border-gray-700/50 shadow-lg backdrop-blur-sm"
              whileHover={{ y: -5, boxShadow: "0 10px 25px -5px rgba(59, 130, 246, 0.1)" }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: 0.2 }}
            >
              <div className="flex items-center mb-4">
                <div className="p-2.5 bg-blue-500/20 rounded-lg mr-4">
                  <Globe className="h-6 w-6 text-blue-400" />
                </div>
                <h3 className="text-xl font-semibold text-white">Services</h3>
              </div>
              <p className="text-gray-300 leading-relaxed">{currentSection.content.services}</p>
            </motion.div>
          </div>
          
          {/* Company Locations */}
          <motion.div 
            className="bg-gradient-to-br from-gray-800/80 to-gray-900/90 p-6 rounded-xl border border-gray-700/50 shadow-lg backdrop-blur-sm mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="flex items-center mb-6">
              <div className="p-2.5 bg-blue-500/20 rounded-lg mr-4">
                <MapPin className="h-6 w-6 text-blue-400" />
              </div>
              <h3 className="text-xl font-semibold text-white">Global Presence</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-3">
              {currentSection.content.locations.split(',').map((location, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + (idx * 0.05) }}
                  className="flex items-center"
                >
                  <div className="h-2 w-2 rounded-full bg-blue-400 mr-3"></div>
                  <span className="text-gray-300">{location.trim()}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
          
          {/* Skills and Technologies */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <motion.div 
              className="bg-gradient-to-br from-gray-800/80 to-gray-900/90 p-6 rounded-xl border border-gray-700/50 shadow-lg backdrop-blur-sm"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <div className="flex items-center mb-4">
                <div className="p-2.5 bg-blue-500/20 rounded-lg mr-4">
                  <Briefcase className="h-6 w-6 text-blue-400" />
                </div>
                <h3 className="text-xl font-semibold text-white">Job Roles</h3>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {currentSection.content.jobRoles.map((role, idx) => (
                  <motion.div 
                    key={idx} 
                    className="flex items-center pl-2 py-2 border-l-2 border-blue-500/30 hover:border-blue-400 transition-colors"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + (idx * 0.05) }}
                  >
                    <span className="text-gray-300">{role}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
            
            <motion.div 
              className="bg-gradient-to-br from-gray-800/80 to-gray-900/90 p-6 rounded-xl border border-gray-700/50 shadow-lg backdrop-blur-sm"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <div className="flex items-center mb-4">
                <div className="p-2.5 bg-blue-500/20 rounded-lg mr-4">
                  <Code className="h-6 w-6 text-blue-400" />
                </div>
                <h3 className="text-xl font-semibold text-white">Tech Stack</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {currentSection.content.techStack.map((tech, idx) => (
                  <motion.span 
                    key={idx} 
                    className="inline-block py-1.5 px-3 bg-blue-500/10 text-blue-300 text-sm rounded-full border border-blue-500/20"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5 + (idx * 0.05) }}
                    whileHover={{ scale: 1.05, backgroundColor: "rgba(59, 130, 246, 0.2)" }}
                  >
                    {tech}
                  </motion.span>
                ))}
              </div>
            </motion.div>
            
            <motion.div 
              className="bg-gradient-to-br from-gray-800/80 to-gray-900/90 p-6 rounded-xl border border-gray-700/50 shadow-lg backdrop-blur-sm lg:col-span-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <div className="flex items-center mb-4">
                <div className="p-2.5 bg-blue-500/20 rounded-lg mr-4">
                  <Users className="h-6 w-6 text-blue-400" />
                </div>
                <h3 className="text-xl font-semibold text-white">Work Culture</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {currentSection.content.workCulture.map((item, idx) => (
                  <motion.div 
                    key={idx} 
                    className="bg-blue-900/10 border border-blue-500/10 p-3 rounded-lg"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.6 + (idx * 0.05) }}
                    whileHover={{ backgroundColor: "rgba(59, 130, 246, 0.15)", borderColor: "rgba(59, 130, 246, 0.3)" }}
                  >
                    <p className="text-gray-300 text-sm">{item}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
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
