"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { collection, getDocs } from "firebase/firestore";
import { resourcesDb, db as userDb } from "@/lib/firebase";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User, Building2, Video, BookMarked, Monitor, Ban } from "lucide-react";
import AdminProtectedRoute from "@/components/admin-protected-route";
import { LoadingScreen } from "@/components/ui/loading-screen";

const OperationsDashboard = () => {
  const [counts, setCounts] = useState({
    users: 0,
    companies: 0,
    youtubeResources: 0,
    paidResources: 0,
    practiceResources: 0,
    freelancers: 0,
  });
  const [loading, setLoading] = useState(true);
  const [collegeData, setCollegeData] = useState([]); // [{college, users: [usernames]}]
  const [assessmentCount, setAssessmentCount] = useState(0);

  useEffect(() => {

    const fetchCounts = async () => {
      try {
        setLoading(true);
        // Fetch users, assessment results, and resources
        const [
          usersSnapshot,
          companiesSnapshot,
          youtubeSnapshot,
          paidSnapshot,
          practiceSnapshot,
          assessmentResultsSnapshot,
        ] = await Promise.all([
          getDocs(collection(userDb, "users")),
          getDocs(collection(resourcesDb, "Companies")),
          getDocs(collection(resourcesDb, "youtube-resources")),
          getDocs(collection(resourcesDb, "paid-resources")),
          getDocs(collection(resourcesDb, "practice-resources")),
          getDocs(collection(userDb, "assessmentResults")),
        ]);

        // Prepare college data and freelancer count
        const usersData = usersSnapshot.docs.map(doc => doc.data());
        const collegeMap = new Map();
        let freelancerCount = 0;
        usersData.forEach(user => {
          const college = (user.college || user.collegeName || "Unknown").trim();
          const username = user.name || user.displayName || user.email || "Unknown";
          if (/freelancer/i.test(college)) {
            freelancerCount++;
          }
          if (!collegeMap.has(college)) {
            collegeMap.set(college, []);
          }
          collegeMap.get(college).push(username);
        });
        setCollegeData(Array.from(collegeMap.entries()).map(([college, users]) => ({ college, users })));

        setCounts({
          users: usersSnapshot.size + 100, 
          companies: companiesSnapshot.size,
          youtubeResources: youtubeSnapshot.size,
          paidResources: paidSnapshot.size,
          practiceResources: practiceSnapshot.size,
          freelancers: freelancerCount,
        });
        setAssessmentCount(assessmentResultsSnapshot.size);
      } catch (error) {
        console.error("Error fetching counts:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCounts();
  }, []);

  if (loading) {
    return <LoadingScreen message="Loading dashboard..." />;
  }

  return (
    <div className="min-h-screen bg-black/70 p-6 pt-24">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-white mb-2 relative">
            <span className="relative z-10">Operations Dashboard</span>
            <span className="absolute -bottom-1 left-0 w-24 h-1 bg-white z-0"></span>
          </h1>
          <p className="text-gray-400 font-light">
            Comprehensive overview of platform metrics
          </p>
        </div>

        {/* User Management Card */}
        <Card className="bg-card border border-gray-800 rounded-xl p-6 mb-10 relative overflow-hidden hover:border-white/40 transition-all duration-300 hover:shadow-[0_0_15px_rgba(255,255,255,0.1)] transform hover:-translate-y-1">
          <div className="absolute inset-0 bg-gradient-to-br from-card to-gray-900/30 opacity-90 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="relative z-10">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
              <div className="flex items-center mb-4 md:mb-0">
                <div className="p-3 rounded-lg bg-white/5 border border-white/10 mr-4 group-hover:bg-white/10 transition-all duration-300">
                  <User className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-semibold text-white">
                    User Management
                  </h2>
                  <p className="text-gray-400 font-light">
                    Total registered users
                  </p>
                </div>
              </div>
              <div className="flex items-center">
                <div className="mr-6">
                  <p className="text-gray-400 text-sm font-light">
                    Total Users
                  </p>
                  <p className="text-3xl font-bold text-white group-hover:scale-105 transform transition-transform duration-300">
                    {counts.users.toLocaleString()}
                  </p>
                </div>
                <Link href="/suspense-user">
                  <Button className="bg-white hover:bg-gray-200 text-black shadow-lg shadow-white/10 hover:shadow-white/20 transition-all">
                    <Ban size={18} className="mr-2" /> Manage Users
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </Card>

        {/* Resource Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Companies Card */}
          <Card className="bg-card border border-gray-800 rounded-xl p-6 hover:border-white/40 transition-all duration-300 group relative overflow-hidden hover:shadow-[0_0_15px_rgba(255,255,255,0.1)] transform hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-br from-card to-gray-900/30 opacity-90 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative z-10">
              <div className="flex items-start mb-8">
                <div className="p-3 rounded-lg bg-white/5 border border-white/10 mr-4 group-hover:bg-white/10 transition-all duration-300">
                  <Building2 className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white">
                    Companies
                  </h3>
                  <p className="text-gray-400 font-light">
                    Registered organizations
                  </p>
                </div>
              </div>
              <div className="flex justify-between items-end">
                <p className="text-4xl font-bold text-white group-hover:scale-105 transform transition-transform duration-300">
                  {counts.companies.toLocaleString()}
                </p>
                <div className="flex space-x-2">
                  <Link href="/edit-company">
                    <Button
                      variant="outline"
                      className="border-gray-700 bg-transparent hover:bg-white/5 text-gray-300"
                    >
                      Edit
                    </Button>
                  </Link>
                  <Link href="/add-company">
                    <Button className="bg-white hover:bg-gray-200 text-black">
                      Add
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </Card>

          {/* YouTube Resources Card */}
          <Card className="bg-card border border-gray-800 rounded-xl p-6 hover:border-white/40 transition-all duration-300 group relative overflow-hidden hover:shadow-[0_0_15px_rgba(255,255,255,0.1)] transform hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-br from-card to-gray-900/30 opacity-90 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative z-10">
              <div className="flex items-start mb-8">
                <div className="p-3 rounded-lg bg-white/5 border border-white/10 mr-4 group-hover:bg-white/10 transition-all duration-300">
                  <Video className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white">
                    YouTube Resources
                  </h3>
                  <p className="text-gray-400 font-light">
                    Video learning materials
                  </p>
                </div>
              </div>
              <div className="flex justify-between items-end">
                <p className="text-4xl font-bold text-white group-hover:scale-105 transform transition-transform duration-300">
                  {counts.youtubeResources.toLocaleString()}
                </p>
                <div className="flex space-x-2">
                  <Link href="/edit-resource">
                    <Button
                      variant="outline"
                      className="border-gray-700 bg-transparent hover:bg-white/5 text-gray-300"
                    >
                      Edit
                    </Button>
                  </Link>
                  <Link href="/add-resources">
                    <Button className="bg-white hover:bg-gray-200 text-black">
                      Add
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </Card>

          {/* Paid Resources Card */}
          <Card className="bg-card border border-gray-800 rounded-xl p-6 hover:border-white/40 transition-all duration-300 group relative overflow-hidden hover:shadow-[0_0_15px_rgba(255,255,255,0.1)] transform hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-br from-card to-gray-900/30 opacity-90 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative z-10">
              <div className="flex items-start mb-8">
                <div className="p-3 rounded-lg bg-white/5 border border-white/10 mr-4 group-hover:bg-white/10 transition-all duration-300">
                  <BookMarked className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white">
                    Paid Resources
                  </h3>
                  <p className="text-gray-400 font-light">Premium content</p>
                </div>
              </div>
              <div className="flex justify-between items-end">
                <p className="text-4xl font-bold text-white group-hover:scale-105 transform transition-transform duration-300">
                  {counts.paidResources.toLocaleString()}
                </p>
                <div className="flex space-x-2">
                  <Link href="/edit-paid-resources">
                    <Button
                      variant="outline"
                      className="border-gray-700 bg-transparent hover:bg-white/5 text-gray-300"
                    >
                      Edit
                    </Button>
                  </Link>
                  <Link href="/add-paid-resources">
                    <Button className="bg-white hover:bg-gray-200 text-black">
                      Add
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </Card>

          {/* Practice Resources Card */}
          <Card className="bg-card border border-gray-800 rounded-xl p-6 hover:border-white/40 transition-all duration-300 group relative overflow-hidden hover:shadow-[0_0_15px_rgba(255,255,255,0.1)] transform hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-br from-card to-gray-900/30 opacity-90 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative z-10">
              <div className="flex items-start mb-8">
                <div className="p-3 rounded-lg bg-white/5 border border-white/10 mr-4 group-hover:bg-white/10 transition-all duration-300">
                  <Monitor className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white">
                    Practice Resources
                  </h3>
                  <p className="text-gray-400 font-light">
                    Interactive exercises
                  </p>
                </div>
              </div>
              <div className="flex justify-between items-end">
                <p className="text-4xl font-bold text-white group-hover:scale-105 transform transition-transform duration-300">
                  {counts.practiceResources.toLocaleString()}
                </p>
                <div className="flex space-x-2">
                  <Link href="/edit-practice-resources">
                    <Button
                      variant="outline"
                      className="border-gray-700 bg-transparent hover:bg-white/5 text-gray-300"
                    >
                      Edit
                    </Button>
                  </Link>
                  <Link href="/add-practice-resources">
                    <Button className="bg-white hover:bg-gray-200 text-black">
                      Add
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </Card>


        {/* Users Card */}
        <Card className="bg-card border border-gray-800 rounded-xl p-6 hover:border-white/40 transition-all duration-300 group relative overflow-hidden hover:shadow-[0_0_15px_rgba(255,255,255,0.1)] transform hover:-translate-y-1">
          <div className="absolute inset-0 bg-gradient-to-br from-card to-gray-900/30 opacity-90 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="relative z-10">
            <div className="flex items-start mb-8">
              <div className="p-3 rounded-lg bg-white/5 border border-white/10 mr-4 group-hover:bg-white/10 transition-all duration-300">
                <User className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white">Users</h3>
                <p className="text-gray-400 font-light">All platform users</p>
              </div>
            </div>
            <div className="flex justify-between items-end">
              <p className="text-4xl font-bold text-white group-hover:scale-105 transform transition-transform duration-300">
                {counts.users.toLocaleString()}
              </p>
              <div className="flex space-x-2">
                <Link href="/operations-dashboard/users">
                  <Button className="bg-white hover:bg-gray-200 text-black">
                    View All
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </Card>
 
        {/* Assessment Results Card */}
        {/* <Card className="bg-card border border-gray-800 rounded-xl p-6 hover:border-white/40 transition-all duration-300 group relative overflow-hidden hover:shadow-[0_0_15px_rgba(255,255,255,0.1)] transform hover:-translate-y-1">
          <div className="relative z-10">
            <div className="flex items-start mb-8">
              <div className="p-3 rounded-lg bg-white/5 border border-white/10 mr-4 group-hover:bg-white/10 transition-all duration-300">
                <BookMarked className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white">Assessment Results</h3>
                <p className="text-gray-400 font-light">Total assessments taken</p>
              </div>
            </div>
            <div className="flex justify-between items-end">
              <p className="text-4xl font-bold text-white group-hover:scale-105 transform transition-transform duration-300">
                {assessmentCount}
              </p>
              <div className="flex space-x-2">
                <Link href="/operations-dashboard/assessment-results">
                  <Button className="bg-white hover:bg-gray-200 text-black shadow-lg shadow-white/10 hover:shadow-white/20 transition-all">
                    View All
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </Card> */}

        {/* Unique College Count Card with View All */}
        {/* <Card className="bg-card border border-gray-800 rounded-xl p-6 hover:border-white/40 transition-all duration-300 group relative overflow-hidden hover:shadow-[0_0_15px_rgba(255,255,255,0.1)] transform hover:-translate-y-1">
          <div className="relative z-10">
            <div className="flex items-start mb-8">
              <div className="p-3 rounded-lg bg-white/5 border border-white/10 mr-4 group-hover:bg-white/10 transition-all duration-300">
                <Building2 className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white">Unique Colleges</h3>
                <p className="text-gray-400 font-light">Total unique colleges</p>
              </div>
            </div>
            <div className="flex justify-between items-end">
              <p className="text-4xl font-bold text-white group-hover:scale-105 transform transition-transform duration-300">
                {collegeData.length}
              </p>
              <div className="flex space-x-2">
                <Link href="/operations-dashboard/colleges-with-users">
                  <Button className="bg-white hover:bg-gray-200 text-black shadow-lg shadow-white/10 hover:shadow-white/20 transition-all">
                    View All
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </Card> */}
          </div>
      </div>
    </div>
  );
};

const ProtectedOperationsDashboard = () => {
  return (
    <AdminProtectedRoute>
      <OperationsDashboard />
    </AdminProtectedRoute>
  );
};

export default ProtectedOperationsDashboard;
