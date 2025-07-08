"use client";

import { Button } from "@/components/ui/button";
import { collection, query, where, getDocs } from "firebase/firestore"; // Import necessary Firestore functions
import { db } from "@/lib/firebase"; // Assuming firebase config is here
import { Lightbulb, WebcamIcon } from "lucide-react";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import Webcam from "react-webcam";
import { useParams } from "next/navigation";

export default function Interview() {
  const Params = useParams();
  const [interviewData, setInterviewData] = useState(null);
  const [webCamEnabled, setWebCamEnabled] = useState(false);

  useEffect(() => {
    if (Params?.interviewId) {
      GetInterviewDetails();
    }
    // eslint-disable-next-line
  }, [Params]);

  const GetInterviewDetails = async () => {
    try {
      // Query Firestore to find the document where the 'mockId' field matches the interviewId from params
      const q = query(
        collection(db, "hrInterviews"), // Use the correct collection name
        where("mockId", "==", Params.interviewId)
      );
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        // Assuming mockId is unique, there should be only one document
        setInterviewData(querySnapshot.docs[0].data());
      } else {
        console.log("No such document with mockId:", Params.interviewId);
        // Handle case where interview data is not found, maybe redirect or show error
        setInterviewData(null); // Ensure state is clear if not found
      }
    } catch (error) {
      console.error("Error fetching interview details:", error);
      setInterviewData(null); // Clear state on error
      // Handle error, e.g., show a toast message
    }
  };

  return (
    <div className=" px-4 py-5 md:px-10 bg-black/80 h-screen">
      <h2 className="font-bold text-3xl mt-20 mb-4">Let's Get Started</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start min-h-[400px]">
        {/* Left Side */}
        <div className="flex flex-col gap-5">
          <div className="flex flex-col p-5 bg-card rounded-2xl border">
            <h2 className="text-lg">
              <strong>Job Role/Job Position: </strong>
              {interviewData?.jobPosition}
            </h2>
            <h2 className="text-lg">
              <strong>Job Description/Tech Stack: </strong>
              {interviewData?.jobDesc}
            </h2>
            <h2 className="text-lg">
              <strong>Years Of Experience: </strong>
              {interviewData?.jobExperience}
            </h2>
          </div>

          <div className="p-5 border rounded-2xl border-amber-300 bg-yellow-200">
            <h2 className="flex gap-2 items-center text-yellow-700 mb-2">
              <Lightbulb />
              <strong>Information</strong>
            </h2>
            <h2 className="text-yellow-700 text-sm leading-relaxed">
              Enable Video Web Cam and Microphone to start your AI Generated
              Mock Interview. It has 5 questions which you can answer, and at
              the end, you'll get a report based on your answers. <br />
              <strong>NOTE:</strong> We never record your video. You can disable
              webcam access anytime.<br />
              <span className="block mt-2 text-red-700 font-semibold">Your questions, answers, and feedback are <u>not stored</u>. Once you leave or refresh this page, your data will be lost.</span>
            </h2>
          </div>
        </div>

        {/* Right Side */}
        <div className="flex flex-col justify-start items-center w-full h-full">
          {webCamEnabled ? (
            <div className="overflow-hidden rounded-2xl w-full max-w-md">
              <Webcam
                onUserMedia={() => setWebCamEnabled(true)}
                onUserMediaError={() => setWebCamEnabled(false)}
                mirrored={true}
                className="w-full h-[300px] object-cover"
              />
            </div>
          ) : (
            <WebcamIcon className="w-full h-56 mb-6 p-10  bg-secondary border rounded-2xl" />
          )}

          <Button
            variant="outline"
            className="w-full "
            onClick={() => {
              setWebCamEnabled((prev) => {
                const newState = !prev;
                localStorage.setItem(
                  "zenterview-webcam-enabled",
                  JSON.stringify(newState)
                );
                return newState;
              });
            }}
          >
            {webCamEnabled ? "Disable Webcam & Mic" : "Enable Webcam & Mic"}
          </Button>
          {/* Start Button */}
          <div className="flex justify-end mt-4 md:col-span-2">
            <Link
              href={`/resource-arena/interview-placement-prep/hr-round-preparation/hr-interview-preperation/interview/${Params.interviewId}/start`}
            >
              <Button>Start Interview</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
