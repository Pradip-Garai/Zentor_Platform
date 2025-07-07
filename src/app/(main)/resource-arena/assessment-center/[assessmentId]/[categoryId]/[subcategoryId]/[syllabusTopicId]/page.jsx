"use client";

import React, { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { assessmentCategories } from "../../../../../../../../data/assessment";
import { motion } from "framer-motion";
import { LoadingScreen } from "@/components/ui/loading-screen";
import { slugify } from "@/lib/slugify";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  setDoc,
  doc,
  serverTimestamp,
  Timestamp,
  getDoc,
} from "firebase/firestore";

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
    setSubmitting(true);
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
          category: assessmentId,
          title: `${syllabusTopic} Quiz`,
        })
      );

      // Calculate correct and incorrect answers count
      const correct = Object.keys(userAnswers).filter((questionId) => {
        const question = questions.find((q) => q.id === questionId);
        return question && userAnswers[questionId] === question.correctAnswer;
      }).length;

      const incorrect = Object.keys(userAnswers).length - correct;
      const unattempted = questions.length - Object.keys(userAnswers).length;

      // Create assessment result document
      const now = new Date();

      // STEP 1: Create the details object separately first - this will NEVER be saved to Firestore
      const detailsObject = {
        assessmentName: syllabusTopic,
        questions: questions.map((q) => ({
          id: q.id,
          text: q.text,
          correctAnswer: q.correctAnswer,
          userAnswer: userAnswers[q.id] || null,
        })),
        attempted: Object.keys(userAnswers).length,
        correct,
        incorrect,
        unattempted,
      };

      // STEP 2: Create the assessment result object WITHOUT the details field
      // This is the ONLY object that will be saved to Firestore
      const firestoreAssessmentResult = {
        userId: user.uid,
        category: categoryId,
        completed: true,
        completedAt: serverTimestamp(), // Use Firestore server timestamp for consistent dates
        lastUpdated: serverTimestamp(), // Use Firestore server timestamp for consistent dates
        correct,
        incorrect,
        unattempted,
        attempts: 1,
        rawScore: scoreData.rawScore || scoreData.score, // Use rawScore if available
        score: scoreData.score,
        totalQuestions: questions.length,
        correctAnswers: correct, // For backward compatibility
        title: syllabusTopic, // For displaying on dashboard
        assessmentType: syllabusTopic, // For backward compatibility
        // Unique identifier for this assessment to prevent duplicates
        assessmentId: generateConsistentDocumentId(
          user.uid,
          categoryId,
          syllabusTopicId
        ),
        // Do NOT include the details field here
      };

      // STEP 3: For local use only, create a combined object that includes details
      // This object is NEVER saved to Firestore, only used in memory and localStorage
      const fullAssessmentResult = {
        ...firestoreAssessmentResult,
        details: detailsObject,
      };

      // IMPORTANT: Only firestoreAssessmentResult will be saved to Firestore
      // The details object is available in fullAssessmentResult.details but never saved
      console.log(
        "Saving assessment result to Firestore (WITHOUT details):",
        firestoreAssessmentResult
      );
      console.log(
        "Details object available in memory:",
        fullAssessmentResult.details
      );

      // Define a document ID based on user and assessment type to ensure uniqueness
      const assessmentDocId = generateConsistentDocumentId(
        user.uid,
        categoryId,
        syllabusTopicId
      );

      // Verify no details field is present before saving
      if (firestoreAssessmentResult.details) {
        console.error(
          "CRITICAL ERROR: details field still present in Firestore object - removing it"
        );
        delete firestoreAssessmentResult.details; // Safety deletion
      }

      // Double check our object structure
      console.log(
        "Keys in firestoreAssessmentResult:",
        Object.keys(firestoreAssessmentResult)
      );
      console.log(
        "Keys in fullAssessmentResult:",
        Object.keys(fullAssessmentResult)
      );
      console.log(
        "Is details in firestoreAssessmentResult?",
        Object.keys(firestoreAssessmentResult).includes("details")
      );

      // ONE-ATTEMPT WRITE: Try to save the document once with proper error handling
      try {
        console.log(
          `Using deterministic assessment document ID: ${assessmentDocId}`
        );

        // Get a direct reference to the document we want to save/update
        const assessmentDocRef = doc(db, "assessmentResults", assessmentDocId);

        // Check if document with this ID already exists (direct check)
        const docSnap = await getDoc(assessmentDocRef);

        if (docSnap.exists()) {
          // Document exists, update the attempts counter
          console.log(
            `Updating existing assessment document: ${assessmentDocId}`
          );
          firestoreAssessmentResult.attempts =
            (docSnap.data().attempts || 0) + 1;

          // Use the existing document reference for the update
          await setDoc(assessmentDocRef, firestoreAssessmentResult);
        } else {
          // Create new document with our deterministic ID
          console.log(`Creating new assessment document: ${assessmentDocId}`);
          await setDoc(assessmentDocRef, firestoreAssessmentResult);
        }

        console.log(
          "Assessment successfully saved to Firestore (without details field)"
        );
      } catch (err) {
        console.error("Error saving assessment:", err);
        setError("Failed to save assessment results. Please try again.");
      }

      // Store the details in local storage for use on the score page
      // This prevents having to fetch them back from the database
      localStorage.setItem(
        "zentor-assessment-details",
        JSON.stringify({
          ...fullAssessmentResult,
          // Format completedAt for storage since serverTimestamp() isn't JSON serializable
          completedAt: new Date().toISOString(),
        })
      );

      // Navigate to the score page with score and total questions as query params
      router.push(
        `/resource-arena/assessment-center/score?score=${scoreData.score}&totalQuestions=${questions.length}&hasDetails=true`
      );
    } catch (err) {
      console.error("Error submitting quiz:", err);
      setError(err.message);
      setSubmitting(false);
    }
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds < 10 ? "0" : ""}${remainingSeconds}`;
  };

  // Helper function to generate a consistent document ID
  const generateConsistentDocumentId = (userId, categoryId, topicId) => {
    // Replace any non-alphanumeric characters with underscores for safety
    const safeUserId = userId.replace(/[^a-zA-Z0-9]/g, "_");
    const safeCategoryId = categoryId.replace(/[^a-zA-Z0-9]/g, "_");
    const safeTopicId = topicId.replace(/[^a-zA-Z0-9]/g, "_");

    // Create a deterministic ID that will be the same for the same assessment/user
    return `${safeUserId}_${safeCategoryId}_${safeTopicId}`;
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
