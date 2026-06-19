"use client";

import React, { useState, useEffect } from "react";
import Image, { ImageProps } from "next/image";

interface SafeImageProps extends Omit<ImageProps, "onError"> {
  fallbackSrc?: string;
}

const DEFAULT_FALLBACK = "/Img_Products/1775505741010-WhatsApp-Image-2026-03-27-at-4.27.42-PM-(2).webp";

export default function SafeImage({ src, fallbackSrc = DEFAULT_FALLBACK, alt, ...props }: SafeImageProps) {
  const [imgSrc, setImgSrc] = useState<string>(DEFAULT_FALLBACK);

  useEffect(() => {
    // If src is a valid non-empty string, try loading it; otherwise use fallbackSrc
    if (src && typeof src === "string" && src.trim() !== "") {
      // Fix paths that reference local uploads folder that isn't committed/pushed on Vercel
      if (src.startsWith("/uploads/") || src.startsWith("uploads/")) {
        setImgSrc(fallbackSrc);
      } else {
        setImgSrc(src);
      }
    } else {
      setImgSrc(fallbackSrc);
    }
  }, [src, fallbackSrc]);

  return (
    <Image
      {...props}
      src={imgSrc}
      alt={alt || "Imagen de producto"}
      onError={() => {
        if (imgSrc !== fallbackSrc) {
          setImgSrc(fallbackSrc);
        }
      }}
    />
  );
}
