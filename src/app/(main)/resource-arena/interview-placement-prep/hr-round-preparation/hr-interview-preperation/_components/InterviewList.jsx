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
import { toast } from "sonner";

function InterviewList() {
  return (
    <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-6 rounded-xl my-6">
      <h2 className="font-medium mb-2 text-2xl">No Previous Mock Interviews</h2>
      <p>Your mock interview data is <strong>not saved</strong>. Once you leave or refresh this page, your questions, answers, and feedback will be lost.</p>
    </div>
  );
}

export default InterviewList;
