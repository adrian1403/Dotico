"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

interface SliderImage {
  id: string;
  url: string;
  order: number;
}

export default function HeroSlider({ 
  initialImages = [] 
}: { 
  initialImages?: SliderImage[] 
}) {
  const [images, setImages] = useState<SliderImage[]>(initialImages);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(initialImages.length === 0);

  const fetchImages = useCallback(async () => {
    try {
      const res = await fetch("/api/slider");
      if (res.ok) {
        const data = await res.json();
        if (data.length > 0) {
          setImages(data);
        }
      }
    } catch (err) {
      console.error("Error fetching slider images:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialImages.length === 0) {
      fetchImages();
    }
  }, [fetchImages, initialImages.length]);

  // Auto-play
  useEffect(() => {
    if (images.length <= 1) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 10000);

    return () => clearInterval(timer);
  }, [images.length]);

  const defaultImage = "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=2000&q=80";

  return (
    <section className="relative h-[75vh] flex items-center justify-center overflow-hidden">
      {/* Dynamic Background Slider */}
      <div className="absolute inset-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={images.length > 0 ? images[currentIndex].id : "default"}
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            className="absolute inset-0"
          >
            <img 
              src={images.length > 0 ? images[currentIndex].url : defaultImage} 
              alt="Hero Background"
              className="w-full h-full object-cover object-center"
            />
          </motion.div>
        </AnimatePresence>
      </div>

      
      {/* Content Overlay - Positioned at the bottom above indicators */}
      <div className="absolute bottom-24 left-0 right-0 z-10 px-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 max-w-4xl mx-auto"
        >
          {[
            { label: "Cabeceras", icon: "🛏️", path: "/productos?categoria=Cabeceras" },
            { label: "Colchones", icon: "☁️", path: "/productos?categoria=Colchones" },
            { label: "Bases", icon: "🏗️", path: "/productos?categoria=Bases" },
            { label: "HotSales", icon: "🔥", path: "/productos?oferta=true" },
          ].map((btn, i) => (
            <Link key={i} href={btn.path} className="group relative bg-white/60 backdrop-blur-xl border border-brand-900/10 p-8 rounded-[2rem] hover:bg-brand-900 hover:text-white transition-all hover:-translate-y-2 shadow-lg hover:shadow-2xl">
              <span className="text-3xl mb-4 block group-hover:scale-110 transition-transform">{btn.icon}</span>
              <span className="text-[11px] font-black uppercase tracking-[0.3em]">{btn.label}</span>
            </Link>
          ))}
        </motion.div>
      </div>

      {/* Navigation Buttons */}
      {images.length > 1 && (
        <>
          <button 
            onClick={() => setCurrentIndex((prev) => (prev - 1 + images.length) % images.length)}
            className="absolute left-6 top-1/2 -translate-y-1/2 z-30 bg-white/10 backdrop-blur-md border border-white/20 text-white p-4 rounded-full hover:bg-white hover:text-brand-900 transition-all shadow-xl active:scale-95 group"
            aria-label="Anterior"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button 
            onClick={() => setCurrentIndex((prev) => (prev + 1) % images.length)}
            className="absolute right-6 top-1/2 -translate-y-1/2 z-30 bg-white/10 backdrop-blur-md border border-white/20 text-white p-4 rounded-full hover:bg-white hover:text-brand-900 transition-all shadow-xl active:scale-95 group"
            aria-label="Siguiente"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </>
      )}

      {/* Slider Indicators */}
      {images.length > 1 && (
        <div className="absolute bottom-10 left-0 right-0 flex justify-center gap-2 z-20">
          {images.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIndex(i)}
              className={`h-1 transition-all duration-500 rounded-full ${
                currentIndex === i ? "w-8 bg-brand-900" : "w-2 bg-brand-900/20"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
