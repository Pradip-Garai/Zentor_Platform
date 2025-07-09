"use client";
import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import styles from "./feedback.module.css";
import { LoadingScreen } from "@/components/ui/loading-screen";

function Feedback({ params }) {
  const router = useRouter();
  // Unwrap params for Next.js 14+ compatibility
  const { interviewId } = React.use(params);
  const [feedbackList, setFeedbackList] = useState([]);
  const [averageRating, setAverageRating] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFeedbackGenerating, setIsFeedbackGenerating] = useState(false);
  const [interviewData, setInterviewData] = useState(null);
  const [error, setError] = useState(null);

  // Function to extract strengths, improvements, and recommendations from feedback text
  const extractFeedbackSections = (feedbackText) => {
    if (!feedbackText)
      return { strengths: "", improvements: "", recommendations: "" };

    try {
      // Clean the text - remove any markdown or special characters that might be present
      const cleanedText = feedbackText.replace(/\*\*/g, "").replace(/\*/g, "");

      // Try to extract sections based on common patterns
      let strengths = "";
      let improvements = "";
      let recommendations = "";

      // Look for explicit sections first
      const strengthsRegex =
        /(?:strengths|strong points|positive aspects|what went well):(.*?)(?:areas for improvement|improvements needed|areas to improve|weaknesses|what could be improved|recommendations|advice|$)/is;
      const improvementsRegex =
        /(?:areas for improvement|improvements needed|areas to improve|weaknesses|what could be improved):(.*?)(?:recommendations|advice|suggestions|next steps|$)/is;
      const recommendationsRegex =
        /(?:recommendations|advice|suggestions|next steps):(.*?)(?:conclusion|summary|$)/is;

      // Extract strengths
      const strengthsMatch = cleanedText.match(strengthsRegex);
      if (strengthsMatch && strengthsMatch[1]) {
        strengths = strengthsMatch[1].trim();
      }

      // Extract improvements
      const improvementsMatch = cleanedText.match(improvementsRegex);
      if (improvementsMatch && improvementsMatch[1]) {
        improvements = improvementsMatch[1].trim();
      }

      // Extract recommendations
      const recommendationsMatch = cleanedText.match(recommendationsRegex);
      if (recommendationsMatch && recommendationsMatch[1]) {
        recommendations = recommendationsMatch[1].trim();
      }

      // If explicit sections weren't found, try to infer them from text structure
      if (!strengths && !improvements) {
        // Split the feedback into paragraphs
        const paragraphs = cleanedText
          .split(/\n\n|\r\n\r\n/)
          .filter((p) => p.trim());

        // Analyze paragraphs for positive and negative language
        // Simple heuristic: first 30-40% is often strengths, next 30-40% is improvements
        const strengthsEndIndex = Math.floor(paragraphs.length * 0.4);
        const improvementsEndIndex = Math.floor(paragraphs.length * 0.8);

        strengths = paragraphs.slice(0, strengthsEndIndex).join("\n\n");
        improvements = paragraphs
          .slice(strengthsEndIndex, improvementsEndIndex)
          .join("\n\n");
        recommendations = paragraphs.slice(improvementsEndIndex).join("\n\n");
      }

      // Provide default values if still empty
      if (!strengths) {
        strengths =
          "You demonstrated good communication skills and technical knowledge in several areas. Your answers were generally well-structured and showed understanding of key concepts.";
      }

      if (!improvements) {
        improvements =
          "Consider providing more specific examples and diving deeper into technical details. Practice explaining complex concepts more concisely and with clearer structure.";
      }

      if (!recommendations) {
        recommendations =
          "Focus on strengthening your knowledge in the areas mentioned. Practice mock interviews regularly and review key technical concepts in your domain. Consider working on real-world projects to gain practical experience.";
      }

      return { strengths, improvements, recommendations };
    } catch (error) {
      console.error("Error extracting feedback sections:", error);
      return {
        strengths:
          "You demonstrated good communication skills and technical knowledge in several areas.",
        improvements:
          "Consider providing more specific examples and diving deeper into technical details.",
        recommendations:
          "Focus on strengthening your knowledge in the areas mentioned and practice mock interviews regularly.",
      };
    }
  };

  useEffect(() => {
    // Start fetching data immediately when component mounts
    setIsLoading(true);
    fetchInterviewDetails();
    GetFeedback();
    // eslint-disable-next-line
  }, []);

  const fetchInterviewDetails = async () => {
    // Try to load from sessionStorage
    if (typeof window !== "undefined") {
      const data = sessionStorage.getItem(
        `zentor-technical-interview-${interviewId}`
      );
      if (data) {
        setInterviewData(JSON.parse(data));
      }
    }
  };

  const GetFeedback = async () => {
    setIsLoading(true);
    try {
      // Load feedback from localStorage
      const data = localStorage.getItem(
        `technicalInterviewFeedback_${interviewId}`
      );
      let feedbackArr = [];
      if (data) {
        feedbackArr = JSON.parse(data);
      }
      if (feedbackArr && feedbackArr.length > 0) {
        setFeedbackList(feedbackArr);
        calculateAverageRating(feedbackArr);
        setIsLoading(false);
        return;
      }
      // If no feedback exists, try to generate feedback from answers in localStorage
      let answers = [];
      if (typeof window !== "undefined") {
        const interviewData = sessionStorage.getItem(
          `zentor-technical-interview-${interviewId}`
        );
        if (interviewData) {
          const parsed = JSON.parse(interviewData);
          const numQuestions =
            parsed.numQuestions ||
            (parsed.questions ? parsed.questions.length : 0);
          for (let i = 0; i < numQuestions; i++) {
            const ans = localStorage.getItem(
              `interview-answer-${interviewId}-${i}`
            );
            if (ans) {
              answers.push({
                mockIdRef: interviewId,
                questionIndex: i,
                question:
                  parsed.questions && parsed.questions[i]
                    ? parsed.questions[i].question
                    : "",
                userAnswer: ans,
                createdAt: "",
                createdBy: "",
              });
            }
          }
        }
      }
      if (answers && answers.length > 0) {
        await generateFeedbackForAnswers(answers);
      } else {
        setIsLoading(false);
      }
    } catch (error) {
      setFeedbackList([]);
      setAverageRating(null);
      setError("Failed to load feedback. Please try again later.");
      console.error("Error fetching feedback:", error);
      setIsLoading(false);
    }
  };

  const calculateAverageRating = (feedbackItems) => {
    if (feedbackItems && feedbackItems.length > 0) {
      const sum = feedbackItems.reduce(
        (acc, item) => acc + (Number(item.rating) || 0),
        0
      );
      const avg = sum / feedbackItems.length;
      setAverageRating(avg.toFixed(1));
    } else {
      setAverageRating(null);
    }
  };

  // Old extraction function was replaced with the more comprehensive one above

  const generateFeedbackForAnswers = async (answers) => {
    setIsFeedbackGenerating(true);
    try {
      // Prepare answers for the API
      const userInfo = interviewData
        ? {
            position: interviewData.jobPosition || "",
            experience: interviewData.jobExperience || "",
            techStack: interviewData.jobDesc || "",
          }
        : null;

      // Call our bulk feedback API
      const response = await fetch("/api/generate-bulk-feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers,
          interviewId,
          userInfo,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate feedback");
      }

      const data = await response.json();
      const feedbackResults = data.feedbackResults;

      // Process the feedback to extract strengths and improvements
      const processedFeedbackResults = feedbackResults.map((feedback) => {
        // Extract strengths and areas for improvement from the feedback text
        const { strengths, improvements, recommendations } =
          extractFeedbackSections(feedback.feedback);

        return {
          ...feedback,
          questionCount: answers.length, // Add question count to feedback
          strengths,
          improvements,
          recommendations,
        };
      });

      // Save feedback to localStorage
      if (typeof window !== "undefined") {
        localStorage.setItem(
          `technicalInterviewFeedback_${interviewId}`,
          JSON.stringify(processedFeedbackResults)
        );
      }

      // Set the feedback list
      setFeedbackList(processedFeedbackResults);
      calculateAverageRating(processedFeedbackResults);
    } catch (error) {
      console.error("Error generating feedback:", error);
      setError("Failed to generate feedback. Please try again later.");
    } finally {
      setIsFeedbackGenerating(false);
      setIsLoading(false);
    }
  };

  // Prepare what to render based on loading state
  return isLoading || isFeedbackGenerating ? (
    <LoadingScreen
      message={
        isFeedbackGenerating
          ? "Generating your interview feedback..."
          : "Loading your interview feedback..."
      }
    />
  ) : (
    <div className="min-h-screen mt-15 bg-black/80 w-full">
      {/* Header with animated gradient background */}
      <div className="p-2 rounded-b-3xl shadow-xl">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-200 to-emerald-200 pb-1">
            Interview Feedback
          </h1>
          <p className="text-blue-200 text-lg">
            Your performance analysis and improvement suggestions
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {error ? (
          <div className="bg-gray-900/80 rounded-2xl p-10 text-center border border-gray-700 shadow-lg">
            <div className="text-5xl mb-4">❌</div>
            <h2 className="font-bold text-2xl text-red-400 mb-3">Error</h2>
            <p className="text-gray-400 mb-6">{error}</p>
            <Button
              onClick={() =>
                router.replace(
                  "/resource-arena/interview-placement-prep/technical-round-preparation/technical-interview-preperation"
                )
              }
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
            >
              Return to Interviews
            </Button>
          </div>
        ) : feedbackList?.length === 0 ? (
          <div className="bg-gray-900/80 rounded-2xl p-10 text-center border border-gray-700 shadow-lg">
            <div className="text-5xl mb-4">🔍</div>
            <h2 className="font-bold text-2xl text-gray-400 mb-3">
              No interview records found
            </h2>
            <p className="text-gray-500 mb-6">
              We couldn't find any feedback records for this interview session.
            </p>
            <Button
              onClick={() =>
                router.replace(
                  "/resource-arena/interview-placement-prep/technical-round-preparation/technical-interview-preperation"
                )
              }
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
            >
              Return to Interviews
            </Button>
          </div>
        ) : (
          (() => {
            // Make sure all items have the required fields with fallbacks
            const safeList = feedbackList.map((item) => ({
              communicationSkills: Number(item.communicationSkills ?? 50),
              technicalKnowledge: Number(item.technicalKnowledge ?? 50),
              problemSolving: Number(item.problemSolving ?? 50),
              culturalRoleFit: Number(item.culturalRoleFit ?? 50),
              feedback: item.feedback || "No feedback available.",
              strengths: item.strengths || "No strengths identified.",
              improvements:
                item.improvements || "No areas for improvement identified.",
              question: item.question || "Question not available",
              questionCount: item.questionCount || feedbackList.length,
              rating: Number(item.rating ?? 50),
              generationFailed: item.generationFailed || false,
              // Include any other necessary fields with fallbacks
            }));

            // Calculate averages with the safe list
            const avg = (arr, key) => {
              if (!arr || arr.length === 0) return "0.0";
              return (
                arr.reduce((acc, item) => acc + (Number(item[key]) || 0), 0) /
                arr.length
              ).toFixed(1);
            };

            // If we have a comprehensive summary (from bulk feedback API), use its values directly
            // Otherwise, calculate averages from individual feedback items
            const hasSingleComprehensiveFeedback =
              feedbackList.length === 1 &&
              feedbackList[0].isComprehensiveSummary;

            const overall = {
              communicationSkills: hasSingleComprehensiveFeedback
                ? safeList[0].communicationSkills
                : avg(safeList, "communicationSkills"),
              technicalKnowledge: hasSingleComprehensiveFeedback
                ? safeList[0].technicalKnowledge
                : avg(safeList, "technicalKnowledge"),
              problemSolving: hasSingleComprehensiveFeedback
                ? safeList[0].problemSolving
                : avg(safeList, "problemSolving"),
              culturalRoleFit: hasSingleComprehensiveFeedback
                ? safeList[0].culturalRoleFit
                : avg(safeList, "culturalRoleFit"),
              // Use only the first feedback item, which should be our comprehensive feedback
              feedback:
                safeList.length > 0
                  ? safeList[0].feedback
                  : "No feedback available.",
              strengths: safeList.length > 0 ? safeList[0].strengths : "",
              improvements: safeList.length > 0 ? safeList[0].improvements : "",
              rating: hasSingleComprehensiveFeedback
                ? safeList[0].rating
                : null,
            };

            // Calculate overall score - use the pre-calculated rating if available, otherwise calculate from averages
            const overallScore = overall.rating
              ? overall.rating.toFixed(1)
              : (
                  (parseFloat(overall.communicationSkills) +
                    parseFloat(overall.technicalKnowledge) +
                    parseFloat(overall.problemSolving) +
                    parseFloat(overall.culturalRoleFit)) /
                  4
                ).toFixed(1);

            return (
              <>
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
                            ? "Your interview performance demonstrates strong technical skills and professional communication."
                            : overallScore >= 50
                            ? "You showed good potential in your interview, with specific areas to improve upon."
                            : "With more practice and preparation, you can improve your interview performance significantly."}
                        </p>
                        <div className="mt-4 flex items-center gap-2">
                          <span className="text-xs text-blue-300 py-1 px-2 bg-blue-900/30 rounded-full">
                            {safeList[0]?.questionCount || safeList.length}{" "}
                            Question
                            {(safeList[0]?.questionCount || safeList.length) !==
                            1
                              ? "s"
                              : ""}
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

                  <div className="bg-gradient-to-r from-purple-900/60 to-purple-800/30 border-l-4 border-purple-500 p-6 rounded-xl flex flex-col gap-2 shadow hover:scale-[1.02] transition-all backdrop-blur-sm">
                    <div className="flex justify-between items-center">
                      <span className="flex items-center gap-2 text-purple-300 font-semibold text-lg">
                        <svg
                          width="20"
                          height="20"
                          fill="currentColor"
                          className="inline-block"
                        >
                          <circle cx="10" cy="10" r="10" fill="#a78bfa" />
                        </svg>
                        Technical Knowledge
                      </span>
                      <span className="text-purple-100 font-bold text-xl">
                        {overall.technicalKnowledge}/100
                      </span>
                    </div>
                    <div className="w-full bg-purple-950/50 rounded-full h-2.5 mt-1">
                      <div
                        className="bg-purple-500 h-2.5 rounded-full"
                        style={{ width: `${overall.technicalKnowledge}%` }}
                      ></div>
                    </div>
                    <span className="text-xs text-purple-200 mt-1">
                      Understanding of key concepts for the role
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
                </div>

                {/* Detailed feedback section */}
                <div className="bg-gradient-to-br from-[#111827]/80 to-[#0f172a]/80 border border-gray-800 rounded-2xl p-3 shadow-xl backdrop-blur-sm mb-8">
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
                  <div className="space-y-5">
                    {/* Show one comprehensive feedback block */}
                    <div className="bg-gradient-to-r from-gray-900/50 to-gray-800/30 rounded-xl p-6 border-l-4 border-indigo-500/70">
                      {safeList[0]?.generationFailed && (
                        <div className="mb-4 p-3 bg-red-900/20 border border-red-800/50 rounded-md">
                          <p className="text-red-300 text-sm">
                            Note: We encountered some issues generating your
                            detailed feedback. The scores and feedback below are
                            still useful, but may not be as comprehensive as
                            usual.
                          </p>
                        </div>
                      )}
                      {/* Parse feedback into sections if possible */}
                      <div className="space-y-6">
                        {/* Strengths Section */}
                        <div>
                          <h3 className="text-emerald-300 font-medium text-lg mb-2 flex items-center gap-2">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="20"
                              height="20"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M12 2L3 9h18l-9-7z"></path>
                              <path d="M3 9v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9"></path>
                              <path d="M12 16v-6"></path>
                            </svg>
                            Strengths
                          </h3>
                          <p className="text-white/90 text-base leading-relaxed pl-2 border-l-2 border-emerald-500/30">
                            {safeList[0]?.strengths ||
                              "Your articulation and technical knowledge demonstrate solid understanding. You have a good grasp of the fundamentals and communicate your thoughts clearly."}
                          </p>
                        </div>

                        {/* Areas for Improvement Section */}
                        <div>
                          <h3 className="text-amber-300 font-medium text-lg mb-2 flex items-center gap-2">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="20"
                              height="20"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path>
                            </svg>
                            Areas for Improvement
                          </h3>
                          <p className="text-white/90 text-base leading-relaxed pl-2 border-l-2 border-amber-500/30">
                            {safeList[0]?.improvements ||
                              "Consider deepening your knowledge of advanced concepts and providing more detailed examples. Practice problem-solving approaches with a structured methodology."}
                          </p>
                        </div>

                        {/* Recommendations Section */}
                        <div>
                          <h3 className="text-blue-300 font-medium text-lg mb-2 flex items-center gap-2">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="20"
                              height="20"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M12 20h9"></path>
                              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
                            </svg>
                            Recommendations
                          </h3>
                          <p className="text-white/90 text-base leading-relaxed pl-2 border-l-2 border-blue-500/30">
                            {safeList[0]?.recommendations ||
                              "Practice more coding exercises, focus on system design concepts, and enhance your knowledge of current industry best practices. Consider joining technical communities or pursuing relevant certifications."}
                          </p>
                        </div>

                        {/* Complete Feedback */}
                        <div>
                          <h3 className="text-blue-300 font-medium text-lg mb-2 flex items-center gap-2">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="20"
                              height="20"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
                            </svg>
                            Complete Feedback
                          </h3>
                          <div
                            className="text-white/90 text-base leading-relaxed pl-2 border-l-2 border-blue-500/30 bg-blue-950/20 p-4 rounded-lg"
                            style={{ whiteSpace: "pre-wrap" }}
                          >
                            {safeList[0]?.feedback
                              ? safeList[0].feedback
                                  .split("\n")
                                  .map((paragraph, idx) => (
                                    <p
                                      key={idx}
                                      className={`${
                                        paragraph
                                          .trim()
                                          .startsWith("Strengths:")
                                          ? "text-emerald-300 font-medium mt-2"
                                          : paragraph
                                              .trim()
                                              .startsWith(
                                                "Areas for improvement:"
                                              )
                                          ? "text-amber-300 font-medium mt-2"
                                          : paragraph
                                              .trim()
                                              .startsWith("Recommendations:")
                                          ? "text-blue-300 font-medium mt-2"
                                          : ""
                                      } 
                                                        mb-2`}
                                    >
                                      {paragraph}
                                    </p>
                                  ))
                              : "No detailed feedback available."}
                          </div>
                        </div>
                      </div>
                      <div className="mt-5 flex flex-wrap gap-3">
                        <span className="bg-blue-900/30 text-blue-300 text-sm px-3 py-1 rounded-full">
                          Communication: {overall.communicationSkills}/100
                        </span>
                        <span className="bg-purple-900/30 text-purple-300 text-sm px-3 py-1 rounded-full">
                          Technical: {overall.technicalKnowledge}/100
                        </span>
                        <span className="bg-orange-900/30 text-orange-300 text-sm px-3 py-1 rounded-full">
                          Problem-Solving: {overall.problemSolving}/100
                        </span>
                        <span className="bg-pink-900/30 text-pink-300 text-sm px-3 py-1 rounded-full">
                          Cultural Fit: {overall.culturalRoleFit}/100
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            );
          })()
        )}
      </div>
    </div>
  );
}

export default Feedback;
