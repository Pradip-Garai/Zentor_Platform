"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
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
  
  // Add back button to return to cover letters list
  return (
    <div className="container bg-black/50 -mt-5 px-3 mx-auto py-6">
      <div className="flex ml-3 flex-col space-y-2">   
        <div className="pb-6 mx-auto flex flex-col items-center">
          <h2 className="text-3xl font-bold bg-gradient-to-b from-gray-400 via-gray-200 to-gray-600 text-transparent bg-clip-text">
            Create Cover Letter
          </h2>
          <p className="text-muted-foreground text-md mt-2">
            Generate a tailored cover letter for your job application
          </p>
        </div>
      </div>

      <CoverLetterGenerator />
    </div>
  );
}