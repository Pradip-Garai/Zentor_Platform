"use client";

import CoverLetterGenerator from "@/components/cover-letter-generator";
import { useAuth } from "@/context/AuthContext";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function NewCoverLetterPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  
  // Ensure user is authenticated
  useEffect(() => {
    if (!loading && !user) {
      toast.error("You must be logged in to create cover letters");
      router.push("/auth/signin");
    }
  }, [user, loading, router]);
    return (
    <div className="container mt-6 bg-gradient-to-b from-black/70 to-black/90 px-4 mx-auto py-8">
      <div className="pb-8 mx-auto flex flex-col items-center">
        <h2 className="text-4xl font-bold bg-primary
       text-transparent bg-clip-text">
          Create Cover Letter
        </h2>
        <p className="text-gray-300 text-lg mt-3 max-w-md text-center">
          Generate a tailored cover letter for your job application using AI
        </p>
      </div>

      <CoverLetterGenerator />
    </div>
  );
} 