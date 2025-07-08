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

// Helper function to consistently calculate percentage scores throughout the dashboard
// This ensures we use the same formula everywhere
const calculatePercentageScore = (assessment) => {
  if (!assessment) return 0;

  // Extract and parse the correct answers and total questions
  const correctAnswers =
    parseInt(assessment.correctAnswers || assessment.correct) || 0;
  const totalQuestions = parseInt(assessment.totalQuestions) || 0;

  // Use the consistent formula for calculating percentage
  const percentageScore =
    totalQuestions > 0
      ? Math.round((correctAnswers / totalQuestions) * 100)
      : 0;

  return percentageScore;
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

  // IMPROVED: Better handling for single assessment visualization
  // Instead of creating a ghost data point, we'll use a different chart type or visual indicator
  if (sortedAssessments.length === 1) {
    console.log(
      "Only one assessment found - will use point visualization instead of line"
    );

    // We no longer create a fake duplicate assessment
    // The chart will handle single points appropriately with the updated options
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

          // FIXED: Always recalculate the percentage score for consistency
          // This ensures graph data matches our dashboard calculations

          // Use our helper function for consistent percentage calculation
          const percentageScore = calculatePercentageScore(a);

          const correctAnswers = parseInt(a.correctAnswers || a.correct) || 0;
          const totalQuestions = parseInt(a.totalQuestions) || 0;

          console.log(
            `📊 Graph data point: ${a.title} - ${correctAnswers}/${totalQuestions} = ${percentageScore}%`
          );

          // Always return our consistently calculated percentage
          return percentageScore;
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
    // ADDED: Better handling for single data points
    spanGaps: false,
    showLine: sortedAssessments.length > 1, // Only show line when we have multiple points
    elements: {
      point: {
        radius: sortedAssessments.length === 1 ? 8 : 4, // Larger point for single data point
        borderWidth: sortedAssessments.length === 1 ? 2 : 1,
      },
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

            // FIXED: Always recalculate the score percentage consistently
            // Use our helper function for consistent percentage calculation
            const percentageScore = calculatePercentageScore(assessment);

            const correctAnswers =
              parseInt(assessment.correctAnswers || assessment.correct) || 0;
            const totalQuestions = parseInt(assessment.totalQuestions) || 0;

            // Always show the detailed score breakdown for better clarity
            return [
              dateStr,
              `Score: ${correctAnswers} out of ${totalQuestions} (${percentageScore}%)`,
            ];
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
    // ADDED: Clean up any stale assessment data that might cause ghost data points
    const cleanupStaleData = () => {
      try {
        console.log(
          "🧹 Cleaning up potentially stale assessment data from localStorage"
        );

        // Search for all localStorage keys related to assessments
        const keysToCheck = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (
            key &&
            (key.includes("assessment") ||
              key.includes("quiz") ||
              key.includes("result") ||
              key.includes("progress") ||
              key.includes("zentor"))
          ) {
            keysToCheck.push(key);
          }
        }

        console.log(
          `Found ${keysToCheck.length} assessment-related items in localStorage`
        );

        // Check each key for staleness
        const now = new Date();
        keysToCheck.forEach((key) => {
          try {
            const value = localStorage.getItem(key);
            if (!value) return;

            const data = JSON.parse(value);
            // Check for timestamp or completedAt field
            const timestamp =
              data.timestamp || data.completedAt || data.date || 0;
            if (timestamp) {
              const itemDate = new Date(timestamp);
              // If older than 24 hours, remove it
              if (now - itemDate > 24 * 60 * 60 * 1000) {
                console.log(`🗑️ Removing stale item from localStorage: ${key}`);
                localStorage.removeItem(key);
              }
            } else {
              // If no timestamp found, better to remove it to prevent issues
              console.log(
                `🗑️ Removing item without timestamp from localStorage: ${key}`
              );
              localStorage.removeItem(key);
            }
          } catch (err) {
            // If can't parse the JSON, better to remove it
            console.warn(
              `Failed to process localStorage item ${key}, removing it:`,
              err
            );
            localStorage.removeItem(key);
          }
        });
      } catch (e) {
        console.error("Error cleaning up stale data:", e);
        // Not critical if this fails, continue with dashboard rendering
      }
    };

    cleanupStaleData();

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

          // IMPORTANT: Remove any potentially stale data from local storage that might cause ghost data points
          console.log(
            "🧹 Ensuring we're working with fresh Firestore data only"
          );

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
                correct: data.correct || data.correctAnswers,
                totalQuestions: data.totalQuestions,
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

            // FIXED: Always calculate the percentage score consistently based on correct answers and total questions
            // This ensures we display the correct percentage regardless of what's stored in the 'score' field
            const correctAnswers =
              parseInt(data.correctAnswers || data.correct) || 0;
            const totalQuestions = parseInt(data.totalQuestions) || 0;

            // Calculate percentage score correctly using our helper function
            // Create a temporary assessment object to use with our helper
            const tempAssessment = {
              correctAnswers,
              correct: correctAnswers, // Include both fields for compatibility
              totalQuestions,
            };
            const percentageScore = calculatePercentageScore(tempAssessment);

            console.log(
              `📊 Recalculated score for ${doc.id}: ${correctAnswers}/${totalQuestions} = ${percentageScore}%`
            );

            // Don't use data.score directly as it might be incorrect
            // Instead, always use our calculated percentage

            // Normalize the date using our utility function
            const normalizedDateStr = safeParseDateToString(
              data.completedAt || data.timestamp || new Date()
            );
            const normalizedDate = new Date(normalizedDateStr);

            // Validate that this is a real assessment with meaningful data
            // This prevents ghost data points from appearing in the dashboard
            if (!totalQuestions) {
              console.warn(
                `⚠️ Skipping document ${doc.id} because it has no questions`
              );
              return; // Skip this document
            }

            // Create a processed assessment object with normalized data
            // IMPORTANT: We're explicitly overriding the score property with our recalculated value
            const processedAssessment = {
              id: doc.id,
              // Selectively include properties from the original data that we need
              userId: data.userId,
              category: data.category || "unknown",
              title: data.title || data.assessmentType || "Assessment",
              assessmentType: data.assessmentType,
              attempts: data.attempts || 1,
              // Store normalized values for consistent calculations
              correctAnswers: correctAnswers,
              totalQuestions: totalQuestions,
              // IMPORTANT: This is the corrected score calculation
              score: percentageScore,
              rawScore: data.rawScore,
              // Normalized date information for consistent sorting and display
              completedAt: normalizedDateStr, // Store as ISO string for consistency
              completedAtDate: normalizedDate, // Store as Date object for easy comparison
              // Include any other essential fields but avoid spreading the entire data object
              // to prevent including any problematic or stale fields
            };

            console.log(`✅ Processed assessment ${doc.id}:`, {
              title: processedAssessment.title,
              correctAnswers,
              totalQuestions,
              score: percentageScore,
              completedAt: normalizedDateStr,
            });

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

          // Filter out any invalid assessments with missing critical fields
          // This ensures we only show valid data points in the dashboard
          const validAssessments = sortedData.filter((assessment) => {
            // Ensure assessment has the required fields for display and calculation
            const hasCorrectAnswers =
              (assessment.correctAnswers || assessment.correct) !== undefined;
            const hasTotalQuestions =
              assessment.totalQuestions !== undefined &&
              assessment.totalQuestions > 0;
            const hasTitle = !!assessment.title;
            const hasCompletedAt = !!assessment.completedAt;

            const isValid =
              hasCorrectAnswers &&
              hasTotalQuestions &&
              hasTitle &&
              hasCompletedAt;

            if (!isValid) {
              console.warn(
                `⚠️ Filtering out invalid assessment: ${
                  assessment.id || "unknown"
                }`,
                {
                  hasCorrectAnswers,
                  hasTotalQuestions,
                  hasTitle,
                  hasCompletedAt,
                  assessment,
                }
              );
            }

            return isValid;
          });

          if (validAssessments.length !== sortedData.length) {
            console.log(
              `Filtered out ${
                sortedData.length - validAssessments.length
              } invalid assessments`
            );
          }

          console.log("Final processed assessment data:", validAssessments);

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

          const duplicates = findDuplicates(validAssessments);
          if (duplicates.length > 0) {
            console.warn(
              "Found duplicates in final assessment data:",
              duplicates
            );
          } else {
            console.log("No duplicates found in final assessment data");
          }

          setAssessments(validAssessments);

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

  // We now use the global calculatePercentageScore function that was moved to the top level
  // This avoids the "ReferenceError: calculatePercentageScore is not defined" error

  const getScoreColor = (score) => {
    if (score >= 90) return "text-green-400";
    if (score >= 70) return "text-blue-400";
    if (score >= 50) return "text-yellow-400";
    return "text-red-400";
  };

  const calculateOverallScore = () => {
    if (!assessments || assessments.length === 0) return 0;

    // Calculate the average based on correct answers and total questions across all assessments
    let totalCorrectAnswers = 0;
    let totalQuestions = 0;

    assessments.forEach((assessment) => {
      // Parse values with parseInt to ensure numerical operations
      const correctAnswers =
        parseInt(assessment.correctAnswers || assessment.correct) || 0;
      const questions = parseInt(assessment.totalQuestions) || 0;

      // Only count assessments with valid questions
      if (questions > 0) {
        totalCorrectAnswers += correctAnswers;
        totalQuestions += questions;
      }
    });

    // Calculate overall percentage using the same formula as calculatePercentageScore
    const averageScore =
      totalQuestions > 0
        ? Math.round((totalCorrectAnswers / totalQuestions) * 100)
        : 0;

    console.log("Average score calculation:", {
      totalCorrectAnswers,
      totalQuestions,
      averageScore,
    });

    return averageScore;
  };

  // Get latest score
  const getLatestScore = () => {
    if (!assessments || assessments.length === 0) return 0;

    // Get the latest assessment (should be first in the sorted array)
    const latestAssessment = assessments[0];

    // Use our helper function for consistent percentage calculation
    const percentageScore = calculatePercentageScore(latestAssessment);

    console.log(
      `Latest score calculation: ${
        latestAssessment.correctAnswers || latestAssessment.correct || 0
      }/${latestAssessment.totalQuestions || 0} = ${percentageScore}%`
    );

    return percentageScore;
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

  // Log the final data being used for the dashboard rendering
  console.log("🚀 Final dashboard data ready for rendering:", {
    numberOfAssessments: assessments.length,
    latestScore: getLatestScore(),
    averageScore: calculateOverallScore(),
    totalQuestions: getTotalQuestions(),
    // Log the first assessment if available for debugging
    latestAssessment:
      assessments.length > 0
        ? {
            title: assessments[0].title,
            correctAnswers:
              assessments[0].correctAnswers || assessments[0].correct,
            totalQuestions: assessments[0].totalQuestions,
            calculatedScore: calculatePercentageScore(assessments[0]),
            storedScore: assessments[0].score,
            completedAt: assessments[0].completedAt,
          }
        : null,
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
