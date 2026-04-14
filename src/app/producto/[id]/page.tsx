import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import AddToCartButton from "@/components/ui/AddToCartButton";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
  });

  if (!product) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-brand-50 py-12 px-6">
      <div className="container mx-auto">
        <div className="bg-white rounded-[3rem] overflow-hidden shadow-xl border border-brand-100 flex flex-col md:flex-row">
          {/* Image Section */}
          <div className="w-full md:w-1/2 bg-brand-100 aspect-square relative">
            {product.imageUrl ? (
              <>
                <img 
                  src={product.imageUrl} 
                  alt={product.name} 
                  className="w-full h-full object-cover"
                />
                {/* @ts-ignore - Prisma Field */}
                {product.isHotSale && (
                  <img 
                    src="/images/hotsale.png" 
                    alt="HotSale" 
                    className="absolute top-8 right-8 h-20 md:h-24 z-20 drop-shadow-2xl animate-pulse" 
                  />
                )}
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-brand-400">Sin Imagen</div>
            )}
          </div>

          {/* Details Section */}
          <div className="w-full md:w-1/2 p-8 md:p-16 flex flex-col justify-center">
            <nav className="text-sm text-brand-500 mb-8">
              <a href="/" className="hover:text-brand-900 transition-colors">Tienda</a>
              <span className="mx-2">/</span>
              <span className="text-brand-900 font-medium">{product.category}</span>
            </nav>

            <h1 className="text-4xl md:text-5xl font-black text-brand-900 mb-6 leading-tight">
              {product.name}
            </h1>
            
            <p className="text-brand-500 text-lg mb-8 leading-relaxed">
              {product.description}
            </p>

            <div className="bg-brand-50 rounded-2xl p-6 mb-10 border border-brand-100">
              <p className="text-[10px] font-black uppercase tracking-widest text-brand-400 mb-1">Precio</p>
              <p className="text-3xl font-black text-brand-900 italic">${product.price.toLocaleString()} MXN</p>
            </div>

            <AddToCartButton product={product} />

            <div className="mt-12 grid grid-cols-2 gap-6 pt-12 border-t border-brand-100">
              <div>
                <p className="text-brand-900 font-bold mb-1">Envío Gratis</p>
                <p className="text-sm text-brand-500">En pedidos mayores a $2,999</p>
              </div>
              <div>
                <p className="text-brand-900 font-bold mb-1">Garantía Real</p>
                <p className="text-sm text-brand-500">12 meses de satisfacción</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
