"use client";

import Link from "next/link";
import { useCart } from "@/lib/context/CartContext";
import SafeImage from "./SafeImage";
import HotSaleBadge from "./HotSaleBadge";

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    description: string;
    price: number;
    imageUrl: string | null;
    isHotSale?: boolean;
  };
  priority?: boolean;
}

export default function ProductCard({ product, priority = false }: ProductCardProps) {
  const { addToCart } = useCart();

  return (
    <article className="bg-white rounded-2xl border border-outline-variant/30 premium-shadow overflow-hidden group flex flex-col h-full hover:shadow-lg hover:border-primary-container/20 transition-all duration-500">
      <div className="relative aspect-square overflow-hidden bg-surface-container-low">
        <Link href={`/producto/${product.id}`} className="relative block w-full h-full">
          <SafeImage
            src={product.imageUrl || ""}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            priority={priority}
          />
        </Link>
        {product.isHotSale && (
          <div className="absolute top-1 left-1 z-20 scale-[0.65] origin-top-left">
            <HotSaleBadge size="small" />
          </div>
        )}
      </div>

      <div className="p-5 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2">
          <Link href={`/producto/${product.id}`} className="block">
            <h3 className="font-headline text-base md:text-lg font-bold text-on-surface leading-tight line-clamp-1 group-hover:text-primary transition-colors duration-200">
              {product.name}
            </h3>
          </Link>
        </div>
        
        <p className="text-on-surface-variant font-body text-xs md:text-sm mb-4 line-clamp-2 min-h-[2.5rem]">
          {product.description}
        </p>

        <div className="mt-auto pt-2">
          <div className="flex items-baseline gap-2 mb-4">
            <span className="text-lg md:text-xl font-bold text-primary">
              ${product.price.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
            </span>
          </div>
          <button
            onClick={(e) => {
              e.preventDefault();
              addToCart(product);
            }}
            className="w-full bg-primary text-on-primary py-3 rounded-xl font-label text-xs font-semibold hover:bg-primary-container active:scale-[0.98] transition-all duration-200 cursor-pointer"
          >
            Añadir al Carrito
          </button>
        </div>
      </div>
    </article>
  );
}
