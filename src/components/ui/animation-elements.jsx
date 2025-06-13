"use client";

import React, { useRef, useEffect } from "react";
import { motion, useAnimation, useInView } from "framer-motion";
import { cn } from "@/lib/utils";

export const ProgressLine = ({ className, strokeWidth = 3, color = "#3B82F6", height = "100%" }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px 0px" });
  const pathAnimation = useAnimation();

  useEffect(() => {
    if (isInView) {
      pathAnimation.start({
        pathLength: 1,
        transition: { delay: 0.2, duration: 1.2, ease: "easeOut" }
      });
    }
  }, [isInView, pathAnimation]);

  return (
    <div ref={ref} className={cn("relative", className)}>
      <svg 
        className="absolute inset-0 w-full h-full" 
        xmlns="http://www.w3.org/2000/svg"
        style={{ height }}
      >
        <motion.path
          d="M10 0L10 1000"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray="1, 8"
          initial={{ pathLength: 0 }}
          animate={pathAnimation}
        />
      </svg>
    </div>
  );
};

export const FadeInContent = ({ children, delay = 0, className }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px 0px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      transition={{ duration: 0.6, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
