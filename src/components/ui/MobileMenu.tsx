"use client";

import { useState } from "react";
import Link from "next/navigation"; // Corrected import for Next.js 13+ app dir if needed, but standard Link is usually enough. Actually next/link is preferred.
import NextLink from "next/link";

export default function MobileMenu() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="md:hidden flex items-center">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="text-primary p-2 focus:outline-none"
        aria-label="Toggle Menu"
      >
        <span className="material-symbols-outlined text-2xl">
          {isOpen ? "close" : "menu"}
        </span>
      </button>

      {isOpen && (
        <div className="absolute top-[var(--header-height)] left-0 right-0 bg-white border-b border-outline-variant flex flex-col p-8 space-y-6 animate-fade-in z-50 shadow-2xl">
          <NextLink href="/" onClick={() => setIsOpen(false)} className="font-label text-xs font-bold text-primary uppercase tracking-[0.2em] border-b border-surface-variant/30 pb-4">Inicio</NextLink>
          <NextLink href="/productos" onClick={() => setIsOpen(false)} className="font-label text-xs font-bold text-primary uppercase tracking-[0.2em] border-b border-surface-variant/30 pb-4">Productos</NextLink>
          <NextLink href="/productos?categoria=Colchones" onClick={() => setIsOpen(false)} className="font-label text-xs font-bold text-primary uppercase tracking-[0.2em] border-b border-surface-variant/30 pb-4">Colchones</NextLink>
          <NextLink href="/contacto" onClick={() => setIsOpen(false)} className="font-label text-xs font-bold text-primary uppercase tracking-[0.2em] border-b border-surface-variant/30 pb-4">Contacto</NextLink>
          <NextLink href="/login" onClick={() => setIsOpen(false)} className="font-label text-xs font-bold text-primary-container uppercase tracking-[0.2em] pt-2">Mi Cuenta</NextLink>
        </div>
      )}
    </div>
  );
}
