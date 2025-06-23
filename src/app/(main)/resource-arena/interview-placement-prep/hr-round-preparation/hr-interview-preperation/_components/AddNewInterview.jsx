"use client";
import React, { useState } from "react";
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
import { chatSession } from "../../../../../../api/generate-technical-interview/route";
import { Loader, Loader2, LoaderCircle } from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, addDoc } from "firebase/firestore";
import { v4 as uuidv4 } from "uuid";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

function AddNewInterview() {
  const [openDialog, setOpenDialog] = useState(false);
  const [jobPosition, setJobPosition] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [jobExperience, setJobExperience] = useState("");
  const [numQuestions, setNumQuestions] = useState(""); // No default
  const [loading, setLoading] = useState(false);
  const [jsonResponse, setJsonResponse] = useState([]);
  const router = useRouter();
  const { user } = useAuth();

  const onSubmit = async (e) => {
    setLoading(true);
    e.preventDefault();
    console.log(jobDescription, jobExperience, jobPosition);

    // Updated prompt for HR interview preparation
    const prompt = `You are an HR interviewer conducting an HR round interview for a ${jobPosition} position. Create ${numQuestions} HR round interview questions based on the following job description and experience level:\n\nJob Description: ${jobDescription}\n\nRequired Experience: ${jobExperience}\n\nProvide the response in the following JSON format:\n{\n  "interviewQuestions": [\n    {\n      "question": "question text",\n      "expectedAnswer": "brief expected answer or key points"\n    }\n  ]\n}`;

    const result = await chatSession.sendMessage(prompt);
    const MockJsonResp = result.response
      .text()
      .replace("```json", "")
      .replace("```", "");
    console.log(JSON.parse(MockJsonResp));
    setJsonResponse(MockJsonResp);
    if (MockJsonResp) {
      const newMockId = uuidv4();
      const docRef = await addDoc(collection(db, "hrInterviews"), {
        mockId: newMockId,
        jsonMockResp: MockJsonResp,
        jobPosition: jobPosition,
        jobDesc: jobDescription,
        jobExperience: jobExperience,
        createdBy: user?.email,
        createdAt: new Date().toLocaleDateString("en-GB"),
      });
      console.log("inserted ID ", docRef.id);
      if (docRef) {
        setOpenDialog(false);
        // Redirect to HR interview page
        router.push(
          "/resource-arena/interview-placement-prep/hr-round-preparation/hr-interview-preperation/interview/" +
            newMockId
        );
      }
    }
    setLoading(false);
  };

  return (
    <div>
      <div
        className="bg-card border p-10 rounded-2xl  hover:border-primary  hover:shadow-md cursor-pointer transition-all "
        onClick={() => setOpenDialog(true)}
      >
        <h2 className="font-bold text-center text-white ">+ Add New</h2>
      </div>
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="!max-w-2xl" showCloseButton={true}>
          <DialogHeader>
            {/* Updated dialog title and description for HR interview */}
            <DialogTitle>Tell us more about your HR Interview</DialogTitle>
            <DialogDescription asChild>
              <div>
                <div className="mb-7 text-sm text-muted-foreground">
                  Add details about the job position, a brief job description,
                  and required years of experience for the HR interview round.
                </div>
                <form onSubmit={onSubmit}>
                  <div className="space-y-4">
                    <div>
                      <label className="block mb-2">Job Role/Position</label>
                      <Input
                        placeholder="e.g. HR Manager"
                        required
                        onChange={(e) => setJobPosition(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block mb-2">
                        Job Description (Brief)
                      </label>
                      <Textarea
                        placeholder="e.g. Responsible for recruitment, employee engagement, etc."
                        required
                        onChange={(e) => setJobDescription(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block mb-2">Years Of Experience</label>
                      <Input
                        placeholder="e.g. 3"
                        type="number"
                        min="0"
                        required
                        onChange={(e) => setJobExperience(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block mb-2">
                        Number Of HR Questions
                      </label>
                      <Input
                        placeholder="e.g. 5"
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
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={loading}>
                      {loading ? (
                        <>
                          <Loader2 className="animate-spin" />
                          Generating HR Questions...
                        </>
                      ) : (
                        "Start HR Interview"
                      )}
                    </Button>
                  </div>
                </form>
              </div>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default AddNewInterview;
