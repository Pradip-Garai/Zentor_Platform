"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  BriefcaseIcon,
  LineChart,
  TrendingUp,
  TrendingDown,
  Brain,
  ZoomIn,
  RefreshCw,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { motion } from "framer-motion";
import { DotBackground } from "@/components/ui/DotBackground";
import { FadeInContent } from "@/components/ui/animation-elements";
import { cn } from "@/lib/utils";

const IndustryInsightView = ({ insights = {}, onRefresh, isRefreshing }) => {
  // Ensure insights has a default value if null or undefined
  const safeInsights = insights || {};

  // Provide default values for properties that might be missing
  const defaultSalaryRanges = [
    { role: "Junior Developer", min: 50000, max: 80000, median: 65000 },
    { role: "Mid-level Developer", min: 70000, max: 110000, median: 90000 },
    { role: "Senior Developer", min: 100000, max: 160000, median: 130000 },
  ];

  // Transform salary data for the chart with fallbacks for missing data
  const salaryData = (safeInsights.salaryRanges || defaultSalaryRanges).map(
    (range) => ({
      name: range.role || "Unnamed Role",
      min: (range.min || 0) / 1000,
      max: (range.max || 0) / 1000,
      median: (range.median || 0) / 1000,
    })
  );

  const getDemandLevelColor = (level) => {
    switch (level.toLowerCase()) {
      case "high":
        return "bg-green-500";
      case "medium":
        return "bg-yellow-500";
      case "low":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  const getMarketOutlookInfo = (outlook) => {
    switch (outlook.toLowerCase()) {
      case "positive":
        return { icon: TrendingUp, color: "text-green-500" };
      case "neutral":
        return { icon: LineChart, color: "text-yellow-500" };
      case "negative":
        return { icon: TrendingDown, color: "text-red-500" };
      default:
        return { icon: LineChart, color: "text-gray-500" };
    }
  };

  const OutlookIcon = getMarketOutlookInfo(
    insights?.marketOutlook || "neutral"
  ).icon;
  const outlookColor = getMarketOutlookInfo(
    insights?.marketOutlook || "neutral"
  ).color;

  // Try to parse dates if they exist, otherwise use current date
  let lastUpdatedDate;
  let nextUpdateDistance;

  try {
    const lastUpdated = safeInsights.lastUpdated
      ? new Date(safeInsights.lastUpdated)
      : new Date();
    const nextUpdate = safeInsights.nextUpdate
      ? new Date(safeInsights.nextUpdate)
      : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    // Only format if dates are valid
    if (!isNaN(lastUpdated.getTime()) && !isNaN(nextUpdate.getTime())) {
      lastUpdatedDate = format(lastUpdated, "dd/MM/yyyy");
      nextUpdateDistance = formatDistanceToNow(nextUpdate, { addSuffix: true });
    } else {
      throw new Error("Invalid date");
    }
  } catch (error) {
    console.warn("Error parsing dates:", error);
    // Fallback to current date
    const currentDate = new Date();
    const nextMonthDate = new Date();
    nextMonthDate.setMonth(nextMonthDate.getMonth() + 1);

    lastUpdatedDate = format(currentDate, "dd/MM/yyyy");
    nextUpdateDistance = formatDistanceToNow(nextMonthDate, {
      addSuffix: true,
    });
  }

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { duration: 0.5 } },
  };

  return (
    <div className="relative min-h-screen py-8 px-4 sm:px-6 overflow-hidden">
      <DotBackground className="opacity-50" />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-10">
          <h1 className="bg-gradient-to-b from-gray-400 via-gray-200 to-gray-600 text-4xl sm:text-5xl font-extrabold tracking-tighter text-transparent bg-clip-text pb-2">
            Industry Insights
          </h1>{" "}
          <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto mt-4">
            Discover real-time market data, salary trends, and in-demand skills
            to accelerate your career growth
          </p>
          <div className="flex items-center justify-center gap-2 mt-4">
            <Badge variant="outline">Last updated: {lastUpdatedDate}</Badge>
            <Button
              variant="ghost"
              size="sm"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="h-8"
            >
              <RefreshCw
                className={cn("h-4 w-4 mr-2", isRefreshing && "animate-spin")}
              />
              {isRefreshing ? "Refreshing..." : "Refresh data"}
            </Button>
          </div>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="space-y-8"
        >
          {/* Stats Cards */}
          <motion.div
            variants={itemVariants}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            <motion.div
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
              className="group"
            >
              <Card className="overflow-hidden border-2 border-transparent transition-all duration-300 group-hover:border-gray-300 group-hover:shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Market Outlook
                  </CardTitle>
                  <OutlookIcon
                    className={`h-4 w-4 ${outlookColor} group-hover:scale-125 transition-all`}
                  />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {safeInsights.marketOutlook || "Neutral"}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Next update {nextUpdateDistance}
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
              className="group"
            >
              <Card className="overflow-hidden border-2 border-transparent transition-all duration-300 group-hover:border-gray-300 group-hover:shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Industry Growth
                  </CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground group-hover:scale-125 transition-all group-hover:text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {(safeInsights.growthRate || 0).toFixed(1)}%
                  </div>
                  <Progress
                    value={safeInsights.growthRate || 0}
                    className="mt-2 h-2 bg-gray-200 dark:bg-gray-700"
                  />
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
              className="group"
            >
              <Card className="overflow-hidden border-2 border-transparent transition-all duration-300 group-hover:border-gray-300 group-hover:shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Demand Level
                  </CardTitle>
                  <BriefcaseIcon className="h-4 w-4 text-muted-foreground group-hover:scale-125 transition-all" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {safeInsights.demandLevel || "Medium"}
                  </div>
                  <div
                    className={`h-2 w-full rounded-full mt-2 ${getDemandLevelColor(
                      safeInsights.demandLevel || "medium"
                    )}`}
                  />
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
              className="group"
            >
              <Card className="overflow-hidden border-2 border-transparent transition-all duration-300 group-hover:border-gray-300 group-hover:shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Top Skills
                  </CardTitle>
                  <Brain className="h-4 w-4 text-muted-foreground group-hover:scale-125 transition-all group-hover:text-blue-500" />
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-1">
                    {(
                      safeInsights.topSkills || [
                        "JavaScript",
                        "React",
                        "Node.js",
                      ]
                    ).map((skill) => (
                      <Badge
                        key={skill}
                        variant="secondary"
                        className="transition-all hover:bg-primary hover:text-primary-foreground cursor-pointer"
                      >
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>

          {/* Salary Chart */}
          <FadeInContent delay={0.3}>
            <Card className="border-2 border-transparent hover:border-gray-300 transition-all duration-300 hover:shadow-lg">
              <CardHeader>
                <CardTitle className="bg-gradient-to-r from-gray-400 to-gray-600 text-transparent bg-clip-text text-2xl">
                  Salary Ranges by Role
                </CardTitle>
                <CardDescription>
                  Displaying minimum, median, and maximum salaries (in
                  thousands)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[400px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={salaryData}
                      className="[&_.recharts-layer]:transition-opacity [&_.recharts-layer]:duration-300 [&_path]:hover:opacity-70"
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="rgba(149, 149, 149, 0.2)"
                      />
                      <XAxis dataKey="name" stroke="currentColor" />
                      <YAxis stroke="currentColor" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--background)",
                          borderColor: "var(--border)",
                          borderRadius: "0.5rem",
                          boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
                        }}
                        content={({ active, payload, label }) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className="bg-background border rounded-lg p-3 shadow-xl">
                                <p className="font-medium text-base mb-2 border-b pb-2">
                                  {label}
                                </p>
                                {payload.map((item) => (
                                  <div
                                    key={item.name}
                                    className="flex justify-between text-sm py-1"
                                  >
                                    <span
                                      className={cn(
                                        "font-medium",
                                        item.name === "min" && "text-slate-500",
                                        item.name === "median" &&
                                          "text-slate-700",
                                        item.name === "max" && "text-slate-900"
                                      )}
                                    >
                                      {item.name === "min" && "Min:"}
                                      {item.name === "median" && "Median:"}
                                      {item.name === "max" && "Max:"}
                                    </span>
                                    <span className="font-bold">
                                      ${item.value}K
                                    </span>
                                  </div>
                                ))}
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Bar
                        dataKey="min"
                        fill="rgba(148, 163, 184, 0.8)"
                        radius={[5, 5, 0, 0]}
                        name="Min Salary (K)"
                        className="hover:opacity-80 transition-opacity"
                      />
                      <Bar
                        dataKey="median"
                        fill="rgba(100, 116, 139, 0.8)"
                        radius={[5, 5, 0, 0]}
                        name="Median Salary (K)"
                        className="hover:opacity-80 transition-opacity"
                      />
                      <Bar
                        dataKey="max"
                        fill="rgba(71, 85, 105, 0.8)"
                        radius={[5, 5, 0, 0]}
                        name="Max Salary (K)"
                        className="hover:opacity-80 transition-opacity"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </FadeInContent>

          {/* Industry Trends and Recommended Skills */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FadeInContent delay={0.4}>
              <motion.div
                whileHover={{ scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <Card className="h-full border-2 border-transparent hover:border-gray-300 transition-all duration-300 hover:shadow-lg">
                  <CardHeader>
                    <CardTitle className="bg-gradient-to-r from-gray-400 to-gray-600 text-transparent bg-clip-text text-xl">
                      Key Industry Trends
                    </CardTitle>
                    <CardDescription>
                      Current trends shaping the industry
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-4">
                      {(
                        safeInsights.keyTrends || [
                          "AI integration across development workflows",
                          "Remote-first development teams",
                          "Microservices architecture adoption",
                        ]
                      ).map((trend, index) => (
                        <motion.li
                          key={index}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.5 + index * 0.1 }}
                          className="flex items-start space-x-3 group"
                        >
                          <div className="h-2 w-2 mt-2 rounded-full bg-primary flex-shrink-0 group-hover:scale-150 transition-all" />
                          <span className="text-sm sm:text-base">{trend}</span>
                        </motion.li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            </FadeInContent>

            <FadeInContent delay={0.5}>
              <motion.div
                whileHover={{ scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <Card className="h-full border-2 border-transparent hover:border-gray-300 transition-all duration-300 hover:shadow-lg">
                  <CardHeader>
                    <CardTitle className="bg-gradient-to-r from-gray-400 to-gray-600 text-transparent bg-clip-text text-xl">
                      Recommended Skills
                    </CardTitle>
                    <CardDescription>
                      Skills to develop for career growth
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {(
                        safeInsights.recommendedSkills || [
                          "React",
                          "TypeScript",
                          "Node.js",
                          "AWS",
                          "Docker",
                        ]
                      ).map((skill, index) => (
                        <motion.div
                          key={skill}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.5 + index * 0.05 }}
                        >
                          <Badge
                            variant="outline"
                            className="px-3 py-1 text-sm transition-all hover:bg-primary hover:text-primary-foreground cursor-pointer flex items-center gap-1"
                          >
                            <span>{skill}</span>
                            <ZoomIn className="h-3 w-3 opacity-0 group-hover:opacity-100" />
                          </Badge>
                        </motion.div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </FadeInContent>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default IndustryInsightView;
