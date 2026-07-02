"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

export default function EditProductForm({ product, categories = [] }: { product: any, categories?: string[] }) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: product.name || '',
    description: product.description || '',
    price: product.price ? String(product.price) : '',
    originalPrice: product.originalPrice ? String(product.originalPrice) : '',
    discountPercentage: product.discountPercentage ? String(product.discountPercentage) : '',
    stock: product.stock !== undefined ? String(product.stock) : '0',
    category: product.category || '',
    imageUrl: product.imageUrl || '',
    images: (() => {
      if (!product.images) return [];
      try {
        return typeof product.images === 'string' ? JSON.parse(product.images) : product.images;
      } catch (e) {
        return [];
      }
    })() as string[],
    colors: (() => {
      if (!product.colors) return [];
      try {
        return typeof product.colors === 'string' ? JSON.parse(product.colors) : product.colors;
      } catch (e) {
        return [];
      }
    })() as { name: string, hex: string }[],
    isOnSale: product.isOnSale || false,
    freeShipping: product.freeShipping || false,
    fastShipping: product.fastShipping || false,
    isHotSale: product.isHotSale || false,

    // Accordions customizable fields
    specTable: product.specTable || '',
    materialEspumas: product.materialEspumas || '',
    materialTextil: product.materialTextil || '',
    materialSoporte: product.materialSoporte || '',

    envioPremium: product.envioPremium || '',
    garantiaNoches: product.garantiaNoches || '',
    garantiaAnos: product.garantiaAnos || '',
    confortDescription: product.confortDescription || '',
  });

  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  // Wait, let's declare these state hooks properly:
  const [colorNameVal, setColorNameVal] = useState('');
  const [colorHexVal, setColorHexVal] = useState('#8e9095');

  const addColor = () => {
    if (!colorNameVal.trim()) return;
    setFormData(prev => ({
      ...prev,
      colors: [...prev.colors, { name: colorNameVal.trim(), hex: colorHexVal }]
    }));
    setColorNameVal('');
  };

  const removeColor = (index: number) => {
    setFormData(prev => ({
      ...prev,
      colors: prev.colors.filter((_, i) => i !== index)
    }));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    setFormData(prev => ({ ...prev, [name]: val }));
  };

  const handlePriceChange = (name: string, value: string) => {
    setFormData(prev => {
      const next = { ...prev, [name]: value };

      const orig = parseFloat(name === 'originalPrice' ? value : prev.originalPrice);
      const disc = parseFloat(name === 'discountPercentage' ? value : prev.discountPercentage);
      const final = parseFloat(name === 'price' ? value : prev.price);

      if (name === 'originalPrice') {
        if (!isNaN(orig) && orig > 0) {
          if (!isNaN(disc)) {
            next.price = String(Math.round(orig * (1 - disc / 100)));
          } else if (!isNaN(final)) {
            next.discountPercentage = String(Math.round(((orig - final) / orig) * 100));
          }
        }
      } else if (name === 'discountPercentage') {
        if (!isNaN(disc) && disc >= 0 && disc <= 100) {
          if (!isNaN(orig) && orig > 0) {
            next.price = String(Math.round(orig * (1 - disc / 100)));
          } else if (!isNaN(final) && final > 0) {
            next.originalPrice = String(Math.round(final / (1 - disc / 100)));
          }
        }
      } else if (name === 'price') {
        if (!isNaN(final) && final >= 0) {
          if (!isNaN(orig) && orig > 0) {
            next.discountPercentage = String(Math.round(((orig - final) / orig) * 100));
          } else if (!isNaN(disc) && disc > 0 && disc < 100) {
            next.originalPrice = String(Math.round(final / (1 - disc / 100)));
          }
        }
      }
      return next;
    });
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const remainingSlots = 10 - formData.images.length;
    if (remainingSlots <= 0) {
      alert("Límite de 10 imágenes alcanzado");
      return;
    }

    const filesToUpload = Array.from(files).slice(0, remainingSlots);
    setUploading(true);

    try {
      const uploadedUrls: string[] = [];
      for (const file of filesToUpload) {
        const formDataUpload = new FormData();
        formDataUpload.append('file', file);

        const res = await fetch('/api/admin/upload', {
          method: 'POST',
          body: formDataUpload,
        });

        if (res.ok) {
          const data = await res.json();
          uploadedUrls.push(data.url);
        } else {
          alert(`Error al subir la imagen: ${file.name}`);
        }
      }

      setFormData(prev => {
        const updatedImages = [...prev.images, ...uploadedUrls];
        return {
          ...prev,
          images: updatedImages,
          imageUrl: prev.imageUrl || updatedImages[0] || '',
        };
      });
    } catch (err) {
      console.error(err);
      alert("Error subiendo imágenes");
    } finally {
      setUploading(false);
    }
  };

  const addImageUrl = () => {
    if (!urlInput.trim()) return;
    if (formData.images.length >= 10) {
      alert("Límite de 10 imágenes alcanzado");
      return;
    }
    setFormData(prev => {
      const updatedImages = [...prev.images, urlInput.trim()];
      return {
        ...prev,
        images: updatedImages,
        imageUrl: prev.imageUrl || updatedImages[0] || '',
      };
    });
    setUrlInput('');
  };

  const removeGalleryImage = (index: number) => {
    setFormData(prev => {
      const updatedImages = prev.images.filter((_, i) => i !== index);
      const newCover = prev.imageUrl === prev.images[index] ? (updatedImages[0] || '') : prev.imageUrl;
      return {
        ...prev,
        images: updatedImages,
        imageUrl: newCover,
      };
    });
  };

  const moveGalleryImage = (index: number, direction: 'left' | 'right') => {
    setFormData(prev => {
      const nextIndex = direction === 'left' ? index - 1 : index + 1;
      if (nextIndex < 0 || nextIndex >= prev.images.length) return prev;

      const updatedImages = [...prev.images];
      const temp = updatedImages[index];
      updatedImages[index] = updatedImages[nextIndex];
      updatedImages[nextIndex] = temp;

      return {
        ...prev,
        images: updatedImages,
        imageUrl: updatedImages[0] || '',
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const submissionData = {
      ...formData,
      price: parseFloat(formData.price) || 0,
      stock: parseInt(formData.stock, 10) || 0,
      originalPrice: formData.originalPrice ? parseFloat(formData.originalPrice) : null,
      discountPercentage: formData.discountPercentage ? parseInt(formData.discountPercentage, 10) : null,
      specTable: formData.specTable.trim() || null,
    };

    try {
      const res = await fetch(`/api/admin/productos/${product.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submissionData),
      });
      if (res.ok) {
        alert('Producto actualizado exitosamente');
        router.push('/admin/dashboard');
        router.refresh();
      } else {
        alert('Error al actualizar');
      }
    } catch (err) {
      console.error(err);
      alert('Error en la petición');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('¿Estás seguro de que deseas eliminar este producto permanentemente?')) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/productos/${product.id}`, { method: 'DELETE' });
      if (res.ok) {
        alert('Producto eliminado exitosamente');
        router.push('/admin/dashboard');
        router.refresh();
      } else {
        const error = await res.json();
        alert('Error al eliminar: ' + (error.error || 'Error desconocido'));
      }
    } catch (err) {
      alert('Error en la petición de borrado');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 bg-white p-8 rounded-2xl shadow-sm border border-outline-variant">
      
      {/* 1. Información General */}
      <div>
        <h2 className="text-lg font-bold text-primary border-b pb-2 mb-4 uppercase tracking-wider">1. Información General</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-primary mb-1">Nombre</label>
            <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full border border-outline-variant rounded-lg p-3 text-primary focus:ring-2 focus:ring-primary/10 focus:outline-none" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-primary mb-1">Categoría</label>
            <input 
              type="text" 
              name="category" 
              value={formData.category} 
              onChange={handleChange} 
              list="category-list-edit"
              className="w-full border border-outline-variant rounded-lg p-3 text-primary focus:ring-2 focus:ring-primary/10 focus:outline-none" 
              placeholder="Selecciona o escribe una categoría..." 
            />
            <datalist id="category-list-edit">
              {categories.map((cat) => (
                <option key={cat} value={cat} />
              ))}
            </datalist>
          </div>
          <div>
            <label className="block text-sm font-medium text-primary mb-1">Stock</label>
            <input type="number" name="stock" value={formData.stock} onChange={handleChange} className="w-full border border-outline-variant rounded-lg p-3 text-primary focus:ring-2 focus:ring-primary/10 focus:outline-none" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-primary mb-1 font-bold text-[#ff3c00]">¿Es HOT SALE?</label>
            <div className="flex items-center h-12">
              <label className="flex items-center gap-3 cursor-pointer group">
                <input type="checkbox" name="isHotSale" checked={formData.isHotSale} onChange={handleChange} className="w-5 h-5 rounded border-outline-variant text-[#ff3c00] focus:ring-[#ff3c00]" />
                <span className="text-sm font-bold text-primary-container uppercase tracking-tight group-hover:text-primary transition-colors">🔥 Destacar en Hot Sale</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Gestión de Precios con Auto-cálculo */}
      <div>
        <h2 className="text-lg font-bold text-primary border-b pb-2 mb-4 uppercase tracking-wider">2. Precios y Descuentos</h2>
        <div className="bg-surface-container-low p-6 rounded-2xl border border-outline-variant space-y-4">
          <p className="text-xs text-on-surface-variant font-medium">
            💡 Ingresa el <strong>Precio original</strong> y el <strong>Descuento</strong> para calcular automáticamente el precio final, o viceversa.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-primary mb-1">Precio Original ($ MXN)</label>
              <input 
                type="number" 
                step="0.01" 
                name="originalPrice" 
                value={formData.originalPrice} 
                onChange={(e) => handlePriceChange('originalPrice', e.target.value)} 
                className="w-full border border-outline-variant bg-white rounded-lg p-3 text-primary focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none transition-all" 
                placeholder="Ej. 2665"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-primary mb-1">Descuento (%)</label>
              <input 
                type="number" 
                name="discountPercentage" 
                value={formData.discountPercentage} 
                onChange={(e) => handlePriceChange('discountPercentage', e.target.value)} 
                className="w-full border border-outline-variant bg-white rounded-lg p-3 text-primary focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none transition-all" 
                placeholder="Ej. 40"
                min="0"
                max="100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-primary mb-1 font-bold">Precio Final con Descuento ($ MXN)</label>
              <input 
                type="number" 
                step="0.01" 
                name="price" 
                value={formData.price} 
                onChange={(e) => handlePriceChange('price', e.target.value)} 
                className="w-full border border-outline-variant bg-white rounded-lg p-3 text-primary font-bold focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none transition-all" 
                placeholder="Ej. 1599"
                required
              />
            </div>
          </div>
        </div>
      </div>

      {/* 3. Galería de Imágenes (Hasta 10 fotos) */}
      <div>
        <h2 className="text-lg font-bold text-primary border-b pb-2 mb-4 uppercase tracking-wider flex justify-between items-center">
          <span>3. Galería de Imágenes ({formData.images.length}/10)</span>
          {formData.images.length >= 10 && <span className="text-xs text-amber-600 font-bold">¡Límite Máximo Alcanzado!</span>}
        </h2>
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row gap-4 items-end">
            <div className="flex-1 w-full">
              <label className="block text-xs text-outline mb-1 uppercase tracking-widest font-bold">Agregar URL de Imagen</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={urlInput} 
                  onChange={(e) => setUrlInput(e.target.value)} 
                  className="flex-1 border border-outline-variant rounded-lg p-3 text-primary focus:ring-2 focus:ring-primary/10 focus:outline-none" 
                  placeholder="https://ejemplo.com/imagen.jpg" 
                />
                <button 
                  type="button" 
                  onClick={addImageUrl}
                  disabled={formData.images.length >= 10}
                  className="px-4 py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary-container disabled:opacity-50 transition-all"
                >
                  Agregar
                </button>
              </div>
            </div>
            
            <div className="flex flex-col gap-2 w-full md:w-auto">
              <label className="block text-xs text-outline mb-1 uppercase tracking-widest font-bold">O Subir Archivos locales</label>
              <input 
                type="file" 
                accept="image/*" 
                multiple
                onChange={handleGalleryUpload} 
                className="hidden" 
                id="gallery-file-upload-edit"
                disabled={formData.images.length >= 10 || uploading}
              />
              <label 
                htmlFor="gallery-file-upload-edit"
                className={`flex items-center justify-center gap-2 px-6 py-3 border-2 border-dashed border-outline-variant rounded-xl cursor-pointer hover:border-primary hover:bg-surface-container-low transition-all ${uploading || formData.images.length >= 10 ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-on-surface-variant" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                <span className="text-sm font-bold text-primary">
                  {uploading ? 'Subiendo...' : 'Seleccionar Archivo(s)'}
                </span>
              </label>
            </div>
          </div>

          {/* Cuadrícula de fotos subidas */}
          {formData.images.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant">
              {formData.images.map((img, index) => (
                <div key={index} className="relative group aspect-square rounded-xl overflow-hidden border border-outline-variant shadow-sm hover:scale-[1.02] transition-all">
                  <Image src={img} alt={`Gallery ${index}`} className="object-cover" fill sizes="150px" />
                  
                  {/* Badge de Portada para el primero */}
                  {index === 0 && (
                    <div className="absolute top-1 left-1 bg-primary text-white text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shadow-sm">
                      Portada
                    </div>
                  )}

                  {/* Acciones */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2">
                    <div className="flex justify-end">
                      <button 
                        type="button" 
                        onClick={() => removeGalleryImage(index)}
                        className="bg-red-600 text-white p-1 rounded-full hover:bg-red-700 transition-colors shadow-sm"
                        title="Eliminar"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>

                    <div className="flex justify-between w-full">
                      <button 
                        type="button" 
                        onClick={() => moveGalleryImage(index, 'left')}
                        disabled={index === 0}
                        className="bg-white/80 text-primary p-1 rounded-full hover:bg-white disabled:opacity-30 transition-colors shadow-sm"
                        title="Mover Izquierda"
                      >
                        &larr;
                      </button>
                      <button 
                        type="button" 
                        onClick={() => moveGalleryImage(index, 'right')}
                        disabled={index === formData.images.length - 1}
                        className="bg-white/80 text-primary p-1 rounded-full hover:bg-white disabled:opacity-30 transition-colors shadow-sm"
                        title="Mover Derecha"
                      >
                        &rarr;
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 3.1. Gama de Colores Disponibles */}
      <div>
        <h2 className="text-lg font-bold text-primary border-b pb-2 mb-4 uppercase tracking-wider">
          3.1. Gama de Colores Disponibles ({formData.colors.length})
        </h2>
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row gap-4 items-end">
            <div className="flex-1 w-full grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-outline mb-1 uppercase tracking-widest font-bold">Nombre del Color</label>
                <input 
                  type="text" 
                  value={colorNameVal} 
                  onChange={(e) => setColorNameVal(e.target.value)} 
                  className="w-full border border-outline-variant rounded-lg p-3 text-primary focus:ring-2 focus:ring-primary/10 focus:outline-none" 
                  placeholder="Ej. Gris Jaspeado, Charcoal Profundo" 
                />
              </div>
              <div>
                <label className="block text-xs text-outline mb-1 uppercase tracking-widest font-bold">Seleccionar Tono (Hex)</label>
                <div className="flex gap-2">
                  <input 
                    type="color" 
                    value={colorHexVal} 
                    onChange={(e) => setColorHexVal(e.target.value)} 
                    className="w-16 h-12 border border-outline-variant rounded-lg p-1 cursor-pointer bg-white" 
                  />
                  <input 
                    type="text" 
                    value={colorHexVal} 
                    onChange={(e) => setColorHexVal(e.target.value)} 
                    className="flex-1 border border-outline-variant rounded-lg p-3 text-primary focus:ring-2 focus:ring-primary/10 focus:outline-none font-mono" 
                    placeholder="#000000" 
                  />
                </div>
              </div>
            </div>
            
            <button 
              type="button" 
              onClick={addColor}
              className="px-6 py-3 bg-primary text-white font-bold rounded-lg hover:bg-primary-container transition-all w-full md:w-auto h-12 flex items-center justify-center cursor-pointer"
            >
              Agregar Color
            </button>
          </div>

          {/* Listado de colores agregados */}
          {formData.colors.length > 0 && (
            <div className="flex flex-wrap gap-3 bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant">
              {formData.colors.map((col, index) => (
                <div key={index} className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl border border-outline-variant shadow-sm hover:scale-[1.02] transition-all">
                  <div className="w-5 h-5 rounded-full border border-black/10" style={{ backgroundColor: col.hex }}></div>
                  <span className="text-xs font-bold text-primary">{col.name}</span>
                  <span className="text-[10px] text-outline font-mono uppercase">{col.hex}</span>
                  <button 
                    type="button" 
                    onClick={() => removeColor(index)}
                    className="text-red-500 hover:text-red-700 font-bold ml-1 transition-colors text-sm cursor-pointer"
                  >
                    &times;
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 4. Descripción y Confort */}
      <div>
        <h2 className="text-lg font-bold text-primary border-b pb-2 mb-4 uppercase tracking-wider">4. Descripción y Confort</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-primary mb-1">Descripción Corta (General)</label>
            <textarea name="description" value={formData.description} onChange={handleChange} rows={3} className="w-full border border-outline-variant rounded-lg p-3 text-primary focus:ring-2 focus:outline-none" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-primary mb-1">Descripción de Confort (Ficha Técnica)</label>
            <textarea name="confortDescription" value={formData.confortDescription} onChange={handleChange} rows={3} className="w-full border border-outline-variant rounded-lg p-3 text-primary focus:ring-2 focus:outline-none" placeholder="Ej. Dotico ha diseñado esta pieza integrando ingeniería ergonómica avanzada..." />
          </div>
        </div>
      </div>

      {/* 5. Especificaciones y Medidas */}
      <div>
        <h2 className="text-lg font-bold text-primary border-b pb-2 mb-4 uppercase tracking-wider">5. Especificaciones y Medidas</h2>
        <div className="space-y-4 bg-surface-container-low p-6 rounded-2xl border border-outline-variant">
          <div className="flex justify-between items-center">
            <label className="block text-sm font-medium text-primary">Ingresa las especificaciones y medidas</label>
            <button 
              type="button" 
              onClick={() => {
                setFormData(prev => ({
                  ...prev,
                  specTable: `Individual: 100 cm x 190 cm x 25 cm\nMatrimonial: 135 cm x 190 cm x 25 cm\nQueen Size: 150 cm x 190 cm x 25 cm\nKing Size: 200 cm x 190 cm x 25 cm\nPeso Recomendado: Hasta 140 kg por persona`
                }));
              }}
              className="text-xs bg-white hover:bg-surface text-primary font-bold px-3 py-2 rounded-lg border border-outline-variant transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
            >
              📋 Insertar Plantilla de Medidas
            </button>
          </div>
          <p className="text-[11px] text-outline">
            Escribe cada detalle en una nueva línea con el formato <code>Nombre: Detalle</code> para que se muestre como una tabla limpia en la página del producto.
          </p>
          <textarea 
            name="specTable" 
            value={formData.specTable} 
            onChange={handleChange} 
            rows={6} 
            className="w-full border border-outline-variant bg-white rounded-lg p-3 text-primary focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none transition-all text-sm font-body" 
            placeholder="Individual: 100 cm x 190 cm x 25 cm&#10;Matrimonial: 135 cm x 190 cm x 25 cm&#10;..."
          />
        </div>
      </div>

      {/* 6. Materiales y Certificaciones */}
      <div>
        <h2 className="text-lg font-bold text-primary border-b pb-2 mb-4 uppercase tracking-wider">6. Materiales y Certificaciones</h2>
        <div className="space-y-4 bg-surface-container-low p-6 rounded-2xl border border-outline-variant">
          <div>
            <label className="block text-sm font-medium text-primary mb-1">Espumas y Certificaciones (Ej. CertiPUR-US®)</label>
            <textarea name="materialEspumas" value={formData.materialEspumas} onChange={handleChange} rows={2} className="w-full border border-outline-variant bg-white rounded-lg p-3 text-primary focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none" placeholder="Ej. Fabricado con espumas de celdas abiertas y memory foam..." />
          </div>
          <div>
            <label className="block text-sm font-medium text-primary mb-1">Textiles y Funda</label>
            <textarea name="materialTextil" value={formData.materialTextil} onChange={handleChange} rows={2} className="w-full border border-outline-variant bg-white rounded-lg p-3 text-primary focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none" placeholder="Ej. Forrado con tela tejida jacquard de alta fricción..." />
          </div>
          <div>
            <label className="block text-sm font-medium text-primary mb-1">Soporte Estructural</label>
            <textarea name="materialSoporte" value={formData.materialSoporte} onChange={handleChange} rows={2} className="w-full border border-outline-variant bg-white rounded-lg p-3 text-primary focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none" placeholder="Ej. Madera estufada de pino de origen sustentable..." />
          </div>
        </div>
      </div>

      {/* 7. Envío, Devoluciones y Garantía */}
      <div>
        <h2 className="text-lg font-bold text-primary border-b pb-2 mb-4 uppercase tracking-wider">7. Envío y Garantías</h2>
        <div className="space-y-4 bg-surface-container-low p-6 rounded-2xl border border-outline-variant">
          <div>
            <label className="block text-sm font-medium text-primary mb-1">Envío Premium</label>
            <textarea name="envioPremium" value={formData.envioPremium} onChange={handleChange} rows={2} className="w-full border border-outline-variant bg-white rounded-lg p-3 text-primary focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none" placeholder="Ej. Entregamos en toda la República Mexicana. Tu producto se envía perfectamente empacado..." />
          </div>
          <div>
            <label className="block text-sm font-medium text-primary mb-1">Noches de Prueba</label>
            <textarea name="garantiaNoches" value={formData.garantiaNoches} onChange={handleChange} rows={2} className="w-full border border-outline-variant bg-white rounded-lg p-3 text-primary focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none" placeholder="Ej. Queremos que descanses seguro. Pruébalo en casa durante 100 noches..." />
          </div>
          <div>
            <label className="block text-sm font-medium text-primary mb-1">Años de Garantía</label>
            <textarea name="garantiaAnos" value={formData.garantiaAnos} onChange={handleChange} rows={2} className="w-full border border-outline-variant bg-white rounded-lg p-3 text-primary focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none" placeholder="Ej. Respaldamos la excelencia de nuestra manufactura artesanal con una garantía integral..." />
          </div>
        </div>
      </div>

      {/* 8. Etiquetas Especiales */}
      <div>
        <h2 className="text-lg font-bold text-primary border-b pb-2 mb-4 uppercase tracking-wider">8. Etiquetas e Iconografía</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4 bg-surface-container-low rounded-2xl border border-outline-variant">
          <label className="flex items-center gap-3 cursor-pointer group">
            <input type="checkbox" name="isOnSale" checked={formData.isOnSale} onChange={handleChange} className="w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary" />
            <span className="text-sm font-bold text-primary-container uppercase tracking-tight group-hover:text-primary transition-colors">En Oferta (-25%)</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer group">
            <input type="checkbox" name="freeShipping" checked={formData.freeShipping} onChange={handleChange} className="w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary" />
            <span className="text-sm font-bold text-primary-container uppercase tracking-tight group-hover:text-primary transition-colors">Envío Gratis</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer group">
            <input type="checkbox" name="fastShipping" checked={formData.fastShipping} onChange={handleChange} className="w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary" />
            <span className="text-sm font-bold text-primary-container uppercase tracking-tight group-hover:text-primary transition-colors">Recibe en 48 hrs</span>
          </label>
        </div>
      </div>

      <div className="flex justify-between pt-4">
        <button type="button" disabled={loading} onClick={handleDelete} className="px-6 py-3 text-red-600 font-bold hover:text-red-800 transition-colors">
          Eliminar Producto
        </button>
        <button type="submit" disabled={loading || uploading} className="px-6 py-3 bg-primary text-white font-medium rounded-full shadow hover:bg-primary-container disabled:opacity-50 transition-all hover:-translate-y-0.5 active:translate-y-0">
          {loading ? 'Guardando...' : 'Guardar Cambios'}
        </button>
      </div>
    </form>
  );
}
