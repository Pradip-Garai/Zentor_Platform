"use client";

import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Card } from "@/components/ui/card";
import { LoadingScreen } from "@/components/ui/loading-screen";
import { trackEvent, ANALYTICS_EVENTS } from "@/lib/analytics";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function UsersListPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filteredUsers, setFilteredUsers] = useState([]);

  useEffect(() => {
    // Track page view for admin dashboard
    trackEvent(ANALYTICS_EVENTS.PAGE_NAVIGATION, { 
      page: "admin_users_list",
      admin: true
    });

    const fetchUsers = async () => {
      setLoading(true);
      try {
        const snapshot = await getDocs(collection(db, "users"));
        const usersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setUsers(usersData);
        setFilteredUsers(usersData);
      } catch (error) {
        console.error("Error fetching users:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  // Real-time search effect
  useEffect(() => {
    if (!search.trim()) {
      setFilteredUsers(users);
      return;
    }
    const lower = search.toLowerCase();
    setFilteredUsers(
      users.filter(
        user =>
          (user.displayName && user.displayName.toLowerCase().includes(lower)) ||
          (user.email && user.email.toLowerCase().includes(lower)) ||
          user.id.toLowerCase().includes(lower)
      )
    );
  }, [search, users]);

  if (loading) return <LoadingScreen message="Loading users..." />;

  return (
    <div className="max-w-7xl px-5 mt-10 mx-auto py-10">
      <div className="flex flex-col gap-2 mb-6 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="text-3xl w-full -ml-3 md:ml-0 font-bold">All Users</h1>
        <div className="flex flex-col gap-2 w-full sm:flex-row sm:items-center sm:justify-end sm:gap-4">
          <span className="text-lg font-semibold text-primary/90 whitespace-nowrap">Total Users: {filteredUsers.length}</span>
          <Input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, email, or ID..."
            className="w-full max-w-xs"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredUsers.map(user => (
          <Card key={user.id} className="p-6 flex flex-col gap-2 hover:shadow-lg">
            <div className="flex items-center gap-4 mb-2">
              <div className="rounded-full bg-primary/10 w-12 h-12 flex items-center justify-center text-lg font-bold text-primary">
                {user.displayName ? user.displayName[0] : user.email ? user.email[0] : "U"}
              </div>
              <div className="flex flex-col">
                <span className="font-semibold text-lg text-white">{user.displayName || user.email || user.id}</span>
                <span className="text-xs text-muted-foreground">{user.email}</span>
                <span className="text-xs text-muted-foreground">User ID: {user.id}</span>
              </div>
            </div>
            <dl className="mt-2 text-xs text-muted-foreground space-y-1 max-h-40 overflow-y-auto pr-2">
              {Object.entries(user).map(([key, value]) => (
                key !== 'id' && key !== 'displayName' && key !== 'email' ? (
                  <div key={key} className="flex flex-col md:flex-row md:items-center md:gap-2">
                    <dt className="font-semibold text-foreground min-w-[110px] capitalize">{key}:</dt>
                    <dd className="break-all">
                      {typeof value === 'object' && value !== null && value.seconds
                        ? new Date(value.seconds * 1000).toLocaleString()
                        : String(value)}
                    </dd>
                  </div>
                ) : null
              ))}
            </dl>
            <div className="flex gap-2 mt-3">
              <a 
                href={`/operations-dashboard/users/${user.id}`} 
                className="text-primary underline text-sm"
                onClick={() => trackEvent(ANALYTICS_EVENTS.FEATURE_USED, { 
                  feature: "view_user_details",
                  userId: user.id
                })}
              >
                View Details
              </a>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
