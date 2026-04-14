"use client";

import { useState, useEffect } from "react";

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

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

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
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <div className="space-y-4 bg-brand-50 p-6 rounded-3xl border border-brand-100">
          <h3 className="text-lg font-black text-brand-900 uppercase tracking-tight">Subir nueva imagen</h3>
          <div className="flex flex-col gap-1">
            <p className="text-xs text-brand-500 uppercase tracking-widest font-black">Recomendado: Panorámico (2.4:1)</p>
            <p className="text-[10px] text-brand-400 font-bold uppercase tracking-tight">Tamaño óptimo: 1920 x 800 píxeles</p>
          </div>
          
          <div className="flex flex-col gap-4">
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
              className={`flex flex-col items-center justify-center gap-2 px-6 py-10 border-2 border-dashed border-brand-200 rounded-2xl cursor-pointer hover:border-brand-900 hover:bg-white transition-all ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-brand-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              <span className="text-sm font-bold text-brand-900">
                {uploading ? 'Subiendo...' : 'Seleccionar Archivo Local'}
              </span>
            </label>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-brand-200"></span>
              </div>
              <div className="relative flex justify-center text-[10px] uppercase">
                <span className="bg-brand-50 px-2 text-brand-400 font-bold">O URL externa</span>
              </div>
            </div>

            <div className="flex gap-2">
              <input 
                type="text" 
                value={newImageUrl} 
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="flex-1 border border-brand-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-900/10 outline-none"
              />
              <button 
                onClick={() => addToSlider(newImageUrl)}
                disabled={!newImageUrl || uploading}
                className="bg-brand-900 text-white px-6 py-3 rounded-xl text-xs font-bold uppercase hover:bg-brand-800 disabled:opacity-50 transition-all"
              >
                Añadir
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-brand-100 min-h-[300px]">
          <h3 className="text-lg font-black text-brand-900 uppercase tracking-tight mb-6">Imágenes actuales ({images.length})</h3>
          
          {images.length === 0 ? (
            <div className="text-center py-12 text-brand-300 italic border-2 border-dashed border-brand-50 rounded-2xl">
              No hay imágenes en el slider. Se usará la imagen por defecto.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {images.map((img) => (
                <div key={img.id} className="relative group rounded-3xl overflow-hidden aspect-[16/6] border border-brand-50 shadow-sm transition-all hover:shadow-xl">
                  <img src={img.url} className="w-full h-full object-cover object-center" alt="Slider preview" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button 
                      onClick={() => removeImage(img.id)}
                      className="bg-red-500 text-white p-2 rounded-full hover:scale-110 transition-transform shadow-lg"
                      title="Eliminar"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>
                  <div className="absolute top-2 left-2 bg-brand-900/80 text-white text-[8px] font-black px-2 py-1 rounded-md">
                    #{img.order + 1}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
