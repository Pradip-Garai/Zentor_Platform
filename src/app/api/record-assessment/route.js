import { NextResponse } from "next/server";
import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

export async function POST(request) {
  try {
    const data = await request.json();
    const { userId, score, totalQuestions, category, details } = data;

    if (!userId || score === undefined || !totalQuestions) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Calculate percentage score
    const percentageScore = Math.round((score / totalQuestions) * 100);

    // Save assessment result to Firestore
    const assessmentResult = {
      userId,
      score: percentageScore,
      rawScore: score,
      totalQuestions,
      category: category || "General",
      details: details || {},
      completed: true,
      completedAt: serverTimestamp(),
    };

    const docRef = await addDoc(
      collection(db, "assessmentResults"),
      assessmentResult
    );

    return NextResponse.json({
      success: true,
      id: docRef.id,
      score: percentageScore,
    });
  } catch (error) {
    console.error("Error recording assessment:", error);
    return NextResponse.json(
      { error: "Failed to record assessment" },
      { status: 500 }
    );
  }
}
