'use client';

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { FilePlus2, FileText, Sparkles, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import CoverLetterList from "@/components/cover-letter-list";
import { getCoverLetters } from "@/app/api/generate-cover-letter/route";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { DotBackground } from "@/components/ui/DotBackground";
import { FadeInContent } from "@/components/ui/animation-elements";
import { LoadingScreen } from "@/components/ui/loading-screen";
import { cn } from "@/lib/utils";

export default function CoverLetterPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/resource-arena/resume-cover-tools/cover-letter-generator/new");
  }, [router]);
  return null;
} 