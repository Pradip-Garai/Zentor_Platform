"use client";
import { db } from "@/lib/firebase";
import {
  collection,
  query,
  where,
  orderBy,
  getDocs,
  deleteDoc,
  doc,
} from "firebase/firestore";
import React, { useEffect, useState } from "react";
import InterviewItemCard from "./InterviewItemCard";
import { useAuth } from "@/context/AuthContext";

function InterviewList() {
  const { user } = useAuth();
  const [interviewList, setInterviewList] = useState([]);

  useEffect(() => {
    user && GetInterviewList();
  }, [user]);

  const GetInterviewList = async () => {
    if (!user?.email) return;
    try {
      const q = query(
        collection(db, "mockInterview"),
        where("createdBy", "==", user.email),
        orderBy("createdAt", "desc")
      );
      const querySnapshot = await getDocs(q);
      const result = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setInterviewList(result);
    } catch (error) {
      console.error("Error fetching interviews:", error);
    }
  };

  const handleDelete = async (interview) => {
    if (!window.confirm("Are you sure you want to delete this interview?"))
      return;
    try {
      await deleteDoc(doc(db, "mockInterview", interview.id));
      setInterviewList((prev) =>
        prev.filter((item) => item.id !== interview.id)
      );
    } catch (error) {
      alert("Failed to delete interview");
      console.error("Error deleting interview:", error);
    }
  };

  return (
    <div>
      <h2 className="font-medium text-2xl">Previous Mock Interview </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {interviewList &&
          interviewList.map((interview, index) => (
            <InterviewItemCard
              interview={interview}
              key={index}
              onDelete={handleDelete}
            />
          ))}
      </div>
    </div>
  );
}

export default InterviewList;
