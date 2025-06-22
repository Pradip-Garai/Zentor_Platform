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
      const feedbackPrompt =
        "Question:" +
        mockInterviewQuestion[activeQuestionIndex]?.question +
        ", User Answer" +
        userAnswer +
        ",Depends on question user answer for given interview questions " +
        "please give us rating for answer out of 10 and feedback as area of improvement if any " +
        "in just 3 to 5 lines to improve, in JSON format with rating field and feedback field. IMPORTANT: Respond ONLY with a valid JSON object with 'rating' and 'feedback' fields, no extra text or explanation.";
      const result = await chatSession.sendMessage(feedbackPrompt);
      const MockJsonResp = (await result.response.text())
        .replace("```json", "")
        .replace("```", "");
      console.log("Raw AI response:", MockJsonResp);
      let feedbackJson;
      let feedback, rating;
      try {
        feedbackJson = JSON.parse(MockJsonResp);
        console.log("feedbackJson:", feedbackJson);
        // Support both direct and nested (interviewQuestions) structure
        if (feedbackJson.feedback && feedbackJson.rating !== undefined) {
          feedback = feedbackJson.feedback;
          rating = feedbackJson.rating;
        } else if (
          feedbackJson.interviewQuestions &&
          Array.isArray(feedbackJson.interviewQuestions) &&
          feedbackJson.interviewQuestions[0] &&
          feedbackJson.interviewQuestions[0].feedback &&
          feedbackJson.interviewQuestions[0].rating !== undefined
        ) {
          feedback = feedbackJson.interviewQuestions[0].feedback;
          rating = feedbackJson.interviewQuestions[0].rating;
        } else {
          toast("AI response missing feedback or rating. Please try again.");
          return;
        }
      } catch (e) {
        // Try to extract JSON from the response if parsing fails
        const match = MockJsonResp.match(/\{[\s\S]*\}/);
        if (match) {
          try {
            feedbackJson = JSON.parse(match[0]);
            console.log("Extracted feedbackJson:", feedbackJson);
            if (feedbackJson.feedback && feedbackJson.rating !== undefined) {
              feedback = feedbackJson.feedback;
              rating = feedbackJson.rating;
            } else if (
              feedbackJson.interviewQuestions &&
              Array.isArray(feedbackJson.interviewQuestions) &&
              feedbackJson.interviewQuestions[0] &&
              feedbackJson.interviewQuestions[0].feedback &&
              feedbackJson.interviewQuestions[0].rating !== undefined
            ) {
              feedback = feedbackJson.interviewQuestions[0].feedback;
              rating = feedbackJson.interviewQuestions[0].rating;
            } else {
              toast(
                "AI response missing feedback or rating. Please try again."
              );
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
        await addDoc(collection(db, "UserAnswer"), {
          mockIdRef: interviewData?.mockId,
          question: mockInterviewQuestion[activeQuestionIndex]?.question,
          correctAns: mockInterviewQuestion[activeQuestionIndex]?.answer,
          userAns: userAnswer,
          feedback,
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
