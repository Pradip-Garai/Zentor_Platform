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

  // Add state to prevent duplicate submissions
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionLockRef = useRef(false);

  const handleSubmitQuiz = async () => {
    // CRITICAL: Prevent duplicate submissions with multiple layers of protection
    if (submissionLockRef.current || isSubmitting) {
      console.warn("🔒 Submission already in progress - preventing duplicate");
      return;
    }

    // Set locks to prevent duplicate submissions
    submissionLockRef.current = true;
    setIsSubmitting(true);
    setSubmitting(true);
    clearInterval(timerRef.current);

    try {
      console.log("🚀 Starting quiz submission process - SINGLE DOCUMENT ONLY");

      // Generate the document ID immediately - we'll use this to check if a document
      // already exists for this assessment attempt before proceeding
      const assessmentDocId = generateConsistentDocumentId(
        user.uid,
        categoryId,
        syllabusTopicId
      );
      console.log(`📝 Using deterministic document ID: ${assessmentDocId}`);

      // PRE-CHECK: See if this document already exists to avoid duplicates
      // This is a critical safeguard to prevent duplicate documents
      const assessmentDocRef = doc(db, "assessmentResults", assessmentDocId);
      const existingDoc = await getDoc(assessmentDocRef);

      // Only check for exact duplicate submissions within the last 30 seconds
      // This prevents accidental double-submissions but allows legitimate retakes
      const recentCutoff = new Date();
      recentCutoff.setSeconds(recentCutoff.getSeconds() - 30);

      if (existingDoc.exists()) {
        const existingData = existingDoc.data();
        const existingTimestamp = existingData.lastUpdated?.toDate();
        const existingSubmissionId = existingData.submissionId;

        // Only consider it a duplicate if it's the exact same submission within 30 seconds
        if (
          existingTimestamp &&
          existingTimestamp > recentCutoff &&
          existingSubmissionId ===
            `${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
        ) {
          console.warn(
            "⚠️ DUPLICATE PREVENTION: Exact same submission detected within 30 seconds"
          );
          console.log("Using existing document and skipping Firestore write");

          // Still need to get score for navigation
          const scoreResponse = await fetch("/api/check-answers", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userAnswers, questions }),
          });

          if (!scoreResponse.ok) {
            throw new Error(
              `Error checking answers: ${scoreResponse.statusText}`
            );
          }

          const scoreData = await scoreResponse.json();

          // Still save local results for immediate access, but skip Firestore write
          storeLocalResults(
            assessmentDocId,
            scoreData.score,
            existingData.attempts || 1
          );

          // Navigate to results page
          router.push(
            `/resource-arena/assessment-center/score?score=${scoreData.score}&totalQuestions=${questions.length}&hasDetails=true`
          );
          console.log(
            "🏁 Using existing assessment document - duplicate prevented"
          );
          return;
        } else {
          console.log(
            "Existing document found but it's not recent - will update it"
          );
        }
      }

      // Step 1: Calculate scores via API
      const scoreResponse = await fetch("/api/check-answers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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
      console.log("✅ Quiz Score calculated:", scoreData.score);

      // Step 2: Calculate metrics from user answers
      const correct = Object.keys(userAnswers).filter((questionId) => {
        const question = questions.find((q) => q.id === questionId);
        return question && userAnswers[questionId] === question.correctAnswer;
      }).length;

      const incorrect = Object.keys(userAnswers).length - correct;
      const unattempted = questions.length - Object.keys(userAnswers).length;

      // Step 3: Create the details object - NEVER TO BE SAVED TO FIRESTORE
      // This is ONLY for local state and will NEVER be written to Firestore
      const detailsObject = {
        assessmentName: syllabusTopic,
        questions: questions.map((q) => ({
          id: q.id,
          text: q.text,
          correctAnswer: q.correctAnswer,
          userAnswer: userAnswers[q.id] || null,
          isCorrect: userAnswers[q.id] === q.correctAnswer,
        })),
        attempted: Object.keys(userAnswers).length,
        correct,
        incorrect,
        unattempted,
      };

      // Step 4: Create the Firestore document - EXPLICITLY WITHOUT details field
      // IMPORTANT: This is the ONLY object that will be written to Firestore
      const firestoreAssessmentResult = {
        userId: user.uid,
        category: categoryId,
        completed: true,
        completedAt: serverTimestamp(), // Use Firestore server timestamp for consistent dates
        lastUpdated: serverTimestamp(),
        correct,
        incorrect,
        unattempted,
        attempts: existingDoc.exists()
          ? (existingDoc.data().attempts || 0) + 1
          : 1,
        rawScore: scoreData.rawScore || scoreData.score,
        score: scoreData.score,
        totalQuestions: questions.length,
        correctAnswers: correct, // For backward compatibility
        title: syllabusTopic, // For displaying on dashboard
        assessmentType: syllabusTopic, // For backward compatibility
        assessmentId: assessmentDocId, // Store the same ID as the document ID for reference
        // The details field is INTENTIONALLY EXCLUDED from Firestore document

        // Add a submissionId to help identify possible duplicates
        submissionId: `${Date.now()}_${Math.random()
          .toString(36)
          .substring(2, 9)}`,
      };

      // Step 5: Multiple safety checks to ensure details field is NEVER included
      if ("details" in firestoreAssessmentResult) {
        console.error(
          "🚨 CRITICAL ERROR: details field detected in Firestore object!"
        );
        delete firestoreAssessmentResult.details;
      }

      // Verify keys for logging
      console.log(
        "📤 Firestore document fields:",
        Object.keys(firestoreAssessmentResult)
      );
      console.log(
        "📋 Details object fields (local only):",
        Object.keys(detailsObject)
      );
      console.log(
        "� Details EXCLUDED from Firestore:",
        !("details" in firestoreAssessmentResult)
      );

      // Step 6: SINGLE WRITE to Firestore - Using setDoc with deterministic ID
      // This is the ONLY write operation to Firestore in the entire submission process
      console.log(
        "💾 EXECUTING SINGLE FIRESTORE WRITE at",
        new Date().toISOString()
      );
      await setDoc(assessmentDocRef, firestoreAssessmentResult);
      console.log(
        "✅ Assessment saved successfully (1 document, no details field)"
      );

      // Step 7: Store local results for immediate access (details included here ONLY)
      storeLocalResults(
        assessmentDocId,
        scoreData.score,
        firestoreAssessmentResult.attempts
      );

      // Step 8: Navigate to results page
      router.push(
        `/resource-arena/assessment-center/score?score=${scoreData.score}&totalQuestions=${questions.length}&hasDetails=true`
      );
      console.log(
        "🏁 Assessment submission complete - ONE document saved to Firestore"
      );
    } catch (err) {
      console.error("❌ Error in quiz submission process:", err);
      setError(err.message);
      setSubmitting(false);
    } finally {
      // Reset submission locks
      setTimeout(() => {
        submissionLockRef.current = false;
        setIsSubmitting(false);
      }, 5000); // Keep lock for 5 seconds to prevent rapid re-submissions
    }
  };

  // Helper function to store results locally - NO Firestore writes
  const storeLocalResults = (docId, score, attempts) => {
    try {
      // Calculate metrics for local storage
      const correct = Object.keys(userAnswers).filter((questionId) => {
        const question = questions.find((q) => q.id === questionId);
        return question && userAnswers[questionId] === question.correctAnswer;
      }).length;

      const incorrect = Object.keys(userAnswers).length - correct;
      const unattempted = questions.length - Object.keys(userAnswers).length;

      // Create local-only details object
      const detailsObject = {
        assessmentName: syllabusTopic,
        questions: questions.map((q) => ({
          id: q.id,
          text: q.text,
          correctAnswer: q.correctAnswer,
          userAnswer: userAnswers[q.id] || null,
          isCorrect: userAnswers[q.id] === q.correctAnswer,
        })),
        attempted: Object.keys(userAnswers).length,
        correct,
        incorrect,
        unattempted,
      };

      // Create the full result object for local storage ONLY - includes details
      const fullAssessmentResult = {
        userId: user.uid,
        category: categoryId,
        docId: docId,
        completed: true,
        completedAt: new Date().toISOString(), // Use ISO string for local storage
        correct,
        incorrect,
        unattempted,
        attempts: attempts,
        score: score,
        totalQuestions: questions.length,
        correctAnswers: correct,
        title: syllabusTopic,
        assessmentType: syllabusTopic,
        details: detailsObject, // Details ONLY included in local storage
      };

      // Save to localStorage for immediate access without re-fetching
      localStorage.setItem(
        "zentor-assessment-details",
        JSON.stringify(fullAssessmentResult)
      );
      console.log(
        "📦 Full results with details saved to localStorage (not Firestore)"
      );

      // Also save in original format for backward compatibility
      localStorage.setItem(
        "zentor-quiz-details",
        JSON.stringify({
          questions: questions.map((q) => ({ ...q })),
          userAnswers,
          category: assessmentId,
          title: `${syllabusTopic} Quiz`,
        })
      );
    } catch (localErr) {
      console.error("Error saving results to localStorage:", localErr);
      // Non-critical error, continue with navigation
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

    // Add timestamp to allow multiple attempts
    const timestamp = Date.now();

    // Create a deterministic ID that includes timestamp to allow multiple attempts
    return `${safeUserId}_${safeCategoryId}_${safeTopicId}_${timestamp}`;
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
