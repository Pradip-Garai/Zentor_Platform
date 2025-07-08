'use client';

import Link from "next/link";
import { ArrowLeft, FileX } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { DotBackground } from "@/components/ui/DotBackground";
import { motion } from "framer-motion";

export default function NotFound() {
  return (
    <div className="relative bg-black/90 min-h-screen py-8 overflow-hidden">
      <DotBackground className="opacity-30" />
      
      <div className="max-w-7xl mx-auto relative z-10 px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6"
        >
          <Link href="/resource-arena/resume-cover-tools/cover-letter-generator">
            <Button variant="ghost" className="gap-2 group">
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
              Back to Cover Letters
            </Button>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-lg mx-auto"
        >
          <Card className="border-2 border-gray-200 dark:border-gray-700 transition-all duration-300 shadow-lg bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm">
            <CardHeader className="text-center pb-2">
              <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="mx-auto mb-4 p-6 rounded-full bg-gray-50 dark:bg-gray-800/20"
              >
                <FileX className="h-12 w-12 text-gray-500 dark:text-gray-400" />
              </motion.div>
              <CardTitle className="text-2xl font-bold bg-gradient-to-b from-gray-400 via-gray-200 to-gray-600 text-transparent bg-clip-text">
                Cover Letter Not Found
              </CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-400 mt-2">
                The cover letter you're looking for doesn't exist or you don't have permission to view it.
              </CardDescription>
            </CardHeader>
            
            <CardContent className="text-center">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                You can create a new cover letter or return to your cover letters list.
              </p>
            </CardContent>
            
            <CardFooter className="flex justify-center gap-4 pt-2 pb-6">
              <Link href="/resource-arena/resume-cover-tools/cover-letter-generator">
                <Button variant="outline">
                  View My Cover Letters
                </Button>
              </Link>
              
              <Link href="/resource-arena/resume-cover-tools/cover-letter-generator/new">
                <Button className="bg-gradient-to-r from-gray-600 to-gray-800 hover:from-gray-700 hover:to-gray-900">
                  Create New Cover Letter
                </Button>
              </Link>
            </CardFooter>
          </Card>
        </motion.div>
      </div>
    </div>
  );
} 