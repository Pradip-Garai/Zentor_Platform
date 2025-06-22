'use client';

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { FilePlus2, FileText, Sparkles, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import CoverLetterList from "@/components/cover-letter-list";
import { getCoverLetters } from "@/app/api/generate-cover-letter/route";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { DotBackground } from "@/components/ui/DotBackground";
import { FadeInContent } from "@/components/ui/animation-elements";
import { LoadingScreen } from "@/components/ui/loading-screen";
import { cn } from "@/lib/utils";

export default function CoverLetterPage() {  const { user, loading } = useAuth();
  const router = useRouter();
  const [coverLetters, setCoverLetters] = useState([]);
  const [isLoading, setIsLoading] = useState(false);const [isRefreshing, setIsRefreshing] = useState(false);
    // Memoize the loadCoverLetters function with stable dependencies  // Declare timeoutId at component scope so we can access it from multiple places
  let timeoutId;

  const loadCoverLetters = useCallback(async (showRefreshState = false) => {
    try {
      // Set appropriate loading state
      if (showRefreshState) {
        setIsRefreshing(true);
        console.log("Starting refresh of cover letters");
      } else {
        // Note: We no longer set isLoading=true here because it's handled in the useEffect
        console.log("Loading cover letters (not a manual refresh)");
      }
      
      // Check for valid user
      if (!user || !user.uid) {
        console.error("No user ID available for fetching cover letters");
        setCoverLetters([]);
        setIsLoading(false);
        setIsRefreshing(false);
        return;
      }

      console.log("Fetching cover letters for user:", user.uid, "Auth state:", user?.email || "unknown email");
      
      // Implement retry logic for robustness
      let attempts = 0;
      let letters = null;
      
      while (attempts < 3) {
        try {
          letters = await getCoverLetters(user.uid);
          break; // Exit loop if successful
        } catch (retryError) {
          attempts++;
          console.error(`Error fetching cover letters (attempt ${attempts}/3):`, retryError);
          if (attempts < 3) {
            // Wait before retry
            await new Promise(resolve => setTimeout(resolve, 1000));
          }
        }
      }
      
      console.log("Cover letters fetched:", letters && letters.length);
      
      // Handle the case where getCoverLetters returns undefined or null
      if (!letters) {
        console.log("No cover letters returned, setting empty array");
        setCoverLetters([]);
        return;
      }
      
      // Sort by creation date (newest first) for consistency
      const sortedLetters = [...letters].sort((a, b) => {
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
      
      setCoverLetters(sortedLetters);
      
      if (showRefreshState) {
        toast.success("Cover letters refreshed successfully");
      }
    } catch (error) {
      console.error("Error loading cover letters:", error);
        if (error.message === "Unauthorized") {
        toast.error("You must be logged in to view cover letters");
        router.push("/auth/signin");
      } else if (error.message === "Database connection error") {
        toast.error("Database connection issue. Please try again later.");
        console.error("Database connection failed:", error);
        setCoverLetters([]);
      } else {
        // Don't show an error toast for empty cover letters
        console.log("Error fetching cover letters, setting empty array:", error);
        setCoverLetters([]);
        
        if (showRefreshState) {
          toast.error("Failed to refresh cover letters. Please try again.");
        }
      }    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
      
      // Clear the timeout when loading completes (successfully or with error)
      if (timeoutId) {
        console.log("Clearing loading timeout as operation completed");
        clearTimeout(timeoutId);
      }
    }}, [user]);  
    useEffect(() => {
    // Skip effect if auth is still loading
    if (loading) return;
    
    // Handle unauthenticated users
    if (!user) {
      toast.error("You must be logged in to view cover letters");
      router.push("/auth/signin");
      return;
    }
    
    // Log that we're starting the initial data load
    console.log("Starting initial cover letters load for user:", user.uid);
    
    // Initial load - only done once when component mounts and user is authenticated
    setIsLoading(true);
    
    // Add a small delay before loading to ensure all Firebase initialization is complete
    setTimeout(() => {
      loadCoverLetters();
    }, 500);
    
    // Add explicit refresh after a short delay to catch any recently created letters
    // This helps especially when coming back from the cover letter creation page
    const reloadTimeoutId = setTimeout(() => {
      console.log("Performing delayed reload to catch new documents");
      loadCoverLetters(false);
    }, 3000);    // Setup a timeout to detect if loading takes too long
    timeoutId = setTimeout(() => {
      if (isLoading) {
        console.log("Loading cover letters timed out");
        setIsLoading(false);
        toast.error("Loading took longer than expected. Please try refreshing manually.");
      }
    }, 15000);
    
    // Add a periodic refresh with a clear interval
    const refreshInterval = 30000; // 30 seconds - more frequent for better UX
    console.log(`Setting up auto-refresh interval: ${refreshInterval}ms`);
    
    const intervalId = setInterval(() => {
      // Only refresh if specific conditions are met
      if (
        user && 
        user.uid && 
        document.visibilityState === 'visible' && 
        !isRefreshing
      ) {
        console.log(`Auto-refresh triggered at ${new Date().toLocaleTimeString()}`);
        loadCoverLetters(false);
      } else {
        console.log(`Auto-refresh conditions not met: visible=${document.visibilityState === 'visible'}, refreshing=${isRefreshing}`);
      }
    }, refreshInterval);
      // Cleanup function
    return () => {
      console.log("Cleaning up interval and timeouts");
      clearInterval(intervalId);
      if (timeoutId) clearTimeout(timeoutId);
      clearTimeout(reloadTimeoutId);
    };
  }, [user, loading, router, loadCoverLetters]);

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { duration: 0.5 } },
  };  return (
    <div className="relative mt-8 bg-gradient-to-b from-black/60 to-black/80 min-h-screen py-8 px-6 overflow-hidden">
      <DotBackground className="opacity-30" />
      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="text-center mb-12"
        >          
        <motion.h1 
            variants={itemVariants}
            className="bg-primary text-3xl sm:text-6xl font-extrabold tracking-tight text-transparent bg-clip-text pb-2"
          >
            Cover Letter Generator
          </motion.h1>
          
          <motion.p 
            variants={itemVariants} 
            className="text-gray-300 max-w-2xl mx-auto mt-4 text-md sm:text-lg"
          >
            Create personalized cover letters tailored to your skills and job applications
          </motion.p>          
          <motion.div 
            variants={itemVariants}
            className="flex flex-wrap items-center justify-center gap-3 mt-8"
          >                              
            <Link href="/resource-arena/resume-cover-tools/cover-letter-generator/new">
              <Button 
                variant="default"
                size="lg"
                className="bg-primary hover:bg-primary/80 shadow-lg hover:shadow-blue-500/30 transition-all duration-300 font-medium"
              >
                <FilePlus2 className="h-5 w-5 mr-2" />
                Create New Cover Letter
              </Button>
            </Link>
          </motion.div>        </motion.div>
          
          {isLoading ? (
            <LoadingScreen message="Loading your cover letters..." />
          ) : (
            <FadeInContent delay={0.3}>
              <CoverLetterList coverLetters={coverLetters} />
            </FadeInContent>
          )}
        
      </div>
    </div>
  );
}