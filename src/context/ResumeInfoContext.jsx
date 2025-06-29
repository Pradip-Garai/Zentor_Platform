"use client";

import { createContext, useState, useEffect } from "react";

// Create a default structure for resumeInfo to ensure consistent data shape
const defaultResumeInfo = {
  title: "Untitled Resume",
  personalDetails: {
    firstName: "",
    lastName: "",
    jobTitle: "",
    address: "",
    phone: "",
    email: "",
    portfolio: "",
    linkedin: "",
  },
  summery: "",
  experience: [],
  education: [],
  skills: [],
  achievements: [],
  certifications: [],
  themeColor: "#000000", // Using black as the fixed theme color
};

// Create the context with default values
export const ResumeInfoContext = createContext({
  resumeInfo: defaultResumeInfo,
  setResumeInfo: () => {},
  clearResumeInfo: () => {},
});

// Provider component to manage resumeInfo state
export const ResumeInfoProvider = ({ children }) => {
  // Initialize state from localStorage if available
  const [resumeInfo, setResumeInfoState] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("resumeInfo");
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error("Error parsing saved resume info:", e);
        }
      }
    }
    return defaultResumeInfo;
  });

  // Save to localStorage whenever resumeInfo changes
  useEffect(() => {
    if (typeof window !== "undefined" && resumeInfo !== defaultResumeInfo) {
      localStorage.setItem("resumeInfo", JSON.stringify(resumeInfo));
    }
  }, [resumeInfo]);

  // Wrapper function to update resumeInfo
  const setResumeInfo = (newInfo) => {
    setResumeInfoState(newInfo);
  };

  // Function to clear resume info
  const clearResumeInfo = () => {
    setResumeInfoState(defaultResumeInfo);
    if (typeof window !== "undefined") {
      localStorage.removeItem("resumeInfo");
    }
  };

  return (
    <ResumeInfoContext.Provider
      value={{ resumeInfo, setResumeInfo, clearResumeInfo }}
    >
      {children}
    </ResumeInfoContext.Provider>
  );
};

// Export the default structure for use in components
export const getDefaultResumeInfo = () => ({ ...defaultResumeInfo });
