"use client";

import { useState, useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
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

export default function CoverLetterGenerator() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  console.log(
    "CoverLetterGenerator rendered, user:",
    user?.uid,
    "authLoading:",
    authLoading
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(coverLetterSchema),
  });
  const {
    loading: generating,
    fn: generateLetterFn,
    data: generatedLetter,
  } = useFetch(generateCoverLetter); // Update content when letter is generated
  useEffect(() => {
    if (generatedLetter) {
      console.log("Generated letter data received in useEffect:", {
        id: generatedLetter.id,
        hasContent: Boolean(generatedLetter.content),
        contentLength: generatedLetter.content?.length || 0,
        jobTitle: generatedLetter.jobTitle,
      });
      // Ensure loader is dismissed first to avoid UI glitches
      setIsLoading(false);

      if (generatedLetter.id) {
        // Log the successful generation
        console.log(
          "Cover letter generated successfully with ID:",
          generatedLetter.id
        );

        // Track user activity and update progress
        try {
          fetch("/api/track-activity", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              userId: user.uid,
              action: `Generated cover letter for ${generatedLetter.jobTitle} at ${generatedLetter.companyName}`,
              category: "cover-letter",
              progressUpdate: {
                coverLetterGenerated: true,
              },
            }),
          });
        } catch (trackError) {
          console.error("Error tracking cover letter generation:", trackError);
          // Non-critical error, don't block the user
        }

        toast.success("Cover letter generated successfully!", {
          description: "Your personalized cover letter is ready to view.",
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
        router.push(
          "/resource-arena/resume-cover-tools/cover-letter-generator"
        );
      }
    }
  }, [generatedLetter, router, reset, user]); // Check if user is authenticated
  useEffect(() => {
    // Wait until auth state is determined
    if (!authLoading && !user) {
      console.log("User not authenticated, redirecting to sign in");
      toast.error("Please sign in to generate cover letters");
      router.push("/auth/signin");
    }
  }, [user, router, authLoading]);
  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      if (!user || !user.uid) {
        console.error("No user authenticated when submitting form");
        toast.error("You must be logged in to generate cover letters");
        router.push("/auth/signin");
        return;
      }

      console.log("Submitting cover letter generation with user ID:", user.uid);

      // Pass user.uid as second parameter to match the API expectation
      await generateLetterFn(data, user.uid);
    } catch (error) {
      console.error("Error generating cover letter:", error);
      toast.error("Failed to generate cover letter");
    } finally {
      setIsLoading(false);
    }
  }; // Define our loading steps for the multi-step loader
  const loadingStates = [
    { text: "Analyzing job description..." },
    { text: "Identifying key skills and requirements..." },
    { text: "Matching with your profile..." },
    { text: "Drafting introduction..." },
    { text: "Highlighting your relevant experience..." },
    { text: "Crafting professional closing..." },
    { text: "Formatting and polishing..." },
    { text: "Finalizing your cover letter..." },
  ]; // Update loader state when generation status changes
  useEffect(() => {
    // Only show loader when actually generating
    setIsLoading(generating);

    // If generation completes, ensure we reset any lingering loading screens
    if (!generating && isLoading) {
      // Small delay to ensure any pending state updates complete
      setTimeout(() => {
        setIsLoading(false);
      }, 100);
    }

    // Clean up when component unmounts
    return () => {
      setIsLoading(false);
    };
  }, [generating, isLoading]);
  return (
    <>
      {" "}
      {/* Show multi-step loader as an overlay when generating */}
      <MultiStepLoader
        loadingStates={loadingStates}
        loading={isLoading}
        duration={2500}
        loop={false}
      />
      <motion.div
        className="min-h-screen w-full bg-black/80"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="relative">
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
                      Tell us about the job, and we'll craft a personalized
                      cover letter for you
                    </CardDescription>
                  </motion.div>{" "}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2, duration: 0.4 }}
                    className="mt-3 p-3 bg-gray-50 dark:bg-white/80 border border-gray-100 dark:border-gray-700/30 rounded-md"
                  >
                    <p className="text-sm text-gray-900 dark:text-gray-900 flex items-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4 mr-2 flex-shrink-0"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      Make sure your profile has industry, experience, skills,
                      and bio information completed for best results.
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
                        <Label
                          htmlFor="companyName"
                          className="text-sm font-medium"
                        >
                          Company Name
                        </Label>{" "}
                        <Input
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
                        <Label
                          htmlFor="jobTitle"
                          className="text-sm font-medium"
                        >
                          Job Title
                        </Label>{" "}
                        <Input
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
                      <Label
                        htmlFor="jobDescription"
                        className="text-sm font-medium"
                      >
                        Job Description
                      </Label>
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
      </motion.div>
    </>
  );
}
