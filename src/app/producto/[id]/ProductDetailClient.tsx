"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/context/CartContext";
import HotSaleBadge from "@/components/ui/HotSaleBadge";

interface ProductDetailClientProps {
  product: {
    id: string;
    name: string;
    description: string;
    price: number;
    stock: number;
    imageUrl: string | null;
    category: string | null;
    isHotSale: boolean;
    
    originalPrice?: number | null;
    discountPercentage?: number | null;
    images?: string | null;
    
    specIndividual?: string | null;
    specMatrimonial?: string | null;
    specQueen?: string | null;
    specKing?: string | null;
    specPeso?: string | null;
    
    materialEspumas?: string | null;
    materialTextil?: string | null;
    materialSoporte?: string | null;
    
    envioPremium?: string | null;
    garantiaNoches?: string | null;
    garantiaAnos?: string | null;
    confortDescription?: string | null;
    specTable?: string | null;
    colors?: string | null;
  };
}

const SIZES_CONFIG = [
  { name: "Individual", dimensions: "100 x 190 cm", offset: -1500 },
  { name: "Matrimonial", dimensions: "135 x 190 cm", offset: 0 },
  { name: "Queen Size", dimensions: "150 x 190 cm", offset: 1200 },
  { name: "King Size", dimensions: "200 x 190 cm", offset: 2500 },
];

const COLORS_CONFIG = [
  { name: "Gris Jaspeado", hex: "#8e9095", bgClass: "bg-[#8e9095]" },
  { name: "Duna Arena", hex: "#d2bba0", bgClass: "bg-[#d2bba0]" },
  { name: "Charcoal Profundo", hex: "#2c2e35", bgClass: "bg-[#2c2e35]" },
];

export default function ProductDetailClient({ product }: ProductDetailClientProps) {
  const router = useRouter();
  const { addToCart, setIsOpen: setCartOpen } = useCart();
  
  // Parse colors dynamically
  const colors = (() => {
    if (product.colors) {
      try {
        const parsed = typeof product.colors === 'string' ? JSON.parse(product.colors) : product.colors;
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (e) {
        console.error("Error parsing product colors", e);
      }
    }
    return COLORS_CONFIG;
  })();

  // Configurations State
  const [selectedSize, setSelectedSize] = useState(SIZES_CONFIG[1]); // Default Matrimonial
  const [selectedColor, setSelectedColor] = useState(colors[0] || COLORS_CONFIG[0]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [sizeModalOpen, setSizeModalOpen] = useState(false);

  // Accordion State
  const [accordions, setAccordions] = useState({
    description: true,
    specs: false,
    materials: false,
    shipping: false,
  });

  const toggleAccordion = (key: keyof typeof accordions) => {
    setAccordions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Price Calculation
  const activePrice = Math.max(1999, product.price + selectedSize.offset);
  const monthlyPayment = (activePrice / 3).toFixed(2);

  const FALLBACK_IMAGES = [
    "/Img_Products/1775505741010-WhatsApp-Image-2026-03-27-at-4.27.42-PM-(2).webp",
    "/Img_Products/1775505649789-WhatsApp-Image-2026-03-27-at-4.27.42-PM-(1).webp",
    "/Img_Products/1775504870745-WhatsApp-Image-2026-03-27-at-4.27.42-PM.webp",
    "/Img_Products/1775504877868-WhatsApp-Image-2026-03-27-at-4.27.43-PM-(2).webp",
  ];

  // State to track if an image at a specific gallery index has failed to load
  const [brokenImages, setBrokenImages] = useState<boolean[]>([]);

  const handleImageError = (index: number) => {
    setBrokenImages((prev) => {
      const updated = [...prev];
      updated[index] = true;
      return updated;
    });
  };

  // Gallery view simulations with state-driven fallbacks
  const galleryImages = (() => {
    if (product.images) {
      try {
        const parsed = typeof product.images === 'string' ? JSON.parse(product.images) : product.images;
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (e) {
        console.error("Error parsing product gallery images", e);
      }
    }
    if (product.imageUrl) {
      return [product.imageUrl, ...FALLBACK_IMAGES.slice(1)];
    }
    return FALLBACK_IMAGES;
  })();

  const getDisplayImage = (index: number) => {
    const url = galleryImages[index];
    if (brokenImages[index] || !url || url.trim() === "") {
      return FALLBACK_IMAGES[index % FALLBACK_IMAGES.length];
    }
    return url;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setMousePos({ x, y });
  };

  // Add to cart helper with custom variant
  const handleAddToCart = () => {
    const variantId = `${product.id}-${selectedSize.name.replace(/\s+/g, "")}-${selectedColor.name.replace(/\s+/g, "")}`;
    const variantName = `${product.name} (${selectedSize.name} / ${selectedColor.name})`;
    
    addToCart({
      id: variantId,
      name: variantName,
      price: activePrice,
      imageUrl: product.imageUrl,
      isHotSale: product.isHotSale,
    });
  };

  const handleBuyNow = () => {
    const variantId = `${product.id}-${selectedSize.name.replace(/\s+/g, "")}-${selectedColor.name.replace(/\s+/g, "")}`;
    const variantName = `${product.name} (${selectedSize.name} / ${selectedColor.name})`;

    addToCart({
      id: variantId,
      name: variantName,
      price: activePrice,
      imageUrl: product.imageUrl,
      isHotSale: product.isHotSale,
    });
    setCartOpen(false);
    router.push("/checkout");
  };

  return (
    <div className="min-h-screen bg-background pb-24 font-body text-on-surface">
      {/* Breadcrumbs */}
      <div className="max-w-7xl mx-auto px-6 md:px-margin-page pt-8 pb-6">
        <nav className="font-label text-[10px] uppercase tracking-[0.25em] flex items-center gap-3 text-outline">
          <Link href="/" className="hover:text-primary transition-colors">Tienda</Link>
          <span>/</span>
          <Link href="/productos" className="hover:text-primary transition-colors">Productos</Link>
          <span>/</span>
          <span className="text-primary font-semibold">{product.category || "General"}</span>
        </nav>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-6 md:px-margin-page">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          
          {/* LEFT COLUMN: Gallery & Highlights */}
          <div className="lg:col-span-7 space-y-12">
            
            {/* Gallery Wrapper */}
            <div className="space-y-4">
              {/* Main Image Container */}
              <div 
                className="relative aspect-[4/3] bg-surface-container-lowest border border-outline-variant/30 rounded-2xl overflow-hidden group cursor-zoom-in"
                onMouseEnter={() => setIsZoomed(true)}
                onMouseLeave={() => setIsZoomed(false)}
                onMouseMove={handleMouseMove}
              >
                <div 
                  className="w-full h-full relative transition-transform duration-200"
                  style={{
                    transform: isZoomed ? "scale(1.8)" : "scale(1)",
                    transformOrigin: `${mousePos.x}% ${mousePos.y}%`
                  }}
                >
                  <Image 
                    src={getDisplayImage(activeImageIndex)} 
                    alt={`${product.name} - Vista ${activeImageIndex + 1}`} 
                    className={`w-full h-full object-cover transition-all duration-700 ${
                      activeImageIndex % 4 === 1 ? "saturate-[1.1] contrast-[1.05] brightness-[0.98]" :
                      activeImageIndex % 4 === 2 ? "hue-rotate-15 contrast-[0.95]" :
                      activeImageIndex % 4 === 3 ? "grayscale brightness-[0.95]" : ""
                    }`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 55vw"
                    priority={true}
                    onError={() => handleImageError(activeImageIndex)}
                  />
                </div>

                {/* Hot Sale Badge floating */}
                {product.isHotSale && (
                  <div className="absolute top-6 left-6 z-10 pointer-events-none scale-90">
                    <HotSaleBadge size="medium" />
                  </div>
                )}
                
                {/* Image labels to simulate a complete gallery */}
                <div className="absolute bottom-4 right-4 bg-primary/75 backdrop-blur-md text-white font-label text-[9px] uppercase tracking-widest px-3 py-1.5 rounded-full select-none">
                  {activeImageIndex === 0 && "Vista Principal"}
                  {activeImageIndex === 1 && "Detalle del Material"}
                  {activeImageIndex === 2 && "Perspectiva de Dormitorio"}
                  {activeImageIndex === 3 && "Esquema y Medidas"}
                  {activeImageIndex > 3 && `Detalle Adicional ${activeImageIndex - 3}`}
                </div>
              </div>

              {/* Thumbnails grid */}
              <div className="grid grid-cols-5 gap-3">
                {galleryImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative aspect-[4/3] bg-surface-container-lowest border rounded-xl overflow-hidden transition-all duration-300 ${
                      activeImageIndex === idx 
                        ? "border-primary ring-2 ring-primary/10 scale-[0.98]" 
                        : "border-outline-variant/30 hover:border-outline opacity-75 hover:opacity-100"
                    }`}
                  >
                    <Image 
                      src={getDisplayImage(idx)} 
                      alt={`Miniatura ${idx + 1}`} 
                      fill 
                      sizes="160px"
                      className={`object-cover ${
                        idx % 4 === 1 ? "saturate-[1.1] contrast-[1.05] brightness-[0.98]" :
                        idx % 4 === 2 ? "hue-rotate-15 contrast-[0.95]" :
                        idx % 4 === 3 ? "grayscale brightness-[0.95]" : ""
                      }`}
                      onError={() => handleImageError(idx)}
                    />
                    <div className="absolute inset-0 bg-black/5 hover:bg-transparent transition-colors"></div>
                  </button>
                ))}
              </div>
            </div>

            {/* Premium Highlights Grid */}
            <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl p-8 md:p-10 premium-shadow">
              <h3 className="font-headline text-lg text-primary font-semibold tracking-tight mb-8">
                Diseñado para transformar tu descanso
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/5 flex items-center justify-center flex-shrink-0 text-primary">
                    <span className="material-symbols-outlined text-2xl font-light">spa</span>
                  </div>
                  <div>
                    <h4 className="font-headline text-sm font-bold text-primary mb-1">Materiales Certificados</h4>
                    <p className="text-xs text-on-surface-variant leading-relaxed">
                      Espumas CertiPUR-US® libres de metales pesados, formaldehído y retardantes nocivos.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/5 flex items-center justify-center flex-shrink-0 text-primary">
                    <span className="material-symbols-outlined text-2xl font-light">thermostat</span>
                  </div>
                  <div>
                    <h4 className="font-headline text-sm font-bold text-primary mb-1">Temperatura Optimizada</h4>
                    <p className="text-xs text-on-surface-variant leading-relaxed">
                      Estructura celular abierta y canales de ventilación pasiva para frescura toda la noche.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/5 flex items-center justify-center flex-shrink-0 text-primary">
                    <span className="material-symbols-outlined text-2xl font-light">chair_alt</span>
                  </div>
                  <div>
                    <h4 className="font-headline text-sm font-bold text-primary mb-1">Soporte Ergonómico</h4>
                    <p className="text-xs text-on-surface-variant leading-relaxed">
                      Alineación espinal de precisión que alivia los puntos de presión en hombros y cadera.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/5 flex items-center justify-center flex-shrink-0 text-primary">
                    <span className="material-symbols-outlined text-2xl font-light">workspace_premium</span>
                  </div>
                  <div>
                    <h4 className="font-headline text-sm font-bold text-primary mb-1">Calidad de Alta Costura</h4>
                    <p className="text-xs text-on-surface-variant leading-relaxed">
                      Ensamblado a mano con textiles tejidos de tacto ultra suave y alta durabilidad.
                    </p>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: Configurator & Purchasing (Sticky) */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-8 pb-10">
            
            {/* Header & Rating */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="font-label text-[10px] text-primary-container font-extrabold uppercase tracking-[0.35em]">
                  Colección {product.category || "Dotico"}
                </span>
                
                {/* Rating summary */}
                <div className="flex items-center gap-1 bg-surface-container-low px-3 py-1 rounded-full border border-outline-variant/20">
                  <div className="flex text-amber-400">
                    <span className="material-symbols-outlined text-sm font-bold fill-current">star</span>
                    <span className="material-symbols-outlined text-sm font-bold fill-current">star</span>
                    <span className="material-symbols-outlined text-sm font-bold fill-current">star</span>
                    <span className="material-symbols-outlined text-sm font-bold fill-current">star</span>
                    <span className="material-symbols-outlined text-sm font-bold fill-current">star</span>
                  </div>
                  <span className="font-label text-[10px] font-bold text-primary">4.9</span>
                  <span className="text-[9px] text-outline">(128)</span>
                </div>
              </div>

              <h1 className="font-headline text-3xl md:text-4xl text-primary font-semibold tracking-tight leading-tight mb-4">
                {product.name}
              </h1>

              {/* Pricing Section */}
              <div className="border-t border-b border-outline-variant/30 py-4 my-6">
                <div className="flex items-baseline gap-4 flex-wrap">
                  <span className="font-headline text-3xl font-extrabold text-primary">
                    ${activePrice.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
                  </span>
                  {product.originalPrice && (
                    <>
                      <span className="font-body text-lg text-outline line-through">
                        ${(product.originalPrice + selectedSize.offset).toLocaleString("es-MX", { minimumFractionDigits: 2 })}
                      </span>
                      {product.discountPercentage && (
                        <span className="bg-red-50 text-red-600 font-bold font-label text-[11px] uppercase tracking-wider px-2.5 py-1 rounded-full border border-red-100">
                          {product.discountPercentage}% OFF
                        </span>
                      )}
                    </>
                  )}
                  {selectedSize.offset !== 0 && (
                    <span className="font-body text-xs text-outline italic w-full mt-1 block">
                      (Precio ajustado por tamaño)
                    </span>
                  )}
                </div>
                
                {/* MSI Affirm-like label */}
                <div className="flex items-center gap-2 mt-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                  <p className="text-xs text-on-surface-variant leading-none font-medium">
                    ó 3 mensualidades sin intereses de <span className="font-bold text-primary">${monthlyPayment} MXN</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Configurator Option 1: Sizes */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="font-label uppercase font-extrabold tracking-widest text-outline">
                  Tamaño: <span className="text-primary font-bold">{selectedSize.name}</span>
                </span>
                
                {/* Size guide trigger */}
                <button 
                  onClick={() => setSizeModalOpen(true)}
                  className="font-label text-[10px] text-primary-container font-bold uppercase tracking-wider underline hover:text-primary transition-colors flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-xs">straighten</span>
                  Guía de Medidas
                </button>
              </div>

              {/* Size Selection Grid */}
              <div className="grid grid-cols-2 gap-3">
                {SIZES_CONFIG.map((sz) => {
                  const isSelected = selectedSize.name === sz.name;
                  return (
                    <button
                      key={sz.name}
                      onClick={() => setSelectedSize(sz)}
                      className={`p-4 border text-left rounded-xl transition-all duration-300 flex flex-col justify-between h-20 ${
                        isSelected
                          ? "border-primary bg-primary/[0.02] ring-1 ring-primary"
                          : "border-outline-variant/40 hover:border-outline bg-surface-container-lowest"
                      }`}
                    >
                      <div className="flex justify-between items-center w-full">
                        <span className={`font-headline text-xs font-bold ${isSelected ? "text-primary" : "text-on-surface"}`}>
                          {sz.name}
                        </span>
                        {isSelected && (
                          <span className="material-symbols-outlined text-xs text-primary font-bold">check_circle</span>
                        )}
                      </div>
                      <span className="text-[10px] text-outline font-label uppercase tracking-widest">{sz.dimensions}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Configurator Option 2: Colors / Textile */}
            <div className="space-y-3">
              <span className="font-label text-xs uppercase font-extrabold tracking-widest text-outline block">
                Acabado: <span className="text-primary font-bold">{selectedColor.name}</span>
              </span>

              {/* Color swatches */}
              <div className="flex items-center gap-3">
                {colors.map((col) => {
                  const isSelected = selectedColor.name === col.name;
                  return (
                    <button
                      key={col.name}
                      onClick={() => setSelectedColor(col)}
                      title={col.name}
                      className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 ${
                        isSelected 
                          ? "ring-2 ring-primary ring-offset-2" 
                          : "hover:scale-105 opacity-80 hover:opacity-100"
                      }`}
                    >
                      <div 
                        className="w-8 h-8 rounded-full border border-black/10"
                        style={{ backgroundColor: col.hex }}
                      ></div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Inventory Status */}
            <div className="flex items-center gap-2 text-xs py-1">
              <div className={`w-2.5 h-2.5 rounded-full ${product.stock > 0 ? "bg-emerald-500 animate-pulse" : "bg-error"}`}></div>
              <span className={`font-label uppercase font-extrabold tracking-widest ${product.stock > 0 ? "text-emerald-600" : "text-error"}`}>
                {product.stock > 0 ? `En inventario: ${product.stock} unidades listas` : "Agotado temporalmente"}
              </span>
            </div>

            {/* Purchasing Action Module */}
            <div className="space-y-4 pt-2">
              {product.stock > 0 ? (
                <>
                  <button
                    onClick={handleAddToCart}
                    className="w-full bg-primary-container text-white py-5 font-label text-xs font-bold uppercase tracking-[0.25em] rounded-xl hover:bg-primary transition-all shadow-xl shadow-primary-container/10 hover:shadow-primary-container/20 active:scale-[0.98] flex items-center justify-center gap-2 group cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-sm font-bold group-hover:translate-x-1 transition-transform">shopping_bag</span>
                    Añadir al Carrito
                  </button>
                  <button
                    onClick={handleBuyNow}
                    className="w-full bg-white text-primary py-5 font-label text-xs font-bold uppercase tracking-[0.25em] border border-primary-container/50 hover:border-primary rounded-xl hover:bg-surface transition-all active:scale-[0.98] cursor-pointer"
                  >
                    Comprar Ahora
                  </button>
                </>
              ) : (
                <button
                  disabled
                  className="w-full bg-surface-container-high text-outline py-5 font-label text-xs font-bold uppercase tracking-widest rounded-xl cursor-not-allowed text-center"
                >
                  Producto Agotado
                </button>
              )}
            </div>

            {/* Trust Badges directly below CTAs */}
            <div className="grid grid-cols-3 gap-2 text-center pt-6 border-t border-outline-variant/30">
              <div className="flex flex-col items-center p-2">
                <span className="material-symbols-outlined text-xl text-primary mb-1.5 font-light">hotel</span>
                <span className="font-headline text-[9px] font-bold text-primary block leading-tight">100 Noches</span>
                <span className="text-[8px] text-outline font-label uppercase tracking-wider leading-none mt-1">Prueba en casa</span>
              </div>
              <div className="flex flex-col items-center p-2">
                <span className="material-symbols-outlined text-xl text-primary mb-1.5 font-light">verified</span>
                <span className="font-headline text-[9px] font-bold text-primary block leading-tight">10 Años</span>
                <span className="text-[8px] text-outline font-label uppercase tracking-wider leading-none mt-1">Garantía total</span>
              </div>
              <div className="flex flex-col items-center p-2">
                <span className="material-symbols-outlined text-xl text-primary mb-1.5 font-light">local_shipping</span>
                <span className="font-headline text-[9px] font-bold text-primary block leading-tight">Envío Gratis</span>
                <span className="text-[8px] text-outline font-label uppercase tracking-wider leading-none mt-1">Todo México</span>
              </div>
            </div>

            {/* Collapsible Accordion sections (Casper style drawers) */}
            <div className="border-t border-outline-variant/30 pt-4 space-y-1">
              
              {/* Accordion 1: Description */}
              <div className="border-b border-outline-variant/20 py-3">
                <button
                  onClick={() => toggleAccordion("description")}
                  className="w-full flex justify-between items-center text-left py-1 text-primary font-headline text-xs font-bold uppercase tracking-widest"
                >
                  Descripción y Confort
                  <span className={`material-symbols-outlined text-lg transition-transform duration-300 ${accordions.description ? "rotate-180" : ""}`}>
                    expand_more
                  </span>
                </button>
                {accordions.description && (
                  <div className="mt-3 text-xs text-on-surface-variant leading-relaxed space-y-2 animate-in fade-in slide-in-from-top-1 duration-200">
                    <p>{product.description}</p>
                    <p>
                      {product.confortDescription || "Dotico ha diseñado esta pieza integrando ingeniería ergonómica avanzada de descanso. Su estructura proporciona un soporte óptimo para un sueño profundo e ininterrumpido, liberando la tensión de tu espalda y permitiéndote despertar renovado."}
                    </p>
                  </div>
                )}
              </div>

              {/* Accordion 2: Specs & Dimensions */}
              <div className="border-b border-outline-variant/20 py-3">
                <button
                  onClick={() => toggleAccordion("specs")}
                  className="w-full flex justify-between items-center text-left py-1 text-primary font-headline text-xs font-bold uppercase tracking-widest"
                >
                  Especificaciones y Medidas
                  <span className={`material-symbols-outlined text-lg transition-transform duration-300 ${accordions.specs ? "rotate-180" : ""}`}>
                    expand_more
                  </span>
                </button>
                {accordions.specs && (
                  <div className="mt-3 animate-in fade-in slide-in-from-top-1 duration-200">
                    <table className="w-full text-[10px] text-on-surface-variant">
                      <tbody>
                        {(() => {
                          if (product.specTable && product.specTable.trim() !== '') {
                            const lines = product.specTable.split('\n');
                            const parsedRows = lines.map(line => {
                              const colonIndex = line.indexOf(':');
                              if (colonIndex > 0) {
                                const key = line.slice(0, colonIndex).trim();
                                const value = line.slice(colonIndex + 1).trim();
                                return { key, value };
                              }
                              return null;
                            }).filter(Boolean);

                            if (parsedRows.length > 0) {
                              return parsedRows.map((row: any, idx: number) => (
                                <tr key={idx} className="border-b border-outline-variant/10 py-2 flex justify-between">
                                  <td className="font-bold text-primary">{row.key}</td>
                                  <td>{row.value}</td>
                                </tr>
                              ));
                            }
                          }
                          return (
                            <>
                              <tr className="border-b border-outline-variant/10 py-2 flex justify-between">
                                <td className="font-bold text-primary">Individual</td>
                                <td>{product.specIndividual || "100 cm x 190 cm x 25 cm"}</td>
                              </tr>
                              <tr className="border-b border-outline-variant/10 py-2 flex justify-between">
                                <td className="font-bold text-primary">Matrimonial</td>
                                <td>{product.specMatrimonial || "135 cm x 190 cm x 25 cm"}</td>
                              </tr>
                              <tr className="border-b border-outline-variant/10 py-2 flex justify-between">
                                <td className="font-bold text-primary">Queen Size</td>
                                <td>{product.specQueen || "150 cm x 190 cm x 25 cm"}</td>
                              </tr>
                              <tr className="border-b border-outline-variant/10 py-2 flex justify-between">
                                <td className="font-bold text-primary">King Size</td>
                                <td>{product.specKing || "200 cm x 190 cm x 25 cm"}</td>
                              </tr>
                              <tr className="py-2 flex justify-between">
                                <td className="font-bold text-primary">Peso Recomendado</td>
                                <td>{product.specPeso || "Hasta 140 kg por persona"}</td>
                              </tr>
                            </>
                          );
                        })()}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Accordion 3: Materials & Certs */}
              <div className="border-b border-outline-variant/20 py-3">
                <button
                  onClick={() => toggleAccordion("materials")}
                  className="w-full flex justify-between items-center text-left py-1 text-primary font-headline text-xs font-bold uppercase tracking-widest"
                >
                  Materiales y Certificaciones
                  <span className={`material-symbols-outlined text-lg transition-transform duration-300 ${accordions.materials ? "rotate-180" : ""}`}>
                    expand_more
                  </span>
                </button>
                {accordions.materials && (
                  <div className="mt-3 text-xs text-on-surface-variant leading-relaxed space-y-2 animate-in fade-in slide-in-from-top-1 duration-200">
                    <p>
                      <strong>Espumas CertiPUR-US®:</strong> {product.materialEspumas || "Fabricado con espumas de celdas abiertas y memory foam de alta resiliencia, certificado rigurosamente para garantizar bajas emisiones de COV y la ausencia de metales pesados o ftalatos."}
                    </p>
                    <p>
                      <strong>Textil de Alta Densidad:</strong> {product.materialTextil || "Forrado con tela tejida jacquard de alta fricción y suavidad superior, tratada contra ácaros e hipoalergénica."}
                    </p>
                    <p>
                      <strong>Soporte Estructural:</strong> {product.materialSoporte || "Madera estufada de pino de origen sustentable con tratamiento anti-humedad y ensamble reforzado de acero."}
                    </p>
                  </div>
                )}
              </div>

              {/* Accordion 4: Shipping, Returns & Warranty */}
              <div className="border-b border-outline-variant/20 py-3">
                <button
                  onClick={() => toggleAccordion("shipping")}
                  className="w-full flex justify-between items-center text-left py-1 text-primary font-headline text-xs font-bold uppercase tracking-widest"
                >
                  Envío, Devoluciones y Garantía
                  <span className={`material-symbols-outlined text-lg transition-transform duration-300 ${accordions.shipping ? "rotate-180" : ""}`}>
                    expand_more
                  </span>
                </button>
                {accordions.shipping && (
                  <div className="mt-3 text-xs text-on-surface-variant leading-relaxed space-y-2 animate-in fade-in slide-in-from-top-1 duration-200">
                    <p>
                      <strong>Envío Premium Gratis:</strong> {product.envioPremium || "Entregamos en toda la República Mexicana. Tu producto se envía perfectamente empacado y protegido directamente a tu puerta en un plazo de 2 a 5 días hábiles."}
                    </p>
                    <p>
                      <strong>100 Noches de Prueba:</strong> {product.garantiaNoches || "Queremos que descanses seguro. Pruébalo en casa durante 100 noches. Si no te convence al 100%, te devolvemos tu dinero y pasamos a recoger el producto sin ningún costo extra."}
                    </p>
                    <p>
                      <strong>Garantía de 10 Años:</strong> {product.garantiaAnos || "Respaldamos la excelencia de nuestra manufactura artesanal con una garantía integral de 10 años contra hundimientos de espuma o fallas estructurales."}
                    </p>
                  </div>
                )}
              </div>

            </div>
          </div>

        </div>
      </div>

      {/* Modern Interactive Size Guide Modal */}
      {sizeModalOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div 
            className="absolute inset-0 bg-primary/40 backdrop-blur-sm"
            onClick={() => setSizeModalOpen(false)}
          ></div>
          <div className="relative bg-white max-w-2xl w-full rounded-2xl shadow-2xl overflow-hidden border border-outline-variant/30 animate-in zoom-in-95 duration-300 flex flex-col">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-outline-variant/20 bg-surface flex justify-between items-center">
              <div>
                <h3 className="font-headline text-xl text-primary font-bold">Guía de Medidas Estándar</h3>
                <p className="font-label text-[9px] uppercase tracking-widest text-outline mt-1">Elige la medida ideal para tu habitación</p>
              </div>
              <button 
                onClick={() => setSizeModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-variant/30 transition-colors text-primary"
              >
                <span className="material-symbols-outlined text-xl">close</span>
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-8 space-y-6 overflow-y-auto max-h-[70vh]">
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Nuestros colchones y bases están diseñados con medidas estándar mexicanas. A continuación se muestran las dimensiones y la distribución recomendada de espacio:
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-outline-variant/30 rounded-xl p-4 space-y-2">
                  <h4 className="font-headline text-xs font-bold text-primary">INDIVIDUAL (100 x 190 cm)</h4>
                  <p className="text-[11px] text-on-surface-variant leading-relaxed">
                    Ideal para niños, adolescentes o habitaciones de invitados compactas. Ocupa un espacio mínimo y ofrece el confort completo para una persona.
                  </p>
                </div>
                <div className="border border-outline-variant/30 rounded-xl p-4 space-y-2">
                  <h4 className="font-headline text-xs font-bold text-primary">MATRIMONIAL (135 x 190 cm)</h4>
                  <p className="text-[11px] text-on-surface-variant leading-relaxed">
                    La medida clásica mexicana. Perfecta para adultos individuales que buscan espacio extra para moverse, o para parejas en habitaciones de tamaño estándar.
                  </p>
                </div>
                <div className="border border-outline-variant/30 rounded-xl p-4 space-y-2">
                  <h4 className="font-headline text-xs font-bold text-primary">QUEEN SIZE (150 x 190 cm)</h4>
                  <p className="text-[11px] text-on-surface-variant leading-relaxed">
                    El balance perfecto para parejas. Brinda 15 cm adicionales de ancho respecto al matrimonial, proporcionando mayor libertad de movimiento sin saturar la alcoba.
                  </p>
                </div>
                <div className="border border-outline-variant/30 rounded-xl p-4 space-y-2">
                  <h4 className="font-headline text-xs font-bold text-primary">KING SIZE (200 x 190 cm)</h4>
                  <p className="text-[11px] text-on-surface-variant leading-relaxed">
                    La máxima experiencia de lujo y amplitud. Ideal para parejas que desean el mayor espacio disponible para dormir, o para familias con pequeños que a veces se unen por la mañana.
                  </p>
                </div>
              </div>

              {/* Extra Tip */}
              <div className="bg-primary/[0.02] border border-primary/10 rounded-xl p-4 flex gap-3">
                <span className="material-symbols-outlined text-primary text-xl">info</span>
                <p className="text-[11px] text-on-surface-variant leading-relaxed">
                  <strong>Recomendación Dotico:</strong> Te sugerimos medir tu espacio disponible en la habitación, asegurando al menos 60 cm libres en los laterales y pie de cama para permitir una circulación fluida y cómoda.
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-outline-variant/20 bg-surface text-right">
              <button
                onClick={() => setSizeModalOpen(false)}
                className="bg-primary text-white font-label text-[10px] uppercase font-bold tracking-widest px-6 py-3 rounded-lg hover:bg-primary-container transition-colors cursor-pointer"
              >
                Entendido
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
