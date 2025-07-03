import { recordAssessmentScore, recordUserActivity } from "@/lib/dashboard";
// Import the Firebase configuration to ensure it's initialized
import "@/lib/firebase";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    const { userId, score, assessmentId, assessmentName } = req.body;

    if (!userId || score === undefined || !assessmentId) {
      return res.status(400).json({
        message: "User ID, score, and assessment ID are required",
      });
    }

    // Record the score
    const scoreId = await recordAssessmentScore(userId, score, assessmentId);

    // We'll also record this as an activity
    const actionText = `Scored ${score} in ${assessmentName || "assessment"}`;
    const activityId = await recordUserActivity(
      userId,
      actionText,
      "assessment"
    );

    return res.status(200).json({
      success: true,
      scoreId,
      activityId,
    });
  } catch (error) {
    console.error("Error recording assessment score:", error);
    return res.status(500).json({
      message: "Failed to record assessment score",
      error: error.message,
    });
  }
}
