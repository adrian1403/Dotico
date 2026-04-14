"use client";

import { useCart } from "@/lib/context/CartContext";

export default function CartIcon() {
  const { totalItems, setIsOpen } = useCart();

  return (
    <button 
      onClick={() => setIsOpen(true)}
      className="relative p-2 text-white hover:opacity-80 transition-all group"
      aria-label="Ver carrito"
    >
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        className="h-6 w-6 md:h-7 md:w-7 group-hover:scale-110 transition-transform" 
        fill="none" 
        viewBox="0 0 24 24" 
        stroke="currentColor" 
        strokeWidth={2}
      >
        <path 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" 
        />
      </svg>
      {totalItems > 0 && (
        <span className="absolute -top-1 -right-1 bg-white text-[#00397c] text-[10px] font-black h-5 w-5 flex items-center justify-center rounded-full shadow-lg animate-in zoom-in duration-300">
          {totalItems}
        </span>
      )}
    </button>
  );
}
