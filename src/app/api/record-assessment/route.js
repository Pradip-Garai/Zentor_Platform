import { NextResponse } from "next/server";
import { db } from "@/lib/firebase";
import {
  collection,
  addDoc,
  serverTimestamp,
  query,
  where,
  getDocs,
  deleteDoc,
  runTransaction,
  doc,
  getDoc,
} from "firebase/firestore";

const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // 1 second

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function POST(request) {
  try {
    const data = await request.json();
    const { userId, score, totalQuestions, category, details } = data;

    if (
      !userId ||
      score === undefined ||
      !totalQuestions ||
      !details?.assessmentName
    ) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Calculate percentage score
    const percentageScore = Math.round((score / totalQuestions) * 100);

    // IMPORTANT: This function should only be used as a fallback or for external integrations
    // The main assessment submission should happen directly in the quiz component
    // to avoid creating duplicate documents
    console.log(
      "⚠️ API route assessment submission - should only be used for external integrations"
    );

    // Create a deterministic document ID that will match the one used in the component
    const safeAssessmentName = details.assessmentName.replace(
      /[^a-zA-Z0-9]/g,
      "_"
    );
    const safeUserId = userId.replace(/[^a-zA-Z0-9]/g, "_");
    const uniqueId = `${safeUserId}_${
      category || "General"
    }_${safeAssessmentName}`;

    console.log(`📝 Using deterministic document ID: ${uniqueId}`);

    let lastError = null;

    // Retry loop for handling race conditions
    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      try {
        // Direct reference to the document we want to save/update
        const resultRef = doc(db, "assessmentResults", uniqueId);

        // Check if document with this ID already exists
        const existingDoc = await getDoc(resultRef);

        // Create assessment result object WITHOUT the details field
        // Extract only what we need from details but NEVER include the full details object
        const assessmentResult = {
          userId,
          score: percentageScore,
          rawScore: score,
          totalQuestions,
          category: category || "General",
          assessmentName: details.assessmentName,
          title: details.assessmentName, // For dashboard consistency
          assessmentType: details.assessmentName, // For backward compatibility
          attempted: details.attempted,
          correct: details.correct,
          incorrect: details.incorrect,
          unattempted: details.unattempted,
          // IMPORTANT: The details field is NEVER included in Firestore
          // to avoid storing large objects and ensure consistency
          completed: true,
          completedAt: serverTimestamp(),
          lastUpdated: serverTimestamp(),
          attempts: existingDoc.exists()
            ? (existingDoc.data().attempts || 0) + 1
            : 1,
          assessmentId: uniqueId, // Store the document ID in the document for reference
        };

        // Multiple safety checks to ensure details is NEVER saved to Firestore
        if ("details" in assessmentResult) {
          console.error(
            "🚨 CRITICAL ERROR: details field detected in Firestore object!"
          );
          delete assessmentResult.details;
        }

        console.log("📤 Fields to be saved:", Object.keys(assessmentResult));
        console.log("🔍 Details field present?", "details" in assessmentResult);

        // Use a transaction to atomically update or create the document
        await runTransaction(db, async (transaction) => {
          if (existingDoc.exists()) {
            // Only update if the new score is higher or if it's been more than an hour
            const existingData = existingDoc.data();
            const timeSinceLastUpdate =
              existingData.lastUpdated?.toDate() &&
              (new Date() - existingData.lastUpdated.toDate()) /
                (1000 * 60 * 60);

            if (
              percentageScore > existingData.score ||
              timeSinceLastUpdate >= 1
            ) {
              transaction.set(resultRef, assessmentResult);
            }
          } else {
            transaction.set(resultRef, assessmentResult);
          }
        });

        // Return success response
        return NextResponse.json({
          success: true,
          id: uniqueId,
          score: percentageScore,
        });
      } catch (error) {
        console.error(`Attempt ${attempt + 1} failed:`, error);
        lastError = error;

        // If not the last attempt, wait before retrying
        if (attempt < MAX_RETRIES - 1) {
          await sleep(RETRY_DELAY * Math.pow(2, attempt));
          continue;
        }
      }
    }

    throw (
      lastError ||
      new Error("Failed to record assessment after multiple attempts")
    );
  } catch (error) {
    console.error("Error recording assessment:", error);
    return NextResponse.json(
      { error: "Failed to record assessment" },
      { status: 500 }
    );
  }
}
