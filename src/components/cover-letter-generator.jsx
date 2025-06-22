"use client";

import { useState, useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { generateCoverLetter } from "@/app/api/generate-cover-letter/route";
import useFetch from "@/hooks/use-fetch";
import { coverLetterSchema } from "@/app/lib/schema";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { DotBackground } from "@/components/ui/DotBackground";
import { FadeInContent } from "@/components/ui/animation-elements";
import { MultiStepLoader } from "@/components/ui/multi-step-loader";
import { cn } from "@/lib/utils";

// Import the reset function from loading-screen
import { resetLoadingPortal } from "@/components/ui/loading-screen";

export default function CoverLetterGenerator() {
  const router = useRouter();
  const { user } = useAuth();
  // State to control the loader visibility
  const [showLoader, setShowLoader] = useState(false);
  
  // Reset any existing loading portals when component mounts
  useEffect(() => {
    // Call the reset function to make sure any existing portals are cleaned up
    resetLoadingPortal();
  }, []);
  
  console.log("CoverLetterGenerator rendered, user:", user?.uid);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(coverLetterSchema),
  });  const {
    loading: generating,
    fn: generateLetterFn,
    data: generatedLetter,
  } = useFetch(generateCoverLetter);// Update content when letter is generated
  useEffect(() => {
    if (generatedLetter) {
      console.log("Generated letter data received in useEffect:", {
        id: generatedLetter.id,
        hasContent: Boolean(generatedLetter.content),
        contentLength: generatedLetter.content?.length || 0,
        jobTitle: generatedLetter.jobTitle,
      });
          // Ensure loader is dismissed first to avoid UI glitches
      setShowLoader(false);
      
      // Force cleanup of any portal-based loading screens
      resetLoadingPortal();
      
      // Small delay to ensure animations complete smoothly
      const redirectTimeout = setTimeout(() => {
        if (generatedLetter.id) {
          // Log the successful generation
          console.log("Cover letter generated successfully with ID:", generatedLetter.id);
          toast.success("Cover letter generated successfully!", {
            description: "Your personalized cover letter is ready to view."
          });
          
          // First reset the form
          reset();
          
          // Navigate to the detail page directly
          const targetUrl = `/resource-arena/resume-cover-tools/cover-letter-generator/${generatedLetter.id}`;
          console.log("Redirecting to:", targetUrl);
          router.push(targetUrl);
        } else {
          console.error("Generated letter missing ID");        
          toast.error("Could not access the generated cover letter");
          
          // Redirect to the cover letter list as a fallback
          router.push("/resource-arena/resume-cover-tools/cover-letter-generator");
        }
      }, 300);
      
      return () => clearTimeout(redirectTimeout);
    }
  }, [generatedLetter, router, reset]);
  
  // Check if user is authenticated
  useEffect(() => {
    if (!user && !user?.uid) {
      toast.error("Please sign in to generate cover letters");
      router.push('/auth/signin');
    }
  }, [user, router]);  const onSubmit = async (data) => {
    try {
      if (!user) {
        toast.error("Please sign in to generate cover letters");
        router.push('/auth/signin');
        return;
      }

      console.log("Submitting cover letter generation with user ID:", user.uid);      console.log("Form data:", data);
      
      // Reset any lingering loading screens before starting new generation
      resetLoadingPortal();
      
      // No toast notification needed - we'll use the multi-step loader instead
      
      // Clear any previous generated letter data
      // This is important to prevent the useEffect from triggering with old data
      // if the new generation fails
      
      // Pass the user ID from auth context as a separate parameter
      const result = await generateLetterFn(data, user.uid);
      
      if (!result) {
        throw new Error("No result returned from API");
      }
      
      if (!result.id) {
        throw new Error("No ID returned from API");
      }
      
      console.log("Cover letter generated successfully:", {
        id: result.id,
        contentLength: result.content?.length || 0,
        jobTitle: result.jobTitle
      });
      
      // The useEffect will handle navigation once generatedLetter is set
      return result;
        } catch (error) {
      // Show appropriate error message
      if (error.message?.includes("profile")) {
        toast.error("Please complete your profile details before generating cover letters");
      } else if (error.message?.includes("API key")) {
        toast.error("Server configuration error. Please contact support.");
      } else {
        toast.error(error.message || "Failed to generate cover letter. Please try again.");
      }
      console.error("Cover letter generation error:", error);
    }
  };  // Define our loading steps for the multi-step loader
  const loadingStates = [
    { text: "Analyzing job description..." },
    { text: "Identifying key skills and requirements..." },
    { text: "Matching with your profile..." },
    { text: "Drafting introduction..." },
    { text: "Highlighting your relevant experience..." },
    { text: "Crafting professional closing..." },
    { text: "Formatting and polishing..." },
    { text: "Finalizing your cover letter..." }
  ];
  // Update loader state when generation status changes
  useEffect(() => {
    // Only show loader when actually generating
    setShowLoader(generating);
    
    // If generation completes, ensure we reset any lingering loading screens
    if (!generating && showLoader) {
      // Small delay to ensure any pending state updates complete
      setTimeout(() => {
        resetLoadingPortal();
      }, 100);
    }
    
    // Clean up when component unmounts
    return () => {
      setShowLoader(false);
      resetLoadingPortal();
    };
  }, [generating, showLoader]);
  
  return (
    <div className="relative">
      {/* Show multi-step loader as an overlay when generating */}
      <MultiStepLoader
        loadingStates={loadingStates}
        loading={showLoader}
        duration={2500}
        loop={false}
      />
      
      <DotBackground className="opacity-20" />
      <div className="relative z-10 py-6 px-2 max-w-6xl mx-auto">
        <FadeInContent>
          <Card className="border-2 border-transparent hover:border-gray-300 transition-all duration-300 hover:shadow-lg bg-card backdrop-blur-sm">
            <CardHeader>
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <CardDescription className="mt-2">
                  Tell us about the job, and we'll craft a personalized cover letter for you
                </CardDescription>
              </motion.div>              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2, duration: 0.4 }}
                className="mt-3 p-3 bg-gray-50 dark:bg-white/80 border border-gray-100 dark:border-gray-700/30 rounded-md"
              >
                <p className="text-sm text-gray-900 dark:text-gray-900 flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Make sure your profile has industry, experience, skills, and bio information completed for best results.
                </p>
              </motion.div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <motion.div 
                  className="grid grid-cols-1 md:grid-cols-2 gap-5"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                >
                  <div className="space-y-2">
                    <Label htmlFor="companyName" className="text-sm font-medium">Company Name</Label>                    <Input
                      id="companyName"
                      placeholder="Enter company name"
                      className="border-gray-300 dark:border-gray-700 focus:ring-gray-500 focus:border-gray-500"
                      {...register("companyName")}
                    />
                    {errors.companyName && (
                      <p className="text-sm text-red-500 mt-1">
                        {errors.companyName.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="jobTitle" className="text-sm font-medium">Job Title</Label>                    <Input
                      id="jobTitle"
                      placeholder="Enter job title"
                      className="border-gray-300 dark:border-gray-700 focus:ring-gray-500 focus:border-gray-500"
                      {...register("jobTitle")}
                    />
                    {errors.jobTitle && (
                      <p className="text-sm text-red-500 mt-1">
                        {errors.jobTitle.message}
                      </p>
                    )}
                  </div>
                </motion.div>

                <motion.div 
                  className="space-y-2"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.5 }}
                >
                  <Label htmlFor="jobDescription" className="text-sm font-medium">Job Description</Label>                  
                  <Textarea
                    id="jobDescription"
                    placeholder="Paste the job description here"
                    className="h-40 border-gray-300 dark:border-card focus:ring-gray-500 focus:border-gray-500"
                    {...register("jobDescription")}
                  />
                  {errors.jobDescription && (
                    <p className="text-sm text-red-500 mt-1">
                      {errors.jobDescription.message}
                    </p>
                  )}
                </motion.div>
                
                <motion.div 
                  className="flex justify-end pt-2"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.5 }}
                >                  
                <Button 
                    type="submit"
                    className="bg-primary hover:bg-primary/80"
                  >
                    Generate Cover Letter
                  </Button>
                </motion.div>
              </form>
            </CardContent>
          </Card>
        </FadeInContent>
      </div>
    </div>
  );
}