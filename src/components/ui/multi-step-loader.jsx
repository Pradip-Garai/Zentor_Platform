"use client";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { useState, useEffect } from "react";

const CheckIcon = ({
  className
}) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className={cn("w-6 h-6 ", className)}>
      <path d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
    </svg>
  );
};

const CheckFilled = ({
  className
}) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={cn("w-6 h-6 ", className)}>
      <path
        fillRule="evenodd"
        d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12Zm13.36-1.814a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z"
        clipRule="evenodd" />
    </svg>
  );
};

const LoaderCore = ({
  loadingStates,
  value = 0
}) => {
  return (
    <div className="flex relative justify-start w-full flex-col">
      {loadingStates.map((loadingState, index) => {
        const distance = Math.abs(index - value);
        const opacity = Math.max(1 - distance * 0.2, 0); // Minimum opacity is 0, keep it 0.2 if you're sane.

        return (
          <motion.div
            key={`loader-step-${index}`}
            className={cn("text-left flex gap-3 mb-4")}
            initial={{ opacity: 0 }}
            animate={{ opacity: opacity }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex-shrink-0">
              {index > value && (
                <CheckIcon className="text-white h-5 w-5" />
              )}
              {index <= value && (
                <CheckFilled
                  className={cn("h-5 w-5 text-white", value === index &&
                    "text-lime-500 opacity-100")} />
              )}
            </div>
            <span
              className={cn(
                "text-white text-sm sm:text-base break-words leading-tight",
                value === index && "text-lime-500 opacity-100 font-medium"
              )}
            >
              {loadingState.text}
            </span>
          </motion.div>
        );
      })}
    </div>
  );
};

export const MultiStepLoader = ({
  loadingStates,
  loading,
  duration = 2000,
  loop = true
}) => {
  const [currentState, setCurrentState] = useState(0);
  const [showLoader, setShowLoader] = useState(false);
  
  // Control visibility with a slight delay for exit animations
  useEffect(() => {
    if (loading) {
      setShowLoader(true);
    } else {
      // Small delay before hiding to allow exit animation to complete
      const hideTimeout = setTimeout(() => {
        setShowLoader(false);
      }, 300);
      return () => clearTimeout(hideTimeout);
    }
  }, [loading]);
  // Control step animations
  useEffect(() => {
    if (!loading) {
      setCurrentState(0);
      return;
    }
    
    const timeout = setTimeout(() => {
      setCurrentState((prevState) =>
        loop
          ? prevState === loadingStates.length - 1
            ? 0
            : prevState + 1
          : Math.min(prevState + 1, loadingStates.length - 1));
    }, duration);

    return () => clearTimeout(timeout);
  }, [currentState, loading, loop, loadingStates.length, duration]);
    // Update document body class when loader is shown/hidden
  useEffect(() => {
    if (showLoader) {
      document.body.classList.add('loading-portal-active');
      // Mark start time for safety timeout
      const portalElement = document.getElementById('zentor-loading-portal');
      if (portalElement) {
        portalElement.setAttribute('data-loading-start', Date.now().toString());
      }
    } else {
      document.body.classList.remove('loading-portal-active');
    }
    
    return () => {
      document.body.classList.remove('loading-portal-active');
    };
  }, [showLoader]);
  
  return (
    <AnimatePresence mode="wait">
      {showLoader && (
        <motion.div
          key="loader-overlay"
          id="zentor-loading-portal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="w-full h-full fixed inset-0 z-[100] flex items-center justify-center"
          style={{ pointerEvents: 'all' }} // Mark as active for the escape script
        >
          {/* Dark overlay with blur */}          
          <motion.div 
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <div className="relative flex-col z-10 flex items-center justify-center h-full px-4 sm:px-6 md:px-8">
            <div className="max-w-md w-full mx-auto">
              <LoaderCore value={currentState} loadingStates={loadingStates} />
            </div>
            
            {/* Optional escape instructions */}
            <div className="absolute bottom-10 w-full text-center text-xs text-gray-400 opacity-75">
              Press ESC to cancel if needed
            </div>
          </div>
          
          <div className="bg-gradient-to-t inset-x-0 z-20 bottom-0 bg-transparent justify-center items-center h-full absolute [mask-image:radial-gradient(900px_at_center,transparent_30%,black)]" />
        </motion.div>
      )}
    </AnimatePresence>
  );
};
