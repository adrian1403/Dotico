"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Image from "next/image";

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
    }
  }, []);

  useEffect(() => {
    if (initialImages.length === 0) {
      setTimeout(() => {
        fetchImages();
      }, 0);
    }
  }, [fetchImages, initialImages.length]);

  useEffect(() => {
    if (images.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [images.length]);

  const defaultImage = "https://lh3.googleusercontent.com/aida-public/AB6AXuD0XzP2MD_EmxaCdVAejVka0KsqXdSYd4zaZuX_xFaxCxFS3PxF2zs5TpHDX8TkUe-D7Z-xeZ9JXFFoMLYojzhM2yTosG5EgZAo7_o7f4UDiMCnzLMcvfOf7nX3f8Fs-Co6ZKzeLKsTAjSaZzuMLb647f_rnvYPP8IrqboEh0JLa1QCUn3vKBc1vd9cQpErfHHHbwuexH7Hqp8GSnjwaXuw-oyvw4x2iAfMvQgpEvQ2G_XxGo8ggLpC2y9-JJy69Jo8wl9kHmU0EZY";

  return (
    <section className="relative h-[560px] md:h-[640px] mx-4 md:mx-margin-page mt-stack-lg rounded-3xl overflow-hidden group">
      <div className="absolute inset-0 z-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={images.length > 0 ? images[currentIndex].id : "default"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            className="absolute inset-0 w-full h-full"
          >
            <Image 
              src={images.length > 0 ? images[currentIndex].url : defaultImage} 
              alt="Duerme mejor desde la primera noche"
              className="w-full h-full object-cover"
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1440px) 95vw, 1440px"
              priority={true}
              loading="eager"
              quality={95}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-on-surface/75 to-transparent"></div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="absolute inset-0 flex items-center px-6 md:px-24 z-10">
        <div className="max-w-2xl text-on-primary">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
          >
            <h1 className="font-display text-3xl md:text-5xl lg:text-[48px] font-bold mb-stack-md leading-tight tracking-tight">
              Duerme mejor desde la primera noche
            </h1>
            <p className="font-body text-sm md:text-lg mb-stack-lg opacity-90 leading-relaxed max-w-xl">
              Cabeceras, colchones y soluciones de descanso diseñadas para transformar tu hogar con comodidad, estilo y practicidad.
            </p>
            <div className="flex flex-wrap gap-stack-md">
              <Link
                href="/productos"
                className="bg-primary text-on-primary px-8 py-4 rounded-xl font-label text-sm font-semibold hover:bg-primary-container active:scale-95 transition-all text-center"
              >
                Comprar ahora
              </Link>
              <Link
                href="/productos?oferta=true"
                className="bg-surface-container-lowest text-on-surface px-8 py-4 rounded-xl font-label text-sm font-semibold hover:bg-surface-variant active:scale-95 transition-all text-center"
              >
                Ofertas Hot Sale
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      {images.length > 1 && (
        <div className="absolute bottom-6 right-6 z-20 flex gap-2">
          <button 
            onClick={() => setCurrentIndex((prev) => (prev - 1 + images.length) % images.length)}
            className="w-10 h-10 flex items-center justify-center border border-white/20 text-white hover:bg-white/20 rounded-full bg-black/10 backdrop-blur-md transition-all cursor-pointer"
            aria-label="Previous slide"
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span>
          </button>
          <button 
            onClick={() => setCurrentIndex((prev) => (prev + 1) % images.length)}
            className="w-10 h-10 flex items-center justify-center border border-white/20 text-white hover:bg-white/20 rounded-full bg-black/10 backdrop-blur-md transition-all cursor-pointer"
            aria-label="Next slide"
          >
            <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </button>
        </div>
      )}
    </section>
  );
}
