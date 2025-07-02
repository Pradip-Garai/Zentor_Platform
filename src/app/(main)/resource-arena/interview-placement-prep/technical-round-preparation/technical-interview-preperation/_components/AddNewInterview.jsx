"use client";
import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
// import { chatSession } from "./../../../../../../api/generate-technical-interview/route";
import { Loader, Loader2, LoaderCircle } from "lucide-react";
import { resourcesDb as db } from "@/lib/firebase";
import { collection, addDoc } from "firebase/firestore";
import { v4 as uuidv4 } from "uuid";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { LoadingScreen } from "@/components/ui/loading-screen";
import { MultiStepLoader } from "@/components/ui/multi-step-loader";

function AddNewInterview() {
  const [openDialog, setOpenDialog] = useState(false);
  const [jobPosition, setJobPosition] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [jobExperience, setJobExperience] = useState("");
  const [numQuestions, setNumQuestions] = useState(""); // No default
  const [loading, setLoading] = useState(false);
  const [jsonResponse, setJsonResponse] = useState([]);
  const [currentLoadingStep, setCurrentLoadingStep] = useState(0);
  const [redirecting, setRedirecting] = useState(false);
  const router = useRouter();
  const { user } = useAuth();

  // Define loading steps for multi-step loader
  const interviewLoadingSteps = [
    { text: "Analyzing job position and requirements..." },
    { text: "Preparing interview questions based on tech stack..." },
    { text: "Tailoring questions to experience level..." },
    { text: "Generating detailed answers for assessment..." },
    { text: "Finalizing your personalized interview session..." },
  ];
  
  // Handle ESC key to cancel operation
  useEffect(() => {
    const handleEsc = (event) => {
      if (event.key === 'Escape' && loading) {
        setLoading(false);
        if (redirecting) {
          setRedirecting(false);
        }
      }
    };
    window.addEventListener('keydown', handleEsc);
    
    return () => {
      window.removeEventListener('keydown', handleEsc);
    };
  }, [loading, redirecting]);

  const onSubmit = async (e) => {
    e.preventDefault();
    console.log(jobDescription, jobExperience, jobPosition);
    
    // Close the dialog first, then start loading
    setOpenDialog(false);
    // Small delay to allow dialog to close before showing loader
    setTimeout(() => {
      setLoading(true);
    }, 300);

    const prompt = `You are a technical interviewer conducting an interview for a ${jobPosition} position. Create ${numQuestions} technical interview questions based on the following job description and experience level:\n\nJob Description: ${jobDescription}\n\nRequired Experience: ${jobExperience}\n\nProvide the response in the following JSON format:\n{\n  \"interviewQuestions\": [\n    {\n      \"question\": \"question text\",\n      \"expectedAnswer\": \"brief expected answer or key points\"\n    }\n  ]\n}`;

    // Call the API route using fetch
    try {
      const response = await fetch("/api/generate-technical-interview", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          topic: `${jobPosition} ${jobDescription} ${jobExperience}`,
          numQuestions: parseInt(numQuestions, 10) || 5
        }),
      });
      if (!response.ok) {
        throw new Error("Failed to generate interview questions");
      }
      const data = await response.json();
      const questions = data.questions || [];
      setJsonResponse(questions);
      if (questions.length > 0) {
        const newMockId = uuidv4();
        const docRef = await addDoc(collection(db, "resource"), {
          type: "interview",
          mockId: newMockId,
          jsonMockResp: JSON.stringify(questions),
          jobPosition: jobPosition,
          jobDesc: jobDescription,
          jobExperience: jobExperience,
          createdBy: user?.email,
          createdAt: new Date().toLocaleDateString("en-GB"),
        });
        console.log("inserted ID ", docRef.id);
        if (docRef) {
          // Show redirecting state
          setRedirecting(true);
          // Use absolute path for redirect
          router.push(
            "/resource-arena/interview-placement-prep/technical-round-preparation/technical-interview-preperation/interview/" +
              newMockId
          );
        }
      }
    } catch (err) {
      console.error(err);
      alert("Failed to generate interview questions. Please try again.");
      setLoading(false);
      // Allow reopening dialog on error
      setTimeout(() => {
        setOpenDialog(true);
      }, 500);
    }
  };

  return (
    <div>
      <div
        className="bg-card border p-10 rounded-2xl  hover:border-primary  hover:shadow-md cursor-pointer transition-all "
        onClick={() => setOpenDialog(true)}
      >
        <h2 className="font-bold text-center text-white ">+ Add New</h2>
      </div>
      <Dialog open={openDialog && !loading} onOpenChange={(open) => !loading && setOpenDialog(open)}>
        <DialogContent className="!max-w-2xl" showCloseButton={!loading}>
          <DialogHeader>
            <DialogTitle>Tell us more about your job Interviwing</DialogTitle>
            <DialogDescription asChild>
              <div>
                <div className="mb-7 text-sm text-muted-foreground">
                  Add Details about your job position, job description and years
                  of experience
                </div>
                <form onSubmit={onSubmit}>
                  <div className="space-y-4">
                    <div>
                      <label className="block mb-2">
                        Job Role/Job Position
                      </label>
                      <Input
                        placeholder="eg. Full Stack Developer"
                        required
                        onChange={(e) => setJobPosition(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block mb-2">
                        Job Description/ Tech Stack (In Short)
                      </label>
                      <Textarea
                        placeholder="eg. React, Angular, Nodejs, MySql"
                        required
                        onChange={(e) => setJobDescription(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block mb-2">Years Of Experience</label>
                      <Input
                        placeholder="eg. 5"
                        type="number"
                        min="0"
                        required
                        onChange={(e) => setJobExperience(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block mb-2">Number Of Questions</label>
                      <Input
                        placeholder="eg. 5"
                        type="number"
                        min="1"
                        value={numQuestions}
                        onChange={(e) => setNumQuestions(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div className="flex gap-6 justify-end mt-5">
                    <Button
                      variant="ghost"
                      onClick={() => setOpenDialog(false)}
                      type="button"
                      disabled={loading}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={loading}>
                      {loading ? (
                        <>
                          <Loader2 className="animate-spin mr-2" />
                          Generating...
                        </>
                      ) : (
                        "Start Interview"
                      )}
                    </Button>
                  </div>
                </form>
              </div>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>

      {/* Multi-step loader for interview generation */}
      {loading && !redirecting && (
        <MultiStepLoader
          loadingStates={interviewLoadingSteps}
          loading={true}
          duration={2000}
          loop={false}
        />
      )}

      {/* Loading screen for redirect */}
      {redirecting && <LoadingScreen message="Preparing your interview session..." />}
    </div>
  );
}

export default AddNewInterview;
