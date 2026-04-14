"use client";

import React from "react";

interface LogoProps {
  variant?: "light" | "dark";
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
}

export default function Logo({ variant = "light", className = "", size = "md" }: LogoProps) {
  const sizes = {
    sm: "text-[20px]",
    md: "text-[28px] md:text-[32px]",
    lg: "text-[40px] md:text-[48px]",
    xl: "text-[52px] md:text-[64px]",
  };

  const textColor = variant === "light" ? "text-white" : "text-black";

  return (
    <div className={`relative inline-flex items-baseline font-black tracking-tighter leading-none select-none ${sizes[size]} ${textColor} ${className}`}>
      <span>D</span>
      <span className="relative">
        O
        {/* Reclining person silhouette in the first O */}
        <svg 
          className="absolute inset-0 w-[60%] h-[60%] m-auto translate-y-[10%] drop-shadow-sm" 
          viewBox="0 0 100 100" 
          fill="currentColor"
        >
          {/* Detailed Reclining Figure */}
          <circle cx="28" cy="40" r="12" /> {/* Head */}
          <path d="M35 55c2 0 15 5 25 10 10 5 25 5 35 0L85 85H30l-10-25c-2-5 5-10 15-5z" /> {/* Body */}
        </svg>
      </span>
      <span>TICO</span>
      <sup className="text-[0.4em] font-bold ml-0.5 mt-1 top-[-1.2em]">&reg;</sup>
    </div>
  );
}
