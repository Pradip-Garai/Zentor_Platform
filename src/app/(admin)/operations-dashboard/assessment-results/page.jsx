"use client";

import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db as userDb } from "@/lib/firebase";
import { Card } from "@/components/ui/card";
import { User, BookMarked } from "lucide-react";
import { LoadingScreen } from "@/components/ui/loading-screen";

const AssessmentResultsPage = () => {
  const [results, setResults] = useState([]); // [{userName, topic, score}]
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        setLoading(true);
        // Fetch all assessment results
        const resultsSnapshot = await getDocs(collection(userDb, "assessmentResults"));
        const resultsData = resultsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        // Fetch all users for name lookup
        const usersSnapshot = await getDocs(collection(userDb, "users"));
        // Build user lookup by doc id, userId, and email
        const usersMap = new Map();
        const userIdMap = new Map();
        const emailMap = new Map();
        usersSnapshot.docs.forEach(doc => {
          const data = doc.data();
          const display = data.name || data.displayName || data.email || "Unknown";
          usersMap.set(doc.id, display);
          if (data.userId) userIdMap.set(data.userId, display);
          if (data.email) emailMap.set(data.email, display);
        });
        // Map results to displayable data
        const mapped = resultsData.map(res => {
          let userName = usersMap.get(res.userId);
          if (!userName && userIdMap.has(res.userId)) userName = userIdMap.get(res.userId);
          if (!userName && emailMap.has(res.userId)) userName = emailMap.get(res.userId);
          if (!userName) userName = res.userId || "Unknown";
          return {
            userName,
            topic: res.title || res.category || res.assessmentType || "Assessment",
            score: typeof res.score === "number" ? res.score : (res.correctAnswers && res.totalQuestions ? Math.round((res.correctAnswers / res.totalQuestions) * 100) : "N/A"),
          };
        });
        setResults(mapped);
      } catch (error) {
        console.error("Error fetching assessment results:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, []);

  if (loading) {
    return <LoadingScreen message="Loading assessment results..." />;
  }

  return (
    <div className="min-h-screen bg-black/70 p-6 pt-24">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8 flex items-center">
          <BookMarked className="h-7 w-7 mr-3 text-white" /> Assessment Results
        </h1>
        <Card className="bg-card border border-gray-800 rounded-xl p-6 mb-10">
          <div className="mb-6 flex items-center">
            <div className="text-2xl font-bold text-white mr-4">{results.length}</div>
            <div className="text-gray-400">Total Assessments Taken</div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-white text-sm">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="py-2 px-4 text-left">User</th>
                  <th className="py-2 px-4 text-left">Topic</th>
                  <th className="py-2 px-4 text-left">Score</th>
                </tr>
              </thead>
              <tbody>
                {results.map((res, idx) => (
                  <tr key={idx} className="border-b border-gray-800 hover:bg-white/5">
                    <td className="py-2 px-4">{res.userName}</td>
                    <td className="py-2 px-4">{res.topic}</td>
                    <td className="py-2 px-4">{res.score}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AssessmentResultsPage;
