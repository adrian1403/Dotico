import { prisma } from "@/lib/db";
import ProductCard from "@/components/ui/ProductCard";
import FilterSidebar from "@/components/ui/FilterSidebar";
import { Suspense } from "react";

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
    <div className="min-h-screen bg-surface pb-24">
      {/* Catalog Header */}
      <div className="bg-surface-container-low border-b border-outline-variant/30 pt-32 pb-16 mb-16">
        <header className="max-w-[1440px] mx-auto px-6 md:px-margin-page text-center md:text-left">
          <span className="text-primary font-label text-xs font-semibold uppercase tracking-[0.2em] block mb-3">Descubre nuestra calidad</span>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-on-surface mb-4 tracking-tight">Nuestro Catálogo</h1>
          <p className="font-body text-on-surface-variant max-w-2xl leading-relaxed text-sm md:text-base">
            Diseño artesanal con estándares de vanguardia. Mobiliario premium que redefine el confort en cada detalle de tu hogar.
          </p>
        </header>
      </div>

      <div className="max-w-[1440px] mx-auto px-6 md:px-margin-page">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Sidebar Filter */}
          <aside className="w-full lg:w-1/4">
            <Suspense fallback={<div className="h-96 w-full animate-pulse bg-surface-container rounded-2xl" />}>
              <FilterSidebar categories={dynamicCategories} />
            </Suspense>
          </aside>

          {/* Main Content */}
          <main className="w-full lg:w-3/4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter">
              {products.map((product: any, index: number) => (
                <ProductCard key={product.id} product={product} priority={index < 4} />
              ))}
            </div>

            {products.length === 0 && (
              <div className="text-center py-32 bg-white rounded-2xl border border-outline-variant/30 premium-shadow">
                <span className="material-symbols-outlined text-5xl text-outline mb-6">inventory_2</span>
                <p className="font-label text-xs font-bold uppercase tracking-widest text-on-surface-variant">
                  No hay artículos con estos filtros.
                </p>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

