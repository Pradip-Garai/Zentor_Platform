"use client";

import { createContext, useState } from "react";

// Create a default structure for resumeInfo to ensure consistent data shape
const defaultResumeInfo = {
  title: 'Untitled Resume',
  personalDetails: {
    firstName: '',
    lastName: '',
    jobTitle: '',
    address: '',
    phone: '',
    email: '',
    portfolio: '',
    linkedin: ''
  },
  summery: '',
  experience: [],
  education: [],
  skills: [],
  themeColor: '#9f5bff'
};

// Create the context with default values
export const ResumeInfoContext = createContext({
  resumeInfo: defaultResumeInfo,
  setResumeInfo: () => {}
});

// Provider component to manage resumeInfo state
export const ResumeInfoProvider = ({ children }) => {
  const [resumeInfo, setResumeInfo] = useState(defaultResumeInfo);
  return (
    <ResumeInfoContext.Provider value={{ resumeInfo, setResumeInfo }}>
      {children}
    </ResumeInfoContext.Provider>
  );
};

// Export the default structure for use in components
export const getDefaultResumeInfo = () => ({ ...defaultResumeInfo });