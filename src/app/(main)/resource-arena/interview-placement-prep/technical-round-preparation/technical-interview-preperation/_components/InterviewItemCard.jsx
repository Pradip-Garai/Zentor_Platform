import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import React from "react";
import { Trash2 } from "lucide-react";

function InterviewItemCard({ interview, onDelete }) {
  const router = useRouter();

  const onStart = () => {
    router.push(
      "/resource-arena/interview-placement-prep/technical-round-preparation/technical-interview-preperation/interview/" +
        interview?.mockId
    );
  };

  const OnFeedbackPress = () => {
    router.push(
      "/resource-arena/interview-placement-prep/technical-round-preparation/technical-interview-preperation/interview/" +
        interview?.mockId +
        "/feedback"
    );
  };

  return (
    <div className="relative rounded-2xl shadow-md p-3 border my-5 hover:shadow-primary/25 hover:border-primary transition-all">
      {/* Delete Icon */}
      <button
        className="absolute top-2 right-2 text-red-500 hover:text-red-700"
        onClick={() => onDelete && onDelete(interview)}
        title="Delete Interview"
      >
        <Trash2 size={20} />
      </button>
      <h2 className="font-bold text-primary">{interview?.jobPosition}</h2>
      <h2 className="font-medium text-gray-600 text-md">
        {interview?.jobExperience} Years of Experience
      </h2>
      <h2 className="font-medium text-gray-400 text-md">
        Created At: {interview?.createdAt}
      </h2>
      <div className="flex justify-between mt-5 gap-5">
        <Button
          size="sm"
          variant="outline"
          className="w-[47%]"
          onClick={OnFeedbackPress}
        >
          Feedback
        </Button>
        <Button size="sm" className="w-[47%]" onClick={onStart}>
          Start
        </Button>
      </div>
    </div>
  );
}

export default InterviewItemCard;
