"use client";
import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { Loader2, Trophy, Home, ArrowLeft, Share2 } from "lucide-react";
import { LoadingScreen } from "@/components/ui/loading-screen";
import styles from "./feedback.module.css";

function Feedback({ params }) {
  const router = useRouter();
  // Unwrap params for Next.js 14+ compatibility
  const { interviewId } = React.use(params);
  const [feedbackList, setFeedbackList] = useState([]);
  const [averageRating, setAverageRating] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [shareUrl, setShareUrl] = useState("");

  useEffect(() => {
    GetFeedback();

    // Generate share URL
    if (typeof window !== "undefined") {
      setShareUrl(window.location.href);
    }
    // eslint-disable-next-line
  }, []);

  const GetFeedback = async () => {
    setLoading(true);
    try {
      // Read from localStorage
      const data = localStorage.getItem(`hrInterviewFeedback_${interviewId}`);
      let result = [];
      if (data) {
        result = JSON.parse(data);
      }
      setFeedbackList(result);
      if (result && result.length > 0) {
        const sum = result.reduce(
          (acc, item) => acc + (Number(item.rating) || 0),
          0
        );
        const avg = sum / result.length;
        setAverageRating(avg.toFixed(1));
      } else {
        setAverageRating(null);
      }
      setError(null);
    } catch (error) {
      setFeedbackList([]);
      setAverageRating(null);
      setError("Failed to load feedback data. Please try again later.");
      console.error("Error fetching feedback:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "My HR Interview Feedback",
          text: "Check out my HR interview feedback!",
          url: shareUrl,
        });
      } catch (err) {
        console.error("Error sharing:", err);
      }
    } else {
      // Fallback - copy to clipboard
      navigator.clipboard.writeText(shareUrl);
      alert("Link copied to clipboard!");
    }
  };

  if (loading) {
    return <LoadingScreen message="Loading your feedback..." />;
  }

  if (error) {
    return (
      <div className="bg-black/80 min-h-screen w-full p-6 flex items-center justify-center">
        <div className="max-w-md p-6 bg-card rounded-lg shadow-lg text-center">
          <h2 className="text-xl font-bold text-red-500 mb-4">Error</h2>
          <p className="mb-6">{error}</p>
          <Button onClick={() => GetFeedback()}>Try Again</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black/80 w-full">
      {/* Header with animated gradient background */}
      <div className="p-6 pb-2 rounded-b-3xl shadow-xl">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.back()}
              className="text-gray-400 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4 mr-2" /> Back
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={handleShare}
              className="text-gray-400 hover:text-white"
            >
              <Share2 className="h-4 w-4 mr-2" /> Share
            </Button>
          </div>

          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-200 to-emerald-200 pb-1">
            Interview Feedback
          </h1>
          <p className="text-blue-200 text-lg">
            Your performance analysis and improvement suggestions
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {feedbackList?.length === 0 ? (
          <div className="text-center p-10 bg-gradient-to-br from-gray-900/80 to-gray-800/80 rounded-xl border border-gray-700 shadow-xl">
            <h2 className="font-bold text-2xl text-gray-400 mb-4">
              No interview feedback found
            </h2>
            <p className="text-gray-400 mb-6">
              It looks like you haven't completed any questions in this
              interview yet.
            </p>
            <Button
              onClick={() =>
                router.replace(
                  "/resource-arena/interview-placement-prep/hr-round-preparation/hr-interview-preperation"
                )
              }
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
            >
              Return to Dashboard
            </Button>
          </div>
        ) : (
          (() => {
            // Calculate averages
            const avg = (arr, key) =>
              (
                arr.reduce((acc, item) => acc + (Number(item[key]) || 0), 0) /
                arr.length
              ).toFixed(1);

            const overall = {
              communicationSkills: avg(feedbackList, "communicationSkills"),
              problemSolving: avg(feedbackList, "problemSolving"),
              culturalRoleFit: avg(feedbackList, "culturalRoleFit"),
              confidenceClarity: avg(feedbackList, "confidenceClarity"),
              feedback: feedbackList.map((item) => item.feedback).join("\n\n"),
            };

            // Calculate overall score
            const overallScore = (
              (parseFloat(overall.communicationSkills) +
                parseFloat(overall.problemSolving) +
                parseFloat(overall.culturalRoleFit) +
                parseFloat(overall.confidenceClarity)) /
              4
            ).toFixed(1);

            return (
              <React.Fragment>
                {/* Overall score card */}
                <div
                  className={`mb-8 flex flex-col md:flex-row gap-8 ${styles["scale-in"]}`}
                >
                  <div className="bg-gradient-to-br from-blue-900/30 to-indigo-900/20 rounded-2xl border border-blue-800/30 p-8 shadow-lg flex-1 backdrop-blur-sm">
                    <div className="flex flex-col items-center md:flex-row md:items-start gap-6">
                      {/* Score circle */}
                      <div className="relative">
                        <svg className="w-36 h-36" viewBox="0 0 100 100">
                          <circle
                            cx="50"
                            cy="50"
                            r="45"
                            fill="none"
                            stroke="#1e293b"
                            strokeWidth="10"
                          />
                          <circle
                            cx="50"
                            cy="50"
                            r="45"
                            fill="none"
                            stroke="url(#gradient)"
                            strokeWidth="10"
                            strokeDasharray={`${
                              Math.min(overallScore, 100) * 2.83
                            } 283`}
                            strokeDashoffset="0"
                            strokeLinecap="round"
                          />
                          <defs>
                            <linearGradient
                              id="gradient"
                              x1="0%"
                              y1="0%"
                              x2="100%"
                              y2="0%"
                            >
                              <stop offset="0%" stopColor="#3b82f6" />
                              <stop offset="100%" stopColor="#6366f1" />
                            </linearGradient>
                          </defs>
                        </svg>
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
                          <span className="text-4xl font-bold text-white">
                            {overallScore}
                          </span>
                          <span className="block text-xs text-blue-300">
                            Overall Score
                          </span>
                        </div>
                      </div>

                      {/* Success message */}
                      <div className="flex-1">
                        <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-green-300">
                          {overallScore >= 70
                            ? "Great Job!"
                            : overallScore >= 50
                            ? "Good Effort!"
                            : "Keep Practicing!"}
                        </h2>
                        <p className="text-blue-200 mt-2">
                          {overallScore >= 70
                            ? "Your interview performance demonstrates strong HR skills and professional communication."
                            : overallScore >= 50
                            ? "You showed good potential in your HR interview, with specific areas to improve upon."
                            : "With more practice and preparation, you can improve your interview performance significantly."}
                        </p>
                        <div className="mt-4 flex items-center gap-2">
                          <span className="text-xs text-blue-300 py-1 px-2 bg-blue-900/30 rounded-full">
                            {feedbackList.length} Question
                            {feedbackList.length !== 1 ? "s" : ""}
                          </span>
                          <span className="text-xs text-blue-300">
                            {new Date().toLocaleDateString("en-US", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Score grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
                  <div className="bg-gradient-to-r from-blue-900/60 to-blue-800/30 border-l-4 border-blue-500 p-6 rounded-xl flex flex-col gap-2 shadow hover:scale-[1.02] transition-all backdrop-blur-sm">
                    <div className="flex justify-between items-center">
                      <span className="flex items-center gap-2 text-blue-300 font-semibold text-lg">
                        <svg
                          width="20"
                          height="20"
                          fill="currentColor"
                          className="inline-block"
                        >
                          <circle cx="10" cy="10" r="10" fill="#3b82f6" />
                        </svg>
                        Communication Skills
                      </span>
                      <span className="text-blue-100 font-bold text-xl">
                        {overall.communicationSkills}/100
                      </span>
                    </div>
                    <div className="w-full bg-blue-950/50 rounded-full h-2.5 mt-1">
                      <div
                        className="bg-blue-500 h-2.5 rounded-full"
                        style={{ width: `${overall.communicationSkills}%` }}
                      ></div>
                    </div>
                    <span className="text-xs text-blue-200 mt-1">
                      Clarity, articulation, structured responses
                    </span>
                  </div>

                  <div className="bg-gradient-to-r from-orange-900/60 to-orange-800/30 border-l-4 border-orange-500 p-6 rounded-xl flex flex-col gap-2 shadow hover:scale-[1.02] transition-all backdrop-blur-sm">
                    <div className="flex justify-between items-center">
                      <span className="flex items-center gap-2 text-orange-300 font-semibold text-lg">
                        <svg
                          width="20"
                          height="20"
                          fill="currentColor"
                          className="inline-block"
                        >
                          <circle cx="10" cy="10" r="10" fill="#fb923c" />
                        </svg>
                        Problem-Solving
                      </span>
                      <span className="text-orange-100 font-bold text-xl">
                        {overall.problemSolving}/100
                      </span>
                    </div>
                    <div className="w-full bg-orange-950/50 rounded-full h-2.5 mt-1">
                      <div
                        className="bg-orange-500 h-2.5 rounded-full"
                        style={{ width: `${overall.problemSolving}%` }}
                      ></div>
                    </div>
                    <span className="text-xs text-orange-200 mt-1">
                      Ability to analyze problems and propose solutions
                    </span>
                  </div>

                  <div className="bg-gradient-to-r from-pink-900/60 to-pink-800/30 border-l-4 border-pink-500 p-6 rounded-xl flex flex-col gap-2 shadow hover:scale-[1.02] transition-all backdrop-blur-sm">
                    <div className="flex justify-between items-center">
                      <span className="flex items-center gap-2 text-pink-300 font-semibold text-lg">
                        <svg
                          width="20"
                          height="20"
                          fill="currentColor"
                          className="inline-block"
                        >
                          <circle cx="10" cy="10" r="10" fill="#ec4899" />
                        </svg>
                        Cultural & Role Fit
                      </span>
                      <span className="text-pink-100 font-bold text-xl">
                        {overall.culturalRoleFit}/100
                      </span>
                    </div>
                    <div className="w-full bg-pink-950/50 rounded-full h-2.5 mt-1">
                      <div
                        className="bg-pink-500 h-2.5 rounded-full"
                        style={{ width: `${overall.culturalRoleFit}%` }}
                      ></div>
                    </div>
                    <span className="text-xs text-pink-200 mt-1">
                      Alignment with company values and job role
                    </span>
                  </div>

                  {overall.confidenceClarity && (
                    <div className="bg-gradient-to-r from-emerald-900/60 to-emerald-800/30 border-l-4 border-emerald-500 p-6 rounded-xl flex flex-col gap-2 shadow hover:scale-[1.02] transition-all backdrop-blur-sm">
                      <div className="flex justify-between items-center">
                        <span className="flex items-center gap-2 text-emerald-300 font-semibold text-lg">
                          <svg
                            width="20"
                            height="20"
                            fill="currentColor"
                            className="inline-block"
                          >
                            <circle cx="10" cy="10" r="10" fill="#34d399" />
                          </svg>
                          Confidence & Clarity
                        </span>
                        <span className="text-emerald-100 font-bold text-xl">
                          {overall.confidenceClarity}/100
                        </span>
                      </div>
                      <div className="w-full bg-emerald-950/50 rounded-full h-2.5 mt-1">
                        <div
                          className="bg-emerald-500 h-2.5 rounded-full"
                          style={{ width: `${overall.confidenceClarity}%` }}
                        ></div>
                      </div>
                      <span className="text-xs text-emerald-200 mt-1">
                        Confidence in responses, engagement, and clarity
                      </span>
                    </div>
                  )}
                </div>

                {/* Detailed feedback section */}
                <div className="bg-gradient-to-br from-[#111827]/80 to-[#0f172a]/80 border border-gray-800 rounded-2xl py-5 p-3 md:p-5 shadow-xl backdrop-blur-sm mb-8">
                  <h2 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-indigo-400 mb-5 flex items-center gap-2">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="inline-block"
                    >
                      <path
                        d="M21 11.5C21.0034 12.8199 20.6951 14.1219 20.1 15.3C19.3944 16.7118 18.3098 17.8992 16.9674 18.7293C15.6251 19.5594 14.0782 19.9994 12.5 20C11.1801 20.0035 9.87812 19.6951 8.7 19.1L3 21L4.9 15.3C4.30493 14.1219 3.99656 12.8199 4 11.5C4.00061 9.92179 4.44061 8.37488 5.27072 7.03258C6.10083 5.69028 7.28825 4.6056 8.7 3.90003C9.87812 3.30496 11.1801 2.99659 12.5 3.00003H13C15.0843 3.11502 17.053 3.99479 18.5291 5.47089C20.0052 6.94699 20.885 8.91568 21 11V11.5Z"
                        stroke="url(#paint0_linear)"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <defs>
                        <linearGradient
                          id="paint0_linear"
                          x1="3"
                          y1="12"
                          x2="21"
                          y2="12"
                          gradientUnits="userSpaceOnUse"
                        >
                          <stop stopColor="#60A5FA" />
                          <stop offset="1" stopColor="#818CF8" />
                        </linearGradient>
                      </defs>
                    </svg>
                    Detailed Feedback
                  </h2>
                  <div className="prose prose-invert prose-sm max-w-none">
                    <p className="text-gray-300 text-sm md:text-base leading-relaxed whitespace-pre-line">
                      {overall.feedback}
                    </p>
                  </div>
                </div>
              </React.Fragment>
            );
          })()
        )}
      </div>
    </div>
  );
}

export default Feedback;
