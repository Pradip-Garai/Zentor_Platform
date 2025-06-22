"use client";
import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";

function Feedback({ params }) {
  const router = useRouter();
  // Unwrap params for Next.js 14+ compatibility
  const { interviewId } = React.use(params);
  const [feedbackList, setFeedbackList] = useState([]);
  const [averageRating, setAverageRating] = useState(null);

  useEffect(() => {
    GetFeedback();
    // eslint-disable-next-line
  }, []);

  const GetFeedback = async () => {
    try {
      const q = query(
        collection(db, "UserAnswer"),
        where("mockIdRef", "==", interviewId)
      );
      const querySnapshot = await getDocs(q);
      const result = querySnapshot.docs.map((doc) => doc.data());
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
    } catch (error) {
      setFeedbackList([]);
      setAverageRating(null);
      console.error("Error fetching feedback:", error);
    }
  };

  return (
    <div className="bg-black/80 min-h-screen w-full p-10 mt-8">
      {feedbackList?.length == 0 ? (
        <h2 className="font-bold text-2xl text-gray-500">
          No interview record found
        </h2>
      ) : (
        <>
          <h2 className="text-3xl font-bold text-green-600">Congratulation!</h2>
          <h2 className="font-bold text-2xl">
            Here is your interview feedback
          </h2>
          <h2 className="text-md text-gray-500">
            Find below interview questions with correct answer , your answer and
            feedback for improvement{" "}
          </h2>
          {feedbackList &&
            feedbackList?.map((item, index) => (
              <div
                key={index}
                className="my-7 bg-slate-800 rounded-lg p-5 border w-full"
              >
                <div className="flex flex-col gap-2">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <div className="bg-blue-50 border-l-4 border-blue-400 p-3 rounded-lg">
                      <strong>Communication Skills:</strong>{" "}
                      <span className="text-blue-900">
                        {item.communicationSkills}/100
                      </span>
                      <div className="text-xs text-blue-700">
                        Clarity, articulation, structured responses
                      </div>
                    </div>
                    <div className="bg-purple-50 border-l-4 border-purple-400 p-3 rounded-lg">
                      <strong>Technical Knowledge:</strong>{" "}
                      <span className="text-purple-900">
                        {item.technicalKnowledge}/100
                      </span>
                      <div className="text-xs text-purple-700">
                        Understanding of key concepts for the role
                      </div>
                    </div>
                    <div className="bg-orange-50 border-l-4 border-orange-400 p-3 rounded-lg">
                      <strong>Problem-Solving:</strong>{" "}
                      <span className="text-orange-900">
                        {item.problemSolving}/100
                      </span>
                      <div className="text-xs text-orange-700">
                        Ability to analyze problems and propose solutions
                      </div>
                    </div>
                    <div className="bg-pink-50 border-l-4 border-pink-400 p-3 rounded-lg">
                      <strong>Cultural & Role Fit:</strong>{" "}
                      <span className="text-pink-900">
                        {item.culturalRoleFit}/100
                      </span>
                      <div className="text-xs text-pink-700">
                        Alignment with company values and job role
                      </div>
                    </div>
                    <div className="bg-green-50 border-l-4 border-green-400 p-3 rounded-lg md:col-span-2">
                      <strong>Confidence & Clarity:</strong>{" "}
                      <span className="text-green-900">
                        {item.confidenceClarity}/100
                      </span>
                      <div className="text-xs text-green-700">
                        Confidence in responses, engagement, and clarity
                      </div>
                    </div>
                  </div>
                  <h2 className="text-indigo-800 bg-indigo-50 p-3 border rounded-lg">
                    <strong>Feedback: </strong>
                    {item.feedback}
                  </h2>
                </div>
              </div>
            ))}
        </>
      )}
      <Button
        className="mt-7"
        onClick={() =>
          router.replace(
            "/resource-arena/interview-placement-prep/technical-round-preparation/technical-interview-preperation"
          )
        }
      >
        Go Home
      </Button>
    </div>
  );
}

export default Feedback;
