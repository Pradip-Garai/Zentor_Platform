"use client";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Select, SelectItem, SelectTrigger, SelectContent } from "@/components/ui/select";
import Link from "next/link";

const tabs = [
  { id: "youtube", label: "YouTube Resources" },
  { id: "paid", label: "Paid Resources" },
  { id: "practice", label: "Practice Resources" },
];

const videos = [
  {
    id: "dsa1withcpp",
    title: "DSA With C++",
    duration: "180 Days",
    type: "Tutorial",
    category: "DSA",
    url: "https://www.youtube.com/watch?v=dsa_basics",
    img: "/Course/C++_Coder_Army_DSA.png",
  },
  {
    id: "py1",
    title: "Python for Beginners",
    duration: "1.5 hours",
    type: "Tutorial",
    category: "Python",
    url: "https://www.youtube.com/watch?v=cpp_fundamentals",
    img: "/Course/Python_PW.png",
  },
  {
    id: "java1",
    title: "Core Java",
    duration: "3 hours",
    type: "Tutorial",
    category: "Java",
    url: "https://www.youtube.com/watch?v=java_beginners",
    img: "/Course/CORE_JAVA.png",
  },
  {
    id: "sql1",
    title: "SQL Crash Course",
    duration: "2 hours",
    type: "Tutorial",
    category: "SQL",
    url: "https://www.youtube.com/watch?v=python_crash_course",
    img: "/Course/SQL_1.png",
  },
  {
    id: "dsa2withjava",
    title: "DSA With JAVA",
    duration: "180 Days",
    type: "Tutorial",
    category: "DSA",
    url: "https://www.youtube.com/watch?v=dsa_basics",
    img: "/Course/Java_PW_DSA.png",
  },
  {
    id: "py2",
    title: "Python Crash Course",
    duration: "1.5 hours",
    type: "Tutorial",
    category: "Python",
    url: "https://www.youtube.com/watch?v=cpp_fundamentals",
    img: "/Course/Python_CodeWithHarry.png",
  },
  {
    id: "java2",
    title: "OOPS in Java",
    duration: "3 hours",
    type: "Tutorial",
    category: "Java",
    url: "https://www.youtube.com/watch?v=java_beginners",
    img: "/Course/OOPS_IN _JAVA.png",
  },
  {
    id: "cprogramming1",
    title: "C Programming for Beginners",
    duration: "10 Hours +",
    type: "Tutorial",
    category: "C",
    url: "https://www.youtube.com/watch?v=python_crash_course",
    img: "/Course/C_ApnaCollage.png",
  },
  {
    id: "cprogramming2",
    title: "C Programming Crash Course",
    duration: "12 Videos",
    type: "Tutorial",
    category: "C",
    url: "https://www.youtube.com/watch?v=dsa_basics",
    img: "/Course/C_PW.png",
  },
  {
    id: "cprogramming3",
    title: "C Programming",
    duration: "10 Hours +",
    type: "Tutorial",
    category: "C",
    url: "https://www.youtube.com/watch?v=dsa_basics",
    img: "/Course/C_CodewithHarrt.png",
  },
  {
    id: "py3",
    title: "Python Tutorial ",
    duration: "180 Days",
    type: "Tutorial",
    category: "Python",
    url: "https://www.youtube.com/watch?v=dsa_basics",
    img: "/Course/Python_apna_collage.png",
  },
  {
    id: "sql2",
    title: "SQL Full Course",
    duration: "2 hours",
    type: "Tutorial",
    category: "SQL",
    url: "https://www.youtube.com/watch?v=python_crash_course",
    img: "/Course/SQL_2.png",
  },
   {
    id: "sql3",
    title: "Complete SQL Course",
    duration: "2 hours",
    type: "Tutorial",
    category: "SQL",
    url: "https://www.youtube.com/watch?v=python_crash_course",
    img: "/Course/SQL_Apna_Collage.png",
  },
  
];


export default function CodingPage() {
  const [activeTab, setActiveTab] = useState("youtube");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredVideos = selectedCategory === "All"
    ? videos
    : videos.filter((video) => video.category === selectedCategory);

  const VideoCard = ({ video }) => (
    <div className="bg-[#0A1625] rounded-sm overflow-hidden flex flex-col">
      <div className="w-full">
        <img
          src={video.img}
          alt={video.title}
          className="w-full aspect-video object-cover"
        />
      </div>
      <div className="p-4">
        <h3 className="text-lg font-semibold mb-2 text-white">{video.title}</h3>
        <div className="flex items-center justify-between text-sm text-gray-400 mb-4">
          <span>Duration: {video.duration}</span>
          <span className="ml-2">• {video.type}</span>
        </div>
        <a
          href={video.url}
          target="_blank"
          className="block w-full bg-blue-600 hover:bg-blue-700 text-white text-center py-3 px-4 rounded-lg transition-colors"
        >
          Watch Tutorial →
        </a>
      </div>
    </div>
  );

  const content = {
    youtube: (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-[1200px] mx-auto">
        {filteredVideos.map((video) => (
          <div key={video.id} className="max-w-[320px] w-full mx-auto">
            <VideoCard video={video} />
          </div>
        ))}
      </div>
    ),
    paid: (
      <Card className="bg-[#0A1625] border-gray-800 p-6 mt-6">
        <p className="text-gray-400">Paid resources will be added soon.</p>
      </Card>
    ),
    practice: (
      <Card className="bg-[#0A1625] border-gray-800 p-6 mt-6">
        <p className="text-gray-400">Practice resources will be added soon.</p>
      </Card>
    ),
  };

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <Link href="../preparation">
            <button className="inline-flex items-center text-gray-400 hover:text-white transition-colors text-sm md:text-base">
              <svg
                className="w-5 h-5 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              Back to Preparation Page
            </button>
          </Link>
        </div>

        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Coding Preparation</h1>
          <p className="text-gray-400">Your one-stop hub for learning and improving with the best resources.</p>
        </div>

        <div className="flex space-x-2 bg-[#0A1625] p-1 rounded-lg mb-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 px-4 py-3 rounded-lg transition-all duration-200 ${
                activeTab === tab.id
                  ? "bg-blue-600 text-white"
                  : "text-gray-400 hover:bg-gray-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mb-6">
          <Select
            value={selectedCategory}
            onValueChange={(value) => setSelectedCategory(value)}
          >
            <SelectTrigger className="w-full max-w-xs">
              <span>{selectedCategory}</span>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All</SelectItem>
              <SelectItem value="DSA">DSA</SelectItem>
              <SelectItem value="C++">C++</SelectItem>
              <SelectItem value="Java">Java</SelectItem>
              <SelectItem value="Python">Python</SelectItem>
              <SelectItem value="C">C</SelectItem>
              <SelectItem value="SQL">SQL</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>{content[activeTab]}</div>
      </div>
    </div>
  );
}