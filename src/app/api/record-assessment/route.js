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
    let lastError = null;

    // Retry loop for handling race conditions
    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      try {
        // Create a unique document ID based on userId and assessmentName
        const uniqueId = `${userId}_${details.assessmentName.replace(
          /[^a-zA-Z0-9]/g,
          "_"
        )}`;
        const resultRef = doc(db, "assessmentResults", uniqueId);

        // Check for existing results using the same unique ID
        const existingDoc = await getDoc(resultRef);

        // Create the new assessment result document WITHOUT the details field
        // We extract what we need from details but don't include the full details object
        const assessmentResult = {
          userId,
          score: percentageScore,
          rawScore: score,
          totalQuestions,
          category: category || "General",
          assessmentName: details.assessmentName,
          attempted: details.attempted,
          correct: details.correct,
          incorrect: details.incorrect,
          unattempted: details.unattempted,
          // IMPORTANT: The details field is deliberately NOT included here
          // to avoid storing large objects in Firestore
          completed: true,
          completedAt: serverTimestamp(),
          lastUpdated: serverTimestamp(),
          attempts: existingDoc.exists()
            ? (existingDoc.data().attempts || 0) + 1
            : 1,
        };

        // Safety check - ensure details is not present in the object we'll write to Firestore
        if (assessmentResult.details) {
          console.warn("Removing details field before writing to Firestore");
          delete assessmentResult.details;
        }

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
