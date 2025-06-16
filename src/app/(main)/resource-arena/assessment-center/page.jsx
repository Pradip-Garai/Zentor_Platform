import React from 'react';
import { DotBackground } from '@/components/ui/DotBackground';

const page = () => {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-slate-950 flex flex-col items-center">
      <DotBackground className="absolute inset-0" />
      
      <div className="container mx-auto px-4 py-16 relative z-10">
        <h1 className="text-4xl font-bold mb-8 text-white text-center">Assessment Center</h1>
        <p className="text-xl text-gray-300 text-center mb-12">
          Assess and improve your skills with our comprehensive evaluation tools
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <div className="bg-slate-900/75 backdrop-blur-sm border border-slate-800 rounded-lg p-6 transition-all hover:border-slate-600">
            <h2 className="text-2xl font-bold mb-4 text-white">Skill Evaluation Tests</h2>
            <p className="text-gray-300 mb-6">
              Take comprehensive assessments to measure your proficiency in various technical and soft skills.
            </p>
            <div className="space-y-3">
              <div className="bg-slate-800 rounded-md p-4">
                <h3 className="text-lg font-medium text-white mb-2">Programming Skills</h3>
                <p className="text-gray-400 text-sm">15 tests available</p>
                <button className="mt-3 bg-cyan-600 hover:bg-cyan-700 text-white text-sm font-medium py-1.5 px-3 rounded-md transition-colors">
                  Start Test
                </button>
              </div>
              
              <div className="bg-slate-800 rounded-md p-4">
                <h3 className="text-lg font-medium text-white mb-2">Database Knowledge</h3>
                <p className="text-gray-400 text-sm">8 tests available</p>
                <button className="mt-3 bg-cyan-600 hover:bg-cyan-700 text-white text-sm font-medium py-1.5 px-3 rounded-md transition-colors">
                  Start Test
                </button>
              </div>
              
              <div className="bg-slate-800 rounded-md p-4">
                <h3 className="text-lg font-medium text-white mb-2">System Design</h3>
                <p className="text-gray-400 text-sm">5 tests available</p>
                <button className="mt-3 bg-cyan-600 hover:bg-cyan-700 text-white text-sm font-medium py-1.5 px-3 rounded-md transition-colors">
                  Start Test
                </button>
              </div>
            </div>
          </div>
          
          <div className="bg-slate-900/75 backdrop-blur-sm border border-slate-800 rounded-lg p-6 transition-all hover:border-slate-600">
            <h2 className="text-2xl font-bold mb-4 text-white">Quizzes by Topic</h2>
            <p className="text-gray-300 mb-6">
              Test your knowledge with quick quizzes on specific topics and technologies.
            </p>
            <div className="space-y-3">
              <div className="bg-slate-800 rounded-md p-4">
                <h3 className="text-lg font-medium text-white mb-2">JavaScript Fundamentals</h3>
                <p className="text-gray-400 text-sm">20 questions • 15 minutes</p>
                <button className="mt-3 bg-cyan-600 hover:bg-cyan-700 text-white text-sm font-medium py-1.5 px-3 rounded-md transition-colors">
                  Start Quiz
                </button>
              </div>
              
              <div className="bg-slate-800 rounded-md p-4">
                <h3 className="text-lg font-medium text-white mb-2">React Concepts</h3>
                <p className="text-gray-400 text-sm">15 questions • 12 minutes</p>
                <button className="mt-3 bg-cyan-600 hover:bg-cyan-700 text-white text-sm font-medium py-1.5 px-3 rounded-md transition-colors">
                  Start Quiz
                </button>
              </div>
              
              <div className="bg-slate-800 rounded-md p-4">
                <h3 className="text-lg font-medium text-white mb-2">Data Structures</h3>
                <p className="text-gray-400 text-sm">25 questions • 20 minutes</p>
                <button className="mt-3 bg-cyan-600 hover:bg-cyan-700 text-white text-sm font-medium py-1.5 px-3 rounded-md transition-colors">
                  Start Quiz
                </button>
              </div>
            </div>
          </div>
          
          <div className="bg-slate-900/75 backdrop-blur-sm border border-slate-800 rounded-lg p-6 transition-all hover:border-slate-600">
            <h2 className="text-2xl font-bold mb-4 text-white">Performance Insights</h2>
            <p className="text-gray-300 mb-6">
              Track your progress and gain insights into your strengths and areas for improvement.
            </p>
            <div className="space-y-4">
              <div className="bg-slate-800 rounded-md p-4">
                <h3 className="text-lg font-medium text-white mb-3">Your Skills Breakdown</h3>
                <div className="space-y-2">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-300">Frontend Development</span>
                      <span className="text-gray-300">78%</span>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-2">
                      <div className="bg-gradient-to-r from-cyan-500 to-blue-500 h-2 rounded-full" style={{ width: '78%' }}></div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-300">Backend Development</span>
                      <span className="text-gray-300">65%</span>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-2">
                      <div className="bg-gradient-to-r from-cyan-500 to-blue-500 h-2 rounded-full" style={{ width: '65%' }}></div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-300">Database Management</span>
                      <span className="text-gray-300">82%</span>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-2">
                      <div className="bg-gradient-to-r from-cyan-500 to-blue-500 h-2 rounded-full" style={{ width: '82%' }}></div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mt-4">
                <button className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-medium py-2 px-4 rounded-md transition-colors">
                  View Detailed Report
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