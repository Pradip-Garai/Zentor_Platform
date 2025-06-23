import React from "react";
import AddNewInterview from "./_components/AddNewInterview";
import InterviewList from "./_components/InterviewList";
import { DotBackground } from "@/components/ui/DotBackground";

function Dashboard() {
  return (
    <div className="p-10 mt-8 bg-black/80 min-h-screen">
      <DotBackground className="absolute inset-0" />
      <h1 className="font-bold text-2xl md:text-4xl">
        Technical Interview Preperation Dashboard
      </h1>
      <h2 className="text-gray-500 text-md md:text-xl">
        Create and Start your AI Mock Interview
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 my-5">
        <AddNewInterview />
      </div>

      {/* previour interview Question List */}
      <InterviewList />
    </div>
  );
}

export default Dashboard;
