"use client";

import React, { useState } from "react";
import Link from "next/link";
import { DotBackground } from "./DotBackground";

const TopicLayout = ({ title, breadcrumbs, questions }) => {
  const [filter, setFilter] = useState("");

  const filteredQuestions = questions.filter((q) =>
    q.title.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-slate-950">
      <DotBackground className="absolute inset-0" />

      <div className="container mx-auto px-4 py-8 relative z-10">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-gray-400 mb-8">
          <Link
            href="/resource-arena/assessment-center"
            className="hover:text-white"
          >
            Home
          </Link>
          {breadcrumbs.map((crumb, index) => (
            <React.Fragment key={index}>
              <span>&gt;</span>
              {index === breadcrumbs.length - 1 ? (
                <span className="text-white">{crumb}</span>
              ) : (
                <Link href="#" className="hover:text-white">
                  {crumb}
                </Link>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Title */}
        <h1 className="text-3xl font-bold text-white mb-8">{title}</h1>

        {/* Filter Input */}
        <div className="mb-8">
          <input
            type="text"
            placeholder="Filter"
            className="w-full max-w-xl px-4 py-2 bg-slate-900/75 border border-slate-800 rounded-lg text-white placeholder:text-gray-400 focus:outline-none focus:border-slate-600"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>

        {/* Questions List */}
        <div className="space-y-4">
          {filteredQuestions.map((question, index) => (
            <div
              key={index}
              className="bg-slate-900/75 backdrop-blur-sm border border-slate-800 rounded-lg p-6 transition-all hover:border-slate-600"
            >
              <h3 className="text-xl text-white font-medium mb-4">
                {question.title}
              </h3>
              <div className="flex gap-4">
                <Link
                  href={question.solutionLink}
                  className="text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  View Solution
                </Link>
                <Link
                  href={question.discussionLink}
                  className="text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  Discussion
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TopicLayout;
