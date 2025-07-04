import {
  getFirestore,
  doc,
  collection,
  addDoc,
  serverTimestamp,
  updateDoc,
  getDoc,
} from "firebase/firestore";
import { recordUserActivity, updateUserProgress } from "@/lib/dashboard";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    const { userId, action, progressUpdate } = req.body;

    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    // Record the activity
    if (action) {
      const activityId = await recordUserActivity(userId, action);

      // If there's a progress update associated with this action
      if (progressUpdate) {
        const completionRate = await updateUserProgress(userId, progressUpdate);
        return res.status(200).json({
          success: true,
          activityId,
          completionRate,
        });
      }

      return res.status(200).json({
        success: true,
        activityId,
      });
    } else if (progressUpdate) {
      // Just update progress without activity
      const completionRate = await updateUserProgress(userId, progressUpdate);
      return res.status(200).json({
        success: true,
        completionRate,
      });
    } else {
      return res
        .status(400)
        .json({ message: "Either action or progressUpdate is required" });
    }
  } catch (error) {
    console.error("Error in track-activity API:", error);

    // Determine appropriate error response
    let errorMessage = "Failed to track activity";
    let statusCode = 500;

    if (error.code === "permission-denied") {
      errorMessage = "You don't have permission to perform this action";
      statusCode = 403;
    } else if (error.code === "not-found") {
      errorMessage = "User progress not found";
      statusCode = 404;
    }

    return res
      .status(statusCode)
      .json({ message: errorMessage, error: error.message });
  }
}
