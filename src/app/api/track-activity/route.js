import { recordUserActivity, updateUserProgress } from "@/lib/dashboard";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, action, progressUpdate } = body;

    if (!userId) {
      return NextResponse.json(
        { message: "User ID is required" },
        { status: 400 }
      );
    }

    // Record the activity
    if (action) {
      const activityId = await recordUserActivity(userId, action);

      // If there's a progress update associated with this action
      if (progressUpdate) {
        const completionRate = await updateUserProgress(userId, progressUpdate);
        return NextResponse.json({
          success: true,
          activityId,
          completionRate,
        });
      }

      return NextResponse.json({
        success: true,
        activityId,
      });
    } else if (progressUpdate) {
      // Just update progress without activity
      const completionRate = await updateUserProgress(userId, progressUpdate);
      return NextResponse.json({
        success: true,
        completionRate,
      });
    } else {
      return NextResponse.json(
        { message: "Either action or progressUpdate is required" },
        { status: 400 }
      );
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

    return NextResponse.json(
      { message: errorMessage, error: error.message },
      { status: statusCode }
    );
  }
}
