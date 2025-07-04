"use client";

import React, { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { assessmentCategories } from "../../../../../../../../data/assessment";
import { motion } from "framer-motion";
import { LoadingScreen } from "@/components/ui/loading-screen";
import { slugify } from "@/lib/slugify";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { collection, addDoc } from "firebase/firestore";

const QuizPage = () => {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { assessmentId, categoryId, subcategoryId, syllabusTopicId } = params;

  const [syllabusTopic, setSyllabusTopic] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeLeft, setTimeLeft] = useState(1200); // 20 minutes in seconds
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [userAnswers, setUserAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [quizStarted, setQuizStarted] = useState(false); // Add quizStarted state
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
      (item) => slugify(item) === syllabusTopicId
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
    if (!loading && questions.length > 0 && quizStarted && !quizSubmitted) {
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
  }, [loading, questions, quizStarted, quizSubmitted]);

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
    setSubmitting(true); // Only set submitting to true
    clearInterval(timerRef.current);

    try {
      const scoreResponse = await fetch("/api/check-answers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ userAnswers, questions }),
      });

      if (!scoreResponse.ok) {
        const errorData = await scoreResponse
          .json()
          .catch(() => ({ error: scoreResponse.statusText }));
        throw new Error(
          `Error checking answers: ${
            errorData.error || scoreResponse.statusText
          }`
        );
      }

      const scoreData = await scoreResponse.json();
      console.log("Quiz Score:", scoreData.score);

      // Save quiz details for score breakdown
      localStorage.setItem(
        "zentor-quiz-details",
        JSON.stringify({
          questions: questions.map((q) => ({ ...q })),
          userAnswers,
        })
      );

      // Save the assessment score to the database
      if (user) {
        try {
          const userId = user.uid;
          console.log("Recording assessment for user:", userId);

          // First try to save directly to Firestore
          try {
            const assessmentResult = {
              userId,
              score: scoreData.score,
              totalQuestions: questions.length,
              assessmentId: `${assessmentId}-${categoryId}-${subcategoryId}-${syllabusTopicId}`,
              assessmentName: `${syllabusTopic} Quiz`,
              category: assessmentId,
              completed: true,
              completedAt: new Date(),
              details: {
                correct: scoreData.score,
                total: questions.length,
                userAnswers: userAnswers,
                categoryId,
                subcategoryId,
                topicId: syllabusTopicId,
              },
            };

            const docRef = await addDoc(
              collection(db, "assessmentResults"),
              assessmentResult
            );
            console.log("Assessment score saved with ID:", docRef.id);
          } catch (firestoreError) {
            console.error(
              "Failed to save directly to Firestore:",
              firestoreError
            );
            throw firestoreError; // Let the outer catch handle it
          }
        } catch (recordError) {
          console.error("Error recording assessment score:", recordError);
          // Don't block navigation even if recording fails
        }
      } else {
        console.warn("No user found, skipping assessment score recording");
      }

      // Navigate to the score page with score and total questions as query params
      router.push(
        `/resource-arena/assessment-center/score?score=${scoreData.score}&totalQuestions=${scoreData.totalQuestions}`
      );
    } catch (err) {
      setError(err.message);
      setSubmitting(false); // Only set submitting to false if error
    }
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds < 10 ? "0" : ""}${remainingSeconds}`;
  };

  if (loading) {
    return <LoadingScreen message="Generating your quiz..." />;
  }

  if (submitting) {
    return <LoadingScreen message="Submitting your quiz..." />;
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

  if (!quizStarted) {
    return (
      <div className="relative mt-5 min-h-screen w-full overflow-hidden bg-black/80 flex flex-col items-center py-16">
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
            <h1 className="text-4xl md:text-5xl h-23 sm:h-15 font-bold mb-4 bg-gradient-to-r capitalize from-white to-gray-400 text-transparent bg-clip-text">
              {syllabusTopic} Quiz
            </h1>
            <div className="text-xl font-semibold text-white mb-8">
              You have 20 minutes to complete this quiz.
              <br />
              Click below to start.
            </div>
            <motion.button
              className="px-8 py-3 bg-primary text-black font-bold rounded-md hover:bg-primary/70 transition-colors"
              onClick={() => setQuizStarted(true)}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              Start Quiz
            </motion.button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative mt-5 min-h-screen w-full overflow-hidden bg-black/80 flex flex-col items-center py-16">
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
          <h1 className="text-4xl md:text-5xl h-23 sm:h-15 font-bold mb-4 bg-gradient-to-r from-white capitalize to-gray-400 text-transparent bg-clip-text">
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
              <p className="text-lg -ml-2 font-semibold text-white mb-4">
                {index + 1}. {question.text}
              </p>
              <div className="space-y-3">
                {question.options.map((option, optionIndex) => {
                  // Convert index to letter option (0=A, 1=B, etc.)
                  const optionLetter = String.fromCharCode(65 + optionIndex); // 65 is ASCII for 'A'

                  // Remove any existing letter prefix (like "A) ", "B) ", etc.) from the option
                  const cleanOption = option.replace(/^[A-D][\)\.]?\s*/, "");

                  return (
                    <button
                      key={optionIndex}
                      className={`w-full text-left p-3 rounded-md transition-colors ${
                        userAnswers[question.id] === optionLetter
                          ? "bg-blue-400/60 text-white"
                          : "bg-gray-700/50 text-gray-300 hover:bg-gray-600/50"
                      }`}
                      onClick={() =>
                        handleAnswerSelect(question.id, optionLetter)
                      }
                      disabled={quizSubmitted}
                    >
                      {optionLetter}. {cleanOption}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          ))}
        </div>

        {!quizSubmitted && (
          <div className="flex justify-center mt-8">
            <motion.button
              className="px-8 py-3 bg-primary text-black font-bold rounded-md hover:bg-primary/70 transition-colors"
              onClick={handleSubmitQuiz}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: questions.length * 0.05 + 0.2 }}
            >
              Submit Quiz
            </motion.button>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizPage;
