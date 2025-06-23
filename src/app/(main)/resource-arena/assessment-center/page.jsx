import React from "react";
import { DotBackground } from "@/components/ui/DotBackground";
import Link from "next/link";

const page = () => {
  const assessmentCategories = [
    {
      title: "General Aptitude",
      topics: [
        { name: "Arithmetic Aptitude", link: "#" },
        { name: "Data Interpretation", link: "#" },
        { name: "Online Aptitude Test", link: "#" },
        { name: "Data Interpretation Test", link: "#" },
      ],
    },
    {
      title: "Verbal and Reasoning",
      topics: [
        { name: "Verbal Ability", link: "#" },
        { name: "Logical Reasoning", link: "#" },
        { name: "Verbal Reasoning", link: "#" },
        { name: "Non Verbal Reasoning", link: "#" },
      ],
    },
    {
      title: "Current Affairs & GK",
      topics: [
        { name: "Current Affairs", link: "#" },
        { name: "Basic General Knowledge", link: "#" },
        { name: "General Science", link: "#" },
        { name: "Read more...", link: "#" },
      ],
    },
    {
      title: "Interview",
      topics: [
        { name: "Placement Papers", link: "#" },
        { name: "Group Discussion", link: "#" },
        { name: "HR Interview", link: "#" },
        { name: "Read more...", link: "#" },
      ],
    },
    {
      title: "Engineering",
      topics: [
        { name: "Mechanical Engineering", link: "#" },
        { name: "Civil Engineering", link: "#" },
        { name: "ECE, EEE, CSE", link: "#" },
        { name: "Chemical Engineering", link: "#" },
      ],
    },
    {
      title: "Programming",
      topics: [
        { name: "C Programming", link: "#" },
        { name: "C++ Programming", link: "#" },
        { name: "C# Programming", link: "#" },
        { name: "Java Programming", link: "#" },
      ],
    },
    {
      title: "Online Tests",
      topics: [{ name: "Aptitude Test", link: "#" }],
    },
    {
      title: "Technical MCQs",
      topics: [{ name: "Networking Questions", link: "#" }],
    },
    {
      title: "Technical Short Answers",
      topics: [{ name: "Software Testing", link: "#" }],
    },
  ];

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-slate-950 flex flex-col items-center">
      <DotBackground className="absolute inset-0" />

      <div className="container mx-auto px-4 py-16 relative z-10">
        <h1 className="text-4xl font-bold mb-8 text-white text-center">
          Assessment Center
        </h1>
        <p className="text-xl text-gray-300 text-center mb-12">
          Assess and improve your skills with our comprehensive evaluation tools
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {assessmentCategories.map((category, index) => (
            <div
              key={index}
              className="bg-slate-900/75 backdrop-blur-sm border border-slate-800 rounded-lg p-6 transition-all hover:border-slate-600"
            >
              <h2 className="text-2xl font-bold mb-4 text-white">
                {category.title}
              </h2>
              <ul className="space-y-2">
                {category.topics.map((topic, topicIndex) => (
                  <li key={topicIndex}>
                    <Link
                      href={topic.link}
                      className="text-gray-300 hover:text-white transition-colors flex items-center"
                    >
                      <span className="mr-2 text-cyan-400">&gt;</span>{" "}
                      {topic.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default page;
