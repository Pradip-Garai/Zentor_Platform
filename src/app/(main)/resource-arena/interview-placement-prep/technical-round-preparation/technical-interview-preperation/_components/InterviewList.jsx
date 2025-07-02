"use client";
import { resourcesDb as db } from "@/lib/firebase";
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
import { toast } from "sonner";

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
        collection(db, "resource"),
        where("type", "==", "interview"),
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

  const handleDelete = (interview) => {
    toast("Are you sure you want to delete this interview?", {
      description: "This action cannot be undone.",
      action: {
        label: "Delete",
        onClick: async () => {
          try {
            await deleteDoc(doc(db, "resource", interview.id));
            setInterviewList((prev) =>
              prev.filter((item) => item.id !== interview.id)
            );
            toast("Interview deleted", {
              description: "The interview has been successfully deleted.",
              type: "success",
            });
          } catch (error) {
            toast("Failed to delete interview", {
              description: "An error occurred while deleting the interview.",
              type: "error",
            });
            console.error("Error deleting interview:", error);
          }
        },
      },
      cancel: {
        label: "Cancel",
      },
      type: "warning",
    });
  };

  return (
    <div>
      <h2 className="font-medium mb-2 text-2xl">Previous Mock Interview </h2>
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
