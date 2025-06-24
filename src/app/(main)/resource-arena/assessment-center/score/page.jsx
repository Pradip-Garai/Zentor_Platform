"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import CircularProgress from "@/components/ui/CircularProgress";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";

const ScorePage = () => {
  const searchParams = useSearchParams();
  const score = parseInt(searchParams.get("score"), 10);
  const totalQuestions = parseInt(searchParams.get("totalQuestions"), 10);

  const [displayScore, setDisplayScore] = useState(null);
  const [scorePercentage, setScorePercentage] = useState(0);
  const [scoreOutOf100, setScoreOutOf100] = useState(0);
  const router = useRouter();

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
    <div className="relative min-h-screen w-full overflow-hidden bg-gradient-to-br from-[#0A0A0A] via-[#181A20] to-[#0A0A0A] flex flex-col items-center justify-center py-16">
      {/* Animated background sparkles */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-blue-500/10 rounded-full blur-3xl opacity-30 animate-pulse" />
        <div className="absolute right-0 bottom-0 w-[400px] h-[400px] bg-purple-500/20 rounded-full blur-3xl opacity-20 animate-pulse" />
        <div className="absolute left-0 top-0 w-[300px] h-[300px] bg-pink-500/10 rounded-full blur-2xl opacity-20 animate-pulse" />
      </div>

      <div className="container max-w-2xl mx-auto px-4 md:px-8 py-12 relative z-10 text-center text-white bg-gradient-to-br from-gray-900/80 to-gray-800/80 rounded-3xl shadow-2xl border border-gray-700/40 backdrop-blur-xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex flex-col items-center mb-6">
            <Sparkles className="w-12 h-12 text-yellow-400 animate-bounce mb-2" />
            <h1 className="text-4xl md:text-5xl font-extrabold mb-2 bg-gradient-to-r from-white to-gray-400 text-transparent bg-clip-text drop-shadow-lg">
              Quiz Results
            </h1>
            <p className="text-lg text-gray-300 mb-2 font-medium">
              Here’s how you did!
            </p>
          </div>

          {displayScore !== null &&
          totalQuestions !== null &&
          totalQuestions > 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="flex flex-col items-center space-y-8"
            >
              <div className="relative flex items-center justify-center">
                <CircularProgress
                  percentage={scorePercentage}
                  size={180}
                  strokeWidth={18}
                />
                <span className="absolute text-3xl font-bold text-green-400 drop-shadow-lg">
                  {displayScore} / 20
                </span>
              </div>
              <div className="space-y-2">
                <p className="text-2xl font-bold text-green-400">
                  {scorePercentage >= 80 && "Outstanding!"}
                  {scorePercentage >= 50 &&
                    scorePercentage < 80 &&
                    "Great job!"}
                  {scorePercentage < 50 && "Keep practicing!"}
                </p>
                <p className="text-lg text-gray-300">
                  Equivalent to{" "}
                  <span className="font-semibold text-blue-400">
                    {Math.round(scoreOutOf100)} / 100
                  </span>{" "}
                  marks
                </p>
              </div>

              {/* Celebratory/confetti message based on score range */}
              {scorePercentage >= 80 && (
                <p className="text-xl font-semibold text-yellow-400 animate-pulse">
                  🎉 Excellent work! You’re a star!
                </p>
              )}
              {scorePercentage >= 50 && scorePercentage < 80 && (
                <p className="text-xl font-semibold text-blue-400 animate-pulse">
                  🚀 Good job! You’re on the right track.
                </p>
              )}
              {scorePercentage < 50 && (
                <p className="text-xl font-semibold text-red-400 animate-pulse">
                  Don’t worry, every attempt makes you better!
                </p>
              )}

              <motion.button
                className="mt-8 px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-lg shadow-lg hover:scale-105 hover:from-blue-500 hover:to-purple-500 transition-all duration-200"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.5 }}
                onClick={() => router.push("/resource-arena/assessment-center")}
              >
                Back to Assessment Center
              </motion.button>
            </motion.div>
          ) : (
            <p className="text-2xl text-red-500">Score not available.</p>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default ScorePage;
