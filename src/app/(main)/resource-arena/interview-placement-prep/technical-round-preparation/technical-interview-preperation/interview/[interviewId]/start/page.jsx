"use client";
import React, { useEffect, useState } from "react";
import QuestionSection from "./_components/QuestionSection";
import RecordAnswerSection from "./_components/RecordAnswerSection";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { LoadingScreen } from "@/components/ui/loading-screen";
import { useRouter } from "next/navigation";

function StartInterview({ params }) {
  // Unwrap params using React.use for Next.js 14+ compatibility
  const { interviewId } = React.use(params);

  const [interviewData, setInterviewData] = useState();
  const [mockInterviewQuestion, setMockInterviewQuestion] = useState();
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const router = useRouter();
  const [generatingFeedback, setGeneratingFeedback] = useState(false);

  useEffect(() => {
    GetInterviewDetails();
    // eslint-disable-next-line
  }, []);

  // Used to get interview details MockID/Interview Id
  const GetInterviewDetails = async () => {
    setLoading(true);
    try {
      // Load from sessionStorage
      if (typeof window !== "undefined") {
        const data = sessionStorage.getItem(
          `zentor-technical-interview-${interviewId}`
        );
        if (data) {
          const parsed = JSON.parse(data);
          // Debug log
          console.log("Loaded interviewData from sessionStorage:", parsed);
          // Support both { questions: [...] } and { interviewQuestions: [...] }
          if (Array.isArray(parsed.questions)) {
            setMockInterviewQuestion(parsed.questions);
          } else if (
            parsed.interviewQuestions &&
            Array.isArray(parsed.interviewQuestions)
          ) {
            setMockInterviewQuestion(parsed.interviewQuestions);
          } else {
            setMockInterviewQuestion([]);
            setError("Invalid interview format. Please try again.");
          }
          setInterviewData({
            mockId: interviewId,
            jobPosition: parsed.jobPosition,
            jobDesc: parsed.jobDesc,
            jobExperience: parsed.jobExperience,
            createdAt: parsed.createdAt,
          });
        } else {
          setError("Interview not found. Please check the URL and try again.");
        }
      }
    } catch (error) {
      console.error("Error fetching interview details:", error);
      setError(
        "An error occurred while loading the interview. Please try again later."
      );
    } finally {
      setLoading(false);
    }
  };

  // Add this function to handle feedback generation and redirect
  const handleEndInterview = async () => {
    setGeneratingFeedback(true);
    try {
      // Collect all answers from localStorage
      const answers = [];
      if (
        typeof window !== "undefined" &&
        mockInterviewQuestion &&
        interviewData
      ) {
        for (let i = 0; i < mockInterviewQuestion.length; i++) {
          const ans = localStorage.getItem(
            `interview-answer-${interviewData.mockId}-${i}`
          );
          if (ans) {
            answers.push({
              mockIdRef: interviewData.mockId,
              questionIndex: i,
              question: mockInterviewQuestion[i]?.question,
              userAnswer: ans,
              createdAt: "",
              createdBy: "",
            });
          }
        }
      }
      // Debug log
      console.log("Submitting answers to feedback API:", answers);
      // Call the feedback API for each answer
      const feedbackResults = [];
      for (const ansObj of answers) {
        const response = await fetch("/api/generate-interview-feedback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: ansObj.question,
            answer: ansObj.userAnswer,
            expectedAnswer:
              mockInterviewQuestion[ansObj.questionIndex]?.answer || "",
            userInfo: {
              position: interviewData.jobPosition || "",
              experience: interviewData.jobExperience || "",
              techStack: interviewData.jobDesc || "",
            },
          }),
        });
        // Debug log
        console.log("Feedback API response status:", response.status);
        if (!response.ok) {
          throw new Error("Failed to generate feedback for a question");
        }
        const data = await response.json();
        // Debug log
        console.log("Feedback API response data:", data);
        if (data.feedback) {
          feedbackResults.push(data.feedback);
        }
      }
      // Save all feedbackResults to localStorage as before
      if (typeof window !== "undefined") {
        localStorage.setItem(
          `technicalInterviewFeedback_${interviewData.mockId}`,
          JSON.stringify(feedbackResults)
        );
      }
      // Redirect to feedback page
      router.push(
        "/resource-arena/interview-placement-prep/technical-round-preparation/technical-interview-preperation/interview/" +
          interviewData.mockId +
          "/feedback"
      );
    } catch (error) {
      console.error("Error generating feedback:", error);
      alert("Failed to generate feedback. Please try again.");
      setGeneratingFeedback(false);
    }
  };

  if (loading) {
    return <LoadingScreen message="Loading your interview questions..." />;
  }

  if (error) {
    return (
      <div className="bg-black/80 min-h-screen w-full flex items-center justify-center">
        <div className="text-center max-w-md p-6 bg-card rounded-lg shadow-lg">
          <h2 className="text-xl font-bold text-red-500 mb-4">Error</h2>
          <p className="mb-6">{error}</p>
          <Link href="/resource-arena/interview-placement-prep/technical-round-preparation/technical-interview-preperation">
            <Button>Return to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (generatingFeedback) {
    return <LoadingScreen message="Generating your interview feedback..." />;
  }

  return (
    <div className="bg-black/80 mt-15 min-h-screen w-full p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold mb-6 text-primary hidden md:block">
          {interviewData?.jobPosition} Interview
        </h1>

        <div className="bg-gray-900 border border-gray-700 text-white p-6 rounded-xl mb-6">
          <div className="mb-2">
            <strong>Job Role/Job Position:</strong>{" "}
            {interviewData?.jobPosition || (
              <span className="text-gray-400">Not specified</span>
            )}
          </div>
          <div className="mb-2">
            <strong>Job Description/Tech Stack:</strong>{" "}
            {interviewData?.jobDesc || (
              <span className="text-gray-400">Not specified</span>
            )}
          </div>
          <div>
            <strong>Years Of Experience:</strong>{" "}
            {interviewData?.jobExperience || (
              <span className="text-gray-400">Not specified</span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10">
          {/* questions */}
          <QuestionSection
            mockInterviewQuestion={mockInterviewQuestion}
            activeQuestionIndex={activeQuestionIndex}
            setActiveQuestionIndex={setActiveQuestionIndex}
          />
          {/* video / audio recording */}
          <RecordAnswerSection
            mockInterviewQuestion={mockInterviewQuestion}
            activeQuestionIndex={activeQuestionIndex}
            interviewData={interviewData}
          />
        </div>

        <div className="flex justify-between mt-8 px-2 md:px-8">
          <Button
            onClick={() => setActiveQuestionIndex(activeQuestionIndex - 1)}
            className={
              activeQuestionIndex === 0 ? "invisible pointer-events-none" : ""
            }
            size="lg"
          >
            Previous
          </Button>
          {activeQuestionIndex !== mockInterviewQuestion?.length - 1 && (
            <Button
              onClick={() => setActiveQuestionIndex(activeQuestionIndex + 1)}
              size="lg"
            >
              Next
            </Button>
          )}
          {activeQuestionIndex === mockInterviewQuestion?.length - 1 && (
            <Button
              variant="destructive"
              size="lg"
              onClick={handleEndInterview}
              disabled={generatingFeedback}
            >
              End Interview & Generate Feedback
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export default StartInterview;
