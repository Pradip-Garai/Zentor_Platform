"use client";

import React, { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { assessmentCategories } from "../../../../../../../../data/assessment";
import { motion } from "framer-motion";

const QuizPage = () => {
  const params = useParams();
  const router = useRouter();
  const { assessmentId, categoryId, subcategoryId, syllabusTopicId } = params;

  const [syllabusTopic, setSyllabusTopic] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeLeft, setTimeLeft] = useState(1200); // 20 minutes in seconds
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [userAnswers, setUserAnswers] = useState({});
  const timerRef = useRef(null);

  useEffect(() => {
    // Find the syllabus topic based on the IDs
    const assessment = assessmentCategories.find(
      (cat) => cat.id === assessmentId
    );
    const category = assessment?.category.find(
      (subCat) => subCat.id === categoryId
    );
    const subcategory = category?.subcategories.find(
      (item) => item.id === subcategoryId
    );
    const topic = subcategory?.syllabus.find(
      (item) =>
        item
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "") === syllabusTopicId
    );

    if (topic) {
      setSyllabusTopic(topic);
      // Fetch questions from the API
      fetchQuestions(assessmentId, categoryId, subcategoryId, syllabusTopicId);
    } else {
      setError("Syllabus topic not found");
      setLoading(false);
    }
  }, [assessmentId, categoryId, subcategoryId, syllabusTopicId]);

  useEffect(() => {
    if (!loading && questions.length > 0 && !quizSubmitted) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prevTime) => {
          if (prevTime <= 1) {
            clearInterval(timerRef.current);
            handleSubmitQuiz(); // Auto-submit when timer reaches 0
            return 0;
          }
          return prevTime - 1;
        });
      }, 1000);
    }

    return () => clearInterval(timerRef.current);
  }, [loading, questions, quizSubmitted]);

  const fetchQuestions = async (
    assessmentId,
    categoryId,
    subcategoryId,
    syllabusTopicId
  ) => {
    try {
      setLoading(true);
      console.log("Fetching questions for:", {
        assessmentId,
        categoryId,
        subcategoryId,
        syllabusTopicId,
      });
      const response = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          assessmentId,
          categoryId,
          subcategoryId,
          syllabusTopicId,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Error response from API:", errorText);
        throw new Error(`Error fetching questions: ${response.statusText}`);
      }

      const data = await response.json();
      console.log("Data received from API:", data);

      if (data && Array.isArray(data.questions)) {
        setQuestions(data.questions);
      } else {
        console.error("API did not return an array of questions:", data);
        setError("Invalid data format from quiz API.");
      }
      setLoading(false);
    } catch (err) {
      console.error("Fetch questions failed:", err);
      setError(err.message);
      setLoading(false);
    }
  };

  const handleAnswerSelect = (questionId, selectedAnswer) => {
    setUserAnswers((prevAnswers) => ({
      ...prevAnswers,
      [questionId]: selectedAnswer,
    }));
  };

  const handleSubmitQuiz = async () => {
    setQuizSubmitted(true);
    clearInterval(timerRef.current);

    try {
      const scoreResponse = await fetch("/api/check-answers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ userAnswers }),
      });

      if (!scoreResponse.ok) {
        throw new Error(`Error checking answers: ${scoreResponse.statusText}`);
      }

      const scoreData = await scoreResponse.json();
      console.log("Quiz Score:", scoreData.score);

      // Navigate to the score page with score and total questions as query params
      router.push(
        `/resource-arena/assessment-center/score?score=${scoreData.score}&totalQuestions=${scoreData.totalQuestions}`
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds < 10 ? "0" : ""}${remainingSeconds}`;
  };

  if (loading) {
    return (
      <div className="mt-30 text-3xl text-white bg-black/80 min-h-screen flex justify-center items-center">
        Loading quiz...
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-30 text-3xl text-red-500 bg-black/80 min-h-screen flex justify-center items-center">
        Error: {error}
      </div>
    );
  }

  if (!syllabusTopic) {
    return (
      <div className="mt-30 text-3xl text-red-500 bg-black/80 min-h-screen flex justify-center items-center">
        Syllabus topic not found
      </div>
    );
  }

  return (
    <div className="relative mt-5 min-h-screen w-full overflow-hidden bg-[#0A0A0A] flex flex-col items-center py-16">
      {/* Background elements */}
      <div className="absolute inset-0 bg-dot-pattern opacity-10"></div>
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-blue-500/20 rounded-full blur-3xl opacity-20"></div>
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-purple-500/20 rounded-full blur-3xl opacity-20"></div>

      <div className="container max-w-7xl mx-auto px-4 md:px-8 relative z-10">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-white to-gray-400 text-transparent bg-clip-text">
            {syllabusTopic} Quiz
          </h1>
          <div className="text-2xl font-bold text-white mb-8">
            Time Left: {formatTime(timeLeft)}
          </div>
        </motion.div>

        <div className="space-y-8">
          {questions.map((question, index) => (
            <motion.div
              key={question.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-gray-800/50 rounded-xl p-6"
            >
              <p className="text-lg font-semibold text-white mb-4">
                {index + 1}. {question.text}
              </p>
              <div className="space-y-3">
                {question.options.map((option, optionIndex) => (
                  <button
                    key={optionIndex}
                    className={`w-full text-left p-3 rounded-md transition-colors ${
                      userAnswers[question.id] === option
                        ? "bg-blue-600 text-white"
                        : "bg-gray-700/50 text-gray-300 hover:bg-gray-600/50"
                    }`}
                    onClick={() => handleAnswerSelect(question.id, option)}
                    disabled={quizSubmitted}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {!quizSubmitted && (
          <motion.button
            className="mt-8 px-8 py-3 bg-green-600 text-white font-bold rounded-md hover:bg-green-700 transition-colors"
            onClick={handleSubmitQuiz}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: questions.length * 0.05 + 0.2 }}
          >
            Submit Quiz
          </motion.button>
        )}
      </div>
    </div>
  );
};

export default QuizPage;
