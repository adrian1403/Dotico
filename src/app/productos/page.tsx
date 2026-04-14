import { prisma } from "@/lib/db";
import ProductCard from "@/components/ui/ProductCard";
import FilterSidebar from "@/components/ui/FilterSidebar";
import { Suspense } from "react";
import Link from "next/link";

export default async function ProductosPage({ searchParams }: { searchParams: Promise<{ categoria?: string, oferta?: string, envio?: string, rapido?: string, sort?: string, minPrice?: string, maxPrice?: string }> }) {
  const { categoria, oferta, envio, rapido, sort, minPrice, maxPrice } = await searchParams;
  
  // Fetch All Unique Categories from DB
  const categoriesData = await prisma.product.findMany({
    select: { category: true },
    distinct: ['category'],
  });
  const dynamicCategories = categoriesData
    .map(c => c.category)
    .filter((c): c is string => !!c)
    .sort();

  const where: any = {};
  
  if (categoria && categoria !== "Todos") {
    where.category = categoria;
  }
  
  if (oferta === "true") {
    where.OR = [
      { isOnSale: true },
      { isHotSale: true }
    ];
  }
  
  if (envio === "true") {
    where.freeShipping = true;
  }
  
  if (rapido === "true") {
    where.fastShipping = true;
  }

  if (minPrice || maxPrice) {
    where.price = {
      gte: minPrice ? parseFloat(minPrice) : undefined,
      lte: maxPrice ? parseFloat(maxPrice) : undefined,
    };
  }

  let orderBy: any = { createdAt: "desc" };
  if (sort === "price_asc") orderBy = { price: "asc" };
  if (sort === "price_desc") orderBy = { price: "desc" };
  if (sort === "newest") orderBy = { createdAt: "desc" };

  const products = await prisma.product.findMany({
    where,
    orderBy,
  });

  return (
    <div className="min-h-screen bg-white pb-20">
      <div className="w-full bg-[#00397c] py-12 md:py-16 mb-12">
        <header className="text-center max-w-2xl mx-auto px-6">
          <h1 className="text-4xl md:text-5xl font-black text-white mb-4 tracking-tighter italic uppercase">Nuestro Catálogo</h1>
          <p className="text-white/80 font-medium leading-relaxed text-sm md:text-base">
            Diseño artesano con estándares futuristas. Calidad al tacto.
          </p>
        </header>
      </div>

      <div className="container mx-auto px-6">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Sidebar Filter */}
          <aside className="w-full lg:w-1/4">
            <Suspense fallback={<div className="h-96 w-full animate-pulse bg-brand-50 rounded-[2rem]" />}>
              <FilterSidebar categories={dynamicCategories} />
            </Suspense>
          </aside>

          {/* Main Content */}
          <main className="w-full lg:w-3/4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 animate-fade-in">
              {products.map((product: any) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {products.length === 0 && (
              <div className="text-center py-20 bg-brand-50 rounded-[3rem] border border-dashed border-brand-200">
                <p className="text-brand-400 font-bold uppercase tracking-widest">No hay artículos con estos filtros.</p>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

