"use client";
import React, { useEffect, useState } from "react";
import QuestionSection from "./_components/QuestionSection";
import RecordAnswerSection from "./_components/RecordAnswerSection";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { resourcesDb as db } from "@/lib/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import { LoadingScreen } from "@/components/ui/loading-screen";

function StartInterview({ params }) {
  // Unwrap params using React.use for Next.js 14+ compatibility
  const { interviewId } = React.use(params);

  const [interviewData, setInterviewData] = useState();
  const [mockInterviewQuestion, setMockInterviewQuestion] = useState();
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    GetInterviewDetails();
    // eslint-disable-next-line
  }, []);

  // Used to get interview details MockID/Interview Id
  const GetInterviewDetails = async () => {
    setIsLoading(true);
    try {
      const q = query(
        collection(db, "resource"),
        where("type", "==", "interview"),
        where("mockId", "==", interviewId)
      );
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        const result = doc.data();
        const jsonMockResp = JSON.parse(result.jsonMockResp);
        // Support both { interviewQuestions: [...] } and just [...]
        if (Array.isArray(jsonMockResp)) {
          setMockInterviewQuestion(jsonMockResp);
        } else if (jsonMockResp && Array.isArray(jsonMockResp.interviewQuestions)) {
          setMockInterviewQuestion(jsonMockResp.interviewQuestions);
        } else {
          setMockInterviewQuestion([]);
        }
        setInterviewData({
          ...result,
          id: doc.id // Add the document ID to the interview data
        });
      }
    } catch (error) {
      console.error("Error fetching interview details:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-black/80 mt-6 sm:mt-8 lg:mt-10 min-h-screen w-full px-4 sm:px-6 lg:px-8 pb-12">
      {isLoading ? (
        <LoadingScreen message="Loading your interview questions..." />
      ) : !mockInterviewQuestion || mockInterviewQuestion.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-[70vh] text-center">
          <h2 className="text-lg sm:text-xl lg:text-2xl mb-4">No interview questions found</h2>
          <p className="text-sm sm:text-base mb-6">There might be an issue loading this interview</p>
          <Link href="/resource-arena/interview-placement-prep/technical-round-preparation/technical-interview-preperation">
            <Button>Return to Interviews</Button>
          </Link>
        </div>
      ) : (
        <>
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-10 place-items-center">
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
          <div className="flex justify-between mt-8 max-w-7xl mx-auto px-2">
            <Button
              onClick={() => setActiveQuestionIndex(activeQuestionIndex - 1)}
              variant="outline"
              className={activeQuestionIndex === 0 ? "invisible pointer-events-none" : ""}
            >
              <span className="text-xs sm:text-sm">Previous</span>
            </Button>
            {activeQuestionIndex !== mockInterviewQuestion.length - 1 && (
              <Button
                onClick={() => setActiveQuestionIndex(activeQuestionIndex + 1)}
                variant="outline"
              >
                <span className="text-xs sm:text-sm">Next</span>
              </Button>
            )}
            {activeQuestionIndex === mockInterviewQuestion.length - 1 && (
              <Link
                href={
                  "/resource-arena/interview-placement-prep/technical-round-preparation/technical-interview-preperation/interview/" +
                  interviewData?.mockId +
                  "/feedback"
                }
              >
                <Button 
                  variant="destructive"
                >
                  <span className="text-xs sm:text-sm">End Interview</span>
                </Button>
              </Link>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default StartInterview;
