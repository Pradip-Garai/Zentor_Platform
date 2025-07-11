"use client";

import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Card } from "@/components/ui/card";
import { useParams } from "next/navigation";
import { LoadingScreen } from "@/components/ui/loading-screen";

export default function UserDetailsPage() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      setLoading(true);
      try {
        const userDoc = await getDoc(doc(db, "users", id));
        if (userDoc.exists()) {
          setUser({ id: userDoc.id, ...userDoc.data() });
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Error fetching user details:", error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchUser();
  }, [id]);

  if (loading) return <LoadingScreen message="Loading user details..." />;
  if (!user) return <div className="max-w-2xl mx-auto py-10 text-center">User not found.</div>;

  return (
    <div className="max-w-2xl px-5 mt-10 mx-auto py-10">
      <h1 className="text-3xl font-bold mb-6">User Details</h1>
      <Card className="p-6 flex flex-col gap-4">
        <div className="flex items-center gap-4 mb-2">
          <div className="rounded-full bg-primary/10 w-16 h-16 flex items-center justify-center text-2xl font-bold text-primary">
            {user.displayName ? user.displayName[0] : user.email ? user.email[0] : "U"}
          </div>
          <div>
            <div className="font-semibold text-xl">{user.displayName || user.email || user.id}</div>
            <div className="text-xs text-muted-foreground">{user.email}</div>
            <div className="text-xs text-muted-foreground">User ID: {user.id}</div>
          </div>
        </div>
        <dl className="mt-2 text-xs text-muted-foreground space-y-1 max-h-80 overflow-y-auto pr-2">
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
      </Card>
    </div>
  );
}
