"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { DotBackground } from '@/components/ui/DotBackground';
import ProtectedRoute from '@/components/protected-route';
import { useAuth } from '@/context/AuthContext';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { industries } from '@/data/industries';
import { userCache } from '@/lib/utils';

const ResourceArenaPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [userProfile, setUserProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const { user, loading } = useAuth();
  
  useEffect(() => {
    const fetchUserProfile = async () => {
      // Show loading state only if no cached data is available
      const hasCache = userCache.getProfile(user?.uid);
      setIsLoading(!hasCache);
      
      if (user?.uid) {
        try {
          // Try to get cached profile data first if available
          const cachedProfile = userCache.getProfile(user.uid);
          if (cachedProfile) {
            setUserProfile(cachedProfile);
            setIsLoading(false);
          }
          
          // Still fetch from Firestore to ensure data is up to date
          const userRef = doc(db, "users", user.uid);
          const userDoc = await getDoc(userRef);
          
          if (userDoc.exists()) {
            const profileData = userDoc.data();
            setUserProfile(profileData);
            
            // Cache the profile data
            userCache.setProfile(user.uid, profileData);
            
            // Double-check profile completion
            if (!profileData.profileCompleted) {
              // Redirect to onboarding if somehow user reached here without completed profile
              window.location.href = '/onboarding';
            }
          }
        } catch (error) {
          console.error("Error fetching user profile:", error);
        } finally {
          setIsLoading(false);
        }
      } else {
        setIsLoading(false);
      }
    };
    
    fetchUserProfile();
  }, [user]);
  
  const resourceCategories = [
    {
      title: "Explore Companies & Tech",
      description: "Learn about Company and Technology landscape",
      link: "/resource-arena/explore-companies-tech",
      features: [
        "Company About",
        "Industry InsInsights",
        "Explore Techstack"
      ]
    },
    {
      title: "Interview & Placement Prep",
      description: "Prepare for Placement with tailored resources",
      link: "/resource-arena/interview-placement-prep",
      features: [
        "Aptitude preparation",
        "Coding round preparation",
        "HR round preparation",
        "Technical round preparation"
      ]
    },
    {
      title: "Resume & Cover Tools",
      description: "Build Your Professional profile with ease",
      link: "/resource-arena/resume-cover-tools",
      features: [
        "Cover Letter Generate",
        "Resume Builder",
        "ATS Resume Checker"
      ]
    },
    {
      title: "Pathfinder",
      description: "Generate customized roadmaps for any skill or topic you want to master.",
      link: "/resource-arena/pathfinder",
      features: [
        "Roadmap Generator",
        "Goal Setting and Tracking",
        "Skill Gap Analysis"
      ]
    },
    {
      title: "Assessment Center",
      description: "Assess and Improve your skills",
      link: "/resource-arena/assessment-center",
      features: [
        "Skill Evaluation Tests",
        "Quizzes by Topic",
        "Performance Insights"
      ]
    },
    {
      title: "Community Space",
      description: "Connect with like-minded individuals and share knowledge",
      link: "/resource-arena/assessment-center",
      features: [
        "Discussion Forums",
        "Resource Sharing",
        "Networking Opportunities"
      ]
    },

  ];
  
  const filteredResources = searchQuery === "" ? resourceCategories : resourceCategories.filter(resource =>
    resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    resource.description.toLowerCase().includes(searchQuery.toLowerCase())
  );
  return (
    <div className="relative -mt-5 min-h-screen w-full overflow-hidden bg-[#0A0A0A] flex flex-col items-center">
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
          {isLoading ? (
            // Skeleton loader for the welcome message
            <>
              <div className="h-12 md:h-14 w-3/4 mx-auto bg-gray-700 animate-pulse rounded mb-4"></div>
              <div className="h-5 w-1/2 mx-auto bg-gray-700 animate-pulse rounded mb-2"></div>
              <div className="h-4 w-2/3 mx-auto bg-gray-700 animate-pulse rounded mb-8"></div>
            </>
          ) : userProfile ? (
            <>
              <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-white to-gray-400 text-transparent bg-clip-text">
                Welcome, {userProfile.displayName || user?.displayName || 'there'}!
              </h1>
              <p className="text-lg text-gray-300 max-w-2xl mx-auto mb-2">
                {userProfile.specialization ? `${userProfile.specialization} Specialist` : 'Professional'}
                {userProfile.yearsOfExperience ? ` with ${userProfile.yearsOfExperience} years of experience` : ''}
              </p>
              
              {/* Education & Employment Info */}
              <div className="flex flex-wrap justify-center gap-x-6 max-w-2xl mx-auto mb-2 text-sm">
                {userProfile.collegeName && (
                  <p className="text-gray-300">
                    <span className="text-primary">📚</span> {userProfile.collegeName}
                    {userProfile.degree && ` • ${userProfile.degree}`}
                    {userProfile.graduationYear && ` (${userProfile.graduationYear})`}
                  </p>
                )}
                  {userProfile.employmentStatus === 'fresher' ? (
                  <p className="text-gray-300">
                    <span className="text-primary">🚀</span> Fresher
                    {userProfile.jobTitle && ` • Targeting: ${userProfile.jobTitle}`}
                  </p>
                ) : userProfile.companyName && (
                  <p className="text-gray-300">
                    <span className="text-primary">💼</span> {userProfile.companyName}
                    {userProfile.jobTitle && ` • ${userProfile.jobTitle}`}
                  </p>
                )}
              </div>
              
              <p className="text-md text-gray-400 max-w-2xl mx-auto mb-8">
                Your personalized resource hub for {userProfile.industry && 
                  industries.find(i => i.id === userProfile.industry)?.name || 'your industry'}
              </p>
            </>
          ) : (
            <>
              <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-white to-gray-400 text-transparent bg-clip-text">
                Resource Arena
              </h1>
              <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-8">
                Access our comprehensive resource library to accelerate your learning and career growth
              </p>
            </>
          )}
        </motion.div>
        
        {isLoading ? (
          <div className="text-center py-16">
            <svg
              className="animate-spin h-10 w-10 mx-auto mb-4 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v16a8 8 0 01-8-8z"
              ></path>
            </svg>
            <p className="text-lg text-gray-400">
              Loading your profile and resources...
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {filteredResources.map((resource, index) => {
            return (
              <motion.div
                key={resource.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="relative"
              >                
              <Link href={resource.link}>
                  <div className="group relative overflow-hidden h-full rounded-xl transition-all duration-300 cursor-pointer hover:border-card-foreground hover:border-1 border-1 border-transparent bg-gradient-to-b
                  from-gray-700/40 to-gray-600/50 backdrop-blur-sm p-6">
                    <h3 className="text-2xl font-bold text-white mb-4">
                      {resource.title}
                    </h3>
                    
                    <ul className="mb-6 space-y-2">
                      {resource.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center text-gray-300">
                          <span className="inline-block w-2 h-2 mr-2 mt-0.5 bg-white rounded-full"></span>
                          {feature}
                        </li>
                      ))}
                    </ul>
                    
                    <p className="text-gray-400 text-sm">
                      {resource.description}
                    </p>
                    
                    <div className="mt-4 flex items-center text-sm">
                      <span className="text-white group-hover:text-white transition-colors">Explore</span>
                      <svg
                        className={`ml-2 w-4 h-4 mt-1 text-white group-hover:text-white transition-colors`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >                        <path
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
        )}
      </div>
    </div>
  );
};

const ProtectedResourceArenaPage = () => {
  return (
    <ProtectedRoute requireProfile={true}>
      <ResourceArenaPage />
    </ProtectedRoute>
  );
};

export default ProtectedResourceArenaPage;