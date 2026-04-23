import { prisma } from "@/lib/db";
import ProductCard from "@/components/ui/ProductCard";
import Link from "next/link";
import HeroSlider from "@/components/ui/HeroSlider";

export const dynamic = 'force-dynamic';

export default async function Home() {
  const products = await prisma.product.findMany({
    take: 8,
    orderBy: { createdAt: "desc" },
  });

  // @ts-ignore - Prisma Client Types might be out of sync
  const hotSaleProducts = await prisma.product.findMany({
    where: { isHotSale: true },
    take: 10,
    orderBy: { createdAt: "desc" },
  });

  // @ts-ignore
  const sliderImages = await prisma.sliderImage.findMany({
    orderBy: { order: "asc" },
  });

  return (
    <div className="w-full bg-white">
      {/* Hero Section */}
      <HeroSlider initialImages={sliderImages} />

      {/* Feature Banner */}
      <section className="bg-[#00397c] text-white py-6 md:py-8">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-center items-center gap-8 md:gap-16 text-center">
            <div className="flex flex-col items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7h12m0 0l3 3v6h-3m-12 0H5a2 2 0 01-2-2V7a2 2 0 012-2h10l4 4m-4 5a2 2 0 11-4 0 2 2 0 014 0zm-10 0a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <h3 className="text-xs font-bold mb-1 leading-tight">Envío rápido</h3>
              <p className="text-[9px] text-white/80 max-w-[120px] leading-tight">Desde 48 hrs</p>
            </div>
            
            <div className="flex flex-col items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="text-xs font-bold mb-1 leading-tight">Fácil de armar</h3>
              <p className="text-[9px] text-white/80 max-w-[120px] leading-tight">Manual incluido</p>
            </div>

            <div className="flex flex-col items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
              </svg>
              <h3 className="text-xs font-bold mb-1 leading-tight">Hecho a mano</h3>
              <p className="text-[9px] text-white/80 max-w-[120px] leading-tight">Detalle artesanal</p>
            </div>

            <div className="flex flex-col items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.956 11.956 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <h3 className="text-xs font-bold mb-1 leading-tight">Garantía</h3>
              <p className="text-[9px] text-white/80 max-w-[120px] leading-tight">Satisfacción total</p>
            </div>
          </div>
        </div>
      </section>

      {/* HotSales Section */}
      <section id="hotsale" className="py-8 md:py-12 bg-white overflow-hidden">
        <div className="w-full bg-[#ff3c00] py-2 md:py-3 mb-8">
          <div className="container mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <img src="/images/hotsale.png" alt="HotSale Icon" className="h-5 md:h-6" />
              <h2 className="text-xl md:text-2xl font-black text-white tracking-tighter uppercase italic">HOT SALE</h2>
            </div>
            <div className="h-[1px] flex-1 bg-white/20 mx-8 hidden md:block" />
            <Link href="/productos?oferta=true" className="text-[9px] font-black uppercase tracking-widest text-white/90 hover:text-white transition-opacity">Ver Ofertas</Link>
          </div>
        </div>

        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {hotSaleProducts.map((product: any) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          {hotSaleProducts.length === 0 && (
            <div className="w-full py-12 text-center text-brand-900/30 font-bold uppercase tracking-widest text-xs">
              Próximamente más ofertas increíbles...
            </div>
          )}
        </div>
      </section>

      {/* Product Grid Section */}
      <section id="productos" className="pb-16 bg-brand-50/50 pt-6 md:pt-10">
        <div className="w-full bg-[#00397c] py-2 md:py-3 mb-8">
          <div className="container mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-2">
            <h2 className="text-xl md:text-2xl font-black text-white tracking-tighter uppercase italic">Nuevos Ingresos</h2>
            <div className="h-[1px] flex-1 bg-white/10 mx-6 hidden md:block" />
            <Link href="/productos" className="text-[9px] font-black uppercase tracking-widest text-white/80 hover:text-white transition-opacity">Catálogo Completo</Link>
          </div>
        </div>
        
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product: any) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
