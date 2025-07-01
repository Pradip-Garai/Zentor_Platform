"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { recordAssessmentScore } from "@/lib/dashboard";

export async function trackAssessmentCompletion(
  assessmentId,
  score,
  userId,
  assessmentName
) {
  try {
    const response = await fetch("/api/record-assessment", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId,
        score,
        assessmentId,
        assessmentName,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to track assessment completion");
    }

    return await response.json();
  } catch (error) {
    console.error("Error tracking assessment completion:", error);
    throw error;
  }
}

// Hook to track user assessment activities
export function useAssessmentTracking() {
  const { user } = useAuth();
  const router = useRouter();
  const [isTracking, setIsTracking] = useState(false);

  const trackAssessment = async (assessmentId, score, assessmentName) => {
    if (!user || !user.uid) {
      console.error("No authenticated user found");
      router.push("/auth/signin");
      return;
    }

    setIsTracking(true);
    try {
      await trackAssessmentCompletion(
        assessmentId,
        score,
        user.uid,
        assessmentName
      );
      return true;
    } catch (error) {
      console.error("Failed to track assessment:", error);
      return false;
    } finally {
      setIsTracking(false);
    }
  };

  return {
    trackAssessment,
    isTracking,
  };
}

// Example usage in an assessment component:
/*
import { useAssessmentTracking } from '@/lib/assessment-tracking';

function AssessmentComponent() {
  const { trackAssessment, isTracking } = useAssessmentTracking();
  
  const onSubmitAssessment = async (results) => {
    // Calculate score
    const score = calculateScore(results);
    
    // Track assessment completion
    await trackAssessment('javascript-basics', score, 'JavaScript Basics');
    
    // Show results, navigate, etc.
  };
  
  return (
    // Assessment UI
  );
}
*/
