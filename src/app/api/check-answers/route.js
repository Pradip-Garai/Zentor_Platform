// src/app/api/check-answers/route.js

import { NextResponse } from "next/server";

export async function POST(request) {
  const { userAnswers, questions } = await request.json();

  let score = 0;
  let attempted = 0;
  let correct = 0;
  let incorrect = 0;

  questions.forEach((q) => {
    const userAns = userAnswers[q.id];
    if (userAns !== undefined && userAns !== null && userAns !== "") {
      attempted++;
      if (String(userAns) === String(q.correctAnswer)) {
        correct++;
        score++;
      } else {
        incorrect++;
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
}
