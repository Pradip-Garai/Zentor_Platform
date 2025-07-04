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
  const sortedAssessments = [...assessments].sort(
    (a, b) =>
      new Date(a.completedAt?.toDate()) - new Date(b.completedAt?.toDate())
  );

  const data = {
    labels: sortedAssessments.map((a) => {
      const date = a.completedAt?.toDate
        ? a.completedAt.toDate()
        : new Date(a.completedAt);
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
          const correctAnswers = a.correctAnswers || a.score || 0;
          const totalQuestions = a.totalQuestions || 0;
          return totalQuestions > 0
            ? Math.round((correctAnswers / totalQuestions) * 100)
            : 0;
        }),
        borderColor: "rgb(255, 255, 255)",
        backgroundColor: "rgba(255, 255, 255, 0.1)",
        borderWidth: 2,
        tension: 0.4,
        pointRadius: 0,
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

            const date = assessment.completedAt?.toDate
              ? assessment.completedAt.toDate()
              : new Date(assessment.completedAt);
            const dateStr = date.toLocaleString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
              hour: "numeric",
              minute: "numeric",
              hour12: true,
            });

            const correctAnswers =
              assessment.correctAnswers || assessment.score || 0;
            const totalQuestions = assessment.totalQuestions || 0;
            const percentage =
              totalQuestions > 0
                ? Math.round((correctAnswers / totalQuestions) * 100)
                : 0;

            return [
              dateStr,
              `Score: ${correctAnswers} out of ${totalQuestions} (${percentage}%)`,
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

          const assessmentData = [];
          querySnapshot.forEach((doc) => {
            const data = doc.data();
            console.log("Assessment data:", data);
            assessmentData.push({
              id: doc.id,
              ...data,
              score: data.score || data.finalScore || 0, // Handle different score field names
              completedAt: data.completedAt || data.timestamp || new Date(), // Handle different timestamp field names
              title: data.title || data.assessmentType || "Assessment", // Handle different title field names
            });
          });

          console.log("Processed assessment data:", assessmentData);
          setAssessments(assessmentData);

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
    if (assessments.length === 0) return 0;
    const totalScore = assessments.reduce(
      (sum, assessment) => sum + assessment.score,
      0
    );
    return Math.round(totalScore / assessments.length);
  };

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
            subtitle={`Across ${assessments.length} assessments`}
          />
          <StatsCard
            title="Questions Practiced"
            value={assessments.reduce(
              (sum, a) => sum + (a.totalQuestions || 0),
              0
            )}
            subtitle="Total questions"
          />
          <StatsCard
            title="Latest Score"
            value={`${assessments[0]?.score || 0}%`}
            subtitle="Most recent quiz"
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
