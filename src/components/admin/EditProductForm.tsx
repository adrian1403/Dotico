"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function EditProductForm({ product, categories = [] }: { product: any, categories?: string[] }) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: product.name || '',
    description: product.description || '',
    price: product.price || 0,
    stock: product.stock || 0,
    category: product.category || '',
    imageUrl: product.imageUrl || '',
    isOnSale: product.isOnSale || false,
    freeShipping: product.freeShipping || false,
    fastShipping: product.fastShipping || false,
    isHotSale: product.isHotSale || false,
  });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    setFormData(prev => ({ ...prev, [name]: val }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formDataUpload = new FormData();
    formDataUpload.append('file', file);

    try {
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formDataUpload,
      });

      if (res.ok) {
        const data = await res.json();
        setFormData(prev => ({ ...prev, imageUrl: data.url }));
      } else {
        const errorData = await res.json().catch(() => ({}));
        alert(`Error al subir imagen: ${errorData.error || res.statusText}`);
      }
    } catch (err: any) {
      console.error(err);
      alert(`Error en la conexión: ${err.message || 'Desconocido'}`);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/productos/${product.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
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
    <form onSubmit={handleSubmit} className="space-y-6 bg-white p-8 rounded-2xl shadow-sm border border-brand-100">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-brand-700 mb-1">Nombre</label>
          <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full border border-brand-200 rounded-lg p-3 text-brand-900 focus:ring-2 focus:ring-brand-900/10 focus:outline-none" required />
        </div>
        <div>
          <label className="block text-sm font-medium text-brand-700 mb-1">Categoría</label>
          <input 
            type="text" 
            name="category" 
            value={formData.category} 
            onChange={handleChange} 
            list="category-list-edit"
            className="w-full border border-brand-200 rounded-lg p-3 text-brand-900 focus:ring-2 focus:ring-brand-900/10 focus:outline-none" 
            placeholder="Selecciona o escribe una categoría..." 
          />
          <datalist id="category-list-edit">
            {categories.map((cat) => (
              <option key={cat} value={cat} />
            ))}
          </datalist>
        </div>
        <div>
          <label className="block text-sm font-medium text-brand-700 mb-1">Precio</label>
          <input type="number" step="0.01" name="price" value={formData.price} onChange={handleChange} className="w-full border border-brand-200 rounded-lg p-3 text-brand-900 focus:ring-2 focus:ring-brand-900/10 focus:outline-none" required />
        </div>
        <div>
          <label className="block text-sm font-medium text-brand-700 mb-1">Stock</label>
          <input type="number" name="stock" value={formData.stock} onChange={handleChange} className="w-full border border-brand-200 rounded-lg p-3 text-brand-900 focus:ring-2 focus:ring-brand-900/10 focus:outline-none" required />
        </div>
      </div>

      {/* Etiquetas Especiales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4 bg-brand-50 rounded-2xl border border-brand-100">
        <label className="flex items-center gap-3 cursor-pointer group">
          <input type="checkbox" name="isOnSale" checked={formData.isOnSale} onChange={handleChange} className="w-5 h-5 rounded border-brand-300 text-brand-900 focus:ring-brand-900" />
          <span className="text-sm font-bold text-brand-800 uppercase tracking-tight group-hover:text-brand-900 transition-colors">En Oferta (-25%)</span>
        </label>
        <label className="flex items-center gap-3 cursor-pointer group">
          <input type="checkbox" name="freeShipping" checked={formData.freeShipping} onChange={handleChange} className="w-5 h-5 rounded border-brand-300 text-brand-900 focus:ring-brand-900" />
          <span className="text-sm font-bold text-brand-800 uppercase tracking-tight group-hover:text-brand-900 transition-colors">Envío Gratis</span>
        </label>
        <label className="flex items-center gap-3 cursor-pointer group">
          <input type="checkbox" name="fastShipping" checked={formData.fastShipping} onChange={handleChange} className="w-5 h-5 rounded border-brand-300 text-brand-900 focus:ring-brand-900" />
          <span className="text-sm font-bold text-brand-800 uppercase tracking-tight group-hover:text-brand-900 transition-colors">Recibe en 48 hrs</span>
        </label>
        <label className="flex items-center gap-3 cursor-pointer group">
          <input type="checkbox" name="isHotSale" checked={formData.isHotSale} onChange={handleChange} className="w-5 h-5 rounded border-brand-300 text-brand-900 focus:ring-brand-900" />
          <span className="text-sm font-bold text-[#ff3c00] uppercase tracking-tight group-hover:scale-105 transition-all">🔥 HOT SALE</span>
        </label>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-brand-700 mb-1">Descripción</label>
        <textarea name="description" value={formData.description} onChange={handleChange} rows={4} className="w-full border border-brand-200 rounded-lg p-3 text-brand-900 focus:ring-2 focus:ring-brand-900/10 focus:outline-none" required />
      </div>

      <div className="space-y-4">
        <label className="block text-sm font-medium text-brand-700 mb-1">Imagen del Producto</label>
        
        <div className="flex flex-col md:flex-row gap-4 items-start">
          <div className="flex-1 w-full">
            <label className="block text-xs text-brand-500 mb-1 uppercase tracking-widest font-bold">URL Directa</label>
            <input 
              type="text" 
              name="imageUrl" 
              value={formData.imageUrl} 
              onChange={handleChange} 
              className="w-full border border-brand-200 rounded-lg p-3 text-brand-900 focus:ring-2 focus:ring-brand-900/10 focus:outline-none" 
              placeholder="https://ejemplo.com/imagen.jpg" 
            />
          </div>
          
          <div className="flex flex-col gap-2">
            <label className="block text-xs text-brand-500 mb-1 uppercase tracking-widest font-bold">O Cargar Local</label>
            <input 
              type="file" 
              accept="image/*" 
              onChange={handleFileUpload} 
              className="hidden" 
              id="file-upload-edit"
            />
            <label 
              htmlFor="file-upload-edit"
              className={`flex items-center justify-center gap-2 px-6 py-3 border-2 border-dashed border-brand-200 rounded-xl cursor-pointer hover:border-brand-900 hover:bg-brand-50 transition-all ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-brand-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              <span className="text-sm font-bold text-brand-900">
                {uploading ? 'Subiendo...' : 'Seleccionar Archivo'}
              </span>
            </label>
          </div>
        </div>

        {formData.imageUrl && (
          <div className="mt-4 relative w-32 h-32 rounded-2xl overflow-hidden border border-brand-100 shadow-sm transition-all hover:scale-105">
            <img src={formData.imageUrl} alt="Preview" className="w-full h-full object-cover" />
            <button 
              type="button" 
              onClick={() => setFormData(prev => ({ ...prev, imageUrl: '' }))}
              className="absolute top-1 right-1 bg-white/80 backdrop-blur-sm p-1 rounded-full text-red-500 hover:bg-white transition-all shadow-sm"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}
      </div>

      <div className="flex justify-between pt-4">
        <button type="button" disabled={loading} onClick={handleDelete} className="px-6 py-3 text-red-600 font-bold hover:text-red-800 transition-colors">
          Eliminar Producto
        </button>
        <button type="submit" disabled={loading} className="px-6 py-3 bg-brand-900 text-white font-medium rounded-full shadow hover:bg-brand-800 disabled:opacity-50 transition-all hover:-translate-y-0.5 active:translate-y-0">
          {loading ? 'Guardando...' : 'Guardar Cambios'}
        </button>
      </div>
    </form>
  );
}
