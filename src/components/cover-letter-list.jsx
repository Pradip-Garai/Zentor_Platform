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

export default function CoverLetterList({ coverLetters = [] }) {
  const router = useRouter();
  const { user } = useAuth();

  const handleDelete = async (id) => {
    try {
      if (!user) {
        toast.error("You must be logged in to delete cover letters");
        return;
      }
      // Pass the user ID from auth context
      await deleteCoverLetter(id, user.uid);
      toast.success("Cover letter deleted successfully!");
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Failed to delete cover letter");
    }
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { duration: 0.5 } },
  };
  console.log("Cover letters received in list component:", coverLetters?.length || 0);
  console.log("Cover letter IDs:", Array.isArray(coverLetters) ? coverLetters.map(cl => cl.id).join(", ") : "none");
  
  if (!Array.isArray(coverLetters) || coverLetters.length === 0) {
    return (
      <div className="relative min-h-[60vh] flex flex-col items-center justify-center overflow-hidden">
        <DotBackground className="opacity-30" />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative z-10 max-w-md w-full"
        >
        </motion.div>
      </div>
    );
  }
  return (
    <div className="relative min-h-[50vh]">
      <DotBackground className="opacity-20" />
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10"
      >
        {coverLetters.map((letter) => (
          <motion.div
            key={letter.id}
            variants={itemVariants}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className="group"
          >
            <Card className="h-full flex flex-col overflow-hidden border-2 border-transparent transition-all duration-300 group-hover:border-gray-300 group-hover:shadow-lg">
              <CardHeader>
                <div className="flex justify-between items-start">                  <Badge variant="secondary" className="mb-2">
                    Cover Letter
                  </Badge>
                  <div className="flex space-x-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => router.push(`/resource-arena/resume-cover-tools/cover-letter-generator/${letter.id}`)}
                      className="h-8 w-8 text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          className="h-8 w-8 text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Cover Letter?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone. This will permanently
                            delete your cover letter for {letter.jobTitle} at{" "}                        {letter.companyName}.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleDelete(letter.id)}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
              </CardHeader>
              <CardContent className="flex-grow">                <h3 className="font-semibold text-lg mb-2 bg-gradient-to-r from-gray-400 to-gray-600 text-transparent bg-clip-text">
                  {letter.jobTitle} at {letter.companyName}
                </h3>
                <p className="text-muted-foreground text-sm line-clamp-3 mb-2">
                  {letter.jobDescription}
                </p>
              </CardContent>
              <CardFooter className="pt-0 flex justify-between items-center border-t border-gray-100 dark:border-gray-800">
                <div className="flex items-center text-xs text-gray-500">
                  <PenLine className="h-3 w-3 mr-1" />
                  <span>Created {format(new Date(letter.createdAt), "PPP")}</span>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => router.push(`/resource-arena/resume-cover-tools/cover-letter-generator/${letter.id}`)}
                  className="text-xs"
                >
                  View
                </Button>
              </CardFooter>
            </Card>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}