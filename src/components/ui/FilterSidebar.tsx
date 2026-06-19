"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState } from "react";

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
    <div className="space-y-10 bg-white p-8 border border-outline-variant/30 rounded-2xl premium-shadow">
      {/* Sort By */}
      <div>
        <h3 className="font-label text-xs font-bold uppercase tracking-[0.2em] text-primary mb-4">Ordenar Por</h3>
        <select 
          value={searchParams.get("sort") || "newest"}
          onChange={(e) => updateFilters({ sort: e.target.value })}
          className="w-full bg-surface border border-outline-variant px-4 py-3 text-sm font-medium text-on-surface rounded-xl focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none appearance-none cursor-pointer"
        >
          <option value="newest">Más Recientes</option>
          <option value="price_asc">Precio: Bajo a Alto</option>
          <option value="price_desc">Precio: Alto a Bajo</option>
        </select>
      </div>

      {/* Categories */}
      <div>
        <h3 className="font-label text-xs font-bold uppercase tracking-[0.2em] text-primary mb-4">Categorías</h3>
        <div className="flex flex-col gap-3">
          <button
            onClick={() => updateFilters({ categoria: null })}
            className={`text-left text-sm font-medium transition-all hover:text-primary cursor-pointer ${
              !searchParams.get("categoria") || searchParams.get("categoria") === "Todos"
                ? "text-primary font-bold underline underline-offset-8"
                : "text-on-surface-variant"
            }`}
          >
            Todos los Productos
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className={`text-left text-sm font-medium transition-all hover:text-primary cursor-pointer ${
                searchParams.get("categoria") === cat
                  ? "text-primary font-bold underline underline-offset-8"
                  : "text-on-surface-variant"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Special Filters */}
      <div>
        <h3 className="font-label text-xs font-bold uppercase tracking-[0.2em] text-primary mb-4">Filtros Rápidos</h3>
        <div className="space-y-4">
          {[
            { id: "oferta", label: "HOT SALE", icon: "bolt" },
            { id: "envio", label: "Envío Gratis", icon: "local_shipping" },
            { id: "rapido", label: "Entrega 48h", icon: "schedule" },
          ].map((filter) => (
            <label key={filter.id} className="flex items-center gap-3 cursor-pointer group">
              <div className="relative flex items-center justify-center">
                <input 
                  type="checkbox" 
                  checked={searchParams.get(filter.id) === "true"}
                  onChange={(e) => updateFilters({ [filter.id]: e.target.checked ? "true" : null })}
                  className="w-5 h-5 border-outline-variant text-primary focus:ring-primary rounded cursor-pointer"
                />
              </div>
              <span className="text-xs font-semibold text-on-surface-variant group-hover:text-primary transition-colors uppercase tracking-widest flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">{filter.icon}</span>
                {filter.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h3 className="font-label text-xs font-bold uppercase tracking-[0.2em] text-primary mb-4">Rango de Precio</h3>
        <form onSubmit={handlePriceSubmit} className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-outline">$</span>
              <input 
                type="number" 
                placeholder="Mín"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full bg-surface border border-outline-variant pl-7 pr-3 py-3 text-xs font-medium rounded-xl outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
              />
            </div>
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-outline">$</span>
              <input 
                type="number" 
                placeholder="Máx"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full bg-surface border border-outline-variant pl-7 pr-3 py-3 text-xs font-medium rounded-xl outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
              />
            </div>
          </div>
          <button 
            type="submit"
            className="w-full bg-primary text-on-primary py-3 rounded-xl font-label text-xs font-semibold hover:bg-primary-container transition-all active:scale-[0.98] cursor-pointer"
          >
            Aplicar Filtro
          </button>
        </form>
      </div>

      {/* Clear All */}
      <button 
        onClick={clearFilters}
        className="w-full border border-outline-variant text-on-surface-variant py-3 rounded-xl font-label text-xs font-semibold hover:bg-surface-variant hover:text-primary transition-all active:scale-[0.98] cursor-pointer"
      >
        Limpiar Todo
      </button>
    </div>
  );
}
