// src/components/ui/CircularProgress.jsx

import React from "react";

const CircularProgress = ({ percentage, size = 120, strokeWidth = 10 }) => {
  const radius = size / 2 - strokeWidth / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  const viewBoxSize = size + strokeWidth * 2; // Increase viewBox size to accommodate glow
  const center = viewBoxSize / 2; // New center coordinate

  // Always use vibrant green colors
  const gradientColors = {
    start: "#4ADE80", // Bright green
    end: "#059669", // Darker green for depth
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`} // Adjusted viewBox
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Define glow filter */}
      <defs>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="blur" />
          <feColorMatrix
            in="blur"
            type="matrix"
            values="0 0 0 0 0.29 0 0 0 0 0.87 0 0 0 0 0.5 0 0 0 0.8 0" // Enhanced green glow
            result="coloredBlur"
          />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Define gradient for more vibrant look */}
        <linearGradient id="progressGradient" gradientTransform="rotate(90)">
          <stop offset="0%" stopColor={gradientColors.start} />
          <stop offset="50%" stopColor="#2DD4BF" />{" "}
          {/* Add a teal accent in the middle for extra vibrancy */}
          <stop offset="100%" stopColor={gradientColors.end} />
        </linearGradient>

        {/* Add a radial gradient for extra depth */}
        <radialGradient
          id="greenGlow"
          cx="50%"
          cy="50%"
          r="50%"
          fx="50%"
          fy="50%"
        >
          <stop offset="0%" stopColor="#4ADE8080" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#4ADE8000" stopOpacity="0" />
        </radialGradient>

        {/* Define brighter glow for progress */}
        <filter id="vibrantGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
          <feColorMatrix
            in="blur"
            type="matrix"
            values="0 0 0 0 0.25 0 0 0 0 1 0 0 0 0 0.5 0 0 0 1 0" // Strong green glow
            result="coloredBlur"
          />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Subtle background glow */}
      <circle
        cx={center}
        cy={center}
        r={radius + strokeWidth / 2}
        fill="url(#greenGlow)"
        opacity="0.15"
      />

      {/* Background circle */}
      <circle
        cx={center} // Adjusted center
        cy={center} // Adjusted center
        r={radius}
        stroke="#2C3241" // Darker background for better contrast with green
        strokeWidth={strokeWidth}
        fill="none"
      />
      {/* Progress circle */}
      <circle
        cx={center} // Adjusted center
        cy={center} // Adjusted center
        r={radius}
        stroke="url(#progressGradient)" // Using gradient for more vibrant look
        strokeWidth={strokeWidth}
        fill="none"
        strokeDasharray={circumference}
        strokeDashoffset={strokeDashoffset}
        strokeLinecap="round"
        transform={`rotate(-90 ${center} ${center})`} // Adjusted rotation center
        style={{ transition: "stroke-dashoffset 0.5s ease-in-out" }}
        filter="url(#vibrantGlow)" // Apply the vibrant glow filter
      />
      {/* Text */}
      {/* Position text relative to the original size for centering */}
      <text
        x={size / 2 + strokeWidth} // Adjusted text position
        y={size / 2 + strokeWidth} // Adjusted text position
        dy=".3em"
        textAnchor="middle"
        fill="#ECFDF5" // Light green-tinted white for better visibility
        fontWeight="bold"
        fontSize={size * 0.2} // Dynamic font size based on circle size
        filter="url(#glow)"
      >
        {`${Math.round(percentage)}%`}
      </text>
    </svg>
  );
};

export default CircularProgress;
