"use client";
import React, { useState, useRef } from "react";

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
      const text = parseGeminiResult(data);
      setAnalysisText(text);
      setMatchPercent(extractMatchPercentage(text));
      setSections(parseGeminiSections(text));
    } catch (err) {
      setError("Failed to analyze: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen flex justify-center items-start bg-gradient-to-br from-black via-gray-900 to-purple-950 py-12 px-2">
      <div className="w-full my-10 max-w-4xl bg-black/60 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-800 p-8 md:p-14 transition-all duration-300 hover:shadow-[0_8px_40px_8px_rgba(80,0,255,0.15)] hover:border-purple-500/60">
        <h1 className="text-5xl font-extrabold mb-6 bg-gradient-to-r from-white to-gray-400 text-transparent bg-clip-text text-center drop-shadow-lg">
          ATS Resume Evaluation
        </h1>
        <p className="mb-10 text-gray-300 text-lg text-center">
          Upload your resume and enter the job description to get a detailed,
          ATS-style evaluation of your resume's match with the job requirements.
        </p>
        {/* Improved alignment for form section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8 items-start relative">
          <div className="flex flex-col h-full min-h-[150px] z-10">
            <label className="block mb-2 font-semibold text-white text-lg">
              Job Description:
            </label>
            <textarea
              className="w-full border border-gray-700 rounded-xl p-4 bg-gray-900/80 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-base min-h-[120px] flex-1 shadow-inner placeholder-gray-400"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description here..."
            />
          </div>
          {/* Divider for desktop */}
          <div className="hidden md:block absolute left-1/2 top-0 h-full w-px bg-gradient-to-b from-purple-700/30 via-gray-700/30 to-blue-700/30 z-0" />
          <div className="flex flex-col h-full min-h-[150px] justify-start z-10">
            <label className="block mt-8 md:mt-0 font-semibold text-white text-lg">
              Upload Resume (PDF or DOCX,):
            </label>
            <div
              className={`flex flex-col items-center justify-center gap-3 mt-1 border-2 border-dashed rounded-xl transition-all duration-200 bg-gray-900/60 px-4 py-6 cursor-pointer ${
                dragActive
                  ? "border-blue-500 bg-blue-950/30"
                  : "border-gray-700 hover:border-blue-500"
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
              onClick={() =>
                fileInputRef.current && fileInputRef.current.click()
              }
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
                <span className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold shadow-md hover:bg-blue-700 transition-all duration-200">
                  Choose File
                </span>
              </label>
              <span className="text-gray-400 text-sm">or drag & drop here</span>
              {resumeFile && (
                <div className="text-green-400 font-semibold text-sm truncate max-w-[180px] mt-2 bg-gray-900/60 px-3 py-1 rounded-lg border border-green-700/30">
                  {resumeFile.name}
                </div>
              )}
            </div>
          </div>
        </div>
        {error && (
          <div className="mb-6 text-red-400 font-semibold text-center text-lg">
            {error}
          </div>
        )}
        <div className="flex justify-center mb-10">
          <button
            className="bg-primary text-black px-10 py-4 rounded-2xl hover:bg-primary/90 transition-all duration-200 disabled:opacity-50 font-bold shadow-xl text-xl tracking-wide focus:outline-none focus:ring-4 focus:ring-primary/40 active:scale-95"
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
          </button>
        </div>
        {matchPercent !== null && (
          <div className="mb-10">
            <div className="mb-2 text-xl font-semibold text-white text-center">
              Match Percentage
            </div>
            <div className="w-full bg-gray-700 rounded-full h-8 mb-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-green-400 to-blue-500 h-8 rounded-full flex items-center justify-end pr-5 text-white font-bold text-xl transition-all duration-700"
                style={{ width: `${matchPercent}%` }}
              >
                {matchPercent}%
              </div>
            </div>
          </div>
        )}
        {analysisText && (
          <div className="mt-6 bg-gradient-to-br from-gray-900/90 to-purple-900/80 p-8 rounded-2xl border border-gray-800 shadow-xl">
            <h2 className="text-3xl font-bold mb-6 text-blue-300 text-center">
              Resume Analysis
            </h2>
            {sections.matchPercent && (
              <div className="mb-6 text-lg">
                <span className="font-semibold text-white">
                  Match Percentage:{" "}
                </span>
                <span className="text-green-400 font-bold">
                  {sections.matchPercent}%
                </span>
              </div>
            )}
            {sections.missingKeywords && (
              <div className="mb-6">
                <span className="font-semibold text-white text-lg">
                  Missing Keywords:
                </span>
                <div className="text-red-300 whitespace-pre-line text-base mt-1">
                  {sections.missingKeywords}
                </div>
              </div>
            )}
            {sections.finalThoughts && (
              <div className="mb-6">
                <span className="font-semibold text-white text-lg">
                  Final Thoughts:
                </span>
                <div className="text-gray-200 whitespace-pre-line text-base mt-1">
                  {sections.finalThoughts}
                </div>
              </div>
            )}
            {sections.recommendations && (
              <div className="mb-6">
                <span className="font-semibold text-white text-lg">
                  Recommendations:
                </span>
                <div className="text-blue-200 whitespace-pre-line text-base mt-1">
                  {sections.recommendations}
                </div>
              </div>
            )}
            {/* Fallback: show raw if parsing fails */}
            {!sections.matchPercent &&
              !sections.missingKeywords &&
              !sections.finalThoughts &&
              !sections.recommendations && (
                <pre className="whitespace-pre-wrap text-gray-200 text-md">
                  {analysisText}
                </pre>
              )}
          </div>
        )}
      </div>
    </div>
  );
}
