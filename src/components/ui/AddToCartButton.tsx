"use client";

import { useCart } from "@/lib/context/CartContext";
import { useRouter } from "next/navigation";

interface AddToCartButtonProps {
  product: {
    id: string;
    name: string;
    price: number;
    imageUrl: string | null;
  };
}

export default function AddToCartButton({ product }: AddToCartButtonProps) {
  const { addToCart, setIsOpen } = useCart();
  const router = useRouter();

  const handleBuyNow = () => {
    addToCart(product);
    setIsOpen(false); // Close sidebar if it opens
    router.push("/checkout");
  };

  return (
    <div className="space-y-4">
      <button 
        onClick={() => addToCart(product)}
        className="w-full bg-brand-900 text-white py-5 rounded-full font-black uppercase tracking-[0.2em] text-sm hover:bg-brand-800 transition-all shadow-xl shadow-brand-900/10 hover:-translate-y-1 active:scale-95"
      >
        Añadir al Carrito
      </button>
      <button 
        onClick={handleBuyNow}
        className="w-full bg-white text-brand-900 py-5 rounded-full font-black uppercase tracking-[0.2em] text-sm border-2 border-brand-200 hover:bg-brand-50 transition-all active:scale-95 shadow-md"
      >
        Comprar Ahora
      </button>
    </div>
  );
}
