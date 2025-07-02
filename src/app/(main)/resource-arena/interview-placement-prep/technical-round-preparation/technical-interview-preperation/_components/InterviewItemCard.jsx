import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { Trash2, Calendar, Briefcase, ArrowRight } from "lucide-react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { resourcesDb as db } from "@/lib/firebase";

function InterviewItemCard({ interview, onDelete }) {
  const router = useRouter();
  const [hasFeedback, setHasFeedback] = useState(false);

  useEffect(() => {
    // Check if there's any feedback for this interview
    const checkFeedback = async () => {
      try {
        const q = query(
          collection(db, "technicalInterviewFeedback"),
          where("mockIdRef", "==", interview?.mockId)
        );
        const querySnapshot = await getDocs(q);
        setHasFeedback(!querySnapshot.empty);
      } catch (error) {
        console.error("Error checking feedback:", error);
      }
    };

    if (interview?.mockId) {
      checkFeedback();
    }
  }, [interview?.mockId]);

  const handleStartInterview = () => {
    router.push(
      "/resource-arena/interview-placement-prep/technical-round-preparation/technical-interview-preperation/interview/" +
        interview?.mockId
    );
  };

  const handleViewFeedback = () => {
    router.push(
      "/resource-arena/interview-placement-prep/technical-round-preparation/technical-interview-preperation/interview/" +
        interview?.mockId +
        "/feedback"
    );
  };

  return (
    <div className="relative rounded-xl bg-card border border-gray-800 hover:border-primary transition-all duration-300 overflow-hidden group">
      {/* Card header with gradient */}
      <div className="bg-primary/20 px-4 py-3">
        <div className="flex justify-between items-center">
          <h2 className="font-bold text-lg text-white truncate max-w-[80%]">
            {interview?.jobPosition}
          </h2>

          {/* Delete Button */}
          <button
            className="p-1.5 rounded-full bg-red-500/10 text-red-400 hover:bg-red-500/30 hover:text-red-200 transition-all"
            onClick={(e) => {
              e.stopPropagation();
              onDelete && onDelete(interview);
            }}
            title="Delete Interview"
            aria-label="Delete Interview"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {/* Card body */}
      <div className="p-4">
        <div className="space-y-2 mb-4">
          <div className="flex items-center text-gray-400 gap-2">
            <Briefcase size={14} className="flex-shrink-0" />
            <span className="text-sm truncate">
              {interview?.jobExperience}{" "}
              {parseInt(interview?.jobExperience) === 1 ? "Year" : "Years"}{" "}
              Experience Required
            </span>
          </div>

          <div className="flex items-center text-gray-400 gap-2">
            <Calendar size={14} className="flex-shrink-0" />
            <span className="text-sm">Created: {interview?.createdAt}</span>
          </div>

          {interview?.jobDesc && (
            <p className="text-sm text-gray-500 line-clamp-2 mt-2">
              {interview?.jobDesc}
            </p>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex justify-between gap-3 mt-4">
          {hasFeedback ? (
            <Button
              size="sm"
              variant="outline"
              className="flex-1 border-primary/30 text-primary hover:bg-primary/10"
              onClick={handleViewFeedback}
            >
              View Feedback
            </Button>
          ) : (
            <Button
              size="sm"
              variant="outline"
              className="flex-1 border-gray-700/30 text-gray-500 cursor-not-allowed"
              disabled
            >
              No Feedback
            </Button>
          )}
        </div>
      </div>

      {/* Hover effect overlay */}
      <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity" />
    </div>
  );
}

export default InterviewItemCard;
