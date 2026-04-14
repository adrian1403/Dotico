import { prisma } from "@/lib/db";
import ProductCard from "@/components/ui/ProductCard";
import { notFound } from "next/navigation";

export default async function CategoryPage({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  
  // Decoding URL component (e.g., %20 for spaces)
  const decodedName = decodeURIComponent(name);

  const products = await prisma.product.findMany({
    where: {
      category: {
        contains: decodedName,
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="min-h-screen bg-brand-50/30 pb-24">
      <div className="w-full bg-[#00397c] py-12 md:py-16 mb-12">
        <header className="container mx-auto px-6">
          <nav className="text-[10px] font-black uppercase tracking-[0.2em] text-white/60 mb-4">
            <a href="/productos" className="hover:text-white transition-colors">Productos</a>
            <span className="mx-3">/</span>
            <span className="text-white">{decodedName}</span>
          </nav>
          <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter uppercase italic">{decodedName}</h1>
        </header>
      </div>

      <div className="container mx-auto px-6">

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {products.map((product: any) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {products.length === 0 && (
          <div className="text-center py-32 bg-white rounded-[3rem] border border-brand-100 shadow-sm">
            <p className="text-brand-400 font-bold uppercase tracking-widest text-sm">No encontramos productos en esta categoría.</p>
            <a href="/productos" className="inline-block mt-8 text-xs font-black uppercase tracking-widest text-brand-900 underline underline-offset-8 decoration-2">Ver todo el catálogo</a>
          </div>
        )}
      </div>
    </div>
  );
}
