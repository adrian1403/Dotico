"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useEffect, Suspense } from "react";

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");

  return (
    <div className="min-h-screen bg-brand-50 flex flex-col items-center justify-center p-6 text-center">
      <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mb-8 animate-in zoom-in duration-500 shadow-2xl shadow-green-500/20">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
        </svg>
      </div>

      <h1 className="text-4xl md:text-5xl font-black text-brand-900 uppercase tracking-tighter mb-4">¡Orden Confirmada!</h1>
      <p className="text-brand-500 max-w-md mx-auto mb-10 leading-relaxed font-medium">
        Gracias por tu compra. Estamos preparando tu pedido con el mayor cuidado minimalista. Recibirás un correo con los detalles en unos momentos.
      </p>

      <div className="bg-white border border-brand-100 rounded-[2rem] p-8 md:p-10 shadow-sm max-w-sm w-full mb-12">
        <p className="text-[10px] font-black uppercase tracking-widest text-brand-400 mb-2">Número de Orden</p>
        <p className="text-2xl font-black text-brand-900 italic tracking-tight uppercase">#{orderId?.slice(-7).toUpperCase() || "GUEST-ORDER"}</p>
        <div className="mt-6 pt-6 border-t border-brand-50">
          <p className="text-xs text-brand-500">Estado: <span className="font-bold text-green-600 uppercase tracking-wider">Pagado</span></p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <Link href="/productos" className="bg-brand-900 text-white px-10 py-5 rounded-full font-black uppercase tracking-[0.2rem] text-[10px] hover:bg-brand-800 transition-all shadow-xl shadow-brand-900/10 active:scale-95">
          Seguir Comprando
        </Link>
        <Link href="/" className="bg-white text-brand-900 px-10 py-5 rounded-full font-black uppercase tracking-[0.2rem] text-[10px] border border-brand-100 hover:bg-brand-50 transition-all active:scale-95">
          Volver al Inicio
        </Link>
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<div>Cargando...</div>}>
      <SuccessContent />
    </Suspense>
  );
}
