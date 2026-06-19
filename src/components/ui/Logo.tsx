"use client";

import React from "react";
import Image from "next/image";

interface LogoProps {
  variant?: "light" | "dark";
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
}

export default function Logo({ variant = "light", className = "", size = "md" }: LogoProps) {
  const sizes = {
    sm: "h-8",
    md: "h-12 md:h-14",
    lg: "h-20 md:h-24",
    xl: "h-32 md:h-40",
  };

  // The logosvg.svg probably has its own color. 
  // If we need a white version for the dark admin bar, we use a filter.
  const filterClass = variant === "light" ? "brightness-0 invert" : "";

  return (
    <div className={`relative flex items-center ${sizes[size]} ${className} aspect-[3/1]`}>
      <Image 
        src="/images/logosvg2.svg" 
        alt="DOTICO" 
        className={`object-contain transition-all duration-300 ${filterClass}`}
        fill
        sizes="(max-width: 768px) 150px, 250px"
        priority
      />
    </div>
  );
}
