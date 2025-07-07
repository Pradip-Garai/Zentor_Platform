"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import {
  doc,
  onSnapshot,
  collection,
  query,
  where,
  getDocs,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import ProtectedRoute from "@/components/protected-route";
import { LoadingScreen } from "@/components/ui/loading-screen";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend,
} from "chart.js";

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend
);

// Utility function to safely parse any date format
const safeParseDateToString = (dateInput) => {
  try {
    // Case 1: It's a Firestore Timestamp
    if (dateInput && typeof dateInput.toDate === "function") {
      return dateInput.toDate().toISOString();
    }

    // Case 2: It's an ISO string already
    if (typeof dateInput === "string") {
      const parsedDate = new Date(dateInput);
      if (!isNaN(parsedDate.getTime())) {
        return parsedDate.toISOString();
      }
    }

    // Case 3: It's a Date object
    if (dateInput instanceof Date && !isNaN(dateInput)) {
      return dateInput.toISOString();
    }

    // Case 4: It's a number (timestamp in ms)
    if (typeof dateInput === "number") {
      return new Date(dateInput).toISOString();
    }

    // Default fallback
    return new Date().toISOString();
  } catch (err) {
    console.warn("Error parsing date:", err, dateInput);
    return new Date().toISOString();
  }
};

// Utility function to safely parse any date format to a Date object
const safeParseDate = (dateInput) => {
  try {
    // Return a Date object from various possible input formats
    return new Date(safeParseDateToString(dateInput));
  } catch (err) {
    console.warn("Error converting to Date object:", err);
    return new Date();
  }
};

// Stats Card Component
const StatsCard = ({ title, value, subtitle }) => (
  <div className="bg-[#1a1a1a] rounded-lg p-4 border border-gray-800">
    <div className="flex flex-col">
      <p className="text-gray-400 text-sm mb-1">{title}</p>
      <p className="text-white text-2xl font-bold">{value}</p>
      <p className="text-gray-600 text-xs mt-1">{subtitle}</p>
    </div>
  </div>
);

// Performance Trend Graph Component
const PerformanceTrendGraph = ({ assessments }) => {
  console.log("Assessments passed to graph:", assessments);

  if (!assessments || assessments.length === 0) {
    console.log("No assessments to display in graph");
    return (
      <div className="text-white text-center py-10">
        No assessment data available
      </div>
    );
  }

  // Create a hard copy of the assessments to avoid mutation issues
  const sortedAssessments = JSON.parse(JSON.stringify(assessments)).sort(
    (a, b) => {
      // Debug the dates being compared
      console.log("Comparing dates in graph component:", {
        a: a.completedAt,
        b: b.completedAt,
      });

      // Use our utility function for consistent date parsing
      return safeParseDate(a.completedAt) - safeParseDate(b.completedAt);
    }
  );

  // Special handling for single assessment to make it visible in the chart
  if (sortedAssessments.length === 1) {
    console.log(
      "Only one assessment found, duplicating it to make a visible line"
    );

    // Create a duplicate entry with a slightly earlier date to form a line
    const singleAssessment = sortedAssessments[0];
    const duplicateAssessment = { ...singleAssessment };

    // Set the duplicate's date to 1 day earlier
    const earlierDate = safeParseDate(singleAssessment.completedAt);
    earlierDate.setDate(earlierDate.getDate() - 1);
    duplicateAssessment.completedAt = earlierDate.toISOString();

    // Add the duplicate to create a line instead of just a point
    sortedAssessments.push(duplicateAssessment);
  }

  console.log("Sorted assessments for graph:", sortedAssessments);

  const data = {
    labels: sortedAssessments.map((a) => {
      // Use our utility function for consistent date parsing
      const date = safeParseDate(a.completedAt);
      console.log("Formatting date for label:", a.completedAt, "to", date);

      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    }),
    datasets: [
      {
        fill: true,
        label: "Score",
        data: sortedAssessments.map((a) => {
          console.log("Preparing score data point for:", a.title, a);

          // If score is already a percentage, use it directly
          if (a.score >= 0 && a.score <= 100) {
            return a.score;
          }
          // Otherwise calculate from correctAnswers and totalQuestions
          const correctAnswers = a.correctAnswers || a.correct || 0;
          const totalQuestions = a.totalQuestions || 0;
          const calculatedScore =
            totalQuestions > 0
              ? Math.round((correctAnswers / totalQuestions) * 100)
              : 0;

          console.log(
            `Calculated score: ${correctAnswers}/${totalQuestions} = ${calculatedScore}%`
          );
          return calculatedScore;
        }),
        borderColor: "rgb(255, 255, 255)",
        backgroundColor: "rgba(255, 255, 255, 0.1)",
        borderWidth: 2,
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: "rgb(255, 255, 255)",
        pointBorderColor: "rgb(255, 255, 255)",
        pointHoverRadius: 6,
        pointHoverBackgroundColor: "rgb(255, 255, 255)",
        pointHoverBorderColor: "rgb(255, 255, 255)",
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 0, // Disable animations for smoother scrolling
    },
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: "Performance Trend",
        color: "#9ca3af",
        font: {
          size: 16,
          weight: "normal",
        },
        padding: {
          bottom: 30,
        },
      },
      tooltip: {
        backgroundColor: "#1f2937",
        titleFont: {
          size: 14,
        },
        bodyFont: {
          size: 13,
        },
        padding: 12,
        displayColors: false,
        callbacks: {
          label: (context) => {
            const assessment = sortedAssessments[context.dataIndex];
            if (!assessment) return "";

            // Use our utility function for date parsing
            const date = safeParseDate(assessment.completedAt);

            const dateStr = date.toLocaleString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
              hour: "numeric",
              minute: "numeric",
              hour12: true,
            });

            // Get the score (which is already a percentage)
            const score = assessment.score || 0;

            // If we have detailed question info, show it
            if (assessment.correctAnswers && assessment.totalQuestions) {
              return [
                dateStr,
                `Score: ${assessment.correctAnswers} out of ${assessment.totalQuestions} (${score}%)`,
              ];
            }

            // Otherwise just show the percentage
            return [dateStr, `Score: ${score}%`];
          },
        },
      },
    },
    scales: {
      x: {
        grid: {
          display: true,
          color: "rgba(75, 85, 99, 0.1)",
          drawBorder: false,
        },
        ticks: {
          color: "#9ca3af",
          font: {
            size: 11,
          },
        },
        border: {
          display: false,
        },
      },
      y: {
        min: 0,
        max: 100,
        beginAtZero: true,
        grid: {
          color: "rgba(75, 85, 99, 0.1)",
          drawBorder: false,
          drawTicks: true,
        },
        border: {
          display: false,
        },
        ticks: {
          color: "#9ca3af",
          font: {
            size: 11,
          },
          stepSize: 20,
          padding: 8,
          maxTicksLimit: 6,
          callback: (value) => `${value}%`,
        },
      },
    },
  };

  return (
    <Card className="bg-zinc-900/50 border border-zinc-800">
      <CardContent className="pt-6">
        <Line options={options} data={data} />
      </CardContent>
    </Card>
  );
};

function DashboardContent() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [assessments, setAssessments] = useState([]);
  const [userData, setUserData] = useState(null);
  const router = useRouter();
  const auth = getAuth();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          setLoading(true);
          console.log("Fetching assessments for user:", user.uid);

          // Set up real-time listener for assessment results
          const assessmentsRef = collection(db, "assessmentResults");
          const q = query(
            assessmentsRef,
            where("userId", "==", user.uid),
            where("completed", "==", true) // Only get completed assessments
          );

          const querySnapshot = await getDocs(q);
          console.log("Found", querySnapshot.size, "assessments");

          // Debug: Log raw data from Firestore to inspect structure
          console.log(
            "Raw assessment documents:",
            querySnapshot.docs.map((doc) => {
              const data = doc.data();
              return {
                id: doc.id,
                hasDetailsField: "details" in data, // Check if details field exists
                fields: Object.keys(data).sort(), // Show all fields
                ...doc.data(),
              };
            })
          );

          // Create a map to store unique assessments by title/category/type
          const uniqueAssessmentsMap = new Map();

          // First, sort all documents by completedAt date (newest first)
          const sortedDocs = querySnapshot.docs.sort((a, b) => {
            const dataA = a.data();
            const dataB = b.data();

            // Use our utility function to get consistent date objects
            const dateA = safeParseDate(dataA.completedAt || dataA.timestamp);
            const dateB = safeParseDate(dataB.completedAt || dataB.timestamp);

            return dateB - dateA; // newest first
          });

          console.log(
            "Sorted documents by date:",
            sortedDocs.map((doc) => {
              const data = doc.data();
              return {
                id: doc.id,
                completedAt: data.completedAt,
                title: data.title || data.assessmentType,
              };
            })
          );

          // Process each document in date order (newest first)
          sortedDocs.forEach((doc) => {
            const data = doc.data();
            console.log("Processing assessment data:", data);

            // Check and warn if details field is present (it should never be)
            if ("details" in data) {
              console.error(
                `WARNING: Found 'details' field in assessment document ${doc.id} - this should not happen!`
              );
            }

            // Get score either directly or calculate from answers
            let finalScore;
            if (typeof data.score === "number" && !isNaN(data.score)) {
              // Use direct score if available
              finalScore = data.score;
            } else {
              // Calculate from correct answers and total questions
              const correctAnswers =
                parseInt(data.correctAnswers || data.correct) || 0;
              const totalQuestions = parseInt(data.totalQuestions) || 0;
              finalScore =
                totalQuestions > 0
                  ? Math.round((correctAnswers / totalQuestions) * 100)
                  : 0;
            }

            console.log(`Calculated score for assessment ${doc.id}:`, {
              correctAnswers: data.correctAnswers || data.correct,
              totalQuestions: data.totalQuestions,
              finalScore,
            });

            // Normalize the date using our utility function
            const normalizedDateStr = safeParseDateToString(
              data.completedAt || data.timestamp || new Date()
            );
            const normalizedDate = new Date(normalizedDateStr);

            // Create a processed assessment object with normalized data
            const processedAssessment = {
              id: doc.id,
              ...data,
              correctAnswers:
                parseInt(data.correctAnswers || data.correct) || 0,
              totalQuestions: parseInt(data.totalQuestions) || 0,
              score: finalScore,
              completedAt: normalizedDateStr, // Store as ISO string for consistency
              completedAtDate: normalizedDate, // Store as Date object for easy comparison
              title: data.title || data.assessmentType || "Assessment",
            };

            // Create a unique key for each assessment type
            const uniqueKey = `${data.category || "unknown"}-${
              data.title || data.assessmentType || "unknown"
            }`;
            console.log("Assessment unique key:", uniqueKey);

            // Since we're processing newest first, only add if not already present
            if (!uniqueAssessmentsMap.has(uniqueKey)) {
              console.log("Adding assessment to map:", uniqueKey);
              uniqueAssessmentsMap.set(uniqueKey, processedAssessment);
            } else {
              console.log(
                "Skipping duplicate assessment:",
                uniqueKey,
                "because a newer one exists"
              );
            }
          });

          // Convert map values to array
          const assessmentData = Array.from(uniqueAssessmentsMap.values());

          // Sort assessments by date before setting state (using the normalized dates)
          // The assessments should already be in order, but this ensures consistent sorting
          const sortedData = assessmentData.sort((a, b) => {
            // Use the normalized date fields we created
            return new Date(b.completedAt) - new Date(a.completedAt);
          });

          console.log("Final processed assessment data:", sortedData);

          // Debug function to find duplicates by title/category
          const findDuplicates = (assessments) => {
            const seen = new Map();
            const duplicates = [];

            assessments.forEach((assessment) => {
              const key = `${assessment.category}-${assessment.title}`;

              if (seen.has(key)) {
                duplicates.push({
                  key,
                  first: seen.get(key),
                  duplicate: assessment,
                });
              } else {
                seen.set(key, assessment);
              }
            });

            return duplicates;
          };

          const duplicates = findDuplicates(sortedData);
          if (duplicates.length > 0) {
            console.warn(
              "Found duplicates in final assessment data:",
              duplicates
            );
          } else {
            console.log("No duplicates found in final assessment data");
          }

          setAssessments(sortedData);

          // Set user data
          setUserData({
            name: user.displayName || user.email?.split("@")[0] || "User",
            email: user.email,
            photoURL: user.photoURL,
          });
          setLoading(false);
        } catch (error) {
          console.error("Error fetching assessment data:", error);
          setError("Failed to load assessment data. Error: " + error.message);
          setLoading(false);
        }
      } else {
        console.log("No authenticated user, redirecting to login");
        setLoading(false);
        router.push("/auth/login");
      }
    });

    return () => unsubscribe();
  }, [auth, router]);

  const getScoreColor = (score) => {
    if (score >= 90) return "text-green-400";
    if (score >= 70) return "text-blue-400";
    if (score >= 50) return "text-yellow-400";
    return "text-red-400";
  };

  const calculateOverallScore = () => {
    if (!assessments || assessments.length === 0) return 0;

    // Filter out any invalid scores
    const validScores = assessments
      .map((a) => a.score)
      .filter((score) => typeof score === "number" && !isNaN(score));

    if (validScores.length === 0) return 0;

    // Calculate average
    const total = validScores.reduce((sum, score) => sum + score, 0);
    const average = Math.round(total / validScores.length);

    console.log("Average score calculation:", {
      totalScore: total,
      numberAssessments: validScores.length,
      average: average,
    });

    return average;
  };

  // Get latest assessment score
  const getLatestScore = () => {
    if (!assessments || assessments.length === 0) return 0;
    const latestAssessment = assessments[0]; // Already sorted in the useEffect
    return latestAssessment.score || 0;
  };

  // Calculate total questions
  const getTotalQuestions = () => {
    if (!assessments || assessments.length === 0) return 0;
    return assessments.reduce(
      (sum, a) => sum + (parseInt(a.totalQuestions) || 0),
      0
    );
  };

  // Sort assessments by completedAt date for latest score
  const sortedAssessments = [...assessments].sort((a, b) => {
    // Use our utility function for consistent date parsing
    return safeParseDate(b.completedAt) - safeParseDate(a.completedAt); // Sort descending (newest first)
  });

  if (loading) {
    return <LoadingScreen message="Loading your dashboard..." />;
  }

  if (error) {
    return (
      <div className="container max-w-7xl mx-auto px-4 md:px-8 py-12">
        <Alert variant="destructive">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="min-h-screen mt-12 w-full bg-black/60">
      <div className="max-w-[1200px] mx-auto px-6 py-8">
        {/* Header Section */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            Welcome to Dashboard
          </h1>
          {userData && <p className="text-lg text-gray-400">{userData.name}</p>}
        </div>

        {/* Stats Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatsCard
            title="Average Score"
            value={`${calculateOverallScore()}%`}
            subtitle={`Across ${assessments.length} assessment${
              assessments.length !== 1 ? "s" : ""
            }`}
          />
          <StatsCard
            title="Questions Practiced"
            value={getTotalQuestions()}
            subtitle="Total questions"
          />
          <StatsCard
            title="Latest Score"
            value={`${getLatestScore()}%`}
            subtitle={
              assessments[0]
                ? `From ${safeParseDate(
                    assessments[0].completedAt
                  ).toLocaleDateString()}`
                : "No assessments yet"
            }
          />
        </div>

        {/* Performance Trend Graph */}
        <div className="mb-8 bg-[#1a1a1a] rounded-lg p-6 border border-gray-800">
          <h3 className="text-gray-400 mb-2 text-sm">Performance Trend</h3>
          <p className="text-xs text-gray-600 mb-4">
            Your quiz scores over time
          </p>
          <div className="overflow-x-auto">
            <div
              className="h-[300px]"
              style={{
                minWidth: "100%",
                width: `${Math.max(100, assessments.length * 100)}px`,
              }}
            >
              <PerformanceTrendGraph assessments={assessments} />
            </div>
          </div>
        </div>

        {/* Contact Support Button */}
        <div className="flex justify-center">
          <Button
            variant="outline"
            onClick={() => router.push("/contact")}
            size="lg"
          >
            Contact Support
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}
