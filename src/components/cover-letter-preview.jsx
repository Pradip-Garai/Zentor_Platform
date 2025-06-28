"use client";

import React, { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

// Improved markdown to HTML conversion
function simpleMarkdownToHTML(markdown) {
  if (!markdown) return "";
  
  // Clean up any potential issues with the markdown
  let cleanMarkdown = markdown.trim(); 
  
  // Handle common markdown patterns
  let html = cleanMarkdown
    // Headers
    .replace(/^# (.*$)/gm, '<h1>$1</h1>')
    .replace(/^## (.*$)/gm, '<h2>$1</h2>')
    .replace(/^### (.*$)/gm, '<h3>$1</h3>')
    .replace(/^#### (.*$)/gm, '<h4>$1</h4>')
    
    // Bold text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/__(.*?)__/g, '<strong>$1</strong>')
    
    // Italics
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/_(.*?)_/g, '<em>$1</em>')
    
    // Line breaks
    .replace(/\n\n/g, '</p><p>')
    .replace(/  \n/g, '<br />');
  
  // Lists
  // Unordered lists
  html = html.replace(/^\s*[\*\-]\s+(.*?)$/gm, '<li>$1</li>');
  html = html.replace(/(<li>.*?<\/li>\n)+/g, function(match) {
    return '<ul>' + match + '</ul>';
  });
  
  // Ordered lists
  html = html.replace(/^\s*\d+\.\s+(.*?)$/gm, '<li>$1</li>');
  html = html.replace(/(<li>.*?<\/li>\n)+/g, function(match) {
    return '<ol>' + match + '</ol>';
  });
  
  // Links
  html = html.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  
  // Handle paragraphs properly
  const paragraphs = html.split('</p><p>');
  html = '';
  for (let i = 0; i < paragraphs.length; i++) {
    let p = paragraphs[i].trim();
    if (!p.startsWith('<h') && !p.startsWith('<ul') && !p.startsWith('<ol')) {
      html += '<p>' + p + '</p>';
    } else {
      html += p;
    }
  }
  
  return html;
}

const CoverLetterPreview = ({ content }) => {  
  const [processedContent, setProcessedContent] = useState('');
  
  // Process the content when the component mounts or content changes
  useEffect(() => {
    if (content) {
      try {
        const htmlContent = simpleMarkdownToHTML(content);
        setProcessedContent(htmlContent);
      } catch (error) {
        console.error("Error converting markdown to HTML:", error);
        // Fall back to plain text if there's an error
        setProcessedContent(`<p>${content}</p>`);
      }
    }
  }, [content]);
  
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="relative font-serif"
    >
      {/* Paper-like effect */}
      <div className="absolute inset-0 bg-white dark:bg-gray-800 shadow-lg rounded-lg transform rotate-1 scale-[1.01] -z-10 opacity-70" />
      <div className="absolute inset-0 bg-white dark:bg-gray-800 shadow-lg rounded-lg transform -rotate-1 scale-[1.01] -z-20 opacity-50" />
      
      <div className={cn(
        "py-4 px-6 rounded-lg bg-white dark:bg-gray-800 overflow-hidden",
        "prose prose-gray dark:prose-invert max-w-none text-gray-800 dark:text-gray-200" 
      )}>
        {content ? (
          <div 
            className="cover-letter-content" 
            dangerouslySetInnerHTML={{ 
              __html: processedContent || '<p>Loading content...</p>' 
            }}
          />
        ) : (
          <div className="text-center italic text-gray-500">
            No content available for this cover letter.
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default CoverLetterPreview;