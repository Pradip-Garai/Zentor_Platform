"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import CoverLetterPreview from "@/components/cover-letter-preview";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Clipboard, Download } from "lucide-react";
import { motion } from "framer-motion";

export default function CoverLetterResultPage() {
  const router = useRouter();
  const [coverLetter, setCoverLetter] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Read the cover letter from localStorage
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('zentor_cover_letter_result');
      if (stored) {
        setCoverLetter(JSON.parse(stored));
        localStorage.removeItem('zentor_cover_letter_result');
      }
    }
  }, []);

  const handleCopy = () => {
    if (coverLetter && coverLetter.content) {
      navigator.clipboard.writeText(coverLetter.content);
      setCopied(true);
      toast.success("Cover letter copied to clipboard!");
      setTimeout(() => setCopied(false), 1500);
    }
  };

  const handleDownload = () => {
    if (coverLetter && coverLetter.content) {
      const blob = new Blob([coverLetter.content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'cover-letter.txt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  if (!coverLetter) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <h2 className="text-2xl font-bold mb-4">No Cover Letter Found</h2>
        <Button onClick={() => router.push("/resource-arena/resume-cover-tools/cover-letter-generator/new")}>Generate a New Cover Letter</Button>
      </div>
    );
  }

  return (
    <motion.div
      className="min-h-screen mt-10 flex flex-col items-center justify-center bg-black/80 px-4 py-10"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div className="w-full max-w-6xl mx-auto">
        <motion.div
          className="rounded-2xl p- md:p-12 mb-8"
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <h2 className="text-3xl md:text-4xl font-extrabold text-center mb-6 bg-primary text-transparent bg-clip-text drop-shadow-lg">
            Your Generated Cover Letter
          </h2>
          <div className="flex flex-col sm:flex-row justify-end gap-3 mb-4">
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopy}
              className="flex items-center gap-2"
              title={copied ? "Copied!" : "Copy to clipboard"}
            >
              <Clipboard className="h-4 w-4" />
              {copied ? "Copied" : "Copy"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleDownload}
              className="flex items-center gap-2"
              title="Download as .txt"
            >
              <Download className="h-4 w-4" />
              Download
            </Button>
          </div>
          <div className="mt-2">
            <CoverLetterPreview content={coverLetter.content} />
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
} 