"use client";

import { motion } from "framer-motion";
import Image from "next/image";

export default function HotSaleBadge({ 
  size = "medium",
  className = ""
}: { 
  size?: "small" | "medium" | "large";
  className?: string;
}) {
  const sizeMap = {
    small: "w-20 h-20",
    medium: "w-24 h-24",
    large: "w-36 h-36"
  };

  return (
    <motion.div 
      initial={{ rotate: -6, y: 0, scale: 0.95 }}
      animate={{ 
        rotate: [ -6, 6, -6 ],
        y: [ 0, -8, 0 ],
        scale: [ 0.95, 1.05, 0.95 ],
      }}
      transition={{ 
        duration: 2.5, 
        repeat: Infinity,
        ease: "easeInOut"
      }}
      className={`${sizeMap[size]} drop-shadow-2xl pointer-events-none relative ${className}`}
    >
      <Image 
        src="/images/hotsale.png" 
        alt="Hot Sale" 
        fill
        sizes="150px"
        className="object-contain filter drop-shadow-[0_4px_6px_rgba(0,0,0,0.25)]"
        priority
      />
    </motion.div>
  );
}
