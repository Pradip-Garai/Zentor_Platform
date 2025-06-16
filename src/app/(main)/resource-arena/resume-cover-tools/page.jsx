import React from 'react';
import { DotBackground } from '@/components/ui/DotBackground';

const ResumeCoverToolsPage = () => {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-slate-950 flex flex-col items-center">
      <DotBackground className="absolute inset-0" />
      
      <div className="container mx-auto px-4 py-16 relative z-10">
        <h1 className="text-4xl font-bold mb-8 text-white text-center">Resume & Cover Tools</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-slate-900/75 backdrop-blur-sm border border-slate-800 rounded-lg p-6 transition-all hover:border-slate-600">
            <h2 className="text-2xl font-bold mb-4 text-white">Cover Letter Generate</h2>
            <p className="text-gray-300">
              Generate tailored cover letters for different job applications and companies.
            </p>
            <div className="mt-6">
              <ul className="space-y-2">
                <li className="text-gray-400">• Company-specific templates</li>
                <li className="text-gray-400">• Role-based customization</li>
                <li className="text-gray-400">• Professional formatting options</li>
              </ul>
            </div>
            <div className="mt-6">
              <button className="bg-cyan-600 hover:bg-cyan-700 text-white font-medium py-2 px-4 rounded-md transition-colors">
                Create Cover Letter
              </button>
            </div>
          </div>
          
          <div className="bg-slate-900/75 backdrop-blur-sm border border-slate-800 rounded-lg p-6 transition-all hover:border-slate-600">
            <h2 className="text-2xl font-bold mb-4 text-white">Resume Builder</h2>
            <p className="text-gray-300">
              Build a professional resume with our easy-to-use tools and templates.
            </p>
            <div className="mt-6">
              <ul className="space-y-2">
                <li className="text-gray-400">• Industry-specific templates</li>
                <li className="text-gray-400">• Skills and experience optimization</li>
                <li className="text-gray-400">• Export to multiple formats</li>
              </ul>
            </div>
            <div className="mt-6">
              <button className="bg-cyan-600 hover:bg-cyan-700 text-white font-medium py-2 px-4 rounded-md transition-colors">
                Build Resume
              </button>
            </div>
          </div>
          
          <div className="bg-slate-900/75 backdrop-blur-sm border border-slate-800 rounded-lg p-6 transition-all hover:border-slate-600">
            <h2 className="text-2xl font-bold mb-4 text-white">ATS Resume Checker</h2>
            <p className="text-gray-300">
              Check your resume against Applicant Tracking Systems to ensure it gets through filters.
            </p>
            <div className="mt-6">
              <ul className="space-y-2">
                <li className="text-gray-400">• Keyword optimization</li>
                <li className="text-gray-400">• Format compatibility checking</li>
                <li className="text-gray-400">• Improvement suggestions</li>
              </ul>
            </div>
            <div className="mt-6">
              <button className="bg-cyan-600 hover:bg-cyan-700 text-white font-medium py-2 px-4 rounded-md transition-colors">
                Check Resume
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeCoverToolsPage;