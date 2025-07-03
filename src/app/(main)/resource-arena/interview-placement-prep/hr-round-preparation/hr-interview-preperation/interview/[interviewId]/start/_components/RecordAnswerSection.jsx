"use client";
import "regenerator-runtime/runtime";
import SpeechRecognition, {
  useSpeechRecognition,
} from "react-speech-recognition";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import React, { useEffect, useState, Fragment } from "react";
import Webcam from "react-webcam";
import { Mic, StopCircle, AlertCircle, Video, VideoOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { db } from "@/lib/firebase";
import { collection, addDoc, doc, updateDoc, deleteField } from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";

function RecordAnswerSection({
  mockInterviewQuestion,
  activeQuestionIndex,
  interviewData,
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

  // Prevent hydration mismatch: render nothing until mounted
  if (!mounted) return null;

  const SaveUserAnswer = async () => {
    // Debug: log all relevant data before saving
    console.log("interviewData:", interviewData);
    console.log("user:", user);
    if (listening) {
      SpeechRecognition.stopListening();
      if (userAnswer?.length < 10) {
        toast.error("Your answer is too short. Please record again!", {
          duration: 3000,
        });
        return;
      }

      setProcessingAnswer(true);
      toast.info("Processing your answer...");

      try {
        const response = await fetch("/api/generate-hr-feedback", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            question: mockInterviewQuestion[activeQuestionIndex]?.question,
            userAnswer: userAnswer,
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to generate feedback");
        }

        const feedbackJson = await response.json();
        console.log("feedbackJson:", feedbackJson);

        // Extract feedback data
        const {
          feedback,
          communicationSkills,
          technicalKnowledge,
          problemSolving,
          culturalRoleFit,
          confidenceClarity,
        } = feedbackJson;

        // Calculate average rating
        const rating = Math.round(
          (communicationSkills +
            technicalKnowledge +
            problemSolving +
            culturalRoleFit +
            confidenceClarity) /
            5
        );

        // Save to database (only store the feedback data, not the questions and answers)
        await addDoc(collection(db, "hrInterviewFeedback"), {
          mockIdRef: interviewData?.mockId,
          feedback,
          communicationSkills,
          technicalKnowledge,
          problemSolving,
          culturalRoleFit,
          confidenceClarity,
          rating,
          userEmail: user?.email,
          createdAt: new Date().toISOString(),
        });
        
        // Clean up the interview data by removing the questions and answers
        if (interviewData?.id) {
          try {
            const interviewRef = doc(db, "hrInterviews", interviewData.id);
            // Update the document to remove the detailed question data
            await updateDoc(interviewRef, {
              jsonMockResp: deleteField() // Remove the questions/answers field
            });
            console.log("Questions and answers deleted successfully");
          } catch (error) {
            console.error("Error deleting questions and answers:", error);
          }
        }

        toast.success("Your answer was recorded successfully", {
          description: "You can now move to the next question",
        });
        resetTranscript();
        // Don't clear userAnswer - keep it visible for user reference
      } catch (error) {
        console.error("Error processing answer:", error);
        toast.error("Failed to process your answer. Please try again.", {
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

      {/* Processing overlay */}
      {processingAnswer && <ProcessingOverlay />}
    </div>
  );
}

// Mini loading overlay component for processing state
const ProcessingOverlay = ({ message = "Processing your answer..." }) => (
  <AnimatePresence mode="wait">
    <motion.div
      key="processing-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm rounded-lg"
    >
      <div className="flex flex-col items-center space-y-4">
        <div className="relative w-12 h-12">
          <Image
            src="/zentor2.svg"
            alt="Zentor Logo"
            fill
            className="object-contain"
            priority
          />
        </div>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute w-16 h-16 border-t-2 border-gray-200/60 rounded-full"
        />
        <p className="text-foreground/90 font-medium mt-4 text-sm">{message}</p>
      </div>
    </motion.div>
  </AnimatePresence>
);

export default RecordAnswerSection;
