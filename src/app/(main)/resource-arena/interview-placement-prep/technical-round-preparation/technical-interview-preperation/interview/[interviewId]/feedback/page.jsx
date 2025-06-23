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
        <h2 className="font-bold text-2xl flex justify-center text-gray-500">
          No interview record found
        </h2>
      ) : (
        <>
          <h2 className="text-3xl font-bold text-green-600">Congratulation!</h2>
          <h2 className="font-bold text-2xl">
            Here is your interview feedback
          </h2>

          {(() => {
            if (!feedbackList || feedbackList.length === 0) return null;
            // Calculate averages
            const avg = (arr, key) =>
              (
                arr.reduce((acc, item) => acc + (Number(item[key]) || 0), 0) /
                arr.length
              ).toFixed(1);
            const overall = {
              communicationSkills: avg(feedbackList, "communicationSkills"),
              technicalKnowledge: avg(feedbackList, "technicalKnowledge"),
              problemSolving: avg(feedbackList, "problemSolving"),
              culturalRoleFit: avg(feedbackList, "culturalRoleFit"),
              feedback: feedbackList.map((item) => item.feedback).join("\n\n"),
            };
            return (
              <div className="my-10 bg-gradient-to-br from-[#181f2a] to-[#232946] border border-primary rounded-3xl p-8 w-full shadow-2xl transition-all duration-300">
                <div className="flex flex-col gap-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-gradient-to-r from-blue-900/60 to-blue-800/30 border-l-4 border-blue-500 p-5 rounded-2xl flex flex-col gap-1 shadow hover:scale-[1.02] transition-all">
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
                      <span className="text-xs text-blue-200">
                        Clarity, articulation, structured responses
                      </span>
                    </div>
                    <div className="bg-gradient-to-r from-purple-900/60 to-purple-800/30 border-l-4 border-purple-500 p-5 rounded-2xl flex flex-col gap-1 shadow hover:scale-[1.02] transition-all">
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
                      <span className="text-xs text-purple-200">
                        Understanding of key concepts for the role
                      </span>
                    </div>
                    <div className="bg-gradient-to-r from-orange-900/60 to-orange-800/30 border-l-4 border-orange-500 p-5 rounded-2xl flex flex-col gap-1 shadow hover:scale-[1.02] transition-all">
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
                      <span className="text-xs text-orange-200">
                        Ability to analyze problems and propose solutions
                      </span>
                    </div>
                    <div className="bg-gradient-to-r from-pink-900/60 to-pink-800/30 border-l-4 border-pink-500 p-5 rounded-2xl flex flex-col gap-1 shadow hover:scale-[1.02] transition-all">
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
                      <span className="text-xs text-pink-200">
                        Alignment with company values and job role
                      </span>
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-primary/20 to-primary/5 border border-primary rounded-2xl p-7 mt-4 shadow-inner">
                    <h2 className="text-xl font-bold text-primary mb-3 flex items-center gap-2">
                      <svg
                        width="22"
                        height="22"
                        fill="currentColor"
                        className="inline-block"
                      >
                        <circle cx="11" cy="11" r="11" fill="#6366f1" />
                      </svg>
                      Feedback
                    </h2>
                    <p className="text-white text-base leading-relaxed whitespace-pre-line tracking-wide">
                      {overall.feedback}
                    </p>
                  </div>
                </div>
              </div>
            );
          })()}
        </>
      )}
      <div className="flex justify-center mt-7">
        <Button
          onClick={() =>
            router.replace(
              "/resource-arena/interview-placement-prep/technical-round-preparation/technical-interview-preperation"
            )
          }
        >
          Go Home
        </Button>
      </div>
    </div>
  );
}

export default Feedback;
