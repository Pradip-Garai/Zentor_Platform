import {
  getFirestore,
  doc,
  collection,
  addDoc,
  serverTimestamp,
  updateDoc,
  getDoc,
} from "firebase/firestore";
import { updateUserProgress } from "@/lib/dashboard";
import { initializeFirebase } from "@/lib/firebase-admin";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    // Initialize Firebase first
    initializeFirebase();
    
    const { userId, action, category, progressUpdate } = req.body;

    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const db = getFirestore();

    // Record the activity if provided
    if (action) {
      try {
        const activityRef = collection(db, "userActivities");
        await addDoc(activityRef, {
          userId,
          action,
          category,
          timestamp: serverTimestamp(),
        });
      } catch (activityError) {
        console.error("Error recording activity:", activityError);
        // Continue execution - activity recording is non-critical
      }
    }

    // If there's a progress update
    if (progressUpdate) {
      try {
        const completionRate = await updateUserProgress(userId, progressUpdate);
        return res.status(200).json({
          success: true,
          completionRate,
        });
      } catch (progressError) {
        console.error("Error updating progress:", progressError);
        
        // Check for specific error types
        if (progressError.code === 'app/no-app') {
          // Try reinitializing Firebase and updating progress one more time
          try {
            initializeFirebase();
            const completionRate = await updateUserProgress(userId, progressUpdate);
            return res.status(200).json({
              success: true,
              completionRate,
            });
          } catch (retryError) {
            throw new Error("Failed to update progress after Firebase reinitialization");
          }
        }
        throw progressError;
      }
    }

    return res.status(200).json({
      success: true,
    });
  } catch (error) {
    console.error("Error in track-activity API:", error);
    
    // Determine appropriate error response
    let errorMessage = "Failed to track activity";
    let statusCode = 500;

    if (error.code === 'permission-denied') {
      errorMessage = "You don't have permission to perform this action";
      statusCode = 403;
    } else if (error.code === 'not-found') {
      errorMessage = "User progress not found";
      statusCode = 404;
    }

    return res
      .status(statusCode)
      .json({ message: errorMessage, error: error.message });
  }
}
