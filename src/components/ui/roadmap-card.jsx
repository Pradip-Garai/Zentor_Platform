"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export const RoadmapCard = ({
  children,
  className,
  containerClassName,
  onClick,
}) => {
  const reference = useRef(null);
  const [isMobile, setIsMobile] = useState(false);
  
  // Check if we're on mobile on component mount
  useState(() => {
    setIsMobile(window.innerWidth < 768);
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);

  const handleMouseMove = (e) => {
    if (!reference.current || isMobile) return;
    
    const { clientX, clientY } = e;
    const { height, width, left, top } = reference.current.getBoundingClientRect();
    
    const x = (clientX - left) / width - 0.5;
    const y = (clientY - top) / height - 0.5;
    
    setPosition({ x, y });
    setOpacity(1);
  };

  const handleMouseLeave = () => {
    setOpacity(0);
    setPosition({ x: 0, y: 0 });
  };

  const strength = 25; // Adjust this for more or less tilt

  return (
    <motion.div
      ref={reference}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{
        transform: isMobile 
          ? "none" 
          : `perspective(1000px) rotateX(${position.y * strength}deg) rotateY(${position.x * -strength}deg) scale3d(1, 1, 1)`,
        transition: "all 400ms cubic-bezier(0.03, 0.98, 0.52, 0.99) 0s",
      }}
      className={cn("relative group cursor-pointer", containerClassName)}
      whileHover={{ scale: isMobile ? 1.02 : 1 }}
      transition={{ duration: 0.2 }}
    >
      <div
        className={cn(
          "h-full w-full rounded-lg border border-neutral-100 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/50 backdrop-blur-sm overflow-hidden",
          className
        )}
      >
        {children}
      </div>
      <motion.div
        className="absolute -inset-px rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 opacity-0 group-hover:opacity-40 dark:group-hover:opacity-20 transition duration-300"
        style={{
          opacity: opacity / 4,
        }}
      />
      <motion.div
        className="pointer-events-none absolute -inset-px rounded-lg opacity-0 group-hover:opacity-100"
        style={{
          opacity,
          background: `radial-gradient(600px circle at ${position.x * 100 + 50}% ${position.y * 100 + 50}%, rgba(120,119,198,0.1), transparent 40%)`,
        }}
      />
    </motion.div>
  );
};
