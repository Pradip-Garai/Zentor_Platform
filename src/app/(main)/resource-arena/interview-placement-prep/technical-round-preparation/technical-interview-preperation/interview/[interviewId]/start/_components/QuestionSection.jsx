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

  const textToSpeach = (text) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const speech = new window.SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(speech);
    } else {
      alert("Sorry your browser does not support text to Speech");
    }
  };

  return (
    mockInterviewQuestion && (
      <div className="p-4 sm:p-5 border rounded-2xl mt-8 sm:mt-12 md:mt-16 lg:mt-20 bg-card w-full max-w-xl">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 sm:gap-3 lg:gap-5">
          {mockInterviewQuestion &&
            mockInterviewQuestion.map((question, index) => (
              <h2
                key={index}
                tabIndex={-1}
                className={`p-2 bg-blue-300 rounded-full text-center text-xs sm:text-sm md:text-base cursor-pointer select-none transition-colors ${
                  activeQuestionIndex == index &&
                  "bg-blue-900 text-white shadow-blue-950 shadow-md"
                }`}
                onClick={() =>
                  setActiveQuestionIndex && setActiveQuestionIndex(index)
                }
              >
                {`Question #${index + 1}`}
              </h2>
            ))}
        </div>
        <h2 className="my-6 sm:my-8 lg:my-10 text-sm sm:text-md md:text-lg">
          {mockInterviewQuestion[activeQuestionIndex]?.question}
        </h2>
        <Volume2Icon
          onClick={() =>
            textToSpeach(mockInterviewQuestion[activeQuestionIndex]?.question)
          }
          className="cursor-pointer inline-block ml-2 text-primary hover:text-blue-600"
        />

        <div className="border rounded-2xl p-3 sm:p-4 lg:p-5 bg-blue-100 mt-10 sm:mt-16 lg:mt-20">
          <h2 className="flex gap-2 text-blue-900">
            <Lightbulb />
            <strong>Note:</strong>
          </h2>
          <h2 className="text-blue-900 text-xs sm:text-sm my-2">
            {process.env.NEXT_PUBLIC_QUESTION_NOTE ||
              "Think out loud and explain your reasoning for each answer."}
          </h2>
        </div>
      </div>
    )
  );
}

export default QuestionSection;
