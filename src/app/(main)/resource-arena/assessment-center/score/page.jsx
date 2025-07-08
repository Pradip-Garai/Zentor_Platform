"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import CircularProgress from "@/components/ui/CircularProgress";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { collection, addDoc } from "firebase/firestore";

// Separate component that uses useSearchParams
const ScoreContent = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const score = parseInt(searchParams.get("score"), 10);
  const totalQuestions = parseInt(searchParams.get("totalQuestions"), 10);

  const [displayScore, setDisplayScore] = useState(null);
  const [scorePercentage, setScorePercentage] = useState(0);
  const [scoreOutOf100, setScoreOutOf100] = useState(0);
  const [quizDetails, setQuizDetails] = useState(null);
  const { user } = useAuth();
  const [saved, setSaved] = useState(false);
  const [quizMetrics, setQuizMetrics] = useState({
    attempted: 0,
    correct: 0,
    incorrect: 0,
    totalQuestionCount: 0,
    unattempted: 0,
  });

  // Update quiz metrics whenever quizDetails changes
  useEffect(() => {
    if (quizDetails?.questions) {
      const attempted = quizDetails.questions.filter(
        (q) =>
          quizDetails.userAnswers &&
          Object.prototype.hasOwnProperty.call(quizDetails.userAnswers, q.id)
      ).length;

      const correct = quizDetails.questions.filter((q) => {
        const isCorrect =
          quizDetails.userAnswers &&
          Object.prototype.hasOwnProperty.call(quizDetails.userAnswers, q.id) &&
          String(quizDetails.userAnswers[q.id]) === String(q.correctAnswer);
        if (isCorrect) {
          console.log(
            `Correct answer for ${q.id}: user=${
              quizDetails.userAnswers[q.id]
            }, correct=${q.correctAnswer}`
          );
        }
        return isCorrect;
      }).length;

      const incorrect = attempted - correct;
      const totalQuestionCount = quizDetails.questions.length;
      const unattempted = totalQuestionCount - attempted;

      setQuizMetrics({
        attempted,
        correct,
        incorrect,
        totalQuestionCount,
        unattempted,
      });
    }
  }, [quizDetails]);

  useEffect(() => {
    const details = localStorage.getItem("zentor-quiz-details");
    if (details) {
      setQuizDetails(JSON.parse(details));
    }
    if (!isNaN(score) && !isNaN(totalQuestions) && totalQuestions > 0) {
      const percentageOutOf20 = (score / totalQuestions) * 100; // Fixed calculation
      setDisplayScore(score);
      setScorePercentage(percentageOutOf20);
      setScoreOutOf100(percentageOutOf20);
    } else {
      setDisplayScore(null);
    }
  }, [score, totalQuestions]);

  // Calculate quiz metrics
  const attempted =
    quizDetails?.questions?.filter(
      (q) =>
        quizDetails?.userAnswers &&
        Object.prototype.hasOwnProperty.call(quizDetails.userAnswers, q.id)
    )?.length || 0;

  const correct =
    quizDetails?.questions?.filter((q) => {
      const isCorrect =
        quizDetails?.userAnswers &&
        Object.prototype.hasOwnProperty.call(quizDetails.userAnswers, q.id) &&
        String(quizDetails.userAnswers[q.id]) === String(q.correctAnswer);
      if (isCorrect) {
        console.log(
          `Correct answer for ${q.id}: user=${
            quizDetails.userAnswers[q.id]
          }, correct=${q.correctAnswer}`
        );
      }
      return isCorrect;
    })?.length || 0;

  const incorrect =
    quizDetails?.questions?.filter((q) => {
      const isIncorrect =
        quizDetails?.userAnswers &&
        Object.prototype.hasOwnProperty.call(quizDetails.userAnswers, q.id) &&
        String(quizDetails.userAnswers[q.id]) !== String(q.correctAnswer);
      if (isIncorrect) {
        console.log(
          `Incorrect answer for ${q.id}: user=${
            quizDetails.userAnswers[q.id]
          }, correct=${q.correctAnswer}`
        );
      }
      return isIncorrect;
    })?.length || 0;

  const totalQuestionCount = quizDetails?.questions?.length || 0;
  const unattempted = totalQuestionCount - attempted;

  useEffect(() => {
    const saveScore = async () => {
      if (!user || saved || !quizDetails || !displayScore) return;

      try {
        setSaved(true); // Set saved first to prevent duplicate submissions

        // CRITICAL: Check if we have details from localStorage first
        // This means the assessment was already saved to Firestore in the quiz component
        const savedAssessment = localStorage.getItem(
          "zentor-assessment-details"
        );
        const hasDetails = searchParams.get("hasDetails") === "true";

        if (savedAssessment && hasDetails) {
          console.log(
            "✅ DUPLICATE PREVENTION: Assessment already saved to Firestore - skipping API call"
          );
          return; // Skip the API call to prevent duplicate documents
        }

        // FALLBACK ONLY: Save score through API endpoint if not already saved
        // This should only happen if the user somehow reached the score page without
        // going through the normal quiz submission process
        console.log(
          "⚠️ FALLBACK: Saving assessment via API route (should be rare)"
        );
        const response = await fetch("/api/record-assessment", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId: user.uid,
            score: displayScore,
            totalQuestions: totalQuestions,
            category: quizDetails.category || "General",
            details: {
              scorePercentage: scorePercentage,
              attempted: quizMetrics.attempted,
              correct: quizMetrics.correct,
              incorrect: quizMetrics.incorrect,
              unattempted: quizMetrics.unattempted,
              assessmentName: quizDetails.title || "Assessment",
              questions: quizDetails.questions,
              userAnswers: quizDetails.userAnswers,
              timestamp: new Date().toISOString(),
            },
          }),
        });

        if (!response.ok) {
          setSaved(false); // Reset saved state if the save failed
          throw new Error("Failed to save assessment score");
        }

        const result = await response.json();
        console.log("Assessment score saved successfully:", result);

        // Clear the quiz details from localStorage to prevent duplicate submissions
        localStorage.removeItem("zentor-quiz-details");
      } catch (error) {
        console.error("Error saving assessment score:", error);
        setSaved(false); // Reset saved state if there was an error
      }
    };

    saveScore();
  }, [
    user,
    saved,
    quizDetails,
    displayScore,
    scorePercentage,
    totalQuestions,
    quizMetrics,
  ]);

  return (
    <div className="min-h-screen bg-black/70 mt-4 text-white py-12 px-4">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-white to-gray-400 text-transparent bg-clip-text">
          Test Results
        </h1>

        <div className="flex flex-wrap mb-10">
          {/* Total questions card - full width on mobile, normal on larger screens */}
          <div className="w-full md:w-1/5 p-2">
            <InfoCard
              label="Total"
              value={quizMetrics.totalQuestionCount}
              color="gray"
            />
          </div>

          {/* Main metrics - 2x2 grid on mobile, row on larger screens */}
          <div className="w-1/2 md:w-1/5 p-2">
            <InfoCard
              label="Attempted"
              value={quizMetrics.attempted}
              color="blue"
            />
          </div>
          <div className="w-1/2 md:w-1/5 p-2">
            <InfoCard
              label="Unattempted"
              value={quizMetrics.unattempted}
              color="purple"
            />
          </div>
          <div className="w-1/2 md:w-1/5 p-2">
            <InfoCard
              label="Correct"
              value={quizMetrics.correct}
              color="green"
            />
          </div>
          <div className="w-1/2 md:w-1/5 p-2">
            <InfoCard
              label="Incorrect"
              value={quizMetrics.incorrect}
              color="red"
            />
          </div>
        </div>

        {displayScore !== null ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-8"
          >
            <div className="flex justify-center">
              <CircularProgress
                percentage={scorePercentage}
                size={180}
                strokeWidth={18}
              />
            </div>
            <p className="text-2xl font-semibold text-green-400">
              Your score: {displayScore} / 20 questions correct
            </p>
            <p className="text-lg text-gray-300">
              Equivalent to {Math.round(scoreOutOf100)} out of 100 marks
            </p>

            {scorePercentage >= 80 ? (
              <p className="text-xl font-semibold text-yellow-400">
                Excellent work! Keep it up!
              </p>
            ) : scorePercentage >= 50 ? (
              <p className="text-xl font-semibold text-blue-400">
                Good job! You're on the right track.
              </p>
            ) : (
              <p className="text-xl font-semibold text-red-400">
                Keep practicing! You'll get there.
              </p>
            )}

            <div className="text-left mt-10">
              <h2 className="text-2xl font-bold mb-4">Question Breakdown</h2>
              <div className="space-y-4">
                {quizDetails?.questions?.map((q, idx) => {
                  const userAns = quizDetails.userAnswers[q.id];
                  const isAttempted =
                    quizDetails.userAnswers &&
                    Object.prototype.hasOwnProperty.call(
                      quizDetails.userAnswers,
                      q.id
                    );
                  const isCorrect =
                    isAttempted && String(userAns) === String(q.correctAnswer);
                  // Map correctAnswer letter to index (A=0, B=1, ...)
                  const correctIndex = q.correctAnswer
                    ? q.correctAnswer.charCodeAt(0) - 65
                    : -1;
                  const userIndex = userAns ? userAns.charCodeAt(0) - 65 : -1;
                  // Get the correct option text and clean it
                  const rawCorrectOption =
                    correctIndex >= 0 && q.options && q.options[correctIndex]
                      ? q.options[correctIndex]
                      : null;
                  const correctOption = rawCorrectOption
                    ? rawCorrectOption.replace(/^[A-D][\)\.]?\s*/, "")
                    : null;

                  // Get the user option and clean it
                  const rawUserOption =
                    userIndex >= 0 && q.options && q.options[userIndex]
                      ? q.options[userIndex]
                      : null;
                  const userOption = rawUserOption
                    ? rawUserOption.replace(/^[A-D][\)\.]?\s*/, "")
                    : null;
                  return (
                    <div
                      key={q.id}
                      className={`p-5 rounded-xl border-l-4 shadow-lg transition-all duration-300
                        ${
                          isCorrect
                            ? "bg-green-900/30 border-green-400"
                            : isAttempted
                            ? "bg-red-900/30 border-red-400"
                            : "bg-gray-800/40 border-gray-400"
                        }`}
                    >
                      <p className="font-bold mb-2">
                        <span className="mr-2">{idx + 1}.</span>
                        {q.text}
                      </p>
                      <p>
                        <span className="font-semibold mr-2 text-gray-300">
                          Your answer:
                        </span>
                        <span
                          className={`${
                            isCorrect
                              ? "text-green-400"
                              : isAttempted
                              ? "text-red-400"
                              : "text-gray-400"
                          }`}
                        >
                          {isAttempted ? (
                            <>
                              {userAns}) {userOption}
                            </>
                          ) : (
                            <i>Not Attempted</i>
                          )}
                        </span>
                      </p>
                      <p className="text-blue-300 font-semibold">
                        Correct answer: {q.correctAnswer}) {correctOption}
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

const LoadingScore = () => (
  <div className="min-h-screen bg-black/70 mt-4 text-white py-12 px-4 flex items-center justify-center">
    <div className="text-center">
      <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
      <p className="text-xl">Loading results...</p>
    </div>
  </div>
);

// Main component with Suspense boundary
const ScorePage = () => {
  return (
    <Suspense fallback={<LoadingScore />}>
      <ScoreContent />
    </Suspense>
  );
};

const InfoCard = ({ label, value, color }) => {
  // Define color classes based on the color prop
  const getColorClasses = (colorName) => {
    switch (colorName) {
      case "gray":
        return {
          textLabel: "text-gray-300",
          textValue: "text-gray-400",
        };
      case "blue":
        return {
          textLabel: "text-blue-300",
          textValue: "text-blue-400",
        };
      case "green":
        return {
          textLabel: "text-green-300",
          textValue: "text-green-400",
        };
      case "red":
        return {
          textLabel: "text-red-300",
          textValue: "text-red-400",
        };
      case "purple":
        return {
          textLabel: "text-purple-300",
          textValue: "text-purple-400",
        };
      default:
        return {
          textLabel: "text-gray-300",
          textValue: "text-gray-400",
        };
    }
  };

  const colorClasses = getColorClasses(color);

  return (
    <div className="rounded-lg px-4 py-6 text-center">
      <p className={`${colorClasses.textLabel} text-lg font-semibold`}>
        {label}
      </p>
      <p className={`${colorClasses.textValue} text-3xl font-bold`}>{value}</p>
    </div>
  );
};

export default ScorePage;
