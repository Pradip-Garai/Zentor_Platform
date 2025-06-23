// src/components/ui/CircularProgress.jsx

import React from "react";

const CircularProgress = ({ percentage, size = 120, strokeWidth = 10 }) => {
  const radius = size / 2 - strokeWidth / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  const viewBoxSize = size + strokeWidth * 2; // Increase viewBox size to accommodate glow
  const center = viewBoxSize / 2; // New center coordinate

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
          <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Background circle */}
      <circle
        cx={center} // Adjusted center
        cy={center} // Adjusted center
        r={radius}
        stroke="#4B5563" // Gray-600
        strokeWidth={strokeWidth}
        fill="none"
      />
      {/* Progress circle */}
      <circle
        cx={center} // Adjusted center
        cy={center} // Adjusted center
        r={radius}
        stroke="#10B981" // Green-500
        strokeWidth={strokeWidth}
        fill="none"
        strokeDasharray={circumference}
        strokeDashoffset={strokeDashoffset}
        strokeLinecap="round"
        transform={`rotate(-90 ${center} ${center})`} // Adjusted rotation center
        style={{ transition: "stroke-dashoffset 0.5s ease-in-out" }}
        filter="url(#glow)" // Apply the glow filter
      />
      {/* Text */}
      {/* Position text relative to the original size for centering */}
      <text
        x={size / 2 + strokeWidth} // Adjusted text position
        y={size / 2 + strokeWidth} // Adjusted text position
        dy=".3em"
        textAnchor="middle"
        className="text-xl font-bold text-white"
      >
        {`${Math.round(percentage)}%`}
      </text>
    </svg>
  );
};

export default CircularProgress;
