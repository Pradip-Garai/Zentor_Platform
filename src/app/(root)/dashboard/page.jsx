"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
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
import { TrendingUp, Users, Target, MessageSquare } from "lucide-react";
import Link from "next/link";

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
    if (dateInput && typeof dateInput.toDate === "function") {
      return dateInput.toDate().toISOString();
    }
    if (typeof dateInput === "string") {
      const parsedDate = new Date(dateInput);
      if (!isNaN(parsedDate.getTime())) {
        return parsedDate.toISOString();
      }
    }
    if (dateInput instanceof Date && !isNaN(dateInput)) {
      return dateInput.toISOString();
    }
    if (typeof dateInput === "number") {
      return new Date(dateInput).toISOString();
    }
    return new Date().toISOString();
  } catch (err) {
    console.warn("Error parsing date:", err, dateInput);
    return new Date().toISOString();
  }
};

const safeParseDate = (dateInput) => {
  try {
    return new Date(safeParseDateToString(dateInput));
  } catch (err) {
    console.warn("Error converting to Date object:", err);
    return new Date();
  }
};

const calculatePercentageScore = (assessment) => {
  if (!assessment) return 0;
  const correctAnswers =
    parseInt(assessment.correctAnswers || assessment.correct) || 0;
  const totalQuestions = parseInt(assessment.totalQuestions) || 0;
  const percentageScore =
    totalQuestions > 0
      ? Math.round((correctAnswers / totalQuestions) * 100)
      : 0;
  return percentageScore;
};

const fadeInUp = {
  initial: {
    opacity: 0,
    y: 20,
    scale: 0.95,
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 100,
      damping: 12,
      mass: 0.5,
    },
  },
  exit: {
    opacity: 0,
    y: 20,
    scale: 0.95,
    transition: {
      duration: 0.3,
    },
  },
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.3,
    },
  },
};

const cardVariants = {
  initial: {
    opacity: 0,
    y: 20,
    scale: 0.95,
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 100,
      damping: 12,
      mass: 0.5,
    },
  },
};

const StatsCard = ({ title, value, subtitle, icon: Icon, delay = 0 }) => (
  <motion.div
    variants={cardVariants}
    whileHover={{
      scale: 1.02,
      y: -5,
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 10,
      },
    }}
    className="relative overflow-hidden bg-gradient-to-br from-zinc-900 to-zinc-800 rounded-xl p-6 border border-zinc-800/50 transition-all duration-300 hover:shadow-lg hover:shadow-zinc-900/20 hover:border-zinc-700/50 group"
  >
    <div className="flex items-start justify-between">
      <div className="flex flex-col">
        <motion.p
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{
            type: "spring",
            stiffness: 100,
            damping: 12,
            delay: delay + 0.2,
          }}
          className="text-zinc-400 text-sm font-medium mb-1"
        >
          {title}
        </motion.p>
        <motion.p
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            type: "spring",
            stiffness: 100,
            damping: 10,
            delay: delay + 0.3,
          }}
          className="text-white text-3xl font-bold tracking-tight mb-2"
        >
          {value}
        </motion.p>
        <motion.p
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{
            type: "spring",
            stiffness: 100,
            damping: 12,
            delay: delay + 0.4,
          }}
          className="text-zinc-500 text-xs"
        >
          {subtitle}
        </motion.p>
      </div>
      {Icon && (
        <motion.div
          initial={{ opacity: 0, rotate: -30, scale: 0.5 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          transition={{
            type: "spring",
            stiffness: 200,
            damping: 15,
            delay: delay + 0.5,
          }}
          className="p-2 bg-zinc-800/50 rounded-lg group-hover:bg-zinc-700/50 transition-colors"
        >
          <Icon className="w-5 h-5 text-zinc-400 group-hover:text-white transition-colors" />
        </motion.div>
      )}
    </div>
    <motion.div
      initial={{ scaleX: 0 }}
      animate={{ scaleX: 1 }}
      transition={{ duration: 0.5, delay: delay + 0.6 }}
      className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-zinc-800 via-zinc-700 to-zinc-800 opacity-0 group-hover:opacity-100 origin-left"
    />
  </motion.div>
);

const PerformanceTrendGraph = ({ assessments }) => {
  if (!assessments || assessments.length === 0) {
    return (
      <div className="text-white text-center py-10">
        No assessment data available
      </div>
    );
  }

  const sortedAssessments = JSON.parse(JSON.stringify(assessments)).sort(
    (a, b) => {
      return safeParseDate(a.completedAt) - safeParseDate(b.completedAt);
    }
  );

  const data = {
    labels: sortedAssessments.map((a) => {
      const date = safeParseDate(a.completedAt);
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    }),
    datasets: [
      {
        fill: true,
        label: "Score",
        data: sortedAssessments.map((a) => calculatePercentageScore(a)),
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
      duration: 1000,
    },
    interaction: {
      mode: "index",
      intersect: false,
    },
    spanGaps: false,
    showLine: sortedAssessments.length > 1,
    elements: {
      point: {
        radius: sortedAssessments.length === 1 ? 8 : 4,
        borderWidth: sortedAssessments.length === 1 ? 2 : 1,
      },
      line: {
        tension: 0.4,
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
          family: "'Inter', sans-serif",
        },
        padding: {
          bottom: 30,
        },
      },
      tooltip: {
        backgroundColor: "rgba(17, 24, 39, 0.95)",
        titleFont: {
          size: 14,
          family: "'Inter', sans-serif",
        },
        bodyFont: {
          size: 13,
          family: "'Inter', sans-serif",
        },
        padding: 12,
        cornerRadius: 8,
        displayColors: false,
        callbacks: {
          label: (context) => {
            const assessment = sortedAssessments[context.dataIndex];
            if (!assessment) return "";

            const date = safeParseDate(assessment.completedAt);
            const dateStr = date.toLocaleString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
              hour: "numeric",
              minute: "numeric",
              hour12: true,
            });

            const percentageScore = calculatePercentageScore(assessment);
            const correctAnswers =
              parseInt(assessment.correctAnswers || assessment.correct) || 0;
            const totalQuestions = parseInt(assessment.totalQuestions) || 0;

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
            family: "'Inter', sans-serif",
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
          display: true,
          color: "rgba(75, 85, 99, 0.1)",
          drawBorder: false,
          drawTicks: true,
          tickLength: 4, // Reduced tick length
        },
        border: {
          display: false,
        },
        ticks: {
          color: "#9ca3af",
          font: {
            size: 11,
            family: "'Inter', sans-serif",
          },
          callback: function (value) {
            return value + "%";
          },
          stepSize: 20,
          autoSkip: false,
          min: 0,
          max: 100,
          padding: 6, // Reduced padding
        },
      },
    },
  };

  return (
    <Card className="bg-zinc-900/50 border border-zinc-800">
      <CardContent className="pt-6">
        <div className="h-[400px]">
          {" "}
          {/* Increased height */}
          <Line options={options} data={data} />
        </div>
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
    const cleanupStaleData = () => {
      try {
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

        const now = new Date();
        keysToCheck.forEach((key) => {
          try {
            const value = localStorage.getItem(key);
            if (!value) return;

            const data = JSON.parse(value);
            const timestamp =
              data.timestamp || data.completedAt || data.date || 0;
            if (timestamp) {
              const itemDate = new Date(timestamp);
              if (now - itemDate > 24 * 60 * 60 * 1000) {
                localStorage.removeItem(key);
              }
            } else {
              localStorage.removeItem(key);
            }
          } catch (err) {
            localStorage.removeItem(key);
          }
        });
      } catch (e) {
        console.error("Error cleaning up stale data:", e);
      }
    };

    cleanupStaleData();

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          setLoading(true);
          const assessmentsRef = collection(db, "assessmentResults");
          const q = query(
            assessmentsRef,
            where("userId", "==", user.uid),
            where("completed", "==", true)
          );

          const querySnapshot = await getDocs(q);
          const sortedDocs = querySnapshot.docs.sort((a, b) => {
            const dataA = a.data();
            const dataB = b.data();
            const dateA = safeParseDate(dataA.completedAt || dataA.timestamp);
            const dateB = safeParseDate(dataB.completedAt || dataB.timestamp);
            return dateB - dateA;
          });

          const assessmentData = [];
          sortedDocs.forEach((doc) => {
            const data = doc.data();
            const correctAnswers =
              parseInt(data.correctAnswers || data.correct) || 0;
            const totalQuestions = parseInt(data.totalQuestions) || 0;
            const percentageScore = calculatePercentageScore({
              correctAnswers,
              totalQuestions,
            });

            const normalizedDateStr = safeParseDateToString(
              data.completedAt || data.timestamp || new Date()
            );
            const normalizedDate = new Date(normalizedDateStr);

            if (!totalQuestions) return;

            const processedAssessment = {
              id: doc.id,
              userId: data.userId,
              category: data.category || "unknown",
              title: data.title || data.assessmentType || "Assessment",
              assessmentType: data.assessmentType,
              attempts: data.attempts || 1,
              correctAnswers: correctAnswers,
              totalQuestions: totalQuestions,
              score: percentageScore,
              rawScore: data.rawScore,
              completedAt: normalizedDateStr,
              completedAtDate: normalizedDate,
            };

            assessmentData.push(processedAssessment);
          });

          const sortedData = assessmentData.sort((a, b) => {
            return new Date(b.completedAt) - new Date(a.completedAt);
          });

          const validAssessments = sortedData.filter((assessment) => {
            const hasCorrectAnswers =
              (assessment.correctAnswers || assessment.correct) !== undefined;
            const hasTotalQuestions =
              assessment.totalQuestions !== undefined &&
              assessment.totalQuestions > 0;
            const hasTitle = !!assessment.title;
            const hasCompletedAt = !!assessment.completedAt;
            return (
              hasCorrectAnswers &&
              hasTotalQuestions &&
              hasTitle &&
              hasCompletedAt
            );
          });

          setAssessments(validAssessments);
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
        setLoading(false);
        router.push("/auth/login");
      }
    });

    return () => unsubscribe();
  }, [auth, router]);

  const calculateOverallScore = () => {
    if (!assessments || assessments.length === 0) return 0;
    let totalCorrectAnswers = 0;
    let totalQuestions = 0;

    assessments.forEach((assessment) => {
      const correctAnswers =
        parseInt(assessment.correctAnswers || assessment.correct) || 0;
      const questions = parseInt(assessment.totalQuestions) || 0;
      if (questions > 0) {
        totalCorrectAnswers += correctAnswers;
        totalQuestions += questions;
      }
    });

    const averageScore =
      totalQuestions > 0
        ? Math.round((totalCorrectAnswers / totalQuestions) * 100)
        : 0;

    return averageScore;
  };

  const getLatestScore = () => {
    if (!assessments || assessments.length === 0) return 0;
    const latestAssessment = assessments[0];
    const percentageScore = calculatePercentageScore(latestAssessment);
    return percentageScore;
  };

  const getTotalQuestions = () => {
    if (!assessments || assessments.length === 0) return 0;
    return assessments.reduce(
      (sum, a) => sum + (parseInt(a.totalQuestions) || 0),
      0
    );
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
    <motion.div
      initial="initial"
      animate="animate"
      exit="exit"
      variants={fadeInUp}
      className="min-h-screen mt-12 w-full bg-black/60"
    >
      <div className="max-w-[1200px] mx-auto px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            type: "spring",
            stiffness: 100,
            damping: 12,
            delay: 0.2,
          }}
          className="text-center mb-12"
        >
          <motion.h1
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              type: "spring",
              stiffness: 100,
              damping: 12,
            }}
            className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-zinc-200 to-zinc-400 mb-3"
          >
            Welcome to Dashboard
          </motion.h1>
          {userData && (
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                type: "spring",
                stiffness: 100,
                damping: 12,
                delay: 0.3,
              }}
              className="text-lg text-zinc-400 font-medium"
            >
              Hello, {userData.name}! Here's your learning progress
            </motion.p>
          )}
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12"
        >
          <StatsCard
            title="Average Score"
            value={`${calculateOverallScore()}%`}
            subtitle={`Across ${assessments.length} assessment${
              assessments.length !== 1 ? "s" : ""
            }`}
            icon={TrendingUp}
            delay={0.2}
          />
          <StatsCard
            title="Questions Practiced"
            value={getTotalQuestions()}
            subtitle="Total questions"
            icon={Target}
            delay={0.3}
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
            icon={Users}
            delay={0.4}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            type: "spring",
            stiffness: 100,
            damping: 12,
            delay: 0.5,
          }}
          className="mb-12 bg-gradient-to-br from-zinc-900 to-zinc-800/50 rounded-xl p-6 border border-zinc-800/50"
        >
          <div className="flex items-center justify-between mb-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                type: "spring",
                stiffness: 100,
                damping: 12,
                delay: 0.6,
              }}
            >
              <h3 className="text-zinc-200 text-lg font-semibold mb-1">
                Performance Trend
              </h3>
              <p className="text-sm text-zinc-400">
                Your quiz scores over time
              </p>
            </motion.div>
            {assessments.length > 0 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 100,
                  damping: 12,
                  delay: 0.7,
                }}
              >
                <Badge variant="outline" className="bg-zinc-800/50">
                  Last {assessments.length} assessments
                </Badge>
              </motion.div>
            )}
          </div>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              type: "spring",
              stiffness: 100,
              damping: 12,
              delay: 0.8,
            }}
            className="overflow-x-auto"
          >
            <div
              className="h-[480px] overflow-x-auto overflow-y-hidden" // Added overflow controls
              style={{
                minWidth: "100%",
                width: `${Math.max(100, assessments.length * 100)}px`,
              }}
            >
              <PerformanceTrendGraph assessments={assessments} />
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            type: "spring",
            stiffness: 100,
            damping: 12,
            delay: 0.9,
          }}
          className="flex justify-center"
        >
          <motion.div
            whileHover={{
              scale: 1.05,
              transition: {
                type: "spring",
                stiffness: 400,
                damping: 10,
              },
            }}
            whileTap={{
              scale: 0.95,
              transition: {
                type: "spring",
                stiffness: 400,
                damping: 10,
              },
            }}
          >
             {/* Feedback Section */}
                 <div className="mt-16 flex flex-col items-center justify-center w-full">
                   <div className="max-w-xl w-full bg-muted/30 rounded-lg p-6 flex flex-col items-center shadow-sm border border-border/30">
                     <h3 className="text-xl font-semibold mb-2 flex items-center gap-2">
                       <span role="img" aria-label="feedback">💬</span>
                       We value your feedback!
                     </h3>
                     <p className="text-center text-muted-foreground mb-4 text-sm">
                       Help us improve Zentor by sharing your thoughts, suggestions, or reporting any issues you faced while using the website.
                     </p>
                     <Button asChild className="w-full sm:w-auto">
                       <Link href="/contact">
                         Give Feedback
                       </Link>
                     </Button>
                   </div>
                 </div>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}

export default function Dashboard() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}
