"use client";
import React, { useEffect, useState } from "react";
import QuestionSection from "./_components/QuestionSection";
import RecordAnswerSection from "./_components/RecordAnswerSection";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import { LoadingScreen } from "@/components/ui/loading-screen";

function StartInterview({ params }) {
  // Unwrap params using React.use for Next.js 14+ compatibility
  const { interviewId } = React.use(params);

  const [interviewData, setInterviewData] = useState();
  const [mockInterviewQuestion, setMockInterviewQuestion] = useState();
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Try to load from sessionStorage first
    const sessionKey = `zentor-hr-interview-${interviewId}`;
    const sessionData =
      typeof window !== "undefined" ? sessionStorage.getItem(sessionKey) : null;
    if (sessionData) {
      try {
        const parsed = JSON.parse(sessionData);
        setMockInterviewQuestion(parsed.questions);
        setInterviewData({
          mockId: interviewId,
          jobPosition: parsed.jobPosition,
          jobDesc: parsed.jobDesc,
          jobExperience: parsed.jobExperience,
          createdAt: parsed.createdAt,
        });
        setLoading(false);
        return;
      } catch (e) {
        // If parsing fails, fallback to Firestore
      }
    }
    // Fallback: legacy Firestore fetch
    GetInterviewDetails();
    // eslint-disable-next-line
  }, []);

  // Used to get interview details MockID/Interview Id
  const GetInterviewDetails = async () => {
    setLoading(true);
    try {
      const q = query(
        collection(db, "hrInterviews"),
        where("mockId", "==", interviewId)
      );
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        const result = doc.data();
        const jsonMockResp = JSON.parse(result.jsonMockResp);
        setMockInterviewQuestion(jsonMockResp.interviewQuestions);
        setInterviewData({
          ...result,
          id: doc.id, // Add the document ID to the interview data
        });
      } else {
        setError("Interview not found. Please check the URL and try again.");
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

  if (loading) {
    return <LoadingScreen message="Loading your interview questions..." />;
  }

  if (error) {
    return (
      <div className="bg-black/80 min-h-screen w-full flex items-center justify-center">
        <div className="text-center max-w-md p-6 bg-card rounded-lg shadow-lg">
          <h2 className="text-xl font-bold text-red-500 mb-4">Error</h2>
          <p className="mb-6">{error}</p>
          <Link href="/resource-arena/interview-placement-prep/hr-round-preparation/hr-interview-preperation">
            <Button>Return to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-black/80 mt-15 min-h-screen w-full p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold mb-6 text-primary hidden md:block">
          {interviewData?.jobPosition} Interview
        </h1>

        <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 rounded-xl mb-6">
          <strong>Note:</strong> Your questions, answers, and feedback are{" "}
          <u>not stored</u>. Once you leave or refresh this page, your data will
          be lost.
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
          {activeQuestionIndex != mockInterviewQuestion?.length - 1 && (
            <Button
              onClick={() => setActiveQuestionIndex(activeQuestionIndex + 1)}
              size="lg"
            >
              Next
            </Button>
          )}
          {activeQuestionIndex == mockInterviewQuestion?.length - 1 && (
            <Link
              href={
                "/resource-arena/interview-placement-prep/hr-round-preparation/hr-interview-preperation/interview/" +
                interviewData?.mockId +
                "/feedback"
              }
            >
              <Button variant="destructive" size="lg">
                End Interview
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default StartInterview;
