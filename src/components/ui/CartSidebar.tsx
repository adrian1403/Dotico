"use client";

import { useCart } from "@/lib/context/CartContext";
import Link from "next/link";

export default function CartSidebar() {
  const { isOpen, setIsOpen, cart, removeFromCart, updateQuantity, totalPrice } = useCart();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex justify-end animate-in fade-in duration-300">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-brand-900/40 backdrop-blur-sm"
        onClick={() => setIsOpen(false)}
      ></div>

      {/* Sidebar Panel */}
      <div className="relative w-full max-w-md bg-white/90 backdrop-blur-2xl shadow-2xl flex flex-col h-full border-l border-brand-100 animate-in slide-in-from-right duration-500">
        {/* Header */}
        <div className="p-8 border-b border-brand-100 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-black text-brand-900 uppercase tracking-tighter">Tu Carrito</h2>
            <p className="text-[10px] font-bold text-brand-400 uppercase tracking-widest mt-1">Resumen de selección</p>
          </div>
          <button 
            onClick={() => setIsOpen(false)}
            className="p-3 hover:bg-brand-50 rounded-full transition-colors text-brand-900"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-40">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              <p className="text-sm font-bold uppercase tracking-widest">El carrito está vacío</p>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.id} className="flex gap-4 group">
                <div className="w-24 h-24 bg-brand-50 rounded-2xl overflow-hidden flex-shrink-0 border border-brand-100">
                  {item.imageUrl && (
                    <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover grayscale-[30%] group-hover:grayscale-0 transition-all" />
                  )}
                </div>
                <div className="flex-1 flex flex-col justify-between py-1">
                  <div>
                    <div className="flex justify-between items-start">
                      <h3 className="text-sm font-black text-brand-900 uppercase leading-tight line-clamp-2">{item.name}</h3>
                      <button 
                        onClick={() => removeFromCart(item.id)}
                        className="text-brand-300 hover:text-red-500 transition-colors"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </div>
                    <p className="text-xs font-bold text-brand-400 mt-1">${item.price.toLocaleString()}</p>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 border border-brand-100 rounded-lg px-2 py-1">
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="text-brand-400 hover:text-brand-900 transition-colors font-bold"
                      >
                        -
                      </button>
                      <span className="text-[10px] font-black w-4 text-center">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="text-brand-400 hover:text-brand-900 transition-colors font-bold"
                      >
                        +
                      </button>
                    </div>
                    <div className="h-px flex-1 bg-brand-50"></div>
                    <p className="text-sm font-black text-brand-900 italic">${(item.price * item.quantity).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-8 bg-brand-50/50 border-t border-brand-100 space-y-6">
            <div className="flex justify-between items-baseline">
              <span className="text-[10px] font-black uppercase tracking-widest text-brand-400">Total Estimado</span>
              <span className="text-3xl font-black text-brand-900 italic">${totalPrice.toLocaleString()}</span>
            </div>
            <Link 
              href="/checkout" 
              onClick={() => setIsOpen(false)}
              className="w-full bg-brand-900 text-white py-5 rounded-3xl font-black uppercase tracking-[0.2em] text-xs hover:bg-brand-800 transition-all shadow-xl shadow-brand-900/20 active:scale-95 flex items-center justify-center"
            >
              Finalizar Pedido
            </Link>
            <p className="text-[9px] text-center font-bold text-brand-300 uppercase tracking-widest">Impuestos y envío calculados al finalizar</p>
          </div>
        )}
      </div>
    </div>
  );
}
