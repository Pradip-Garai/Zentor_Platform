// src/app/api/check-answers/route.js

import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const { userAnswers, questions } = await request.json();

    // Validate input
    if (!userAnswers || !questions) {
      return NextResponse.json(
        { error: "Missing userAnswers or questions" },
        { status: 400 }
      );
    }

    if (!Array.isArray(questions)) {
      return NextResponse.json(
        { error: "Questions must be an array" },
        { status: 400 }
      );
    }

    let score = 0;
    let attempted = 0;
    let correct = 0;
    let incorrect = 0;
    questions.forEach((q) => {
      // Validate question structure
      if (!q.id || q.correctAnswer === undefined) {
        console.warn("Skipping malformed question:", q);
        return;
      }

      const userAns = userAnswers[q.id];
      console.log(
        `Question ${
          q.id
        }: User answered "${userAns}" (${typeof userAns}), correct answer is "${
          q.correctAnswer
        }" (${typeof q.correctAnswer})`
      );

      if (userAns !== undefined && userAns !== null && userAns !== "") {
        attempted++;
        if (String(userAns) === String(q.correctAnswer)) {
          correct++;
          score++;
          console.log(`✓ Correct answer for question ${q.id}`);
        } else {
          incorrect++;
          console.log(
            `✗ Incorrect answer for question ${
              q.id
            }: User selected "${userAns}" (ASCII: ${userAns.charCodeAt(
              0
            )}) but correct was "${
              q.correctAnswer
            }" (ASCII: ${q.correctAnswer.charCodeAt(0)})`
          );
        }
      }
    });

    return NextResponse.json({
      score,
      attempted,
      correct,
      incorrect,
      totalQuestions: questions.length,
    });
  } catch (error) {
    console.error("Error in check-answers API:", error);
    return NextResponse.json(
      { error: "Failed to process quiz answers" },
      { status: 500 }
    );
  }
}
