"use client";

import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  getAllUsersProgress,
  refreshUserInfo as refreshSingleUserInfo,
} from "@/lib/dashboard";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export default function AdminUsersProgress() {
  const [usersData, setUsersData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortConfig, setSortConfig] = useState({
    key: "lastActive",
    direction: "desc",
  });

  useEffect(() => {
    async function fetchUsersProgress() {
      try {
        setLoading(true);
        const data = await getAllUsersProgress();
        setUsersData(data);
      } catch (err) {
        console.error("Error fetching users progress:", err);
        setError("Failed to load users data");
        toast({
          title: "Error",
          description: "Failed to load users data",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    }

    fetchUsersProgress();
  }, []);

  const refreshData = async () => {
    try {
      setLoading(true);
      const data = await getAllUsersProgress();
      setUsersData(data);
      toast({
        title: "Success",
        description: "Users data refreshed",
      });
    } catch (err) {
      console.error("Error refreshing users progress:", err);
      toast({
        title: "Error",
        description: "Failed to refresh users data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Add function to refresh a single user's info
  const handleRefreshUserInfo = async (userId) => {
    try {
      const loadingToast = toast.loading(`Refreshing user info...`);

      // Call the refreshUserInfo function from dashboard.js
      await refreshSingleUserInfo(userId);

      // Refresh all data to show the updated info
      await fetchUsersProgress();

      toast.dismiss(loadingToast);
      toast.success("User info refreshed successfully");
    } catch (err) {
      console.error("Error refreshing user info:", err);
      toast.error("Failed to refresh user info");
    }
  };

  const requestSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  // Sort the user data
  const sortedData = [...usersData].sort((a, b) => {
    if (sortConfig.key === "displayName" || sortConfig.key === "email") {
      // String comparison
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === "asc" ? -1 : 1;
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === "asc" ? 1 : -1;
      }
      return 0;
    } else if (sortConfig.key === "completionRate") {
      // Number comparison for completion rate
      return sortConfig.direction === "asc"
        ? a.progress.completionRate - b.progress.completionRate
        : b.progress.completionRate - a.progress.completionRate;
    } else if (sortConfig.key === "lastActive") {
      // Date comparison for last active
      const dateA = a.lastActive ? new Date(a.lastActive) : new Date(0);
      const dateB = b.lastActive ? new Date(b.lastActive) : new Date(0);
      return sortConfig.direction === "asc" ? dateA - dateB : dateB - dateA;
    }
    return 0;
  });

  const formatDate = (dateString) => {
    if (!dateString) return "Never";
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-8 h-8 border-t-2 border-blue-500 border-solid rounded-full animate-spin mx-auto mb-2"></div>
          <p>Loading users data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Users Progress</CardTitle>
          <CardDescription>Error loading data</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-red-500 mb-4">{error}</div>
          <Button onClick={refreshData}>Retry</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Users Progress</CardTitle>
          <CardDescription>
            Track all users' progress and learning paths
          </CardDescription>
        </div>
        <Button onClick={refreshData} variant="outline" size="sm">
          Refresh Data
        </Button>
      </CardHeader>
      <CardContent>
        <Table>
          <TableCaption>
            {usersData.length === 0
              ? "No users found"
              : `Showing ${usersData.length} users`}
          </TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead
                className="cursor-pointer"
                onClick={() => requestSort("displayName")}
              >
                User{" "}
                {sortConfig.key === "displayName"
                  ? sortConfig.direction === "asc"
                    ? "↑"
                    : "↓"
                  : ""}
              </TableHead>
              <TableHead
                className="cursor-pointer"
                onClick={() => requestSort("email")}
              >
                Email{" "}
                {sortConfig.key === "email"
                  ? sortConfig.direction === "asc"
                    ? "↑"
                    : "↓"
                  : ""}
              </TableHead>
              <TableHead
                className="cursor-pointer"
                onClick={() => requestSort("completionRate")}
              >
                Progress{" "}
                {sortConfig.key === "completionRate"
                  ? sortConfig.direction === "asc"
                    ? "↑"
                    : "↓"
                  : ""}
              </TableHead>
              <TableHead>Resume</TableHead>
              <TableHead>Cover Letter</TableHead>
              <TableHead>Assessment</TableHead>
              <TableHead>Profile</TableHead>
              <TableHead>Community</TableHead>
              <TableHead
                className="cursor-pointer"
                onClick={() => requestSort("lastActive")}
              >
                Last Activity{" "}
                {sortConfig.key === "lastActive"
                  ? sortConfig.direction === "asc"
                    ? "↑"
                    : "↓"
                  : ""}
              </TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedData.map((user) => (
              <TableRow key={user.userId}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-2">
                    {user.photoURL && (
                      <img
                        src={user.photoURL}
                        alt={user.displayName}
                        className="h-6 w-6 rounded-full"
                      />
                    )}
                    {user.displayName || "Unknown User"}
                  </div>
                </TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Progress
                      value={user.progress.completionRate}
                      className="h-2 w-20"
                    />
                    <span>{user.progress.completionRate}%</span>
                  </div>
                </TableCell>
                <TableCell>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="cursor-help">
                          {user.progress.resumeCreated ? "✅" : "❌"}
                        </span>
                      </TooltipTrigger>
                      <TooltipContent>
                        {user.progress.resumeCreated
                          ? `Completed: ${formatDate(
                              user.milestones?.resumeCreated
                            )}`
                          : "Not completed yet"}
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </TableCell>
                <TableCell>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="cursor-help">
                          {user.progress.coverLetterGenerated ? "✅" : "❌"}
                        </span>
                      </TooltipTrigger>
                      <TooltipContent>
                        {user.progress.coverLetterGenerated
                          ? `Completed: ${formatDate(
                              user.milestones?.coverLetterGenerated
                            )}`
                          : "Not completed yet"}
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </TableCell>
                <TableCell>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="cursor-help">
                          {user.progress.firstAssessmentCompleted ? "✅" : "❌"}
                        </span>
                      </TooltipTrigger>
                      <TooltipContent>
                        {user.progress.firstAssessmentCompleted
                          ? `Completed: ${formatDate(
                              user.milestones?.firstAssessmentCompleted
                            )}`
                          : "Not completed yet"}
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </TableCell>
                <TableCell>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="cursor-help">
                          {user.progress.profileCompleted ? "✅" : "❌"}
                        </span>
                      </TooltipTrigger>
                      <TooltipContent>
                        {user.progress.profileCompleted
                          ? `Completed: ${formatDate(
                              user.milestones?.profileCompleted
                            )}`
                          : "Not completed yet"}
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </TableCell>
                <TableCell>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="cursor-help">
                          {user.progress.joinedCommunity ? "✅" : "❌"}
                        </span>
                      </TooltipTrigger>
                      <TooltipContent>
                        {user.progress.joinedCommunity
                          ? `Completed: ${formatDate(
                              user.milestones?.joinedCommunity
                            )}`
                          : "Not completed yet"}
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </TableCell>
                <TableCell>{formatDate(user.lastActive)}</TableCell>
                <TableCell>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={() => handleRefreshUserInfo(user.userId)}
                        >
                          <span className="sr-only">Refresh user info</span>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-4 w-4"
                          >
                            <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                            <path d="M3 3v5h5" />
                            <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                            <path d="M16 21h5v-5" />
                          </svg>
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Refresh user info</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
