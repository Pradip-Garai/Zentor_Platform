"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import CircularProgress from "@/components/ui/CircularProgress";

const ScorePage = () => {
  const searchParams = useSearchParams();
  const score = parseInt(searchParams.get("score"), 10);
  const totalQuestions = parseInt(searchParams.get("totalQuestions"), 10);

  const [displayScore, setDisplayScore] = useState(null);
  const [scorePercentage, setScorePercentage] = useState(0);
  const [scoreOutOf100, setScoreOutOf100] = useState(0);

  useEffect(() => {
    if (!isNaN(score) && !isNaN(totalQuestions) && totalQuestions > 0) {
      const percentageOutOfTotal = (score / totalQuestions) * 100;
      const percentageOutOf20 = (score / 20) * 100;
      setDisplayScore(score);
      setScorePercentage(percentageOutOf20);
      setScoreOutOf100(percentageOutOf20);
    } else {
      setDisplayScore(null);
    }
  }, [score, totalQuestions]);

  return (
    <div className="relative mt-5 min-h-screen w-full overflow-hidden bg-[#0A0A0A] flex flex-col items-center py-16">
      {/* Background elements */}
      <div className="absolute inset-0 bg-dot-pattern opacity-10"></div>
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-blue-500/20 rounded-full blur-3xl opacity-20"></div>
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-purple-500/20 rounded-full blur-3xl opacity-20"></div>

      <div className="container max-w-4xl mx-auto px-4 md:px-8 py-12 relative z-10 text-center text-white bg-gray-900/60 rounded-xl shadow-lg">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-white to-gray-400 text-transparent bg-clip-text">
            Quiz Results
          </h1>

          {displayScore !== null &&
          totalQuestions !== null &&
          totalQuestions > 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="flex flex-col items-center space-y-8"
            >
              <CircularProgress
                percentage={scorePercentage}
                size={180}
                strokeWidth={18}
              />
              <div className="space-y-2">
                <p className="text-3xl font-bold text-green-400">
                  Your score: {displayScore} / 20 questions correct
                </p>
                <p className="text-xl text-gray-300">
                  Equivalent to {Math.round(scoreOutOf100)} out of 100 marks
                </p>
              </div>

              {/* Add a celebratory message based on score range */}
              {scorePercentage >= 80 && (
                <p className="text-2xl font-semibold text-yellow-400">
                  Excellent work! Keep it up!
                </p>
              )}
              {scorePercentage >= 50 && scorePercentage < 80 && (
                <p className="text-2xl font-semibold text-blue-400">
                  Good job! You're on the right track.
                </p>
              )}
              {scorePercentage < 50 && (
                <p className="text-2xl font-semibold text-red-400">
                  Keep practicing! You'll get there.
                </p>
              )}
            </motion.div>
          ) : (
            <p className="text-2xl text-red-500">Score not available.</p>
          )}

          {/* Add a button to go back to assessment center or home if needed */}
          {/* Example: */}
          {/* <motion.button
            className="mt-10 px-8 py-3 bg-blue-600 text-white font-bold rounded-md hover:bg-blue-700 transition-colors"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            onClick={() => router.push('/resource-arena/assessment-center')}
          >
            Back to Assessment Center
          </motion.button> */}
        </motion.div>
      </div>
    </div>
  );
};

export default ScorePage;
