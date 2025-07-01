import React, { useState } from "react";
import PersonalDetail from "./forms/PersonalDetail";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, Home } from "lucide-react";
import Summery from "./forms/Summery";
import Experience from "./forms/Experience";
import Education from "./forms/Education";
import Skills from "./forms/Skills";
import Projects from "./forms/Projects";
import Achievements from "./forms/Achievements"; // Import the Achievements component
import Certifications from "./forms/Certifications"; // Import the Certifications component
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { ResumeInfoContext } from "@/context/ResumeInfoContext";
import { getFirestore, doc, updateDoc } from "firebase/firestore";
import { toast } from "sonner";

function FormSection() {
  const [activeFormIndex, setActiveFormIndex] = useState(1);
  const [enableNext, setEnableNext] = useState(true);
  const params = useParams();
  const resumeId = params?.resumeId;
  const router = useRouter();
  const { resumeInfo } = React.useContext(ResumeInfoContext);

  // Save all resumeInfo to Firestore before navigating to preview
  const saveAllAndPreview = async () => {
    if (!resumeId) return;
    const db = getFirestore();
    try {
      await updateDoc(doc(db, "resumes", resumeId), resumeInfo);
      toast.success("All resume data saved!");
      router.push(
        `/resource-arena/resume-cover-tools/resume-builder/my-resume/${resumeId}/view`
      );
    } catch (error) {
      toast.error("Failed to save all data before preview.");
      console.error("Error saving all resume data:", error);
    }
  };

  // Handle navigation to view page - adjust index since Projects is added
  React.useEffect(() => {
    // Navigate to view page when activeFormIndex reaches 9 (after Certifications)
    if (activeFormIndex === 9 && resumeId) {
      saveAllAndPreview();
    }
    // eslint-disable-next-line
  }, [activeFormIndex, resumeId]);

  return (
    <div>
      <div className="flex justify-between items-center">
        <div className="flex gap-5">
          <Link href="/dashboard">
            <Button>
              <Home />
            </Button>
          </Link>
        </div>
        <div className="flex gap-2">
          {activeFormIndex > 1 && (
            <Button
              size="sm"
              onClick={() => setActiveFormIndex(activeFormIndex - 1)}
            >
              {" "}
              <ArrowLeft />{" "}
            </Button>
          )}
          <Button
            disabled={!enableNext}
            className="flex gap-2"
            size="sm"
            onClick={() => setActiveFormIndex(activeFormIndex + 1)}
          >
            {" "}
            {activeFormIndex === 8 ? "Preview" : "Next"}{" "}
            {/* Change button text for the last step (now Certifications) */}
            <ArrowRight />{" "}
          </Button>
        </div>
      </div>
      {/* Render form components based on activeFormIndex */}
      {activeFormIndex == 1 ? (
        <PersonalDetail enabledNext={(v) => setEnableNext(v)} />
      ) : activeFormIndex == 2 ? (
        <Summery enabledNext={(v) => setEnableNext(v)} />
      ) : activeFormIndex == 3 ? (
        <Experience enabledNext={(v) => setEnableNext(v)} />
      ) : activeFormIndex == 4 ? (
        <Education enabledNext={(v) => setEnableNext(v)} />
      ) : activeFormIndex == 5 ? (
        <Skills enabledNext={(v) => setEnableNext(v)} />
      ) : activeFormIndex == 6 ? (
        <Projects enabledNext={(v) => setEnableNext(v)} />
      ) : activeFormIndex == 7 ? (
        <Achievements enabledNext={(v) => setEnableNext(v)} />
      ) : activeFormIndex == 8 ? (
        <Certifications enabledNext={(v) => setEnableNext(v)} />
      ) : null}
    </div>
  );
}

export default FormSection;
