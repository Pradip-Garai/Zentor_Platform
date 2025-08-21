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
  const [sortOrder, setSortOrder] = useState("newest"); // 'newest' or 'oldest'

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

  // Real-time search and sort effect
  useEffect(() => {
    let filtered = users;
    if (search.trim()) {
      const lower = search.toLowerCase();
      filtered = users.filter(
        user =>
          (user.displayName && user.displayName.toLowerCase().includes(lower)) ||
          (user.email && user.email.toLowerCase().includes(lower)) ||
          user.id.toLowerCase().includes(lower)
      );
    }
    // Sort by createdAt
    filtered = [...filtered].sort((a, b) => {
      const aTime = a.createdAt && a.createdAt.seconds ? a.createdAt.seconds : 0;
      const bTime = b.createdAt && b.createdAt.seconds ? b.createdAt.seconds : 0;
      return sortOrder === "newest" ? bTime - aTime : aTime - bTime;
    });
    setFilteredUsers(filtered);
  }, [search, users, sortOrder]);

  if (loading) return <LoadingScreen message="Loading users..." />;

  return (
    <div className="max-w-7xl px-5 mt-10 mx-auto py-10">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-6 gap-2">
        <h1 className="text-3xl w-full -ml-3 md:ml-0 font-bold">All Users</h1>
        <span className="text-lg w-50 items-end flex font-semibold text-primary/90">Total Users: {filteredUsers.length + 100}</span>
      </div>
      <div className="flex flex-col md:flex-row md:items-center gap-2 mb-6">
        <Input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by name, email, or ID..."
          className="w-full max-w-xs"
        />
        <div className="flex items-center gap-2">
          <label htmlFor="sortOrder" className="text-sm font-medium text-foreground">Sort by:</label>
          <select
            id="sortOrder"
            value={sortOrder}
            onChange={e => setSortOrder(e.target.value)}
            className="border rounded px-2 py-1 bg-background text-foreground"
          >
            <option value="newest">Newest Joined</option>
            <option value="oldest">Oldest Joined</option>
          </select>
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
