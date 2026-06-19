"use client";

import { useCart } from "@/lib/context/CartContext";

export default function CartIcon() {
  const { totalItems, setIsOpen } = useCart();

  return (
    <button 
      onClick={() => setIsOpen(true)}
      className="flex items-center gap-2 cursor-pointer hover:text-primary transition-colors group relative"
      aria-label="Ver carrito"
    >
      <span className="material-symbols-outlined text-primary text-2xl group-hover:scale-110 transition-transform">shopping_cart</span>
      <span className="hidden lg:block font-label text-[10px] font-bold uppercase tracking-widest">Cart</span>
      {totalItems > 0 && (
        <span className="absolute -top-2 -right-2 bg-primary-container text-white text-[9px] font-bold h-4 w-4 flex items-center justify-center rounded-full shadow-md">
          {totalItems}
        </span>
      )}
    </button>
  );
}
