'use client';

import React, { useState, useEffect } from "react";
import AddNewInterview from "./_components/AddNewInterview";
import InterviewList from "./_components/InterviewList";
import { DotBackground } from "@/components/ui/DotBackground";
import { LoadingScreen } from "@/components/ui/loading-screen";

function Dashboard() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate data loading from backend
    // You can replace this with actual data fetching logic
    const loadData = async () => {
      try {
        // Set loading to true while fetching data
        setIsLoading(true);

        // Simulate API fetch delay (remove this in production)
        await new Promise((resolve) => setTimeout(resolve, 1500));

        // Data loaded successfully
        setIsLoading(false);
      } catch (error) {
        console.error("Error loading data:", error);
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  if (isLoading) {
    return <LoadingScreen message="Loading Interview Dashboard..." />;
  }

  return (
    <div className="p-3 md:p-10 mt-14 bg-black/80 min-h-screen">
      <DotBackground className="absolute inset-0" />
      <h1 className="font-bold md:mt-10 text-2xl md:text-4xl">
        HR Interview Preperation Dashboard
      </h1>
      <h2 className="text-gray-500 text-md md:text-xl">
        Create and Start your AI Mock Interview
        <span className="block text-yellow-400 font-semibold mt-2">Note: Your mock interview data is <u>not saved</u>. Once you leave or refresh this page, your questions, answers, and feedback will be lost.</span>
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 my-5">
        <AddNewInterview />
      </div>

      {/* Remove InterviewList if not needed */}
    </div>
  );
}

export default Dashboard;
