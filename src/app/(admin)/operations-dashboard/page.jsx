"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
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
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        setLoading(true);
        const [
          usersSnapshot,
          companiesSnapshot,
          youtubeSnapshot,
          paidSnapshot,
          practiceSnapshot,
        ] = await Promise.all([
          getDocs(collection(db, "users")),
          getDocs(collection(db, "Companies")),
          getDocs(collection(db, "youtube-resources")),
          getDocs(collection(db, "paid-resources")),
          getDocs(collection(db, "practice-resources")),
        ]);

        setCounts({
          users: usersSnapshot.size,
          companies: companiesSnapshot.size,
          youtubeResources: youtubeSnapshot.size,
          paidResources: paidSnapshot.size,
          practiceResources: practiceSnapshot.size,
        });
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
    <div className="min-h-screen bg-black p-6 pt-24">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-white mb-2 relative">
            <span className="relative z-10">Operations Dashboard</span>
            <span className="absolute -bottom-1 left-0 w-24 h-1 bg-gradient-to-r from-amber-500 to-transparent z-0"></span>
          </h1>
          <p className="text-gray-400 font-light">
            Comprehensive overview of platform metrics
          </p>
        </div>

        {/* User Management Card */}
        <Card className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-10 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-black to-gray-900 opacity-90"></div>
          <div className="relative z-10">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
              <div className="flex items-center mb-4 md:mb-0">
                <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 mr-4">
                  <User className="h-6 w-6 text-amber-400" />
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
                  <p className="text-3xl font-bold text-white">
                    {counts.users.toLocaleString()}
                  </p>
                </div>
                <Link href="/suspense-user">
                  <Button className="bg-amber-600 hover:bg-amber-700 text-white shadow-lg shadow-amber-700/20 hover:shadow-amber-700/30 transition-all">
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
          <Card className="bg-gray-900 border border-gray-800 rounded-xl p-6 hover:border-white/25 transition-all group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-black to-gray-900 opacity-90"></div>
            <div className="relative z-10">
              <div className="flex items-start mb-8">
                <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 mr-4">
                  <Building2 className="h-6 w-6 text-emerald-400" />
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
                <p className="text-4xl font-bold text-white">
                  {counts.companies.toLocaleString()}
                </p>
                <div className="flex space-x-2">
                  <Link href="/edit-company">
                    <Button
                      variant="outline"
                      className="border-gray-700 bg-gray-800 hover:bg-gray-700 text-gray-300"
                    >
                      Edit
                    </Button>
                  </Link>
                  <Link href="/add-company">
                    <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
                      Add
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </Card>

          {/* YouTube Resources Card */}
          <Card className="bg-gray-900 border border-gray-800 rounded-xl p-6 hover:border-white/25 transition-all group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-black to-gray-900 opacity-90"></div>
            <div className="relative z-10">
              <div className="flex items-start mb-8">
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 mr-4">
                  <Video className="h-6 w-6 text-red-400" />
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
                <p className="text-4xl font-bold text-white">
                  {counts.youtubeResources.toLocaleString()}
                </p>
                <div className="flex space-x-2">
                  <Link href="/edit-resource">
                    <Button
                      variant="outline"
                      className="border-gray-700 bg-gray-800 hover:bg-gray-700 text-gray-300"
                    >
                      Edit
                    </Button>
                  </Link>
                  <Link href="/add-resources">
                    <Button className="bg-red-600 hover:bg-red-700 text-white">
                      Add
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </Card>

          {/* Paid Resources Card */}
          <Card className="bg-gray-900 border border-gray-800 rounded-xl p-6 hover:border-white/25 transition-all group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-black to-gray-900 opacity-90"></div>
            <div className="relative z-10">
              <div className="flex items-start mb-8">
                <div className="p-3 rounded-lg bg-purple-500/10 border border-purple-500/20 mr-4">
                  <BookMarked className="h-6 w-6 text-purple-400" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white">
                    Paid Resources
                  </h3>
                  <p className="text-gray-400 font-light">Premium content</p>
                </div>
              </div>
              <div className="flex justify-between items-end">
                <p className="text-4xl font-bold text-white">
                  {counts.paidResources.toLocaleString()}
                </p>
                <div className="flex space-x-2">
                  <Link href="/edit-paid-resources">
                    <Button
                      variant="outline"
                      className="border-gray-700 bg-gray-800 hover:bg-gray-700 text-gray-300"
                    >
                      Edit
                    </Button>
                  </Link>
                  <Link href="/add-paid-resources">
                    <Button className="bg-purple-600 hover:bg-purple-700 text-white">
                      Add
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </Card>

          {/* Practice Resources Card */}
          <Card className="bg-gray-900 border border-gray-800 rounded-xl p-6 hover:border-white/25 transition-all group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-black to-gray-900 opacity-90"></div>
            <div className="relative z-10">
              <div className="flex items-start mb-8">
                <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 mr-4">
                  <Monitor className="h-6 w-6 text-blue-400" />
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
                <p className="text-4xl font-bold text-white">
                  {counts.practiceResources.toLocaleString()}
                </p>
                <div className="flex space-x-2">
                  <Link href="/edit-practice-resources">
                    <Button
                      variant="outline"
                      className="border-gray-700 bg-gray-800 hover:bg-gray-700 text-gray-300"
                    >
                      Edit
                    </Button>
                  </Link>
                  <Link href="/add-practice-resources">
                    <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                      Add
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </Card>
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
