'use client';

import { useEffect, useState, useCallback } from 'react';
import { use } from 'react';
import Link from "next/link";
import { ArrowLeft, FileX } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { getCoverLetter } from "@/app/api/generate-cover-letter/route";
import { notFound, useRouter } from "next/navigation";
import CoverLetterPreview from "@/components/cover-letter-preview";
import { format } from "date-fns";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { LoadingScreen } from "@/components/ui/loading-screen";
import { DotBackground } from "@/components/ui/DotBackground";
import { FadeInContent } from "@/components/ui/animation-elements";

const CoverLetter = ({ params }) => {
    // Unwrap the params Promise using React.use()
    // This is required in the latest Next.js version to handle the Promise-based params
    const unwrappedParams = use(params);
    // Now extract the ID safely from the unwrapped params
    const id = unwrappedParams?.id;
    
    // Debug log to check params
    console.log("Cover Letter Detail - Params unwrapped:", unwrappedParams);
    
    const { user, loading } = useAuth();
    const router = useRouter();const [coverLetter, setCoverLetter] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);    const loadCoverLetter = useCallback(async () => {
      try {
        console.log("Fetching cover letter with ID:", id, "for user:", user?.uid);
        console.log("ID type:", typeof id, "ID value:", id);
        
        // Double-check that we have a valid ID and user
        if (!id || id === 'undefined') {
          console.error("Invalid cover letter ID:", id);
          setError("Invalid cover letter ID");
          setIsLoading(false);
          return;
        }
        
        if (!user || !user.uid) {
          console.error("No authenticated user found");
          setError("You must be logged in to view cover letters");
          setIsLoading(false);
          return;
        }
        
        // Pass the user ID from auth context
        const letter = await getCoverLetter(id, user.uid);
        
        console.log("Letter received:", letter ? "Yes" : "No", "Type:", typeof letter);
        if (!letter) {
          console.log("No letter found for ID:", id);
          setError("Cover letter not found");
          setIsLoading(false);
          return;
        }
          
        // Check for empty or invalid content
        if (!letter.content || letter.content.trim() === '') {
          console.warn("Cover letter has empty content");
          letter.content = "# Cover Letter\n\nThis cover letter seems to be empty. You may want to create a new one.";
        }
        
        console.log("Setting letter in state, content length:", letter.content?.length || 0);
        console.log("First 50 chars of content:", letter.content?.substring(0, 50));
        setCoverLetter(letter);
        setIsLoading(false);
      } catch (err) {
        console.error("Error loading cover letter:", err);
        setError(err.message || "Failed to load cover letter");
        setIsLoading(false);
        
        if (err.message === "Unauthorized") {
          toast.error("You must be logged in to view this cover letter");
          router.push("/auth/signin");
        } else {
          toast.error("Failed to load cover letter. It may not exist or you don't have permission to view it.");
        }      } finally {
        setIsLoading(false);
      }
    }, [id, user, router, unwrappedParams]);useEffect(() => {
      // Skip if auth is still loading
      if (loading) {
        console.log("Auth is still loading, skipping cover letter fetch");
        return;
      }

      // Check authentication
      if (!user) {
        console.log("No user found, redirecting to signin");
        toast.error("You must be logged in to view cover letters");
        router.push("/auth/signin");
        return;
      }
      
      // Skip loading if we already have an error or already have the letter
      if (error) {
        console.log("Error state detected, skipping fetch");
        return;
      }
      
      if (coverLetter) {
        console.log("Cover letter already loaded");
        return;
      }
        // Set loading state here before calling loadCoverLetter
      setIsLoading(true);
      console.log("Starting to load cover letter with ID:", id);
      
      // Load the cover letter only once when the component mounts
      // and user authentication is confirmed
      loadCoverLetter();
    }, [loading, user, router, loadCoverLetter, id, error, coverLetter, unwrappedParams]);if (isLoading) {
      return <LoadingScreen variant="fullscreen" message="Loading your cover letter..." />;
    }    if (error) {
      // Display the not-found component directly instead of using notFound()
      return (
        <div className="relative min-h-screen py-8 overflow-hidden">
          <DotBackground className="opacity-30" />
          
          <div className="max-w-7xl mx-auto relative z-10 px-4 sm:px-6">
            <div className="mb-6">
              <Link href="/resource-arena/resume-cover-tools/cover-letter-generator">
                <Button variant="ghost" className="gap-2 group">
                  <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                  Back to Cover Letters
                </Button>
              </Link>
            </div>

            <div className="max-w-lg mx-auto">
              <Card className="border-2 border-gray-200 dark:border-gray-700 transition-all duration-300 shadow-lg bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm">
                <CardHeader className="text-center pb-2">
                  <div className="mx-auto mb-4 p-6 rounded-full bg-gray-50 dark:bg-gray-800/20">
                    <FileX className="h-12 w-12 text-gray-500 dark:text-gray-400" />
                  </div>
                  <CardTitle className="text-2xl font-bold bg-gradient-to-b from-gray-400 via-gray-200 to-gray-600 text-transparent bg-clip-text">
                    Cover Letter Not Found
                  </CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-400 mt-2">
                    {error || "The cover letter you're looking for doesn't exist or you don't have permission to view it."}
                  </CardDescription>
                </CardHeader>
                
                <CardContent className="text-center">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                    You can create a new cover letter or return to your cover letters list.
                  </p>
                </CardContent>
                
                <CardFooter className="flex justify-center gap-4 pt-2 pb-6">
                  <Link href="/resource-arena/resume-cover-tools/cover-letter-generator">
                    <Button variant="outline">
                      View My Cover Letters
                    </Button>
                  </Link>
                  
                  <Link href="/resource-arena/resume-cover-tools/cover-letter-generator/new">
                    <Button className="bg-gradient-to-r from-gray-600 to-gray-800 hover:from-gray-700 hover:to-gray-900">
                      Create New Cover Letter
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            </div>
          </div>
        </div>
      );
    }    if (!coverLetter) {
      console.log("No cover letter in state, returning not-found");
      // We'll use our custom not-found UI instead of the Next.js notFound() function
      // This gives us more control over the UI
      return (
        <div className="relative min-h-screen py-8 overflow-hidden">
          <DotBackground className="opacity-30" />
          
          <div className="max-w-7xl mx-auto relative z-10 px-4 sm:px-6">
            <div className="mb-6">
              <Link href="/resource-arena/resume-cover-tools/cover-letter-generator">
                <Button variant="ghost" className="gap-2 group">
                  <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                  Back to Cover Letters
                </Button>
              </Link>
            </div>

            <div className="max-w-lg mx-auto">
              <Card className="border-2 border-gray-200 dark:border-gray-700 transition-all duration-300 shadow-lg bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm">
                <CardHeader className="text-center pb-2">
                  <div className="mx-auto mb-4 p-6 rounded-full bg-gray-50 dark:bg-gray-800/20">
                    <FileX className="h-12 w-12 text-gray-500 dark:text-gray-400" />
                  </div>
                  <CardTitle className="text-2xl font-bold bg-gradient-to-b from-gray-400 via-gray-200 to-gray-600 text-transparent bg-clip-text">
                    Cover Letter Not Found
                  </CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-400 mt-2">
                    The cover letter with ID "{id}" couldn't be found.
                  </CardDescription>
                </CardHeader>
                
                <CardContent className="text-center">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                    You can create a new cover letter or return to your cover letters list.
                  </p>
                </CardContent>
                
                <CardFooter className="flex justify-center gap-4 pt-2 pb-6">
                  <Link href="/resource-arena/resume-cover-tools/cover-letter-generator">
                    <Button variant="outline">
                      View My Cover Letters
                    </Button>
                  </Link>
                  
                  <Link href="/resource-arena/resume-cover-tools/cover-letter-generator/new">
                    <Button className="bg-gradient-to-r from-gray-600 to-gray-800 hover:from-gray-700 hover:to-gray-900">
                      Create New Cover Letter
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            </div>
          </div>
        </div>
      );
    }return (
      <div className="relative bg-black/50 -mt-6 min-h-screen py-8 overflow-hidden">
        <DotBackground className="opacity-30" />
        
        <div className="max-w-7xl mx-auto relative z-10 px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-6"
          >
          </motion.div>

          <FadeInContent>
            <Card className="border-2 border-gray-200 dark:border-gray-700 transition-all duration-300 shadow-lg  dark:bg-gray-900/50 backdrop-blur-sm">
              <CardHeader className="border-b border-gray-100 dark:border-gray-800">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>                    
                    <CardTitle className="text-2xl font-bold bg-gradient-to-b from-gray-400 via-gray-200 to-gray-600 text-transparent bg-clip-text">
                      {coverLetter.jobTitle} at {coverLetter.companyName}
                    </CardTitle>
                    <CardDescription className="mt-1 flex items-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      Created on{" "}
                      {format(new Date(coverLetter.createdAt), "MMMM d, yyyy")}
                    </CardDescription>
                  </div>                  
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        navigator.clipboard.writeText(coverLetter.content);
                        toast.success("Cover letter copied to clipboard");
                      }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      Copy
                    </Button>
                  </div>
                </div>
              </CardHeader>              
              <CardContent className="py-4 sm:py-2">
                <div className="px-2 sm:p-8 rounded-md shadow-md max-w-9xl mx-auto">
                  {coverLetter && coverLetter.content ? (
                    <div className="mt-2 text-sm sm:text-base prose prose-gray dark:prose-invert max-w-none">
                      <CoverLetterPreview content={coverLetter.content} />
                    </div>
                  ) : (
                    <div className="py-12 text-center">
                      <p className="text-gray-500">No content available for this cover letter.</p>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="mt-4"
                        onClick={() => router.push("/resource-arena/resume-cover-tools/cover-letter-generator/new")}
                      >
                        Create a new cover letter
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </FadeInContent>
        </div>
      </div>
    )
}

export default CoverLetter