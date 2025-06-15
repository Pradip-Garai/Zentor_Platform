"use client";

import React from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

export function RoadmapNode({
  id,
  title,
  isActive = false,
  isCompleted = false,
  onClick,
  className,
}) {
  return (
    <div
      className={cn(
        "relative group cursor-pointer flex items-center gap-3",
        className
      )}
      onClick={() => onClick?.(id)}
    >
      <motion.div
        initial={{ scale: 1 }}
        whileHover={{ scale: 1.05 }}
        className={cn(
          "flex items-center justify-center w-8 h-8 rounded-full border-2 transition-colors",
          isActive
            ? "border-primary bg-primary text-primary-foreground"
            : isCompleted
            ? "border-green-500 bg-green-500/20 text-green-700 dark:text-green-300"
            : "border-muted-foreground/30 bg-background text-muted-foreground"
        )}
      >
        {isCompleted ? (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-check"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>        ) : (
          <span className="text-sm font-medium">
            {typeof title === 'number' ? title : '•'}
          </span>
        )}
      </motion.div>
      <span 
        className={cn(
          "text-sm font-medium transition-colors",
          isActive ? "text-foreground" : "text-muted-foreground"
        )}
      >
        {title}
      </span>
      
      {/* Connecting line to next item */}
      <div className="absolute top-full left-4 w-[2px] h-6 bg-muted-foreground/20 -z-10"></div>
    </div>
  );
}

export function RoadmapNodeList({
  nodes,
  activeNodeId,
  onNodeClick,
  className,
  completedIds = [],
}) {
  return (
    <div className={cn("relative space-y-6", className)}>
      {nodes.map((node, index) => (
        <React.Fragment key={node.id}>
          <RoadmapNode 
            id={node.id}
            title={node.title}
            isActive={activeNodeId === node.id}
            isCompleted={completedIds.includes(node.id)}
            onClick={onNodeClick}
          />
          {index < nodes.length - 1 && (
            <div className="absolute top-8 left-4 w-[2px] h-[calc(100%-40px)] bg-muted-foreground/20 -z-10"></div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
