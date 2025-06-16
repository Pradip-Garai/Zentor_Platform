import React from 'react';
import { DotBackground } from '@/components/ui/DotBackground';

const page = () => {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-slate-950 flex flex-col items-center">
      <DotBackground className="absolute inset-0" />
      
      <div className="container mx-auto px-4 py-16 relative z-10">
        <h1 className="text-4xl font-bold mb-4 text-white text-center">Pathfinder</h1>
        <p className="text-xl text-gray-300 text-center mb-12">
          Generate customized roadmaps for any skill or topic you want to master
        </p>
        
        <div className="max-w-3xl mx-auto">
          <div className="bg-slate-900/75 backdrop-blur-sm border border-slate-800 rounded-lg p-8 transition-all">
            <h2 className="text-2xl font-bold mb-6 text-white">Roadmap Generator</h2>
            <p className="text-gray-300 mb-6">
              Enter a skill or topic you want to learn, and we&apos;ll create a personalized learning roadmap for you.
            </p>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Skill or Topic</label>
                <input
                  type="text"
                  placeholder="e.g., React.js, Machine Learning, Cloud Computing"
                  className="w-full p-3 bg-slate-800 border border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500 text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Experience Level</label>
                <select className="w-full p-3 bg-slate-800 border border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500 text-white">
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Learning Goal</label>
                <select className="w-full p-3 bg-slate-800 border border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500 text-white">
                  <option>Career Advancement</option>
                  <option>Personal Project</option>
                  <option>Academic Learning</option>
                  <option>Interview Preparation</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Time Commitment</label>
                <select className="w-full p-3 bg-slate-800 border border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500 text-white">
                  <option>{"< 5 hours per week"}</option>
                  <option>5-10 hours per week</option>
                  <option>10-20 hours per week</option>
                  <option>{"> 20 hours per week"}</option>
                </select>
              </div>
              
              <div className="pt-4">
                <button className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white font-medium py-3 px-4 rounded-md transition-colors">
                  Generate Roadmap
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default page;