"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";

interface FilterSidebarProps {
  categories: string[];
}

export default function FilterSidebar({ categories }: FilterSidebarProps) {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Internal state for price to avoid too many router pushes while typing
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");

  const updateFilters = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === "") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });
    router.push(`/productos?${params.toString()}`, { scroll: false });
  };

  const handleCategoryChange = (category: string) => {
    const current = searchParams.get("categoria");
    updateFilters({ categoria: current === category ? null : category });
  };

  const handlePriceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilters({ minPrice, maxPrice });
  };

  const clearFilters = () => {
    setMinPrice("");
    setMaxPrice("");
    router.push("/productos");
  };

  return (
    <div className="space-y-6 bg-brand-50/50 p-6 md:p-7 rounded-[1.5rem] border border-brand-100">
      {/* Sort By */}
      <div>
        <h3 className="text-[9px] font-black uppercase tracking-[0.2em] text-brand-900/40 mb-4 italic">Ordenar Por</h3>
        <select 
          value={searchParams.get("sort") || "newest"}
          onChange={(e) => updateFilters({ sort: e.target.value })}
          className="w-full bg-white border border-brand-100 rounded-xl px-3 py-2 text-sm font-bold text-brand-900 focus:ring-brand-900 focus:border-brand-900 outline-none"
        >
          <option value="newest">Más Recientes</option>
          <option value="price_asc">Precio: Bajo a Alto</option>
          <option value="price_desc">Precio: Alto a Bajo</option>
        </select>
      </div>

      {/* Categories */}
      <div>
        <h3 className="text-[9px] font-black uppercase tracking-[0.2em] text-brand-900/40 mb-4 italic">Categorías</h3>
        <div className="space-y-2">
          <button
            onClick={() => updateFilters({ categoria: null })}
            className={`w-full text-left px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              !searchParams.get("categoria") || searchParams.get("categoria") === "Todos"
                ? "bg-brand-900 text-white shadow-lg"
                : "text-brand-900/60 hover:bg-brand-100"
            }`}
          >
            Todos
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className={`w-full text-left px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                searchParams.get("categoria") === cat
                  ? "bg-brand-900 text-white shadow-lg"
                  : "text-brand-900/60 hover:bg-brand-100"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Special Filters */}
      <div>
        <h3 className="text-[9px] font-black uppercase tracking-[0.2em] text-brand-900/40 mb-4 italic">Filtros Rápidos</h3>
        <div className="space-y-3">
          {[
            { id: "oferta", label: "HOT SALE", icon: "🔥" },
            { id: "envio", label: "Envío Gratis", icon: "📦" },
            { id: "rapido", label: "Entrega 48h", icon: "⚡" },
          ].map((filter) => (
            <label key={filter.id} className="flex items-center gap-2 cursor-pointer group">
              <input 
                type="checkbox" 
                checked={searchParams.get(filter.id) === "true"}
                onChange={(e) => updateFilters({ [filter.id]: e.target.checked ? "true" : null })}
                className="w-4 h-4 rounded border-brand-200 text-brand-900 focus:ring-brand-900"
              />
              <span className="text-[13px] font-bold text-brand-800 group-hover:text-brand-900 transition-colors uppercase tracking-tight">
                {filter.icon} {filter.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h3 className="text-[9px] font-black uppercase tracking-[0.2em] text-brand-900/40 mb-4 italic">Filtrar Precio</h3>
        <form onSubmit={handlePriceSubmit} className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-400 font-bold">$</span>
              <input 
                type="number" 
                placeholder="Mín"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full bg-white border border-brand-100 rounded-xl pl-8 pr-3 py-2 text-sm font-bold outline-none focus:border-brand-900"
              />
            </div>
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-400 font-bold">$</span>
              <input 
                type="number" 
                placeholder="Máx"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full bg-white border border-brand-100 rounded-xl pl-8 pr-3 py-2 text-sm font-bold outline-none focus:border-brand-900"
              />
            </div>
          </div>
          <button 
            type="submit"
            className="w-full bg-brand-900 text-white py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-brand-800 transition-colors shadow-lg shadow-brand-900/10"
          >
            Aplicar Precio
          </button>
        </form>
      </div>

      {/* Clear All */}
      <button 
        onClick={clearFilters}
        className="w-full border border-brand-200 text-brand-400 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-brand-900 hover:border-brand-900 transition-all"
      >
        Limpiar Filtros
      </button>
    </div>
  );
}
