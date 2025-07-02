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
import { chatSession } from "../../../../../../../../../api/generate-technical-interview/route";
import { resourcesDb as db } from "@/lib/firebase";
import { collection, addDoc } from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";

function RecordAnswerSection({
  mockInterviewQuestion,
  activeQuestionIndex,
  interviewData,
}) {
  const { user } = useAuth();

  const [userAnswer, setUserAnswer] = useState("");
  const [webcamOn, setWebcamOn] = useState(false); // Set webcam off by default
  const [mounted, setMounted] = useState(false);
  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
    isMicrophoneAvailable,
  } = useSpeechRecognition();

  useEffect(() => {
    setMounted(true);
    setUserAnswer(transcript);
    // Check localStorage for webcam state
    if (typeof window !== "undefined") {
      const storedWebcam = localStorage.getItem("zenterview-webcam-enabled");
      if (storedWebcam !== null) {
        setWebcamOn(JSON.parse(storedWebcam));
      }
    }
  }, [transcript]);
  
  // Save webcam state to localStorage when it changes
  useEffect(() => {
    if (mounted && typeof window !== "undefined") {
      localStorage.setItem("zenterview-webcam-enabled", JSON.stringify(webcamOn));
    }
  }, [webcamOn, mounted]);

  // Prevent hydration mismatch: render nothing until mounted
  if (!mounted) return null;

  const SaveUserAnswer = async () => {
    // Debug: log all relevant data before saving
    console.log("interviewData:", interviewData);
    console.log("user:", user);
    console.log("userAnswer:", userAnswer);
    if (!interviewData || !interviewData.mockId) {
      toast("Interview data not loaded. Please refresh the page or try again later.");
      return;
    }
    if (listening) {
      SpeechRecognition.stopListening();
      if (userAnswer?.length < 10) {
        toast("ERROR While Saving Your Answer , please Record Again!!");
        return;
      }
      // Use the dedicated feedback API for more reliable results
      let feedbackJson = null;
      let feedback,
        communicationSkills,
        technicalKnowledge,
        problemSolving,
        culturalRoleFit,
        confidenceClarity;
      try {
        const response = await fetch("/api/generate-interview-feedback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
            question: mockInterviewQuestion[activeQuestionIndex]?.question,
            answer: userAnswer,
            userInfo: interviewData ? {
              position: interviewData.jobPosition || '',
              experience: interviewData.jobExperience || '',
              techStack: interviewData.jobDesc || ''
            } : null
          }),
        });
        if (!response.ok) {
          toast("Failed to get AI feedback. Please try again.");
          return;
        }
        const data = await response.json();
        // The feedback is directly in the response now
        feedbackJson = data.feedback;
        console.log("Received feedback data:", data);
        console.log("feedbackJson:", feedbackJson);
        if (
          feedbackJson &&
          feedbackJson.feedback &&
          typeof feedbackJson.communicationSkills === "number" &&
          typeof feedbackJson.technicalKnowledge === "number" &&
          typeof feedbackJson.problemSolving === "number" &&
          typeof feedbackJson.culturalRoleFit === "number"
        ) {
          feedback = feedbackJson.feedback;
          communicationSkills = feedbackJson.communicationSkills;
          technicalKnowledge = feedbackJson.technicalKnowledge;
          problemSolving = feedbackJson.problemSolving;
          culturalRoleFit = feedbackJson.culturalRoleFit;
          // Use confidence clarity if present, or default to average of other scores
          confidenceClarity = typeof feedbackJson.confidenceClarity === "number" 
            ? feedbackJson.confidenceClarity 
            : Math.round((communicationSkills + technicalKnowledge + problemSolving + culturalRoleFit) / 4);
        } else {
          toast("AI response missing required fields. Please try again.");
          return;
        }
      } catch (e) {
        toast("Failed to parse or fetch AI feedback JSON");
        console.error("AI feedback parse/fetch error:", e);
        return;
      }

      try {
        // Calculate average rating
        const rating = Math.round(
          (communicationSkills +
            technicalKnowledge +
            problemSolving +
            culturalRoleFit +
            confidenceClarity) /
            5
        );
        await addDoc(collection(db, "resource"), {
          type: "answer",
          mockIdRef: interviewData?.mockId,
          question: mockInterviewQuestion[activeQuestionIndex]?.question,
          correctAns: mockInterviewQuestion[activeQuestionIndex]?.answer ?? "",
          userAns: userAnswer,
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
        toast("User Answer recorded successfully");
      } catch (e) {
        toast("Failed to save answer to database");
        console.error("Failed to save answer to database", e);
      }
    } else {
      resetTranscript();
      SpeechRecognition.startListening({ continuous: true });
    }
  };

  if (!browserSupportsSpeechRecognition) {
    return (
      <div className="flex items-center justify-center flex-col w-full max-w-xl">
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4 flex items-center w-full">
          <AlertCircle className="text-yellow-400 mr-2 flex-shrink-0" />
          <p className="text-xs sm:text-sm text-yellow-700">
            Speech recognition is not supported in this browser. Please use
            Chrome, Edge, or another supported browser.
          </p>
        </div>
        <div className="flex flex-col items-center justify-center bg-primary rounded-2xl p-3 sm:p-5 my-6 sm:my-10 w-full">
          <div className="relative rounded-2xl w-full max-w-[280px] sm:max-w-[320px] md:max-w-[400px] h-[200px] sm:h-[250px] md:h-[310px] bg-[#062d49] flex items-center justify-center">
            <Image
              src={"/webcam.png"}
              width={80}
              height={80}
              alt="webcam"
              className="z-10"
            />
          </div>
        </div>
        <Button variant="outline" disabled className="mb-4 sm:mb-6 text-primary">
          Browser Not Supported
        </Button>
      </div>
    );
  }

  if (!isMicrophoneAvailable) {
    return (
      <div className="flex items-center justify-center flex-col w-full max-w-xl">
        <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-4 flex items-center w-full">
          <AlertCircle className="text-red-400 mr-2 flex-shrink-0" />
          <p className="text-xs sm:text-sm text-red-700">
            Please allow microphone access to use speech recognition.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center flex-col w-full max-w-xl">
      <div className="flex flex-col items-center justify-center bg-primary rounded-2xl p-3 sm:p-5 my-6 sm:my-10 w-full">
        <div className="relative rounded-2xl w-full max-w-[280px] sm:max-w-[320px] md:max-w-[400px] h-[200px] sm:h-[250px] md:h-[310px] bg-[#062d49] flex items-center justify-center">
          {webcamOn ? (
            <Webcam
              mirrored={true}
              className="w-full h-full object-cover z-10 rounded-2xl"
            />
          ) : (
            <Image
              src={"/webcam.png"}
              width={80}
              height={80}
              alt="webcam"
              className="z-10"
            />
          )}
        </div>
      </div>
      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full justify-center">
        <Button
          variant="outline"
          onClick={SaveUserAnswer}
          className="mb-3 sm:mb-6 text-primary w-full sm:w-auto"
        >
          {listening ? (
            <h2 className="flex gap-2 text-red-600 items-center text-xs sm:text-sm">
              <StopCircle className="w-4 h-4 sm:w-5 sm:h-5" />
              Stop Recording
            </h2>
          ) : (
            <h2 className="flex gap-2 items-center text-xs sm:text-sm">
              <Mic className="w-4 h-4 sm:w-5 sm:h-5" />
              Record Answer
            </h2>
          )}
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            const newState = !webcamOn;
            setWebcamOn(newState);
            if (typeof window !== "undefined") {
              localStorage.setItem("zenterview-webcam-enabled", JSON.stringify(newState));
            }
          }}
          className="mb-3 sm:mb-6 text-primary w-full sm:w-auto"
        >
          {webcamOn ? (
            <span className="flex gap-2 items-center text-xs sm:text-sm">
              <VideoOff className="w-4 h-4 sm:w-5 sm:h-5" />
              Webcam Off
            </span>
          ) : (
            <span className="flex gap-2 items-center text-xs sm:text-sm">
              <Video className="w-4 h-4 sm:w-5 sm:h-5" />
              Webcam On
            </span>
          )}
        </Button>
      </div>
    </div>
  );
}

export default RecordAnswerSection;
