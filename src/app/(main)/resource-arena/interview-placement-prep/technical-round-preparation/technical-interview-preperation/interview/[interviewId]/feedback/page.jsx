"use client";
import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { resourcesDb as db } from "@/lib/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import styles from './feedback.module.css';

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
        collection(db, "resource"),
        where("type", "==", "answer"),
        where("mockIdRef", "==", interviewId)
      );
      const querySnapshot = await getDocs(q);
      const result = querySnapshot.docs.map((doc) => {
        const data = doc.data();
        console.log("[Feedback Fetch] doc id:", doc.id, data);
        return data;
      });
      console.log("[Feedback Fetch] interviewId:", interviewId);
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
    <div className="min-h-screen mt-15 bg-black/80 w-full">
      {/* Header with animated gradient background */}
      <div className="p-2 rounded-b-3xl shadow-xl">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-200 to-emerald-200 pb-1">Interview Feedback</h1>
          <p className="text-blue-200 text-lg">Your performance analysis and improvement suggestions</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {feedbackList?.length === 0 ? (
          <div className="bg-gray-900/80 rounded-2xl p-10 text-center border border-gray-700 shadow-lg">
            <div className="text-5xl mb-4">🔍</div>
            <h2 className="font-bold text-2xl text-gray-400 mb-3">
              No interview records found
            </h2>
            <p className="text-gray-500 mb-6">We couldn't find any feedback records for this interview session.</p>
            <Button
              onClick={() => router.replace("/resource-arena/interview-placement-prep/technical-round-preparation/technical-interview-preperation")}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
            >
              Return to Interviews
            </Button>
          </div>
        ) : (() => {
          // Defensive: check for missing required fields in any feedback object
          const requiredFields = [
            "communicationSkills",
            "technicalKnowledge",
            "problemSolving",
            "culturalRoleFit",
            "feedback",
          ];
          const incomplete = feedbackList.find(
            (item) =>
              !requiredFields.every((field) =>
                Object.prototype.hasOwnProperty.call(item, field)
              )
          );
          
          if (incomplete) {
            console.error("[Feedback Page] AI response missing required fields:", incomplete);
            return (
              <div className="bg-gradient-to-r from-red-900/30 to-black p-8 rounded-2xl border border-red-900/50 shadow-lg text-center">
                <div className="text-5xl mb-4">⚠️</div>
                <h2 className="font-bold text-2xl text-red-400 mb-2">Feedback Data Incomplete</h2>
                <p className="text-gray-300 mb-6">Some feedback records are missing required fields. Our team has been notified.</p>
                <div className="flex justify-center gap-4">
                  <Button onClick={() => GetFeedback()} className="bg-indigo-700 hover:bg-indigo-800 text-white">
                    Retry
                  </Button>
                  <Button
                    onClick={() => router.replace("/resource-arena/interview-placement-prep/technical-round-preparation/technical-interview-preperation")}
                    variant="outline"
                    className="border-gray-700 text-gray-300"
                  >
                    Return to Interviews
                  </Button>
                </div>
              </div>
            );
          }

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
          
          // Calculate overall score
          const overallScore = (
            (parseFloat(overall.communicationSkills) +
            parseFloat(overall.technicalKnowledge) +
            parseFloat(overall.problemSolving) +
            parseFloat(overall.culturalRoleFit)) / 4
          ).toFixed(1);

          return (
            <>
              {/* Overall score card */}
              <div className={`mb-8 flex flex-col md:flex-row gap-8 ${styles['scale-in']}`}>
                <div className="bg-gradient-to-br from-blue-900/30 to-indigo-900/20 rounded-2xl border border-blue-800/30 p-8 shadow-lg flex-1 backdrop-blur-sm">
                  <div className="flex flex-col items-center md:flex-row md:items-start gap-6">
                    {/* Score circle */}
                    <div className="relative">
                      <svg className="w-36 h-36" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="45" fill="none" stroke="#1e293b" strokeWidth="10" />
                        <circle 
                          cx="50" 
                          cy="50" 
                          r="45" 
                          fill="none" 
                          stroke="url(#gradient)" 
                          strokeWidth="10" 
                          strokeDasharray={`${Math.min(overallScore, 100) * 2.83} 283`} 
                          strokeDashoffset="0" 
                          strokeLinecap="round"
                        />
                        <defs>
                          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#3b82f6" />
                            <stop offset="100%" stopColor="#6366f1" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
                        <span className="text-4xl font-bold text-white">{overallScore}</span>
                        <span className="block text-xs text-blue-300">Overall Score</span>
                      </div>
                    </div>
                    
                    {/* Success message */}
                    <div className="flex-1">
                      <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-green-300">
                        {overallScore >= 70 ? 'Great Job!' : overallScore >= 50 ? 'Good Effort!' : 'Keep Practicing!'}
                      </h2>
                      <p className="text-blue-200 mt-2">
                        {overallScore >= 70 
                          ? 'Your interview performance demonstrates strong technical skills and professional communication.'
                          : overallScore >= 50 
                          ? 'You showed good potential in your interview, with specific areas to improve upon.'
                          : 'With more practice and preparation, you can improve your interview performance significantly.'}
                      </p>
                      <div className="mt-4 flex items-center gap-2">
                        <span className="text-xs text-blue-300 py-1 px-2 bg-blue-900/30 rounded-full">
                          {feedbackList.length} Question{feedbackList.length !== 1 ? 's' : ''}
                        </span>
                        <span className="text-xs text-blue-300">
                          {new Date().toLocaleDateString("en-US", { 
                            year: 'numeric', 
                            month: 'short', 
                            day: 'numeric' 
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
                      <svg width="20" height="20" fill="currentColor" className="inline-block"><circle cx="10" cy="10" r="10" fill="#3b82f6" /></svg>
                      Communication Skills
                    </span>
                    <span className="text-blue-100 font-bold text-xl">{overall.communicationSkills}/100</span>
                  </div>
                  <div className="w-full bg-blue-950/50 rounded-full h-2.5 mt-1">
                    <div className="bg-blue-500 h-2.5 rounded-full" style={{width: `${overall.communicationSkills}%`}}></div>
                  </div>
                  <span className="text-xs text-blue-200 mt-1">Clarity, articulation, structured responses</span>
                </div>
                
                <div className="bg-gradient-to-r from-purple-900/60 to-purple-800/30 border-l-4 border-purple-500 p-6 rounded-xl flex flex-col gap-2 shadow hover:scale-[1.02] transition-all backdrop-blur-sm">
                  <div className="flex justify-between items-center">
                    <span className="flex items-center gap-2 text-purple-300 font-semibold text-lg">
                      <svg width="20" height="20" fill="currentColor" className="inline-block"><circle cx="10" cy="10" r="10" fill="#a78bfa" /></svg>
                      Technical Knowledge
                    </span>
                    <span className="text-purple-100 font-bold text-xl">{overall.technicalKnowledge}/100</span>
                  </div>
                  <div className="w-full bg-purple-950/50 rounded-full h-2.5 mt-1">
                    <div className="bg-purple-500 h-2.5 rounded-full" style={{width: `${overall.technicalKnowledge}%`}}></div>
                  </div>
                  <span className="text-xs text-purple-200 mt-1">Understanding of key concepts for the role</span>
                </div>
                
                <div className="bg-gradient-to-r from-orange-900/60 to-orange-800/30 border-l-4 border-orange-500 p-6 rounded-xl flex flex-col gap-2 shadow hover:scale-[1.02] transition-all backdrop-blur-sm">
                  <div className="flex justify-between items-center">
                    <span className="flex items-center gap-2 text-orange-300 font-semibold text-lg">
                      <svg width="20" height="20" fill="currentColor" className="inline-block"><circle cx="10" cy="10" r="10" fill="#fb923c" /></svg>
                      Problem-Solving
                    </span>
                    <span className="text-orange-100 font-bold text-xl">{overall.problemSolving}/100</span>
                  </div>
                  <div className="w-full bg-orange-950/50 rounded-full h-2.5 mt-1">
                    <div className="bg-orange-500 h-2.5 rounded-full" style={{width: `${overall.problemSolving}%`}}></div>
                  </div>
                  <span className="text-xs text-orange-200 mt-1">Ability to analyze problems and propose solutions</span>
                </div>
                
                <div className="bg-gradient-to-r from-pink-900/60 to-pink-800/30 border-l-4 border-pink-500 p-6 rounded-xl flex flex-col gap-2 shadow hover:scale-[1.02] transition-all backdrop-blur-sm">
                  <div className="flex justify-between items-center">
                    <span className="flex items-center gap-2 text-pink-300 font-semibold text-lg">
                      <svg width="20" height="20" fill="currentColor" className="inline-block"><circle cx="10" cy="10" r="10" fill="#ec4899" /></svg>
                      Cultural & Role Fit
                    </span>
                    <span className="text-pink-100 font-bold text-xl">{overall.culturalRoleFit}/100</span>
                  </div>
                  <div className="w-full bg-pink-950/50 rounded-full h-2.5 mt-1">
                    <div className="bg-pink-500 h-2.5 rounded-full" style={{width: `${overall.culturalRoleFit}%`}}></div>
                  </div>
                  <span className="text-xs text-pink-200 mt-1">Alignment with company values and job role</span>
                </div>
              </div>

              {/* Detailed feedback section */}
              <div className="bg-gradient-to-br from-[#111827]/80 to-[#0f172a]/80 border border-gray-800 rounded-2xl p-8 shadow-xl backdrop-blur-sm mb-8">
                <h2 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-indigo-400 mb-5 flex items-center gap-2">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="inline-block">
                    <path d="M21 11.5C21.0034 12.8199 20.6951 14.1219 20.1 15.3C19.3944 16.7118 18.3098 17.8992 16.9674 18.7293C15.6251 19.5594 14.0782 19.9994 12.5 20C11.1801 20.0035 9.87812 19.6951 8.7 19.1L3 21L4.9 15.3C4.30493 14.1219 3.99656 12.8199 4 11.5C4.00061 9.92179 4.44061 8.37488 5.27072 7.03258C6.10083 5.69028 7.28825 4.6056 8.7 3.90003C9.87812 3.30496 11.1801 2.99659 12.5 3.00003H13C15.0843 3.11502 17.053 3.99479 18.5291 5.47089C20.0052 6.94699 20.885 8.91568 21 11V11.5Z" stroke="url(#paint0_linear)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <defs>
                      <linearGradient id="paint0_linear" x1="3" y1="12" x2="21" y2="12" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#60A5FA"/>
                        <stop offset="1" stopColor="#818CF8"/>
                      </linearGradient>
                    </defs>
                  </svg>
                  Detailed Feedback
                </h2>
                <div className="space-y-5">
                  {feedbackList.map((item, index) => (
                    <div key={index} className="bg-gradient-to-r from-gray-900/50 to-gray-800/30 rounded-xl p-6 border-l-4 border-indigo-500/70">
                      <h3 className="font-medium text-gray-300 mb-1">Question {index + 1}:</h3>
                      <p className="text-lg text-white font-medium mb-4">{item.question || "N/A"}</p>
                      <p className="text-white/70 text-sm whitespace-pre-line leading-relaxed">{item.feedback}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <span className="bg-blue-900/30 text-blue-300 text-xs px-2 py-1 rounded-full">
                          Communication: {item.communicationSkills}/100
                        </span>
                        <span className="bg-purple-900/30 text-purple-300 text-xs px-2 py-1 rounded-full">
                          Technical: {item.technicalKnowledge}/100
                        </span>
                        <span className="bg-orange-900/30 text-orange-300 text-xs px-2 py-1 rounded-full">
                          Problem-Solving: {item.problemSolving}/100
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex flex-wrap justify-center gap-4">
                <Button
                  onClick={() => router.replace("/resource-arena/interview-placement-prep/technical-round-preparation/technical-interview-preperation")}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6"
                >
                  Back to Interviews
                </Button>
              </div>
            </>
          );
        })()}
      </div>
    </div>
  );
}

export default Feedback;
