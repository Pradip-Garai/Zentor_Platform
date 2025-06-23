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
      <div className="p-5 border rounded-2xl mt-20 bg-card w-[90%]">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5  ">
          {mockInterviewQuestion &&
            mockInterviewQuestion.map((question, index) => (
              <h2
                key={index}
                tabIndex={-1}
                className={`p-2 bg-blue-300 rounded-full text-center sm:text-xs md:text-sm lg:text-lg cursor-pointer select-none ${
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
        <h2 className="my-10 text-md md:text-lg">
          {mockInterviewQuestion[activeQuestionIndex]?.question}
        </h2>
        <Volume2Icon
          onClick={() =>
            textToSpeach(mockInterviewQuestion[activeQuestionIndex]?.question)
          }
          className="cursor-pointer inline-block ml-2 text-primary hover:text-blue-600"
        />

        <div className="border rounded-2xl p-5  bg-blue-100 mt-20">
          <h2 className="flex gap-2 text-blue-900">
            <Lightbulb />
            <strong>Note:</strong>
          </h2>
          <h2 className="text-blue-900 text-sm my-2">
            {process.env.NEXT_PUBLIC_QUESTION_NOTE ||
              "Think out loud and explain your reasoning for each answer."}
          </h2>
        </div>
      </div>
    )
  );
}

export default QuestionSection;
