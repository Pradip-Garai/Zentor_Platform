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
import { db } from "@/lib/firebase";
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

  // Prevent hydration mismatch: render nothing until mounted
  if (!mounted) return null;

  const SaveUserAnswer = async () => {
    // Debug: log all relevant data before saving
    console.log("interviewData:", interviewData);
    console.log("user:", user);
    if (listening) {
      SpeechRecognition.stopListening();
      if (userAnswer?.length < 10) {
        toast("ERROR While Saving Your Answer , please Record Again!!");
        return;
      }
      const feedbackPrompt = `You are an AI interviewer analyzing a mock interview. Your task is to evaluate the candidate based on structured categories. Be thorough and detailed in your analysis. Don't be lenient with the candidate. If there are mistakes or areas for improvement, point them out.\n\nPlease score the candidate from 0 to 100 in the following areas. Do not add categories other than the ones provided:\n- Communication Skills: Clarity, articulation, structured responses.\n- Technical Knowledge: Understanding of key concepts for the role.\n- Problem-Solving: Ability to analyze problems and propose solutions.\n- Cultural & Role Fit: Alignment with company values and job role.\n- Confidence & Clarity: Confidence in responses, engagement, and clarity.\n\nQuestion: ${mockInterviewQuestion[activeQuestionIndex]?.question}\nUser Answer: ${userAnswer}\n\nRespond ONLY with a valid JSON object in this format:\n{\n  \"communicationSkills\": <score>,\n  \"technicalKnowledge\": <score>,\n  \"problemSolving\": <score>,\n  \"culturalRoleFit\": <score>,\n  \"confidenceClarity\": <score>,\n  \"feedback\": \"detailed feedback here\"\n}`;
      const result = await chatSession.sendMessage(feedbackPrompt);
      const MockJsonResp = (await result.response.text())
        .replace("```json", "")
        .replace("```", "");
      console.log("Raw AI response:", MockJsonResp);
      let feedbackJson;
      let feedback,
        communicationSkills,
        technicalKnowledge,
        problemSolving,
        culturalRoleFit,
        confidenceClarity;
      try {
        feedbackJson = JSON.parse(MockJsonResp);
        console.log("feedbackJson:", feedbackJson);
        if (
          feedbackJson.feedback &&
          typeof feedbackJson.communicationSkills === "number" &&
          typeof feedbackJson.technicalKnowledge === "number" &&
          typeof feedbackJson.problemSolving === "number" &&
          typeof feedbackJson.culturalRoleFit === "number" &&
          typeof feedbackJson.confidenceClarity === "number"
        ) {
          feedback = feedbackJson.feedback;
          communicationSkills = feedbackJson.communicationSkills;
          technicalKnowledge = feedbackJson.technicalKnowledge;
          problemSolving = feedbackJson.problemSolving;
          culturalRoleFit = feedbackJson.culturalRoleFit;
          confidenceClarity = feedbackJson.confidenceClarity;
        } else {
          toast("AI response missing required fields. Please try again.");
          return;
        }
      } catch (e) {
        // Try to extract JSON from the response if parsing fails
        const match = MockJsonResp.match(/\{[\s\S]*\}/);
        if (match) {
          try {
            feedbackJson = JSON.parse(match[0]);
            console.log("Extracted feedbackJson:", feedbackJson);
            if (
              feedbackJson.feedback &&
              typeof feedbackJson.communicationSkills === "number" &&
              typeof feedbackJson.technicalKnowledge === "number" &&
              typeof feedbackJson.problemSolving === "number" &&
              typeof feedbackJson.culturalRoleFit === "number" &&
              typeof feedbackJson.confidenceClarity === "number"
            ) {
              feedback = feedbackJson.feedback;
              communicationSkills = feedbackJson.communicationSkills;
              technicalKnowledge = feedbackJson.technicalKnowledge;
              problemSolving = feedbackJson.problemSolving;
              culturalRoleFit = feedbackJson.culturalRoleFit;
              confidenceClarity = feedbackJson.confidenceClarity;
            } else {
              toast("AI response missing required fields. Please try again.");
              return;
            }
          } catch (e2) {
            toast("Failed to parse feedback JSON after extraction");
            return;
          }
        } else {
          toast("Failed to parse feedback JSON");
          return;
        }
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
        await addDoc(collection(db, "hrInterviewFeedback"), {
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
      <div className="flex items-center justify-center flex-col">
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4 flex items-center">
          <AlertCircle className="text-yellow-400 mr-2" />
          <p className="text-sm text-yellow-700">
            Speech recognition is not supported in this browser. Please use
            Chrome, Edge, or another supported browser.
          </p>
        </div>
        <div className="flex flex-col items-center justify-center bg-primary rounded-2xl p-5 my-10">
          <div className="relative rounded-2xl w-[400px] h-[310px] bg-[#062d49] flex items-center justify-center">
            <Image
              src={"/webcam.png"}
              width={100}
              height={100}
              alt="webcam"
              className="z-10"
            />
          </div>
        </div>
        <Button variant="outline" disabled className="mb-6 text-primary">
          Browser Not Supported
        </Button>
      </div>
    );
  }

  if (!isMicrophoneAvailable) {
    return (
      <div className="flex items-center justify-center flex-col">
        <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-4 flex items-center">
          <AlertCircle className="text-red-400 mr-2" />
          <p className="text-sm text-red-700">
            Please allow microphone access to use speech recognition.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center flex-col">
      <div className="flex flex-col items-center justify-center bg-primary rounded-2xl p-5 my-10">
        <div className="relative rounded-2xl w-[400px] h-[310px] bg-[#062d49] flex items-center justify-center">
          {webcamOn ? (
            <Webcam
              mirrored={true}
              className="w-full h-full object-cover z-10 rounded-2xl"
            />
          ) : (
            <Image
              src={"/webcam.png"}
              width={100}
              height={100}
              alt="webcam"
              className="z-10"
            />
          )}
        </div>
      </div>
      <div className="flex gap-4">
        <Button
          variant="outline"
          onClick={SaveUserAnswer}
          className="mb-6 text-primary"
        >
          {listening ? (
            <h2 className="flex gap-2 text-red-600 items-center">
              <StopCircle />
              Stop Recording
            </h2>
          ) : (
            <h2 className="flex gap-2 items-center">
              <Mic />
              Record Answer
            </h2>
          )}
        </Button>
        <Button
          variant="outline"
          onClick={() => setWebcamOn((prev) => !prev)}
          className="mb-6 text-primary"
        >
          {webcamOn ? (
            <span className="flex gap-2 items-center">
              <VideoOff /> Webcam Off
            </span>
          ) : (
            <span className="flex gap-2 items-center">
              <Video /> Webcam On
            </span>
          )}
        </Button>
      </div>
    </div>
  );
}

export default RecordAnswerSection;
