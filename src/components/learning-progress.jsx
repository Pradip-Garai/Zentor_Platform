"use client";

import { useState } from "react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Circle } from "lucide-react";

export function LearningProgress({ topics }) {
  const [completedTopics, setCompletedTopics] = useState(new Set());

  const toggleTopic = (topic) => {
    const newCompleted = new Set(completedTopics);
    if (newCompleted.has(topic)) {
      newCompleted.delete(topic);
    } else {
      newCompleted.add(topic);
    }
    setCompletedTopics(newCompleted);
    // You can save this to localStorage or your backend
    localStorage.setItem('completedTopics', JSON.stringify([...newCompleted]));
  };

  const progress = (completedTopics.size / topics.length) * 100;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span>Progress</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>
      
      <div className="space-y-2">
        {topics.map((topic, index) => (
          <Button
            key={index}
            variant="ghost"
            className="w-full justify-start gap-2"
            onClick={() => toggleTopic(topic)}
          >
            {completedTopics.has(topic) ? (
              <CheckCircle2 className="h-4 w-4 text-green-500" />
            ) : (
              <Circle className="h-4 w-4" />
            )}
            {topic}
          </Button>
        ))}
      </div>
    </div>
  );
}
