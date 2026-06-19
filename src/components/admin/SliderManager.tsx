"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

interface SliderImage {
  id: string;
  url: string;
  order: number;
}

export default function SliderManager() {
  const [images, setImages] = useState<SliderImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [newImageUrl, setNewImageUrl] = useState("");

  const fetchImages = async () => {
    try {
      const res = await fetch("/api/admin/slider");
      if (res.ok) {
        const data = await res.json();
        setImages(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImages();
  }, []);

  const proceedUpload = async (file: File) => {
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/admin/upload?type=slider", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        // After upload, save to slider
        await addToSlider(data.url);
      } else {
        alert("Error al subir imagen");
      }
    } catch (err) {
      console.error(err);
      alert("Error en la conexión");
    } finally {
      setUploading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Crear un objeto imagen temporal para validar las dimensiones
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.src = objectUrl;

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const width = img.width;
      const height = img.height;
      const ratio = width / height;

      const warnings: string[] = [];

      if (width < 2000 || height < 800) {
        warnings.push(`• Resolución Baja (${width}x${height} px): Recomendamos al menos 2000 px de ancho para evitar que el banner principal se vea borroso o pixelado en pantallas Retina o 4K (Óptimo: 2400 x 1000 px).`);
      }

      if (ratio < 2.0 || ratio > 2.8) {
        warnings.push(`• Proporción No Óptima (${ratio.toFixed(2)}:1): La relación recomendada es panorámica 2.4:1 (12:5). Si subes esta imagen, podría recortarse de forma imprevista en la parte superior/inferior o en los laterales.`);
      }

      if (warnings.length > 0) {
        const proceed = confirm(
          "⚠️ RECOMENDACIÓN DE CALIDAD DE BANNER:\n\n" +
          warnings.join("\n\n") +
          "\n\n¿Deseas subir la imagen de todos modos? (La calidad o el encuadre podrían no lucir premium)."
        );
        if (!proceed) {
          // Reset file input
          e.target.value = "";
          return;
        }
      }

      proceedUpload(file);
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      // Si falla la pre-lectura (ej. formato no soportado), intentamos proceder
      proceedUpload(file);
    };
  };

  const addToSlider = async (url: string) => {
    try {
      const res = await fetch("/api/admin/slider", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, order: images.length }),
      });

      if (res.ok) {
        fetchImages();
        setNewImageUrl("");
      } else {
        const error = await res.json();
        alert(error.error || "Error al añadir al slider");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const removeImage = async (id: string) => {
    if (!confirm("¿Seguro que quieres quitar esta imagen del slider?")) return;

    try {
      const res = await fetch(`/api/admin/slider/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setImages(images.filter((img) => img.id !== id));
      } else {
        const error = await res.json();
        alert(error.error || "Error al eliminar la imagen");
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="p-8 text-center">Cargando gestión de slider...</div>;

  return (
    <div className="space-y-12 animate-in fade-in duration-500">
      {/* Panel Superior: Subida de imágenes y Guía de Calidad Ultra-HD */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Formulario de Subida */}
        <div className="lg:col-span-6 space-y-6 bg-surface p-8 rounded-3xl border border-outline-variant flex flex-col justify-between">
          <div>
            <h3 className="font-headline text-lg font-bold text-primary uppercase tracking-tight mb-2">Subir nueva imagen</h3>
            <p className="font-body text-xs text-on-surface-variant mb-4">Agrega banners de alta calidad a la portada de tu tienda.</p>
          </div>
          
          <div className="flex flex-col gap-6">
            <input 
              type="file" 
              accept="image/*" 
              onChange={handleFileUpload} 
              className="hidden" 
              id="slider-upload"
              disabled={uploading}
            />
            <label 
              htmlFor="slider-upload"
              className={`flex flex-col items-center justify-center gap-3 px-6 py-12 border-2 border-dashed border-outline-variant rounded-2xl cursor-pointer hover:border-primary hover:bg-white hover:shadow-sm transition-all duration-300 ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <span className="material-symbols-outlined text-4xl text-primary animate-bounce">cloud_upload</span>
              <span className="font-label text-sm font-bold text-primary">
                {uploading ? 'Subiendo imagen...' : 'Seleccionar Archivo de Imagen'}
              </span>
              <span className="font-label text-[10px] text-on-surface-variant font-medium lowercase">
                Soporta JPG, PNG, WebP
              </span>
            </label>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-outline-variant"></span>
              </div>
              <div className="relative flex justify-center text-[10px] uppercase">
                <span className="bg-surface px-3 text-on-surface-variant font-bold tracking-wider">O URL EXTERNA DE IMAGEN</span>
              </div>
            </div>

            <div className="flex gap-3">
              <input 
                type="text" 
                value={newImageUrl} 
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="https://tu-servidor.com/imagen-hd.jpg"
                className="flex-1 bg-white border border-outline-variant rounded-xl p-3 text-sm font-label text-primary focus:ring-4 focus:ring-primary/5 focus:border-primary outline-none transition-all placeholder:text-outline-variant/60"
              />
              <button 
                onClick={() => addToSlider(newImageUrl)}
                disabled={!newImageUrl || uploading}
                className="bg-primary text-white px-8 py-3 rounded-xl font-label text-xs font-bold uppercase hover:bg-primary-container disabled:opacity-50 transition-all shadow-lg active:scale-95"
              >
                Añadir
              </button>
            </div>
          </div>
        </div>

        {/* Guía Ultra-Premium de Calidad */}
        <div className="lg:col-span-6 bg-primary/[0.02] p-8 rounded-3xl border border-outline-variant flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/5 rounded-full blur-3xl"></div>
          
          <div className="space-y-6 relative z-10 font-label">
            <div className="flex items-center gap-3 text-primary">
              <span className="material-symbols-outlined text-3xl">verified</span>
              <h4 className="font-headline text-lg font-bold uppercase tracking-tight">Estándar de Calidad Premium</h4>
            </div>

            <p className="font-body text-xs md:text-sm text-on-surface-variant leading-relaxed">
              El slider principal es la tarjeta de presentación de tu marca. Para garantizar una nitidez espectacular y visualización perfecta en laptops, monitores 4K y smartphones, sigue estas pautas de diseño:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="bg-white p-4 rounded-2xl border border-outline-variant/60 shadow-sm flex flex-col gap-1">
                <span className="font-label text-[10px] text-outline uppercase tracking-wider font-bold">Resolución Óptima</span>
                <span className="text-sm font-bold text-primary">2400 x 1000 px</span>
                <span className="text-[9px] text-on-surface-variant font-medium leading-tight">Para pantallas 4K y Apple Retina (Min. 2000x830 px).</span>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-outline-variant/60 shadow-sm flex flex-col gap-1">
                <span className="font-label text-[10px] text-outline uppercase tracking-wider font-bold">Relación de Aspecto</span>
                <span className="text-sm font-bold text-primary">Panorámica 2.4:1 (12:5)</span>
                <span className="text-[9px] text-on-surface-variant font-medium leading-tight">El estándar cinemático premium para cabeceras web.</span>
              </div>
            </div>

            <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10 text-[10px] flex items-start gap-3">
              <span className="material-symbols-outlined text-primary text-base">center_focus_strong</span>
              <div className="flex flex-col gap-1">
                <span className="text-primary font-bold uppercase tracking-wider text-[10px]">Zona Segura para Móviles (Safe Zone):</span>
                <span className="text-on-surface-variant text-[9px] font-medium leading-relaxed">
                  Las pantallas móviles son verticales y recortarán los extremos laterales. Coloca todo el contenido importante (texto, logos, productos) en el <strong className="text-primary">35% central de la imagen</strong> para que se vea completo.
                </span>
              </div>
            </div>

            <div className="p-4 bg-green-700/5 rounded-2xl border border-green-700/10 text-[10px] flex items-start gap-3">
              <span className="material-symbols-outlined text-green-700 text-base">speed</span>
              <div className="flex flex-col gap-1">
                <span className="text-green-700 font-bold uppercase tracking-wider text-[10px]">Optimización de Velocidad y Peso:</span>
                <span className="text-on-surface-variant text-[9px] font-medium leading-relaxed">
                  Guarda tus imágenes en formato <strong className="text-green-700">WebP</strong> con calidad <strong className="text-green-700">85-90%</strong>. Intenta mantener el peso total <strong className="text-green-700">menor a 350 KB</strong> para que tu tienda cargue al instante.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Galería Inferior: Showcase a Pantalla Completa */}
      <div className="bg-white p-8 rounded-3xl border border-outline-variant min-h-[300px]">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h3 className="font-headline text-xl font-bold text-primary tracking-tight">Imágenes del Banner Activas ({images.length})</h3>
            <p className="font-body text-xs text-on-surface-variant mt-1">Previsualiza y administra el orden en que se muestran en el inicio.</p>
          </div>
          <div className="px-4 py-2 bg-surface rounded-full text-[10px] font-bold text-primary uppercase tracking-widest border border-outline-variant">
            Visualización Real 2.4:1
          </div>
        </div>
        
        {images.length === 0 ? (
          <div className="text-center py-16 text-on-surface-variant italic border-2 border-dashed border-outline-variant/50 rounded-3xl bg-surface-container-lowest">
            <span className="material-symbols-outlined text-4xl mb-2 text-outline-variant block">photo_library</span>
            No hay imágenes en el slider. Se usará la imagen por defecto de Dotico.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {images.map((img) => (
              <div key={img.id} className="relative group rounded-[2rem] overflow-hidden aspect-[12/5] border border-outline-variant/60 shadow-md transition-all duration-500 hover:shadow-2xl hover:-translate-y-1.5 bg-surface-container-low">
                <Image 
                  src={img.url} 
                  className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105" 
                  alt="Slider preview" 
                  fill 
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 400px" 
                  priority={false} 
                  quality={90}
                />
                
                {/* Overlay oscuro al pasar el cursor */}
                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/30 transition-all duration-300 z-10"></div>
                
                {/* Botón de eliminar con micro-animaciones */}
                <button 
                  onClick={() => removeImage(img.id)}
                  className="absolute top-4 right-4 z-30 bg-red-600/90 backdrop-blur-sm text-white p-3 rounded-full hover:bg-red-700 hover:scale-110 active:scale-95 transition-all duration-300 shadow-lg cursor-pointer"
                  title="Quitar del Slider"
                >
                  <span className="material-symbols-outlined text-base">delete</span>
                </button>

                {/* Badge de Orden */}
                <div className="absolute bottom-4 left-4 z-20 bg-primary/95 backdrop-blur-sm text-white text-[10px] font-black tracking-widest px-4 py-1.5 rounded-xl border border-white/10 uppercase">
                  Banner #{img.order + 1}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
