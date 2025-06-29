"use client";
import React, { useEffect, useState } from "react";
import AddResume from "./components/AddResume";
import ResumeCardItem from "./components/ResumeCardItem";
import { getAuth } from "firebase/auth";
import {
  getFirestore,
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import "@/lib/firebase";
import { LoadingScreen } from "@/components/ui/loading-screen";

function Dashboard() {
  const [resumeList, setResumeList] = useState([]);
  const [loading, setLoading] = useState(true);
  const auth = getAuth();
  const db = getFirestore();

  const GetResumesList = async () => {
    if (!auth.currentUser?.email) {
      setResumeList([]);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const q = query(
        collection(db, "resumes"),
        where("userEmail", "==", auth.currentUser.email)
      );
      const querySnapshot = await getDocs(q);
      const resumes = querySnapshot.docs.map((doc) => ({
        ...doc.data(),
        _id: doc.id,
      }));
      setResumeList(resumes);
    } catch (error) {
      console.error("Error fetching resumes:", error);
      setResumeList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (auth.currentUser?.email) {
      GetResumesList();
    } else {
      setResumeList([]);
      setLoading(false);
    }
    // eslint-disable-next-line
  }, [auth.currentUser?.email]);

  if (loading) {
    return <LoadingScreen message="Loading your resumes..." />;
  }

  return (
    <div className="p-10 mt-9 min-h-screen bg-black/70 md:px-20 lg:px-32">
      <h2 className="font-bold text-3xl">My Resume</h2>
      <p>Start Creating AI resume to your next Job role</p>
      <div
        className="grid grid-cols-2 
      md:grid-cols-3 lg:grid-cols-5 gap-5
      mt-10
      "
      >
        <AddResume />
        {resumeList.length > 0
          ? resumeList.map((resume, index) => (
              <ResumeCardItem
                resume={resume}
                key={index}
                refreshData={GetResumesList}
              />
            ))
          : [1, 2, 3, 4].map((item, index) => (
              <div
                key={index}
                className="h-[280px] rounded-lg bg-slate-200 animate-pulse"
              ></div>
            ))}
      </div>
    </div>
  );
}

export default Dashboard;
