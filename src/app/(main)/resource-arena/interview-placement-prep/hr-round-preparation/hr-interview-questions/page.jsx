'use client';

import React, { useState } from "react";
import { resourcesDb } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";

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
    <div className="min-h-screen mt-15 bg-black text-white p-8">
      <h1 className="text-3xl font-bold mb-6">HR Interview Questions</h1>

      <section className="mb-8">
        <h2 className="text-2xl font-semibold mb-4">Common Questions</h2>
        <div className="space-y-4">
          {hrQuestions.map((item) => (
            <div key={item.id} className="rounded-lg shadow-md overflow-hidden" style={{ backgroundColor: '#2c3e50' }}>
              <button
                className="w-full text-left p-4 focus:outline-none"
                onClick={() => toggleExpand(item.id)}
              >
                <h3 className="text-lg font-semibold">{item.question}</h3>
              </button>
              {expandedId === item.id && (
                <div className="p-4 border-t" style={{ borderColor: '#34495e' }}>
                  <p style={{ whiteSpace: 'pre-line' }}>{item.suggestion}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default HrInterviewQuestionsPage;
