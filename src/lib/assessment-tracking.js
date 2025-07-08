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
    // FIRST check localStorage for already saved assessment to prevent duplicates
    const savedAssessment = localStorage.getItem("zentor-assessment-details");
    if (savedAssessment) {
      try {
        const parsed = JSON.parse(savedAssessment);
        // If we find a saved assessment with matching id and it's recent (within 5 min)
        if (
          parsed.assessmentId === assessmentId ||
          (parsed.title === assessmentName &&
            new Date(parsed.completedAt) > new Date(Date.now() - 5 * 60 * 1000))
        ) {
          console.log(
            "✅ DUPLICATE PREVENTION: Found recent assessment in localStorage - skipping API call"
          );
          return { success: true, id: parsed.docId || parsed.assessmentId };
        }
      } catch (e) {
        console.error("Error parsing saved assessment:", e);
      }
    }

    // Only call API if we don't have a saved assessment
    console.log("ℹ️ No recent assessment found - making API call");
    const response = await fetch("/api/record-assessment", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId,
        score,
        totalQuestions: 100, // Default if not specified
        assessmentId,
        category: "General", // Default category
        details: {
          assessmentName,
          timestamp: new Date().toISOString(),
        },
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
