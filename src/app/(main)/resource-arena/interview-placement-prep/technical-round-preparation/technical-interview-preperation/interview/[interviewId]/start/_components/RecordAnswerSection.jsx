"use client";
import "regenerator-runtime/runtime";
import SpeechRecognition, {
  useSpeechRecognition,
} from "react-speech-recognition";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import Webcam from "react-webcam";
import { Mic, StopCircle, AlertCircle, Video, VideoOff } from "lucide-react";
import { toast } from "sonner";
import { resourcesDb as db } from "@/lib/firebase";
import { collection, addDoc, doc, updateDoc, query, where, getDocs } from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";

function RecordAnswerSection({
  mockInterviewQuestion,
  activeQuestionIndex,
  interviewData,
  onAnswerSaved, // New prop for parent component communication
}) {
  const { user } = useAuth();

  const [userAnswer, setUserAnswer] = useState("");
  const [webcamOn, setWebcamOn] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [processingAnswer, setProcessingAnswer] = useState(false);
  const [webcamError, setWebcamError] = useState(false);
  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
    isMicrophoneAvailable,
  } = useSpeechRecognition();

  useEffect(() => {
    setMounted(true);
    // Only update userAnswer with transcript when actively recording
    if (listening && transcript) {
      setUserAnswer(transcript);
    }
    // Check localStorage for webcam state
    if (typeof window !== "undefined") {
      const storedWebcam = localStorage.getItem("zenterview-webcam-enabled");
      if (storedWebcam !== null) {
        setWebcamOn(JSON.parse(storedWebcam));
      }
    }
  }, [transcript, listening]);

  // Use effect to load previously saved answer when switching questions
  useEffect(() => {
    if (typeof window !== "undefined" && interviewData?.mockId && mounted) {
      // Try to load answer from localStorage first (fastest)
      const storageKey = `interview-answer-${interviewData.mockId}-${activeQuestionIndex}`;
      const savedAnswer = localStorage.getItem(storageKey);
      
      if (savedAnswer) {
        // Only set saved answer if not currently recording
        if (!listening) {
          setUserAnswer(savedAnswer);
        }
      } else {
        // If not in localStorage, try to load from Firestore
        const loadSavedAnswer = async () => {
          try {
            const q = query(
              collection(db, "technicalInterviewAnswers"),
              where("mockIdRef", "==", interviewData.mockId),
              where("questionIndex", "==", activeQuestionIndex),
              where("createdBy", "==", user?.email || "anonymous")
            );
            const querySnapshot = await getDocs(q);
            
            if (!querySnapshot.empty) {
              const savedData = querySnapshot.docs[0].data();
              // Only set saved answer if not currently recording
              if (!listening) {
                setUserAnswer(savedData.userAnswer);
              }
              // Also save to localStorage for faster future access
              localStorage.setItem(storageKey, savedData.userAnswer);
            } else {
              // No saved answer - set empty only if not currently recording
              if (!listening) {
                setUserAnswer("");
              }
            }
          } catch (error) {
            console.error("Error loading saved answer:", error);
          }
        };
        
        loadSavedAnswer();
      }
    }
  }, [activeQuestionIndex, interviewData?.mockId, user?.email, mounted, listening]);

  // Prevent hydration mismatch: render nothing until mounted
  if (!mounted) return null;

  const SaveUserAnswer = async () => {
    if (listening) {
      SpeechRecognition.stopListening();
      if (userAnswer?.length < 10) {
        toast.error("Your answer is too short. Please record again!", {
          duration: 3000,
        });
        return;
      }

      setProcessingAnswer(true);
      toast.info("Saving your answer...");

      try {
        // Save answer to Firestore - just store the answer without generating feedback
        await addDoc(collection(db, "technicalInterviewAnswers"), {
          mockIdRef: interviewData.mockId,
          questionIndex: activeQuestionIndex,
          question: mockInterviewQuestion[activeQuestionIndex]?.question,
          userAnswer: userAnswer,
          createdAt: new Date().toISOString(),
          createdBy: user?.email || "anonymous",
        });

        // Store in local storage as well for redundancy
        if (typeof window !== "undefined") {
          try {
            const storageKey = `interview-answer-${interviewData.mockId}-${activeQuestionIndex}`;
            localStorage.setItem(storageKey, userAnswer);
          } catch (e) {
            console.error("Error saving answer to localStorage:", e);
          }
        }

        toast.success("Answer recorded successfully!", {
          description: "Your answer has been saved.",
        });

        // Notify parent component
        if (onAnswerSaved) {
          onAnswerSaved(userAnswer);
        }

        // Reset the transcript and user answer after successful save
        resetTranscript();
        // Don't clear userAnswer - keep it visible for user reference
      } catch (error) {
        console.error("Error saving answer:", error);
        toast.error("Failed to save your answer. Please try again.", {
          description: error.message,
        });
      } finally {
        setProcessingAnswer(false);
      }
    } else {
      resetTranscript();
      // Don't clear userAnswer when starting recording - keep previous answer visible
      toast.info("Recording started", {
        description: "Speak clearly into your microphone",
      });
      SpeechRecognition.startListening({ continuous: true });
    }
  };

  if (!browserSupportsSpeechRecognition) {
    return (
      <div className="w-full max-w-md mx-auto bg-card p-6 rounded-lg shadow-md">
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4 flex items-center">
          <AlertCircle className="text-yellow-400 mr-2 flex-shrink-0" />
          <p className="text-sm text-yellow-700">
            Speech recognition is not supported in this browser. Please use
            Chrome, Edge, or another supported browser.
          </p>
        </div>
        <div className="flex flex-col items-center justify-center bg-blue-50 rounded-lg p-5 my-6">
          <div className="relative rounded-lg w-full max-w-xs aspect-video bg-[#062d49] flex items-center justify-center">
            <Image
              src="/webcam.png"
              width={80}
              height={80}
              alt="webcam"
              className="object-contain"
            />
          </div>
        </div>
        <Button variant="outline" disabled className="w-full mb-4">
          Browser Not Supported
        </Button>
      </div>
    );
  }

  if (!isMicrophoneAvailable) {
    return (
      <div className="w-full max-w-md mx-auto bg-card p-6 rounded-lg shadow-md">
        <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-4 flex items-center">
          <AlertCircle className="text-red-400 mr-2 flex-shrink-0" />
          <p className="text-sm text-red-700">
            Please allow microphone access to use speech recognition.
          </p>
        </div>
        <div className="flex justify-center mt-4">
          <Button onClick={() => window.location.reload()} className="bg-primary">
            Retry Access
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-card p-4 md:p-6 rounded-lg shadow-md">
      <h3 className="font-medium text-lg mb-4 text-primary">Record Your Answer</h3>
      
      {/* Webcam section */}
      <div className="flex flex-col items-center justify-center border-3 rounded-lg p-3 md:p-4">
        <div className="relative w-full aspect-video bg-black/40 rounded-lg overflow-hidden flex items-center justify-center">
          {webcamOn ? (
            <Webcam
              audio={false}
              mirrored={true}
              className="w-full h-full object-cover"
              onUserMediaError={() => {
                setWebcamError(true);
                setWebcamOn(false);
              }}
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-center p-4">
              <Image
                src="/webcam.png"
                width={70}
                height={70}
                alt="webcam placeholder"
                className="mb-3 opacity-80"
              />
              <p className="text-sm text-gray-300">
                {webcamError 
                  ? "Camera access denied. Check permissions." 
                  : "Enable your camera for a better interview experience"}
              </p>
            </div>
          )}
        </div>
        
        {/* Camera toggle button */}
        <Button
          variant="outline"
          size="sm"
          className="mt-3 bg-black/30 text-white hover:bg-black/50 border-gray-700"
          onClick={() => {
            setWebcamOn((prev) => {
              const newState = !prev;
              localStorage.setItem(
                "zenterview-webcam-enabled",
                JSON.stringify(newState)
              );
              return newState;
            });
          }}
        >
          {webcamOn ? (
            <>
              <VideoOff className="mr-2 h-4 w-4" /> Turn Off Camera
            </>
          ) : (
            <>
              <Video className="mr-2 h-4 w-4" /> Turn On Camera
            </>
          )}
        </Button>
      </div>

      {/* Recording button */}
      <div className="mt-6 flex justify-center">
        <Button
          onClick={() => SaveUserAnswer()}
          disabled={processingAnswer}
          size="lg"
          className={`w-full max-w-xs transition-all duration-300 ${
            processingAnswer
              ? "bg-gray-600"
              : listening
                ? "bg-red-500 hover:bg-red-600 animate-pulse"
                : "bg-green-600 hover:bg-green-700"
          } text-white`}
        >
          {listening ? (
            <>
              <StopCircle className="mr-2 h-5 w-5" /> Stop Recording
            </>
          ) : (
            <>
              <Mic className="mr-2 h-5 w-5" /> Start Recording
            </>
          )}
        </Button>
      </div>

      {/* Answer display */}
      <div className="mt-6">
        <div className="relative p-4 border rounded-lg bg-slate-50 min-h-[120px] text-gray-800">
          <div className="absolute -top-3 left-3 bg-card px-2 text-xs font-medium text-gray-500">
            Your Answer {listening && <span className="text-red-500">(Recording...)</span>}
          </div>
          <p className="pt-1 whitespace-pre-wrap">
            {userAnswer || (
              <span className="text-gray-400 italic">
                {listening 
                  ? "Speaking... Your words will appear here." 
                  : "Click 'Start Recording' and speak your answer clearly."}
              </span>
            )}
          </p>
        </div>
        
        {/* Word count */}
        {userAnswer && (
          <div className="text-right mt-1 text-xs text-gray-500">
            {userAnswer.split(/\s+/).filter(Boolean).length} words
          </div>
        )}
      </div>
    </div>
  );
}

export default RecordAnswerSection;
