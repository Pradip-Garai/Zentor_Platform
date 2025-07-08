import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { Trash2, Calendar, Briefcase, ArrowRight } from "lucide-react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";

// This component is no longer used as interviews are not stored.
export default function InterviewItemCard() {
  return null;
}
