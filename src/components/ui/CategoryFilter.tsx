"use client";

import { useSearchParams, useRouter } from "next/navigation";

const categories = ["Todos", "Cabeceras", "Colchones", "Bases"];

export default function CategoryFilter() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const currentCategory = searchParams.get("categoria") || "Todos";

  const handleFilter = (category: string) => {
    const params = new URLSearchParams(searchParams);
    if (category === "Todos") {
      params.delete("categoria");
    } else {
      params.set("categoria", category);
    }
    router.push(`/productos?${params.toString()}`);
  };

  return (
    <div className="flex flex-wrap justify-center gap-6 mb-20">
      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => handleFilter(cat)}
          className={`px-10 py-4 rounded-full text-[10px] font-black uppercase tracking-[0.2em] transition-all ${
            currentCategory === cat
              ? "bg-brand-900 text-white shadow-2xl shadow-brand-900/20 -translate-y-1"
              : "bg-white text-brand-900/40 border border-brand-100 hover:border-brand-900 hover:text-brand-900 shadow-sm"
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}
