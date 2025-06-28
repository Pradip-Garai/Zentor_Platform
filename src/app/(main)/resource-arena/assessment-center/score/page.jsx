"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import CircularProgress from "@/components/ui/CircularProgress";

const ScorePage = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const score = parseInt(searchParams.get("score"), 10);
  const totalQuestions = parseInt(searchParams.get("totalQuestions"), 10);

  const [displayScore, setDisplayScore] = useState(null);
  const [scorePercentage, setScorePercentage] = useState(0);
  const [scoreOutOf100, setScoreOutOf100] = useState(0);
  const [quizDetails, setQuizDetails] = useState(null);

  useEffect(() => {
    const details = localStorage.getItem("zentor-quiz-details");
    if (details) {
      setQuizDetails(JSON.parse(details));
    }
    if (!isNaN(score) && !isNaN(totalQuestions) && totalQuestions > 0) {
      const percentageOutOf20 = (score / 20) * 100;
      setDisplayScore(score);
      setScorePercentage(percentageOutOf20);
      setScoreOutOf100(percentageOutOf20);
    } else {
      setDisplayScore(null);
    }
  }, [score, totalQuestions]);

  const attempted = quizDetails?.questions?.filter((q) =>
    quizDetails?.userAnswers && Object.prototype.hasOwnProperty.call(quizDetails.userAnswers, q.id)
  )?.length || 0;
  const correct = quizDetails?.questions?.filter((q) =>
    quizDetails?.userAnswers && Object.prototype.hasOwnProperty.call(quizDetails.userAnswers, q.id) && String(quizDetails.userAnswers[q.id]) === String(q.correctAnswer)
  )?.length || 0;
  const incorrect = quizDetails?.questions?.filter(
    (q) => quizDetails?.userAnswers && Object.prototype.hasOwnProperty.call(quizDetails.userAnswers, q.id) && quizDetails.userAnswers[q.id] !== q.correctAnswer
  )?.length || 0;

  return (
    <div className="min-h-screen bg-black/70 mt-4 text-white py-12 px-4">
      <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-white to-gray-400 text-transparent bg-clip-text">
            Test Results
          </h1>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mb-10">
          <InfoCard label="Total" value={quizDetails?.questions?.length || 0} color="gray" />
          <InfoCard label="Attempted" value={attempted} color="blue" />
          <InfoCard label="Correct" value={correct} color="green" />
          <InfoCard label="Incorrect" value={incorrect} color="red" />
        </div>

        {displayScore !== null ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-8"
          >
            <div className="flex justify-center">
              <CircularProgress percentage={scorePercentage} size={180} strokeWidth={18} />
            </div>
            <p className="text-2xl font-semibold text-green-400">
              Your score: {displayScore} / 20 questions correct
            </p>
            <p className="text-lg text-gray-300">
              Equivalent to {Math.round(scoreOutOf100)} out of 100 marks
            </p>

            {scorePercentage >= 80 ? (
              <p className="text-xl font-semibold text-yellow-400">Excellent work! Keep it up!</p>
            ) : scorePercentage >= 50 ? (
              <p className="text-xl font-semibold text-blue-400">Good job! You're on the right track.</p>
            ) : (
              <p className="text-xl font-semibold text-red-400">Keep practicing! You'll get there.</p>
            )}

            <div className="text-left mt-10">
              <h2 className="text-2xl font-bold mb-4">Question Breakdown</h2>
              <div className="space-y-4">
                {quizDetails?.questions?.map((q, idx) => {
                  const userAns = quizDetails.userAnswers[q.id];
                  const isAttempted = quizDetails.userAnswers && Object.prototype.hasOwnProperty.call(quizDetails.userAnswers, q.id);
                  const isCorrect = isAttempted && String(userAns) === String(q.correctAnswer);
                  // Map correctAnswer letter to index (A=0, B=1, ...)
                  const correctIndex = q.correctAnswer
                    ? q.correctAnswer.charCodeAt(0) - 65
                    : -1;
                  const correctOption =
                    correctIndex >= 0 && q.options && q.options[correctIndex]
                      ? q.options[correctIndex]
                      : null;
                  return (
                    <div
                      key={q.id}
                      className={`p-5 rounded-xl border-l-4 shadow-lg transition-all duration-300
                        ${isCorrect ? "bg-green-900/30 border-green-400" :
                          isAttempted ? "bg-red-900/30 border-red-400" : "bg-gray-800/40 border-gray-400"}`}
                    >
                      <p className="font-bold mb-2">
                        <span className="mr-2">{idx + 1}.</span>{q.text}
                      </p>
                      <p>
                        <span className="font-semibold mr-2 text-gray-300">Your answer:</span>
                        <span className={`${isCorrect ? "text-green-400" : isAttempted ? "text-red-400" : "text-gray-400"}`}>
                          {isAttempted ? userAns : <i>Not Attempted</i>}
                        </span>
                      </p>
                      <p className="text-blue-300 font-semibold">
                        Correct answer: {q.correctAnswer}
                        {correctOption && (
                          <span>){" "}{correctOption.replace(/^\w\)\s*/, "")}</span>
                        )}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              onClick={() => router.push("/resource-arena/assessment-center")}
              className="mt-8 px-6 py-3 bg-primary text-black font-bold rounded-full hover:scale-105 transition-transform"
            >
              Back to Test Center
            </button>
          </motion.div>
        ) : (
          <p className="text-2xl text-red-500">Score not available.</p>
        )}
      </div>
    </div>
  );
};

const InfoCard = ({ label, value, color }) => (
  <div className={`bg-${color}-800/80 rounded-lg px-4 py-6 text-center`}>
    <p className={`text-${color}-300 text-lg font-semibold`}>{label}</p>
    <p className={`text-${color}-400 text-3xl font-bold`}>{value}</p>
  </div>
);

export default ScorePage;
