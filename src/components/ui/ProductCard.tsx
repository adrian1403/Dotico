"use client";

import Link from "next/link";
import { useCart } from "@/lib/context/CartContext";

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    description: string;
    price: number;
    imageUrl: string | null;
    isHotSale?: boolean;
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();

  return (
    <div className="group block bg-white rounded-[1.5rem] overflow-hidden border border-brand-100 hover:border-brand-900/20 transition-all duration-700 hover:-translate-y-2 shadow-sm hover:shadow-2xl">
      <Link href={`/producto/${product.id}`} className="block aspect-square bg-brand-50 overflow-hidden relative">
        {product.imageUrl ? (
          <>
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover grayscale-[20%] group-hover:grayscale-0 transition-all duration-1000 group-hover:scale-110"
            />
            {product.isHotSale && (
              <img
                src="/images/hotsale.png"
                alt="HotSale"
                className="absolute top-3 right-3 h-10 md:h-12 z-20 drop-shadow-xl animate-bounce-subtle"
              />
            )}
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-brand-400 font-medium text-xs">Sin Imagen</div>
        )}
      </Link>

      <div className="p-6 md:p-7">
        <div className="flex justify-between items-start mb-3">
          <Link href={`/producto/${product.id}`} className="flex-1">
            <h3 className="text-lg font-black text-brand-900 tracking-tight group-hover:text-brand-900/60 transition-colors uppercase leading-tight">
              {product.name}
            </h3>
          </Link>
          <span className="text-lg font-black text-brand-900 tracking-tighter italic ml-2">
            ${product.price.toLocaleString()}
          </span>
        </div>

        <p className="text-[11px] text-brand-900/40 mb-8 line-clamp-2 font-medium leading-relaxed">
          {product.description}
        </p>

        <div className="flex gap-2">
          <button
            onClick={() => addToCart(product)}
            className="flex-1 bg-brand-900 text-white text-[10px] font-black uppercase tracking-[0.2em] py-4 rounded-2xl hover:bg-brand-800 transition-all active:scale-95 shadow-lg shadow-brand-900/10"
          >
            Añadir
          </button>
          <Link
            href={`/producto/${product.id}`}
            className="w-12 h-12 flex items-center justify-center border border-brand-100 rounded-2xl hover:bg-brand-50 transition-all text-brand-400"
            aria-label="Ver detalles"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </Link>
        </div>
      </div>
    </div>
  );
}
