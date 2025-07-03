import { Lightbulb, Volume2Icon } from "lucide-react";
import React, { useEffect } from "react";

function QuestionSection({
  mockInterviewQuestion,
  activeQuestionIndex,
  setActiveQuestionIndex,
}) {
  useEffect(() => {
    console.log(mockInterviewQuestion);
  }, [mockInterviewQuestion]); // Only log when questions change

  const textToSpeech = (text) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();

      const speech = new window.SpeechSynthesisUtterance(text);
      speech.rate = 0.9; // Slightly slower for better clarity
      window.speechSynthesis.speak(speech);
    } else {
      alert("Sorry, your browser does not support text to speech");
    }
  };

  if (!mockInterviewQuestion || mockInterviewQuestion.length === 0) {
    return (
      <div className="p-5 border rounded-lg bg-card w-full shadow-md">
        <p className="text-center text-gray-500 py-10">No questions available</p>
      </div>
    );
  }

  return (
    <div className="p-5 border rounded-lg bg-card w-full shadow-md">
      <h3 className="font-medium text-lg mb-4 text-primary">Interview Questions</h3>

      {/* Question navigation */}
      <div className="flex flex-wrap gap-2 md:gap-3">
        {mockInterviewQuestion.map((question, index) => (
          <button
            key={index}
            className={`px-3 py-2 rounded-full text-xs md:text-sm transition-all duration-300 hover:bg-blue-400 hover:text-white
              ${
                activeQuestionIndex === index
                  ? "bg-blue-600 text-white font-medium shadow-md"
                  : "bg-blue-100 text-blue-900"
              }`}
            onClick={() => setActiveQuestionIndex && setActiveQuestionIndex(index)}
            aria-pressed={activeQuestionIndex === index}
            aria-label={`Question ${index + 1}`}
          >
            Q{index + 1}
          </button>
        ))}
      </div>

      {/* Current question */}
      <div className="my-6 p-4 bg-gray-800/80 rounded-lg border border-blue-100">
        <div className="flex justify-between items-start">
          <h2 className="text-lg md:text-xl font-bold text-blue-300 mb-2">
            Question #{activeQuestionIndex + 1}
          </h2>
          <button
            onClick={() => textToSpeech(mockInterviewQuestion[activeQuestionIndex]?.question)}
            className="flex items-center gap-1 p-2 rounded-md text-primary hover:bg-blue-50 transition-all"
            aria-label="Read question aloud"
            title="Read aloud"
          >
            <Volume2Icon className="h-5 w-5" />
          </button>
        </div>
        <p className="text-md md:text-lg leading-relaxed">
          {mockInterviewQuestion[activeQuestionIndex]?.question}
        </p>
      </div>

      {/* Note box */}
      <div className="p-4 rounded-lg bg-blue-50 border border-blue-200 mt-6">
        <div className="flex gap-2 items-center text-blue-800 mb-2">
          <Lightbulb className="h-5 w-5 text-amber-500" />
          <strong className="font-semibold">Note:</strong>
        </div>
        <p className="text-sm text-blue-800">
          {process.env.NEXT_PUBLIC_QUESTION_NOTE ||
            "Think out loud and explain your reasoning for each answer. This helps the interviewer understand your thought process and problem-solving approach."}
        </p>
      </div>
    </div>
  );
}

export default QuestionSection;
