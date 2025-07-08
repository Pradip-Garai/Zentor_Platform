"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Eye, Trash2, PenLine, FileText, FilePlus2 } from "lucide-react";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { deleteCoverLetter } from "@/app/api/generate-cover-letter/route";
import { useAuth } from "@/context/AuthContext";
import { motion } from "framer-motion";
import { DotBackground } from "@/components/ui/DotBackground";
import { FadeInContent } from "@/components/ui/animation-elements";
import { cn } from "@/lib/utils";

export default function CoverLetterList() {
  const router = useRouter();
  return (
    <div className="relative min-h-[60vh] flex flex-col items-center justify-center overflow-hidden">
      <DotBackground className="opacity-30" />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 max-w-md p-10 rounded-2xl transition-all duration-100 bg-card/90 hover:border-1 hover:border-primary w-full text-center"
      >
        <FileText className="w-16 h-16 mx-auto text-primary mb-6" />
        <h3 className="text-2xl font-semibold text-white mb-3">Cover Letters Are Not Saved</h3>
        <p className="text-gray-400 mb-8">You can generate a new cover letter, but it will not be saved after you leave this page.</p>
        <Button
          onClick={() => router.push('/resource-arena/resume-cover-tools/cover-letter-generator/new')}
          className="bg-primary shadow-lg hover:shadow-blue-500/30 transition-all duration-300"
          size="lg"
        >
          <FilePlus2 className="h-5 w-5 mr-2" />
          Create New Cover Letter
        </Button>
      </motion.div>
    </div>
  );
}