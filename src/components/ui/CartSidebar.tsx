"use client";

import { useCart } from "@/lib/context/CartContext";
import Link from "next/link";
import SafeImage from "./SafeImage";
import HotSaleBadge from "./HotSaleBadge";

export default function CartSidebar() {
  const { isOpen, setIsOpen, cart, removeFromCart, updateQuantity, totalPrice } = useCart();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex justify-end animate-in fade-in duration-300">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-primary/40 backdrop-blur-sm"
        onClick={() => setIsOpen(false)}
      ></div>

      {/* Sidebar Panel */}
      <div className="relative w-full max-w-md bg-white shadow-2xl flex flex-col h-full border-l border-outline-variant animate-in slide-in-from-right duration-500">
        {/* Header */}
        <div className="p-8 border-b border-outline-variant flex justify-between items-center bg-surface">
          <div>
            <h2 className="font-headline text-2xl text-primary tracking-tight">Tu Carrito</h2>
            <p className="font-label text-[10px] font-bold text-outline uppercase tracking-[0.2em] mt-1">Resumen de selección</p>
          </div>
          <button 
            onClick={() => setIsOpen(false)}
            className="w-10 h-10 flex items-center justify-center hover:bg-surface-variant/30 transition-colors text-primary"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-8 space-y-10">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
              <span className="material-symbols-outlined text-6xl text-outline-variant">shopping_bag</span>
              <p className="font-label text-xs font-bold uppercase tracking-widest text-on-surface-variant">El carrito está vacío</p>
              <button 
                onClick={() => setIsOpen(false)}
                className="font-label text-[10px] uppercase tracking-widest text-primary-container border-b border-primary-container pb-1"
              >
                Continuar comprando
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.id} className="flex gap-6 group">
                <div className="w-24 h-24 bg-surface border border-outline-variant overflow-hidden flex-shrink-0 relative">
                  <SafeImage src={item.imageUrl || ""} alt={item.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" fill sizes="96px" priority={false} />
                  {item.isHotSale && (
                    <div className="absolute top-0 left-0 z-10 scale-[0.45] -translate-x-4 -translate-y-4">
                      <HotSaleBadge size="small" />
                    </div>
                  )}
                </div>
                <div className="flex-1 flex flex-col justify-between py-1">
                  <div>
                    <div className="flex justify-between items-start gap-4">
                      <h3 className="font-headline text-sm text-primary leading-tight line-clamp-2">{item.name}</h3>
                      <button 
                        onClick={() => removeFromCart(item.id)}
                        className="text-outline hover:text-error transition-colors"
                      >
                        <span className="material-symbols-outlined text-lg">delete</span>
                      </button>
                    </div>
                    <p className="font-body text-xs text-on-surface-variant mt-2">${item.price.toLocaleString("es-MX", { minimumFractionDigits: 2 })}</p>
                  </div>
                  
                  <div className="flex items-center gap-4 mt-4">
                    <div className="flex items-center border border-outline-variant">
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="w-8 h-8 flex items-center justify-center text-primary hover:bg-surface transition-colors"
                      >
                        <span className="material-symbols-outlined text-sm">remove</span>
                      </button>
                      <span className="font-label text-xs font-bold w-8 text-center">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center text-primary hover:bg-surface transition-colors"
                      >
                        <span className="material-symbols-outlined text-sm">add</span>
                      </button>
                    </div>
                    <div className="h-px flex-1 bg-outline-variant/30"></div>
                    <p className="font-label text-sm font-bold text-primary">${(item.price * item.quantity).toLocaleString("es-MX", { minimumFractionDigits: 2 })}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-8 bg-surface border-t border-outline-variant space-y-8">
            <div className="flex justify-between items-end">
              <div>
                <span className="font-label text-[10px] font-bold uppercase tracking-[0.2em] text-outline block mb-1">Total Estimado</span>
                <span className="font-headline text-3xl text-primary font-bold">${totalPrice.toLocaleString("es-MX", { minimumFractionDigits: 2 })}</span>
              </div>
              <span className="font-body text-[10px] text-outline text-right">IVA incluido</span>
            </div>
            <Link 
              href="/checkout" 
              onClick={() => setIsOpen(false)}
              className="w-full bg-primary-container text-white py-5 font-label text-xs font-bold uppercase tracking-[0.2em] hover:bg-primary transition-all shadow-xl shadow-primary-container/20 active:scale-95 flex items-center justify-center"
            >
              Finalizar Compra
            </Link>
            <p className="font-body text-[9px] text-center text-outline-variant uppercase tracking-widest">Gastos de envío calculados en el siguiente paso</p>
          </div>
        )}
      </div>
    </div>
  );
}
