import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { CheckCircle2, Circle } from "lucide-react";

export function ProgressCard({ progress }) {
  const tasks = [
    { id: "resumeCreated", label: "Create Resume" },
    { id: "coverLetterGenerated", label: "Generate Cover Letter" },
    { id: "firstAssessmentCompleted", label: "Complete First Assessment" },
    { id: "communityPostCreated", label: "Post in Community" },
  ];

  const percentage =
    (tasks.filter((task) => progress[task.id]).length / tasks.length) * 100;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <span role="img" aria-label="progress">
            🎯
          </span>
          Your Progress
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-300">
                {percentage.toFixed(0)}% Complete
              </span>
              <span className="text-gray-300">
                {tasks.filter((task) => progress[task.id]).length}/
                {tasks.length} Tasks
              </span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2.5">
              <div
                className="bg-gradient-to-r from-blue-500 to-purple-500 h-2.5 rounded-full transition-all duration-500"
                style={{ width: `${percentage}%` }}
              ></div>
            </div>
          </div>

          {/* Task List */}
          <div className="space-y-3">
            {tasks.map((task) => (
              <div key={task.id} className="flex items-center gap-3">
                {progress[task.id] ? (
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                ) : (
                  <Circle className="h-5 w-5 text-gray-500" />
                )}
                <span
                  className={`text-sm ${
                    progress[task.id] ? "text-green-500" : "text-gray-300"
                  }`}
                >
                  {task.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
