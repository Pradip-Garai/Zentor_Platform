import {
  getFirestore,
  doc,
  collection,
  addDoc,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { updateUserProgress } from "@/lib/dashboard";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    const { userId, progressUpdate } = req.body;

    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    // If there's a progress update
    if (progressUpdate) {
      const completionRate = await updateUserProgress(userId, progressUpdate);
      return res.status(200).json({
        success: true,
        completionRate,
      });
    }

    return res.status(200).json({
      success: true,
    });
  } catch (error) {
    console.error("Error tracking user activity:", error);
    return res
      .status(500)
      .json({ message: "Failed to track activity", error: error.message });
  }
}
