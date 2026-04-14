"use client";

import { useState } from "react";
import Link from "next/link";

export default function MobileMenu() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="md:hidden flex items-center pr-4">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="text-white p-2 focus:outline-none"
        aria-label="Toggle Menu"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          {isOpen ? (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
          ) : (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path>
          )}
        </svg>
      </button>

      {isOpen && (
        <div className="absolute top-20 left-0 right-0 bg-white shadow-xl border-b border-brand-100 flex flex-col p-6 space-y-4 animate-fade-in z-50">
          <Link href="/" onClick={() => setIsOpen(false)} className="text-sm font-black text-brand-900 uppercase tracking-widest border-b border-brand-50 pb-2">Inicio</Link>
          <Link href="/productos" onClick={() => setIsOpen(false)} className="text-sm font-black text-brand-900 uppercase tracking-widest border-b border-brand-50 pb-2">Productos</Link>
          <Link href="/productos?categoria=Colchones" onClick={() => setIsOpen(false)} className="text-sm font-black text-brand-900 uppercase tracking-widest border-b border-brand-50 pb-2">Colchones</Link>
          <Link href="/login" onClick={() => setIsOpen(false)} className="text-sm font-black text-brand-900 uppercase tracking-widest border-b border-brand-50 pb-2">Acceso</Link>
        </div>
      )}
    </div>
  );
}
