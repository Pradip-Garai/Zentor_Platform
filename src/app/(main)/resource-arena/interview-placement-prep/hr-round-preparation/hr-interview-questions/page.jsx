'use client';

import React, { useState } from "react";
import { resourcesDb } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";

const HrInterviewQuestionsPage = () => {
  const [hrQuestions, setHrQuestions] = useState([]);
  const [expandedId, setExpandedId] = useState(null);

  // Fetch questions on component mount
  React.useEffect(() => {
    const fetchQuestions = async () => {
      let fetchedQuestions = [];
      try {
        const querySnapshot = await getDocs(collection(resourcesDb, "hrQuestions"));
        querySnapshot.forEach((doc) => {
          fetchedQuestions.push({ id: doc.id, ...doc.data() });
        });
        setHrQuestions(fetchedQuestions);
      } catch (error) {
        console.error("Error fetching HR questions:", error);
        // Fallback to hardcoded questions if fetching fails
        setHrQuestions([
          { id: '1', question: "Tell me about yourself.", suggestion: "This is your chance to make a great first impression. Start with a brief overview of your background, highlighting relevant experiences and skills. Keep it concise and focused on how your past connects to the job you're applying for." },
          { id: '2', question: "Why do you want to work for our company?", suggestion: "Show that you've researched the company. Mention specific aspects of their mission, values, or recent projects that resonate with you. Connect your personal career goals with the company's future." },
          { id: '3', question: "What are your strengths and weaknesses?", suggestion: "For strengths, provide specific examples of how you've used them successfully. For weaknesses, choose a genuine one but focus on what you're doing to improve it. Avoid clichés like 'perfectionism'." },
          { id: '4', question: "Where do you see yourself in 5 years?", suggestion: "Align your answer with the potential career path within the company. Show ambition and a desire to grow, but also demonstrate loyalty and a long-term interest in the organization." },
          { id: '5', question: "How do you handle pressure or stressful situations?", suggestion: "Describe a specific situation where you faced pressure. Explain the steps you took to manage the stress and the outcome. Focus on your ability to remain calm, prioritize, and problem-solve." },
          { id: '6', question: "Why are you leaving your current job?", suggestion: "Be positive and professional. Focus on your desire for growth, new challenges, or a better fit for your skills and career goals. Avoid speaking negatively about your current or former employer." },
          { id: '7', question: "Describe a challenging situation you faced at work and how you handled it.", suggestion: "Use the STAR method (Situation, Task, Action, Result). Clearly describe the situation, your role (Task), the actions you took (Action), and the positive outcome (Result)." },
          { id: '8', question: "How do you prioritize your work?", suggestion: "Explain your method for organizing tasks, such as using to-do lists, setting deadlines, or using project management tools. Emphasize your ability to manage multiple tasks effectively and meet deadlines." },
          { id: '9', question: "What are your salary expectations?", suggestion: "Research the typical salary range for similar roles in your location and industry. Provide a range rather than a specific number. You can also defer the discussion until later in the interview process." },
          { id: '10', question: "Do you have any questions for us?", suggestion: "Always have questions prepared! This shows your interest. Ask about the company culture, team dynamics, opportunities for growth, or the next steps in the hiring process." },
        ]);
      }
    };

    fetchQuestions();
  }, []); // Empty dependency array means this effect runs once on mount

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="min-h-screen mt-10 bg-gradient-to-b from-black via-gray-900 to-black text-white p-4">
      <h1 className="text-4xl font-bold mt-4 md:mt-20 mb-8 tracking-tight">HR Interview Questions</h1>

      <section className="mb-12">
        <h2 className="text-2xl font-bold mb-6 text-blue-300">Common Questions</h2>
        <div className="space-y-6">
          {hrQuestions.length === 0 && (
            <div className="text-center text-gray-400">No questions available.</div>
          )}
          {hrQuestions.map((item) => (
            <div
              key={item.id}
              className={`rounded-xl shadow-lg overflow-hidden transition-all duration-300 border border-gray-700 ${expandedId === item.id ? 'bg-gray-800' : 'bg-gray-900 hover:bg-gray-800'}`}
            >
              <button
                className="w-full flex items-center justify-between text-left p-5 focus:outline-none focus:ring-2 focus:ring-blue-400 group"
                onClick={() => toggleExpand(item.id)}
                aria-expanded={expandedId === item.id}
                aria-controls={`suggestion-${item.id}`}
              >
                <h3 className="text-lg md:text-xl font-semibold group-hover:text-blue-300 transition-colors duration-200">{item.question}</h3>
                <span className="ml-4 text-blue-300">
                  {expandedId === item.id ? <FaChevronUp /> : <FaChevronDown />}
                </span>
              </button>
              <div
                id={`suggestion-${item.id}`}
                style={{
                  maxHeight: expandedId === item.id ? 500 : 0,
                  opacity: expandedId === item.id ? 1 : 0,
                  transition: 'max-height 0.4s cubic-bezier(0.4,0,0.2,1), opacity 0.3s',
                  overflow: 'hidden',
                  background: expandedId === item.id ? 'rgba(44,62,80,0.95)' : 'none',  
                  borderTop: expandedId === item.id ? '1px solid #34495e' : 'none',
                }}
                className="px-5"
              >
                {expandedId === item.id && (
                  <div className="py-4">
                    <p className="text-gray-200 leading-relaxed whitespace-pre-line">
                      {/* <span className="block font-semibold text-blue-200 mb-2">Suggestion:</span> */}
                      {item.suggestion}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default HrInterviewQuestionsPage;
