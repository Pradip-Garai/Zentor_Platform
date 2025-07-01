"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  ChevronRight,
  Award,
  BookOpen,
  Clock,
  Check,
  CheckCircle2,
  Circle,
} from "lucide-react";
import Link from "next/link";
import { updateUserProgress, recordUserActivity } from "@/lib/dashboard";
import { getAuth } from "firebase/auth";
import { toast } from "sonner";

export function LearningProgress({
  topics = [],
  learningProgress,
  learningPath = [],
}) {
  const [activeTab, setActiveTab] = useState("topics");
  const [completedTopics, setCompletedTopics] = useState(new Set());
  const [progressData, setProgressData] = useState({
    totalCourses: 0,
    completedCourses: 0,
    inProgressCourses: 0,
    averageProgress: 0,
    recentCourses: [],
  });

  // Ensure we have valid data or empty defaults
  const safeProgress = learningProgress || progressData;

  // Ensure learningPath is always an array
  const safeLearningPath = Array.isArray(learningPath) ? learningPath : [];

  // Process learning progress data on mount and when it changes
  useEffect(() => {
    if (learningProgress) {
      try {
        // Ensure we have the correct data structure
        const safeProgressData =
          typeof learningProgress === "object" && learningProgress !== null
            ? learningProgress
            : {
                totalCourses: 0,
                completedCourses: 0,
                inProgressCourses: 0,
                averageProgress: 0,
                recentCourses: [],
              };

        // Handle both formats:
        // 1. Object with properties (new format)
        // 2. Array of course objects (legacy format)
        if (Array.isArray(safeProgressData)) {
          setProgressData({
            totalCourses: safeProgressData.length,
            completedCourses: safeProgressData.filter(
              (course) => course.completed
            ).length,
            inProgressCourses: safeProgressData.filter(
              (course) =>
                !course.completed &&
                (course.progress || course.progressPercentage) > 0
            ).length,
            averageProgress:
              safeProgressData.length > 0
                ? Math.round(
                    safeProgressData.reduce(
                      (sum, course) =>
                        sum +
                        (course.progress || course.progressPercentage || 0),
                      0
                    ) / safeProgressData.length
                  )
                : 0,
            recentCourses: safeProgressData.slice(0, 3),
          });
        } else {
          // Ensure recentCourses is properly formatted
          const recentCourses = Array.isArray(safeProgressData.recentCourses)
            ? safeProgressData.recentCourses
            : [];

          setProgressData({
            ...safeProgressData,
            recentCourses,
          });
        }
      } catch (error) {
        console.error("Error processing learning progress data:", error);
        // Fallback to empty state
        setProgressData({
          totalCourses: 0,
          completedCourses: 0,
          inProgressCourses: 0,
          averageProgress: 0,
          recentCourses: [],
        });
      }
    }
  }, [learningProgress]);

  // Load completed topics from both props and localStorage
  useEffect(() => {
    try {
      // First check if we have topics from props (from Firebase)
      if (Array.isArray(topics) && topics.length > 0) {
        // If topics are provided with completion status
        const topicsWithStatus = topics.filter(
          (topic) =>
            typeof topic === "object" && topic !== null && "completed" in topic
        );

        if (topicsWithStatus.length > 0) {
          // Use completion status from props
          const completedFromProps = new Set(
            topicsWithStatus
              .filter((topic) => topic.completed)
              .map((topic) => topic.label || topic.id)
          );

          setCompletedTopics(completedFromProps);
          return;
        }
      }

      // Fallback to localStorage if no props data
      const savedTopics = JSON.parse(localStorage.getItem("completedTopics"));
      if (savedTopics && Array.isArray(savedTopics)) {
        setCompletedTopics(new Set(savedTopics));
      }
    } catch (error) {
      console.error("Error loading saved topics:", error);
    }
  }, [topics]);

  const toggleTopic = async (topic) => {
    const isCompleting = !completedTopics.has(topic);

    // Don't allow toggling assessment status directly
    if (topic === "First Assessment Completed") {
      toast({
        title: "Action not allowed",
        description:
          "Assessment completion status is automatically updated when you complete an assessment.",
        variant: "destructive",
        duration: 5000,
      });
      return;
    }

    // Update local state first for faster UI response
    setCompletedTopics((prev) => {
      const newSet = new Set(prev);
      if (isCompleting) {
        newSet.add(topic);
      } else {
        newSet.delete(topic);
      }
      return newSet;
    });

    // Try to update in Firebase if possible
    try {
      const auth = getAuth();
      const user = auth.currentUser;

      if (user) {
        // Map topic text to Firebase field names
        const topicFieldMap = {
          "Resume Created": "resumeCreated",
          "Cover Letter Generated": "coverLetterGenerated",
          "First Assessment Completed": "firstAssessmentCompleted", // This won't be manually updated
          "Profile Completed": "profileCompleted",
          "Joined Community": "joinedCommunity",
        };

        const fieldName = topicFieldMap[topic];

        if (fieldName) {
          // Update progress in Firebase
          await updateUserProgress(user.uid, {
            [fieldName]: isCompleting,
          });

          // Record the activity
          const actionText = isCompleting
            ? `Completed: ${topic}`
            : `Marked incomplete: ${topic}`;

          await recordUserActivity(user.uid, actionText);

          // Show toast notification
          toast({
            title: isCompleting ? "Progress updated" : "Progress changed",
            description: actionText,
            duration: 3000,
          });
        }
      }
    } catch (error) {
      console.error("Error updating progress in Firebase:", error);
      // Revert local state if Firebase update fails
      setCompletedTopics((prev) => {
        const newSet = new Set(prev);
        if (isCompleting) {
          newSet.delete(topic);
        } else {
          newSet.add(topic);
        }
        return newSet;
      });

      toast({
        title: "Error",
        description: "Failed to update progress. Please try again.",
        variant: "destructive",
        duration: 3000,
      });
    }
  };

  const progress = topics ? (completedTopics.size / topics.length) * 100 : 0;

  // Process learning path to ensure each item has required properties
  const processedLearningPath = safeLearningPath.map((item) => {
    // If item is an object but missing required properties, add defaults
    if (typeof item === "object" && item !== null) {
      return {
        id: item.id || `item-${Math.random().toString(36).substr(2, 9)}`,
        title: item.title || "Complete this step",
        description: item.description || "No description available",
        status: item.status || "pending",
        ...item, // Keep other properties
      };
    }
    // If item is not an object, create a default item
    return {
      id: `item-${Math.random().toString(36).substr(2, 9)}`,
      title: typeof item === "string" ? item : "Complete this step",
      description: "No description available",
      status: "pending",
    };
  });

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <span role="img" aria-label="progress">
            📚
          </span>{" "}
          Learning Journey
        </CardTitle>
        <CardDescription>Track your progress and learning path</CardDescription>
        <div className="flex gap-2 mt-2">
          <Button
            variant={activeTab === "topics" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveTab("topics")}
          >
            Topics
          </Button>
          <Button
            variant={activeTab === "path" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveTab("path")}
          >
            Learning Path
          </Button>
          {learningProgress && (
            <Button
              variant={activeTab === "progress" ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveTab("progress")}
            >
              Courses
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {activeTab === "topics" && topics && (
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
                  <span>{topic}</span>
                </Button>
              ))}
            </div>
          </div>
        )}

        {activeTab === "path" && (
          <div className="space-y-4">
            {processedLearningPath.length === 0 ? (
              <div className="text-center py-6">
                <Award className="h-12 w-12 mx-auto text-yellow-400 mb-2" />
                <p className="text-lg font-medium text-white">
                  Congratulations!
                </p>
                <p className="text-gray-400">
                  You've completed all the recommended steps!
                </p>
                <Button variant="outline" className="mt-4">
                  Explore More Courses
                </Button>
              </div>
            ) : (
              <div>
                <div className="mb-4">
                  <p className="text-sm text-gray-400">
                    Follow these recommended steps to advance your career:
                  </p>
                </div>
                <ul className="space-y-3">
                  {processedLearningPath.map((item, index) => (
                    <li key={item.id} className="relative">
                      <div
                        className={`p-3 rounded-lg border ${
                          item.status === "completed"
                            ? "border-green-500 bg-green-500/10"
                            : item.status === "recommended"
                            ? "border-blue-500 bg-blue-500/10"
                            : "border-gray-700 bg-gray-800/50"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`mt-1 p-1.5 rounded-full ${
                              item.status === "completed"
                                ? "bg-green-500 text-white"
                                : item.status === "recommended"
                                ? "bg-blue-500 text-white"
                                : "bg-gray-700 text-gray-300"
                            }`}
                          >
                            {item.status === "completed" ? (
                              <Check className="h-4 w-4" />
                            ) : (
                              <span className="text-xs font-bold">
                                {index + 1}
                              </span>
                            )}
                          </div>
                          <div className="flex-1">
                            <h3 className="text-sm font-medium text-white">
                              {item.title}
                            </h3>
                            <p className="text-xs text-gray-400 mt-1">
                              {item.description}
                            </p>
                          </div>
                          <Link href={`/${item.id}`}>
                            <Button size="sm" variant="ghost" className="mt-1">
                              <ChevronRight className="h-4 w-4" />
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {activeTab === "progress" && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2 mb-4">
              <div className="flex flex-col items-center justify-center p-3 bg-gray-800 rounded-lg">
                <BookOpen className="h-5 w-5 text-blue-400 mb-1" />
                <span className="text-xs text-gray-400">Total Courses</span>
                <span className="font-bold text-white">
                  {progressData.totalCourses || 0}
                </span>
              </div>
              <div className="flex flex-col items-center justify-center p-3 bg-gray-800 rounded-lg">
                <Check className="h-5 w-5 text-green-400 mb-1" />
                <span className="text-xs text-gray-400">Completed</span>
                <span className="font-bold text-white">
                  {progressData.completedCourses || 0}
                </span>
              </div>
              <div className="flex flex-col items-center justify-center p-3 bg-gray-800 rounded-lg">
                <Clock className="h-5 w-5 text-yellow-400 mb-1" />
                <span className="text-xs text-gray-400">In Progress</span>
                <span className="font-bold text-white">
                  {progressData.inProgressCourses || 0}
                </span>
              </div>
            </div>

            <div className="mb-4">
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium text-blue-400">
                  Overall Progress
                </span>
                <span className="text-sm font-medium text-blue-400">
                  {progressData.averageProgress || 0}%
                </span>
              </div>
              <Progress
                value={progressData.averageProgress || 0}
                className="h-2"
              />
            </div>

            {progressData.recentCourses &&
            progressData.recentCourses.length > 0 ? (
              <div>
                <h3 className="text-sm font-medium text-white mb-2">
                  Recent Courses
                </h3>
                <ul className="space-y-2">
                  {progressData.recentCourses.map((course, idx) => (
                    <li key={idx} className="p-2 bg-gray-800/50 rounded-lg">
                      <div className="flex justify-between mb-1">
                        <span className="text-xs font-medium text-white">
                          {course.title || course.courseId || "Unnamed Course"}
                        </span>
                        <span className="text-xs text-gray-400">
                          {course.completed
                            ? "Completed"
                            : `${
                                course.progress ||
                                course.progressPercentage ||
                                0
                              }%`}
                        </span>
                      </div>
                      <Progress
                        value={
                          course.progress || course.progressPercentage || 0
                        }
                        className="h-1.5"
                      />
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-gray-400 text-sm">No courses in progress</p>
                <Button variant="outline" size="sm" className="mt-2">
                  Browse Courses
                </Button>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
