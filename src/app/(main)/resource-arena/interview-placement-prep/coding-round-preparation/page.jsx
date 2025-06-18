"use client";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Select, SelectItem, SelectTrigger, SelectContent, SelectValue } from "@/components/ui/select";
import Link from "next/link";
import { motion } from "framer-motion";
import { DotBackground } from "@/components/ui/DotBackground";
import { Clock, Video, BookOpen, ExternalLink, ArrowLeft, BookMarked, Monitor, Code, Filter } from "lucide-react";

const tabs = [
  { id: "youtube", label: "YouTube Resources", icon: <Video size={16} className="mr-2" /> },
  { id: "paid", label: "Paid Resources", icon: <BookMarked size={16} className="mr-2" /> },
  { id: "practice", label: "Practice Resources", icon: <Monitor size={16} className="mr-2" /> },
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

const paidResources = [
  {
  title: "LeetCode Premium",
  description: "Access premium coding interview problems, company-specific questions, and detailed solutions",
  url: "https://leetcode.com/subscribe/"
},
{
  title: "AlgoExpert",
  description: "160+ hand-picked coding interview questions with detailed video explanations",
  url: "https://www.algoexpert.io/product"
},
{
  title: "Interview Cake",
  description: "Comprehensive programming interview preparation with practice questions and in-depth solutions",
  url: "https://www.interviewcake.com/"
},
{
  title: "Educative – Grokking the Coding Interview",
  description: "Interactive in-browser coding lessons covering patterns for solving common coding problems",
  url: "https://www.educative.io/courses/grokking-the-coding-interview"
},
{
  title: "Scaler Academy",
  description: "Structured coding interview prep and DSA mastery with live classes, mentorship, and mock interviews",
  url: "https://www.scaler.com/academy/"
},
{
  title: "Codeforces Gym (Paid Contests)",
  description: "Premium competitive programming contests and problem sets for advanced coders",
  url: "https://codeforces.com/gyms"
},
{
  title: "CodeChef Pro",
  description: "Access to exclusive coding contests, advanced editorials, and curated learning paths",
  url: "https://www.codechef.com/pro"
},
{
  title: "Coding Ninjas Premium Courses",
  description: "Paid courses on DSA, development, competitive programming with mentorship and placement help",
  url: "https://www.codingninjas.com/"
}

];

const practiceResources = [
  {
  title: "HackerRank",
  description: "Practice coding challenges and prepare for technical interviews across multiple domains",
  url: "https://www.hackerrank.com/"
},
{
  title: "LeetCode",
  description: "Enhance your skills with 2000+ problems and weekly coding contests",
  url: "https://leetcode.com/"
},
{
  title: "CodeSignal",
  description: "Practice coding assessments similar to those used by top companies",
  url: "https://codesignal.com/"
},
{
  title: "Codeforces",
  description: "Participate in live contests and solve thousands of problems for competitive programming",
  url: "https://codeforces.com/"
},
{
  title: "AtCoder",
  description: "A Japanese competitive programming site with regular contests and editorial support",
  url: "https://atcoder.jp/"
},
{
  title: "GeeksforGeeks – Practice",
  description: "Free coding practice with categorized problems in DSA, system design, and core CS subjects",
  url: "https://practice.geeksforgeeks.org/"
},
{
  title: "CodingBat",
  description: "Free practice problems in Java and Python for basic coding logic and recursion",
  url: "https://codingbat.com/"
},
{
  title: "CS50 – Harvard's Introduction to Computer Science",
  description: "Comprehensive free course with programming assignments in C, Python, and web development",
  url: "https://cs50.harvard.edu/x/"
}

];

export default function CodingPage() {
  const [activeTab, setActiveTab] = useState("youtube");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredVideos = selectedCategory === "All"
    ? videos
    : videos.filter((video) => video.category === selectedCategory);

  const VideoCard = ({ video, index }) => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-gradient-to-b from-gray-800/80 to-gray-900/90 rounded-xl overflow-hidden shadow-lg hover:shadow-blue-900/20 hover:translate-y-[-5px] transition-all duration-300"
    >
      <div className="relative w-full group">
        <img
          src={video.img}
          alt={video.title}
          className="w-full aspect-video object-cover transition-transform duration-300"
        />
        <div className="absolute top-2 right-2 bg-blue-900/90 text-white text-xs px-2 py-1 rounded-full">
          {video.category}
        </div>
      </div>
      <div className="p-5">
        <h3 className="text-lg font-semibold mb-2 text-white">{video.title}</h3>
        <div className="flex items-center text-sm text-gray-400 mb-4">
          <Clock className="w-4 h-4 mr-1" />
          <span>{video.duration}</span>
          <span className="mx-2">•</span>
          <Video className="w-4 h-4 mr-1" />
          <span>{video.type}</span>
        </div>
        <a
          href={video.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center w-full bg-blue-900 hover:bg-blue-900/70 text-white text-center py-3 px-4 rounded-lg transition-colors font-medium"
        >
          Watch Tutorial <ExternalLink size={16} className="ml-2" />
        </a>
      </div>
    </motion.div>
  );

  const ResourceCard = ({ resource, index }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 + index * 0.1 }}
      className="bg-gradient-to-b from-gray-800/80 to-gray-900/90 border-2 border-gray-800 rounded-xl p-6 hover:border-blue-500/30 transition-all duration-300"
    >
      <h3 className="text-xl font-semibold text-white mb-2">{resource.title}</h3>
      <p className="text-gray-400 mb-4">{resource.description}</p>
      <a 
        href={resource.url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center text-blue-400 hover:text-blue-300 transition-colors font-medium"
      >
        Access Resource <ExternalLink size={16} className="ml-1" />
      </a>
    </motion.div>
  );

  const content = {
    youtube: (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-[1200px] mx-auto">
        {filteredVideos.map((video, index) => (
          <VideoCard key={video.id} video={video} index={index} />
        ))}
      </div>
    ),
    paid: (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
        {paidResources.map((resource, index) => (
          <ResourceCard key={index} resource={resource} index={index} />
        ))}
      </div>
    ),
    practice: (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
        {practiceResources.map((resource, index) => (
          <ResourceCard key={index} resource={resource} index={index} />
        ))}
      </div>
    ),
  };

  return (
    <div className="relative -mt-5 min-h-screen w-full overflow-hidden bg-[#0A0A0A] flex flex-col items-center">
      <DotBackground className="absolute inset-0" />
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-blue-500/20 rounded-full blur-3xl opacity-20"></div>
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-purple-500/20 rounded-full blur-3xl opacity-20"></div>
      
      <div className="container max-w-7xl mx-auto px-4 md:px-8 py-16 relative z-10">
        <div className="mb-8">
          <Link href="/resource-arena/interview-placement-prep">
            <motion.button 
              className="inline-flex items-center text-gray-400 hover:text-white transition-colors text-sm md:text-base group"
              whileHover={{ x: -4 }}
              whileTap={{ scale: 0.95 }}
            >
              <ArrowLeft className="w-5 h-5 mr-2 group-hover:mr-3 transition-all" />
              Back to Preparation Page
            </motion.button>
          </Link>
        </div>

        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-white to-gray-400 text-transparent bg-clip-text h-20 sm:h-15">
            Coding Round Preparation
          </h1>
          <p className="text-md sm:text-lg text-gray-400 max-w-2xl mx-auto mb-8">
            Master coding interviews with our curated collection of programming resources and challenges
          </p>
        </motion.div>

        <motion.div 
          className="bg-gray-900/50 backdrop-blur-sm p-2 rounded-xl border border-gray-800 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center px-4 py-4 rounded-lg transition-all duration-200 ${
                  activeTab === tab.id
                    ? "bg-blue-900 text-white shadow-lg"
                    : "text-gray-400 hover:bg-gray-800/50"
                }`}
              >
                {tab.icon}
                <span className="font-medium">{tab.label}</span>
              </button>
            ))}
          </div>
        </motion.div>

        {activeTab === "youtube" && (
          <motion.div 
            className="mb-8 flex items-center justify-end"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="flex items-center bg-gray-900/70 rounded-lg p-2 border border-gray-800">
              <Filter size={16} className="text-gray-400 mr-2" />
              <Select
                value={selectedCategory}
                onValueChange={(value) => setSelectedCategory(value)}
              >
                <SelectTrigger className="border-0 bg-transparent focus:ring-0 shadow-none text-gray-200 w-36 h-8">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent className="bg-gray-900 border-gray-700">
                  <SelectItem value="All">All Languages</SelectItem>
                  <SelectItem value="DSA">DSA</SelectItem>
                  <SelectItem value="C++">C++</SelectItem>
                  <SelectItem value="Java">Java</SelectItem>
                  <SelectItem value="Python">Python</SelectItem>
                  <SelectItem value="C">C</SelectItem>
                  <SelectItem value="SQL">SQL</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </motion.div>
        )}

        <motion.div 
          className="mt-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          key={activeTab + selectedCategory}
        >
          {content[activeTab]}
        </motion.div>
      </div>
    </div>
  );
}