"use client";

import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { resourcesDb, db as userDb } from "@/lib/firebase";
import { Card } from "@/components/ui/card";
import { User, Building2 } from "lucide-react";
import { LoadingScreen } from "@/components/ui/loading-screen";

const CollegesWithUsersPage = () => {
  const [collegeData, setCollegeData] = useState([]); // [{college, users: [usernames]}]
  const [freelancers, setFreelancers] = useState([]); // [usernames]
  const [professionals, setProfessionals] = useState([]); // [usernames]
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const usersSnapshot = await getDocs(collection(userDb, "users"));
        const usersData = usersSnapshot.docs.map(doc => doc.data());
        const collegeMap = new Map(); // key: normalized, value: {display, users}
        const freelancerList = [];
        const professionalList = [];
        const unknownKey = 'unknown';
        usersData.forEach(user => {
          const rawCollege = (user.college || user.collegeName || '').trim();
          const normCollege = rawCollege.toLowerCase();
          const username = user.name || user.displayName || user.email || "Unknown";
          if (/freelancer/i.test(normCollege)) {
            freelancerList.push(username);
          }
          if (/professional/i.test(normCollege)) {
            professionalList.push(username);
          }
          let key = normCollege && normCollege !== unknownKey ? normCollege : unknownKey;
          let display = rawCollege && normCollege !== unknownKey ? rawCollege : 'Unknown';
          if (!collegeMap.has(key)) {
            collegeMap.set(key, { display, users: [] });
          } else if (collegeMap.get(key).display === 'Unknown' && display !== 'Unknown') {
            collegeMap.get(key).display = display;
          }
          collegeMap.get(key).users.push(username);
        });
        // Move 'Unknown' group to the end
        const allColleges = Array.from(collegeMap.values());
        const known = allColleges.filter(c => c.display !== 'Unknown');
        const unknown = allColleges.filter(c => c.display === 'Unknown');
        setCollegeData([...known, ...unknown]);
        setFreelancers(freelancerList);
        setProfessionals(professionalList);
      } catch (error) {
        console.error("Error fetching college data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return <LoadingScreen message="Loading colleges and users..." />;
  }

  return (
    <div className="min-h-screen bg-black/70 p-6 pt-24">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8 flex items-center">
          <Building2 className="h-7 w-7 mr-3 text-white" /> Unique Colleges & Users
        </h1>
        <Card className="bg-card border border-gray-800 rounded-xl p-6 mb-10">
          <div className="mb-6 flex items-center">
            <div className="text-2xl font-bold text-white mr-4">{collegeData.length}</div>
            <div className="text-gray-400">Total Unique Colleges</div>
          </div>
          <div className="max-h-96 overflow-y-auto pr-2">
            {collegeData.map(({ display, users }) => (
              <div key={display} className="mb-6">
                <div className="font-semibold text-white text-lg mb-1">{display}</div>
                <div className="flex flex-wrap gap-2 mt-1">
                  {users.map((user, idx) => (
                    <span key={idx} className="bg-white/10 text-white px-2 py-1 rounded text-xs">{user}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>
        <Card className="bg-card border border-gray-800 rounded-xl p-6 mb-10">
          <div className="mb-4 flex items-center">
            <User className="h-5 w-5 text-white mr-2" />
            <span className="text-xl font-semibold text-white">Freelancers</span>
            <span className="ml-4 text-2xl font-bold text-white">{freelancers.length}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {freelancers.map((user, idx) => (
              <span key={idx} className="bg-white/10 text-white px-2 py-1 rounded text-xs">{user}</span>
            ))}
          </div>
        </Card>
        <Card className="bg-card border border-gray-800 rounded-xl p-6 mb-10">
          <div className="mb-4 flex items-center">
            <User className="h-5 w-5 text-white mr-2" />
            <span className="text-xl font-semibold text-white">Professionals</span>
            <span className="ml-4 text-2xl font-bold text-white">{professionals.length}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {professionals.map((user, idx) => (
              <span key={idx} className="bg-white/10 text-white px-2 py-1 rounded text-xs">{user}</span>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default CollegesWithUsersPage;
