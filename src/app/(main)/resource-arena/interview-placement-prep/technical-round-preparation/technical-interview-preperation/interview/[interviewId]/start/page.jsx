"use client";
import React, { useEffect, useState } from "react";
import QuestionSection from "./_components/QuestionSection";
import RecordAnswerSection from "./_components/RecordAnswerSection";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";

function StartInterview({ params }) {
  // Unwrap params using React.use for Next.js 14+ compatibility
  const { interviewId } = React.use(params);

  const [interviewData, setInterviewData] = useState();
  const [mockInterviewQuestion, setMockInterviewQuestion] = useState();
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);

  useEffect(() => {
    GetInterviewDetails();
    // eslint-disable-next-line
  }, []);

  // Used to get interview details MockID/Interview Id
  const GetInterviewDetails = async () => {
    try {
      const q = query(
        collection(db, "mockInterview"),
        where("mockId", "==", interviewId)
      );
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        const result = querySnapshot.docs[0].data();
        const jsonMockResp = JSON.parse(result.jsonMockResp);
        setMockInterviewQuestion(jsonMockResp.interviewQuestions);
        setInterviewData(result);
      }
    } catch (error) {
      console.error("Error fetching interview details:", error);
    }
  };

  return (
    <div className="bg-black/80 min-h-screen w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 place-items-center">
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
      <div className="flex justify-between mt-4 mx-8  md:col-span-2">
        <Button
          onClick={() => setActiveQuestionIndex(activeQuestionIndex - 1)}
          className={
            activeQuestionIndex === 0 ? "invisible pointer-events-none" : ""
          }
        >
          Previous
        </Button>
        {activeQuestionIndex != mockInterviewQuestion?.length - 1 && (
          <Button
            onClick={() => setActiveQuestionIndex(activeQuestionIndex + 1)}
          >
            Next
          </Button>
        )}
        {activeQuestionIndex == mockInterviewQuestion?.length - 1 && (
          <Link
            href={
              "/resource-arena/interview-placement-prep/technical-round-preparation/technical-interview-preperation/interview/" +
              interviewData?.mockId +
              "/feedback"
            }
          >
            <Button variant="destructive">End Interview</Button>
          </Link>
        )}
      </div>
    </div>
  );
}

export default StartInterview;
