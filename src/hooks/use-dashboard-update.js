"use client";

import { useCallback } from "react";
import { getAuth } from "firebase/auth";
import { updateUserProgress, recordUserActivity } from "@/lib/dashboard";
import { toast } from "sonner";

/**
 * Custom hook to handle updating dashboard progress and recording user activities
 * @returns {Object} Object with update methods
 */
export function useDashboardUpdate() {
  /**
   * Update a specific progress item
   * @param {string} progressKey - The progress key to update (e.g., 'resumeCreated')
   * @param {boolean} value - The new value
   * @param {string} activityText - Text to record as an activity
   */
  const updateProgress = useCallback(
    async (progressKey, value = true, activityText = null) => {
      try {
        const auth = getAuth();
        const user = auth.currentUser;

        if (!user) {
          console.error("No authenticated user found");
          return false;
        }

        // Update the progress
        await updateUserProgress(user.uid, {
          [progressKey]: value,
        });

        // Record the activity if provided
        if (activityText) {
          await recordUserActivity(user.uid, activityText);
        }

        return true;
      } catch (error) {
        console.error(`Error updating ${progressKey}:`, error);
        toast({
          title: "Error",
          description: "Failed to update your progress",
          variant: "destructive",
        });
        return false;
      }
    },
    []
  );

  /**
   * Helper for updating resume creation progress
   */
  const updateResumeCreated = useCallback(
    async (value = true) => {
      const success = await updateProgress(
        "resumeCreated",
        value,
        value ? "Created a resume" : "Reset resume progress"
      );

      if (success && value) {
        toast({
          title: "Progress updated",
          description: "Resume creation has been recorded in your dashboard",
        });
      }

      return success;
    },
    [updateProgress]
  );

  /**
   * Helper for updating cover letter generation progress
   */
  const updateCoverLetterGenerated = useCallback(
    async (value = true) => {
      const success = await updateProgress(
        "coverLetterGenerated",
        value,
        value ? "Generated a cover letter" : "Reset cover letter progress"
      );

      if (success && value) {
        toast({
          title: "Progress updated",
          description:
            "Cover letter generation has been recorded in your dashboard",
        });
      }

      return success;
    },
    [updateProgress]
  );

  /**
   * Helper for updating assessment completion progress
   */
  const updateAssessmentCompleted = useCallback(
    async (value = true, score = null) => {
      const activityText = value
        ? score !== null
          ? `Completed an assessment with score: ${score}`
          : "Completed an assessment"
        : "Reset assessment progress";

      const success = await updateProgress(
        "firstAssessmentCompleted",
        value,
        activityText
      );

      if (success && value) {
        toast({
          title: "Progress updated",
          description:
            "Assessment completion has been recorded in your dashboard",
        });
      }

      return success;
    },
    [updateProgress]
  );

  /**
   * Helper for updating profile completion progress
   */
  const updateProfileCompleted = useCallback(
    async (value = true) => {
      const success = await updateProgress(
        "profileCompleted",
        value,
        value ? "Completed profile information" : "Reset profile progress"
      );

      if (success && value) {
        toast({
          title: "Progress updated",
          description: "Profile completion has been recorded in your dashboard",
        });
      }

      return success;
    },
    [updateProgress]
  );

  /**
   * Helper for updating community join progress
   */
  const updateJoinedCommunity = useCallback(
    async (value = true) => {
      const success = await updateProgress(
        "joinedCommunity",
        value,
        value ? "Joined the community" : "Reset community progress"
      );

      if (success && value) {
        toast({
          title: "Progress updated",
          description:
            "Community participation has been recorded in your dashboard",
        });
      }

      return success;
    },
    [updateProgress]
  );

  /**
   * Record a custom user activity
   */
  const recordActivity = useCallback(
    async (activityText, category = "general") => {
      try {
        const auth = getAuth();
        const user = auth.currentUser;

        if (!user) {
          console.error("No authenticated user found");
          return false;
        }

        await recordUserActivity(user.uid, activityText, category);
        return true;
      } catch (error) {
        console.error("Error recording activity:", error);
        return false;
      }
    },
    []
  );

  return {
    updateProgress,
    updateResumeCreated,
    updateCoverLetterGenerated,
    updateAssessmentCompleted,
    updateProfileCompleted,
    updateJoinedCommunity,
    recordActivity,
  };
}
