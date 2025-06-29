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

export default function CoverLetterList({ coverLetters = [], setCoverLetters }) {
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
      if (setCoverLetters) {
        setCoverLetters(prev => prev.filter(letter => letter.id !== id));
      }
      // Optionally keep router.refresh() for SSR fallback
      // router.refresh();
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
          className="relative z-10 max-w-md p-10 rounded-2xl transition-all duration-100 bg-card/90 hover:border-1 hover:border-primary w-full text-center"
        >
          <FileText className="w-16 h-16 mx-auto text-primary mb-6" />
          <h3 className="text-2xl font-semibold text-white mb-3">No Cover Letters Yet</h3>
          <p className="text-gray-400 mb-8">Create your first cover letter to get started. Personalized for your skills and job applications.</p>
          <Button
            onClick={() => router.push('/resource-arena/resume-cover-tools/cover-letter-generator/new')}
            className="bg-primary shadow-lg hover:shadow-blue-500/30 transition-all duration-300"
            size="lg"
          >
            <FilePlus2 className="h-5 w-5 mr-2" />
            Create Your First Cover Letter
          </Button>
        </motion.div>
      </div>
    );
  }  return (
    <div className="relative min-h-[50vh]">
      <DotBackground className="opacity-20" />
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 relative z-10"
      >
        {coverLetters.map((letter) => (
          <motion.div
            key={letter.id}
            variants={itemVariants}
            whileHover={{ y: 0, transition: { duration: 0.2 } }}
            className="group"
          >
            <Card className="h-full flex flex-col overflow-hidden border-1 border-primary/20  bg-gradient-to-br from-gray-900/80 to-black/90 backdrop-blur-sm transition-all duration-300 group-hover:border-gray-200 group-hover:shadow-lg group-hover:shadow-blue-500/10">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">                  
                  <Badge variant="secondary" className="mb-2 bg-blue-900/30 text-blue-300 hover:bg-blue-900/50">
                    Cover Letter
                  </Badge>                  
                  <div className="flex space-x-1">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => router.push(`/resource-arena/resume-cover-tools/cover-letter-generator/${letter.id}`)}
                      className="h-8 w-8 border-gray-700 bg-gray-800/50 text-gray-400 hover:text-blue-400 hover:border-blue-500/50 hover:bg-blue-900/20"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button 
                          variant="outline" 
                          size="icon"
                          className="h-8 w-8 border-gray-700 bg-gray-800/50 text-gray-400 hover:text-red-400 hover:border-red-500/50 hover:bg-red-900/20"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>                      <AlertDialogContent className="bg-background border">
                        <AlertDialogHeader>
                          <AlertDialogTitle className="text-gray-200">Delete Cover Letter?</AlertDialogTitle>
                          <AlertDialogDescription className="text-gray-400">
                            This action cannot be undone. This will permanently
                            delete your cover letter for <span className="text-blue-400 font-medium">{letter.jobTitle}</span> at{" "}
                            <span className="text-blue-400 font-medium">{letter.companyName}</span>.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="bg-gray-800 text-gray-300 hover:bg-gray-700 border-gray-700">
                        Cancel
                      </AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleDelete(letter.id)}
                        className="bg-red-600 hover:bg-red-700 text-white"
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
              </CardHeader>              
              <CardContent className="flex-grow pt-2">
                <h3 className="font-semibold text-xl mb-3 bg-primary text-transparent bg-clip-text leading-tight">
                  {letter.jobTitle} at {letter.companyName}
                </h3>
                <p className="text-gray-400 text-sm line-clamp-3 mb-2">
                  {letter.jobDescription}
                </p>
              </CardContent>
              <CardFooter className="pt-4 flex justify-between items-center border-t border-primary/20">
                <div className="flex items-center text-xs text-gray-500">
                  <PenLine className="h-3 w-3 mr-1 text-blue-400/70" />
                  <span>Created {format(new Date(letter.createdAt), "PPP")}</span>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => router.push(`/resource-arena/resume-cover-tools/cover-letter-generator/${letter.id}`)}
                  className="text-xs border-gray-700 hover:bg-blue-900/20 hover:opacity-70"
                >
                  View Letter
                </Button>
              </CardFooter>
            </Card>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}