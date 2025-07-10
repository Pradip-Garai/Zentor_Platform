"use client";
import React, { useState, useRef } from "react";
import { DotBackground } from "@/components/ui/DotBackground";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";

function parseGeminiResult(result) {
  if (!result) return null;
  let text = "";
  if (result.candidates && result.candidates.length > 0) {
    const candidate = result.candidates[0];
    if (
      candidate.content &&
      candidate.content.parts &&
      candidate.content.parts.length > 0
    ) {
      text = candidate.content.parts[0].text;
    }
  }
  return text;
}

function extractMatchPercentage(text) {
  const match = text.match(/match percentage[^\d]*(\d{1,3})/i);
  if (match) {
    let percent = parseInt(match[1], 10);
    if (percent > 100) percent = 100;
    return percent;
  }
  return null;
}

function parseGeminiSections(text) {
  if (!text) return {};
  // Try to extract sections by keywords
  const matchPercent = text.match(/match percentage[^\d]*(\d{1,3})/i);
  const missingKeywords = text.match(
    /missing keywords:?([\s\S]*?)(?:final thoughts:|recommendations:|$)/i
  );
  const finalThoughts = text.match(
    /final thoughts:?([\s\S]*?)(?:recommendations:|$)/i
  );
  const recommendations = text.match(/recommendations:?([\s\S]*)/i);
  return {
    matchPercent: matchPercent ? matchPercent[1].trim() : null,
    missingKeywords: missingKeywords
      ? missingKeywords[1].trim().replace(/^\n+|\n+$/g, "")
      : null,
    finalThoughts: finalThoughts
      ? finalThoughts[1].trim().replace(/^\n+|\n+$/g, "")
      : null,
    recommendations: recommendations
      ? recommendations[1].trim().replace(/^\n+|\n+$/g, "")
      : null,
  };
}

export default function ATSResumeChecker() {
  const [jobDescription, setJobDescription] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [analysisText, setAnalysisText] = useState("");
  const [matchPercent, setMatchPercent] = useState(null);
  const [sections, setSections] = useState({});
  const [dragActive, setDragActive] = useState(false);
  const [structured, setStructured] = useState(null); // NEW

  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    setError("");
    setResult(null);
    setAnalysisText("");
    setMatchPercent(null);
    setResumeFile(e.target.files[0]);
  };

  const handleAnalyze = async () => {
    setError("");
    setResult(null);
    setAnalysisText("");
    setMatchPercent(null);
    setStructured(null); // NEW
    if (!resumeFile || !jobDescription) {
      setError("Please upload a resume and enter a job description.");
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("resume", resumeFile);
      formData.append("jobDescription", jobDescription);
      const res = await fetch("/api/ats-resume-checker", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const errData = await res.json();
        setError("API error: " + (errData.error || res.statusText));
        setLoading(false);
        return;
      }
      const data = await res.json();
      setResult(data);
      // Use new structured response if present
      if (typeof data.matchScore !== "undefined") {
        setStructured(data);
        setMatchPercent(data.matchScore);
      } else if (data.legacy) {
        // fallback to old Gemini-style
        const text = parseGeminiResult(data.legacy);
        setAnalysisText(text);
        setMatchPercent(extractMatchPercentage(text));
        setSections(parseGeminiSections(text));
      } else {
        setError("Unexpected API response format.");
      }
    } catch (err) {
      setError("Failed to analyze: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center bg-black/70 py-10 px-2 md:px-0 overflow-hidden">
      <div className="max-w-6xl w-full z-10 mt-8">
        <div className="rounded-xl shadow-lg p-2 md:p-10  backdrop-blur-xl">
          <h1 className="text-3xl md:text-5xl font-bold mb-2 text-center text-zinc-900 dark:text-white">
            ATS Resume Evaluation
          </h1>
          <p className="text-center text-md md:text-lg  text-gray-500 dark:text-gray-400 mb-8">
            Upload your resume and enter the job description to get a detailed,
            ATS-style evaluation of your resume's match with the job requirements.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 items-start">
            <div className="flex flex-col h-full min-h-[150px] z-10">
              <label className="block mb-2 font-semibold text-zinc-800 dark:text-zinc-200 text-base">
                Job Description:
              </label>
              <Textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description here..."
                className="flex-1 min-h-[120px]"
              />
            </div>
            <div className="flex flex-col h-full min-h-[150px] justify-start z-10">
              <label className="block mb-2 font-semibold text-zinc-800 dark:text-zinc-200 text-base">
                Upload Resume (PDF or DOCX):
              </label>
              <div
                className={`flex flex-col items-center justify-center gap-3 border-2 border-dashed rounded-xl transition-all duration-200 bg-zinc-100/60 dark:bg-zinc-800/60 px-4 py-6 cursor-pointer ${
                  dragActive
                    ? "border-blue-500 bg-blue-950/30"
                    : "border-zinc-300 dark:border-zinc-700 hover:border-blue-500"
                }`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                    handleFileChange({ target: { files: e.dataTransfer.files } });
                  }
                }}
                onClick={() => fileInputRef.current && fileInputRef.current.click()}
              >
                <label className="relative cursor-pointer inline-block w-full text-center">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    tabIndex={-1}
                  />
                  <span className="inline-block bg-primary text-black px-6 py-2 rounded-lg font-semibold shadow-md hover:bg-primary/70 transition-all duration-200">
                    Choose File
                  </span>
                </label>
                <span className="text-gray-400 text-sm">or drag & drop here</span>
                {resumeFile && (
                  <div className="text-green-600 font-semibold text-sm truncate max-w-[180px] mt-2 bg-zinc-200/60 dark:bg-zinc-900/60 px-3 py-1 rounded-lg border border-green-700/30">
                    {resumeFile.name}
                  </div>
                )}
              </div>
            </div>
          </div>
          {error && (
            <div className="mb-6 text-red-500 font-semibold text-center text-base">
              {error}
            </div>
          )}
          <div className="flex justify-center mb-10">
            <Button
              className="px-10 py-4 rounded-xl text-lg font-bold shadow-xl"
              onClick={handleAnalyze}
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center">
                  <span className="loader mr-2"></span>Analyzing...
                </span>
              ) : (
                "Percentage Match"
              )}
            </Button>
          </div>
          {matchPercent !== null && (
            <div className="mb-10">
              <div className="mb-2 text-lg font-semibold text-zinc-800 dark:text-zinc-200 text-center">
                Match Percentage
              </div>
              <div className="w-full bg-zinc-200 dark:bg-zinc-700 rounded-full h-8 mb-2 overflow-hidden">
                <div
                  className="bg-gradient-to-r text-black from-gray-400 to-white h-8 rounded-full flex items-center justify-end pr-5 font-bold text-lg transition-all duration-700"
                  style={{ width: `${matchPercent}%` }}
                >
                  {matchPercent}%
                </div>
              </div>
            </div>
          )}
          {/* NEW: Structured Resume Analysis */}
          {structured && (
            <div className="mt-6 bg-zinc-100/90 dark:bg-zinc-900/90 p-3 md:p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-xl">
              <h2 className="text-2xl font-bold mb-6 text-primary text-center">
                Resume Analysis
              </h2>
              <div className="mb-4 text-base">
                <span className="font-semibold text-xl text-zinc-800 dark:text-zinc-200">
                  Match Score: {structured.matchScore}%
                </span>
                <span className="ml-6 font-semibold text-xl text-blue-700 dark:text-blue-300">
                  Resume Strength: {structured.resumeStrength}
                </span>
              </div>
              <div className="mb-4">
                <span className="font-semibold text-green-700 dark:text-green-300 text-lg">
                  Matched Keywords:
                </span>
                <span className="ml-2 text-base text-green-700 dark:text-green-300">
                  {structured.matchedKeywords && structured.matchedKeywords.length > 0
                    ? structured.matchedKeywords.join(", ")
                    : "None"}
                </span>
              </div>
              <div className="mb-4">
                <span className="font-semibold text-red-500 dark:text-red-300 text-lg">
                  Missing Keywords:
                </span>
                <span className="ml-2 text-base text-red-500 dark:text-red-300">
                  {structured.missingKeywords && structured.missingKeywords.length > 0
                    ? structured.missingKeywords.join(", ")
                    : "None"}
                </span>
              </div>
              <div className="mb-4">
                <span className="font-semibold text-gray-700 dark:text-gray-200 text-lg">
                  Summary:
                </span>
                <div className="text-gray-700 dark:text-gray-200 whitespace-pre-line text-base mt-1">
                  {structured.summary}
                </div>
              </div>
              <div className="mb-4">
                <span className="font-semibold text-blue-700 dark:text-blue-200 text-lg">
                  Recommendations:
                </span>
                <ol className="list-decimal ml-6 text-blue-700 dark:text-blue-200">
                  {structured.recommendations && structured.recommendations.length > 0 ? (
                    structured.recommendations.map((rec, idx) => (
                      <li key={idx}>{rec}</li>
                    ))
                  ) : (
                    <li>No recommendations found.</li>
                  )}
                </ol>
              </div>
            </div>
          )}
          {/* Fallback: old analysisText UI */}
          {!structured && analysisText && (
            <div className="mt-6 bg-zinc-100/90 dark:bg-zinc-900/90 p-3 md:p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-xl">
              <h2 className="text-2xl font-bold mb-6 text-primary text-center">
                Resume Analysis
              </h2>
              {sections.matchPercent && (
                <div className="mb-6 text-base">
                  <span className="font-semibold text-xl text-zinc-800 dark:text-zinc-200">
                    Match Percentage: {sections.matchPercent}%
                  </span>
                </div>
              )}
              {sections.missingKeywords && (
                <div className="mb-6">
                  <span className="font-semibold text-red-300 text-xl">
                    Missing Keywords:
                  </span>
                  <div className="text-red-500 dark:text-red-300 whitespace-pre-line text-base mt-1">
                    {sections.missingKeywords}
                  </div>
                </div>
              )}
              {sections.finalThoughts && (
                <div className="mb-6">
                  <span className="font-semibold text-gray-200 text-xl">
                    Final Thoughts:
                  </span>
                  <div className="text-gray-700 dark:text-gray-200 whitespace-pre-line text-base mt-1">
                    {sections.finalThoughts}
                  </div>
                </div>
              )}
              {sections.recommendations && (
                <div className="mb-6">
                  <span className="font-semibold text-blue-200 text-xl">
                    Recommendations:
                  </span>
                  <div className="text-blue-700 dark:text-blue-200 whitespace-pre-line text-base mt-1">
                    {sections.recommendations}
                  </div>
                </div>
              )}
              {/* Fallback: show raw if parsing fails */}
              {!sections.matchPercent &&
                !sections.missingKeywords &&
                !sections.finalThoughts &&
                !sections.recommendations && (
                  <pre className="whitespace-pre-wrap text-gray-700 dark:text-gray-200 text-base">
                    {analysisText}
                  </pre>
                )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
