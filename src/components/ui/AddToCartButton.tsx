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
    setIsOpen(false);
    router.push("/checkout");
  };

  return (
    <div className="space-y-4">
      <button 
        onClick={() => addToCart(product)}
        className="w-full bg-primary-container text-white py-5 font-label text-xs font-bold uppercase tracking-[0.2em] hover:bg-primary transition-all shadow-xl shadow-primary-container/20 active:scale-95"
      >
        Añadir al Carrito
      </button>
      <button 
        onClick={handleBuyNow}
        className="w-full bg-white text-primary py-5 font-label text-xs font-bold uppercase tracking-[0.2em] border border-primary-container hover:bg-surface transition-all active:scale-95"
      >
        Comprar Ahora
      </button>
    </div>
  );
}
