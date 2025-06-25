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
    <div className="w-full min-h-screen flex justify-center items-start py-12 px-2 relative">
      {/* Background elements */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-purple-500/10 rounded-full blur-3xl"></div>
      </div>

      <div className="w-full my-5 max-w-7xl backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl overflow-hidden">
        {/* Header Section */}
        <div className="p-8 md:p-24 bg-gradient-to-br from-black/60 to-black/40">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-6 text-white text-center">
            ATS Resume Evaluation
          </h1>
          <p className="mb-10 text-gray-300 text-lg text-center leading-relaxed">
            Upload your resume and enter the job description to get a detailed,
            ATS-style evaluation of your resume's match with the job
            requirements.
          </p>

          {/* Form Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-10 items-start relative">
            <div className="flex flex-col h-full min-h-[150px] z-10">
              <label className="block mb-3 font-medium text-white/90 text-lg">
                Job Description:
              </label>
              <textarea
                className="w-full rounded-xl p-4 bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-base min-h-[120px] flex-1 shadow-inner placeholder-gray-400 transition-all duration-200"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description here..."
              />
            </div>

            {/* Vertical Divider */}
            <div className="hidden md:block absolute left-1/2 top-0 h-full w-px bg-gradient-to-b from-blue-500/20 via-purple-500/20 to-pink-500/20"></div>

            <div className="flex flex-col h-full min-h-[150px] justify-start z-10">
              <label className="block mt-8 md:mt-0 mb-3 font-medium text-white/90 text-lg">
                Upload Resume (PDF or DOCX):
              </label>
              <div
                className={`flex flex-col items-center justify-center gap-3 mt-1 border-2 border-dashed rounded-2xl transition-all duration-300 px-8 py-10 cursor-pointer relative bg-gradient-to-br from-gray-900/80 to-gray-800/80 shadow-lg ${
                  dragActive
                    ? "border-blue-400 bg-blue-950/30"
                    : "border-gray-700 hover:border-blue-400/70"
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
                    handleFileChange({
                      target: { files: e.dataTransfer.files },
                    });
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
                  <span className="inline-flex items-center gap-2 bg-primary text-black px-6 py-2.5 rounded-lg font-semibold shadow-md hover:bg-primary/90 transition-all duration-200">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                      className="w-5 h-5"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 16V4m0 12l-3.5-3.5M12 16l3.5-3.5M4 20h16"
                      />
                    </svg>
                    Choose File
                  </span>
                </label>
                <span className="text-gray-400 text-sm mt-2">
                  or drag & drop here
                </span>
                {resumeFile && (
                  <div className="text-green-400 font-semibold text-sm truncate max-w-[220px] mt-2 bg-green-500/10 px-4 py-1.5 rounded-lg border border-green-500/20 flex items-center gap-2">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                      stroke="currentColor"
                      className="w-4 h-4 text-green-400"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M4.5 12.75l6 6 9-13.5"
                      />
                    </svg>
                    {resumeFile.name}
                  </div>
                )}
              </div>
            </div>
          </div>

          {error && (
            <div className="mb-6 text-red-400 font-medium text-center text-lg bg-red-500/10 px-4 py-3 rounded-lg">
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
                <span className="flex items-center gap-2">
                  <span className="loader"></span>Analyzing...
                </span>
              ) : (
                "Percentage Match"
              )}
            </button>
          </div>

          {matchPercent !== null && (
            <div className="mb-10 bg-white/5 rounded-xl p-6 border border-white/10">
              <div className="mb-4 text-2xl font-bold text-white text-center">
                Resume Match Score
              </div>
              <div className="w-full bg-gray-800 rounded-full h-6 mb-2 overflow-hidden">
                <div
                  className="bg-blue-500 h-6 rounded-full flex items-center justify-end pr-4 text-white font-bold text-lg transition-all duration-700"
                  style={{ width: `${matchPercent}%` }}
                >
                  {matchPercent}%
                </div>
              </div>
            </div>
          )}

          {analysisText && (
            <div className="mt-6 bg-white/5 p-10 rounded-xl border border-white/10 shadow-xl backdrop-blur-sm max-w-7xl mx-auto">
              <h2 className="text-2xl md:text-3xl font-bold mb-8 text-white text-center border-b border-white/10 pb-4">
                Resume Analysis
              </h2>
              {sections.matchPercent && (
                <div className="mb-8">
                  <div className="font-semibold text-lg text-green-400 mb-1">
                    Match Percentage
                  </div>
                  <div className="text-2xl font-bold text-green-200">
                    {sections.matchPercent}%
                  </div>
                </div>
              )}
              {sections.missingKeywords && (
                <div className="mb-8">
                  <div className="font-semibold text-lg text-red-300 mb-1">
                    Missing Keywords
                  </div>
                  <div className="text-gray-200 whitespace-pre-line text-base bg-black/20 rounded-lg p-4 border border-white/10">
                    {sections.missingKeywords}
                  </div>
                </div>
              )}
              {sections.finalThoughts && (
                <div className="mb-8">
                  <div className="font-semibold text-lg text-blue-300 mb-1">
                    Final Thoughts
                  </div>
                  <div className="text-gray-200 whitespace-pre-line text-base bg-black/20 rounded-lg p-4 border border-white/10">
                    {sections.finalThoughts}
                  </div>
                </div>
              )}
              {sections.recommendations && (
                <div className="mb-8">
                  <div className="font-semibold text-lg text-purple-300 mb-1">
                    Recommendations
                  </div>
                  <div className="text-gray-200 whitespace-pre-line text-base bg-black/20 rounded-lg p-4 border border-white/10">
                    {sections.recommendations}
                  </div>
                </div>
              )}
              {/* Fallback: show raw if parsing fails */}
              {!sections.matchPercent &&
                !sections.missingKeywords &&
                !sections.finalThoughts &&
                !sections.recommendations && (
                  <pre className="whitespace-pre-wrap text-gray-300 text-md p-4 bg-black/30 rounded-lg border border-white/10">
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
