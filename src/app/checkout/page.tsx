"use client";

import { useCart } from "@/lib/context/CartContext";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function CheckoutPage() {
  const { cart, totalPrice, clearCart } = useCart();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);

  useEffect(() => {
    // Load active payment methods
    fetch('/api/payment-methods-public')
      .then(res => res.json())
      .then(data => {
        if (data && Array.isArray(data)) {
          setPaymentMethods(data);
        }
      })
      .catch(err => console.error("Error loading payments", err));
  }, []);

  if (cart.length === 0 && !loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-brand-50">
        <h1 className="text-2xl font-black text-brand-900 mb-4 uppercase tracking-tighter">Tu carrito está vacío</h1>
        <Link href="/productos" className="bg-brand-900 text-white px-8 py-4 rounded-full font-bold uppercase tracking-widest text-xs hover:bg-brand-800 transition-all">
          Ir a Productos
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const orderData = {
      customer: {
        name: formData.get("name"),
        email: formData.get("email"),
        phone: formData.get("phone"),
      },
      shipping: {
        address: formData.get("address"),
        city: formData.get("city"),
        state: formData.get("state"),
        zip: formData.get("zip"),
      },
      paymentMethod: formData.get("paymentMethod"),
      items: cart,
      total: totalPrice,
    };

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      });

      if (res.ok) {
        const data = await res.json();
        clearCart();
        router.push(`/checkout/success?orderId=${data.id}`);
      } else {
        alert("Error al procesar el pedido. Intenta de nuevo.");
      }
    } catch (error) {
      console.error(error);
      alert("Error de conexión.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-50 py-12 px-6">
      <div className="container mx-auto max-w-6xl">
        <header className="mb-12">
          <Link href="/" className="text-[10px] font-black uppercase tracking-widest text-brand-400 hover:text-brand-900 transition-colors">← Volver a la tienda</Link>
          <h1 className="text-4xl md:text-5xl font-black text-brand-900 mt-4 uppercase tracking-tighter">Finalizar Compra</h1>
        </header>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Form Side */}
          <div className="lg:col-span-7 space-y-8">
            <section className="bg-white p-8 md:p-10 rounded-[2.5rem] shadow-sm border border-brand-100">
              <h2 className="text-xl font-black text-brand-900 uppercase tracking-tight mb-6 flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-brand-50 flex items-center justify-center text-sm">1</span>
                Información de contacto
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input type="text" name="name" placeholder="Nombre completo" required className="bg-brand-50 border border-brand-100 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-brand-900/10 focus:outline-none" />
                <input type="email" name="email" placeholder="Correo electrónico" required className="bg-brand-50 border border-brand-100 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-brand-900/10 focus:outline-none" />
                <input type="tel" name="phone" placeholder="Teléfono" required className="bg-brand-50 border border-brand-100 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-brand-900/10 focus:outline-none md:col-span-2" />
              </div>
            </section>

            <section className="bg-white p-8 md:p-10 rounded-[2.5rem] shadow-sm border border-brand-100">
              <h2 className="text-xl font-black text-brand-900 uppercase tracking-tight mb-6 flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-brand-50 flex items-center justify-center text-sm">2</span>
                Detalles de envío
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input type="text" name="address" placeholder="Dirección y Número" required className="bg-brand-50 border border-brand-100 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-brand-900/10 focus:outline-none md:col-span-2" />
                <input type="text" name="city" placeholder="Ciudad" required className="bg-brand-50 border border-brand-100 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-brand-900/10 focus:outline-none" />
                <input type="text" name="state" placeholder="Estado / Provincia" required className="bg-brand-50 border border-brand-100 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-brand-900/10 focus:outline-none" />
                <input type="text" name="zip" placeholder="Código Postal" required className="bg-brand-50 border border-brand-100 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-brand-900/10 focus:outline-none" />
              </div>
            </section>

            <section className="bg-white p-8 md:p-10 rounded-[2.5rem] shadow-sm border border-brand-100">
              <h2 className="text-xl font-black text-brand-900 uppercase tracking-tight mb-6 flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-brand-50 flex items-center justify-center text-sm">3</span>
                Método de pago
              </h2>
              <div className="space-y-3">
                {paymentMethods.length > 0 ? (
                  paymentMethods.map((m, index) => (
                    <label key={m.id} className="flex items-center justify-between p-5 bg-brand-50 rounded-[2rem] border border-brand-100 cursor-pointer hover:border-brand-900/20 transition-all select-none group">
                      <div className="flex items-center gap-4">
                        <div className="relative flex items-center justify-center">
                          <input 
                            type="radio" 
                            name="paymentMethod" 
                            value={m.provider} 
                            required 
                            defaultChecked={index === 0}
                            className="w-5 h-5 text-brand-900 border-brand-200 focus:ring-brand-900/10 cursor-pointer" 
                          />
                        </div>
                        <span className="text-sm font-black text-brand-900 uppercase tracking-tight">{m.name}</span>
                      </div>
                      <div className="flex gap-2 opacity-40 grayscale group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-500">
                        <div className="px-3 py-1 bg-white rounded-lg text-[8px] font-black uppercase tracking-widest text-brand-900 border border-brand-100 shadow-sm">
                          {m.provider === 'visa_mastercard' ? 'VISA / MC' : m.name}
                        </div>
                      </div>
                    </label>
                  ))
                ) : (
                  <p className="text-sm text-brand-400 italic">No hay métodos de pago activos. Contacta a soporte.</p>
                )}
              </div>
            </section>
          </div>

          {/* Summary Side */}
          <aside className="lg:col-span-5 sticky top-32">
            <div className="bg-[#00397c] text-white p-8 md:p-10 rounded-[2.5rem] shadow-2xl">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] opacity-40 mb-8">Resumen de orden</h3>
              
              <div className="space-y-6 mb-8 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                {cart.map((item) => (
                  <div key={item.id} className="flex justify-between items-center gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white/10 rounded-xl overflow-hidden flex-shrink-0">
                        {item.imageUrl && <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />}
                      </div>
                      <div>
                        <p className="text-xs font-black uppercase line-clamp-1">{item.name}</p>
                        <p className="text-[10px] opacity-60">Cantidad: {item.quantity}</p>
                      </div>
                    </div>
                    <span className="text-sm font-black italic">${(item.price * item.quantity).toLocaleString()}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-white/10 pt-8 space-y-4">
                <div className="flex justify-between text-xs font-bold uppercase tracking-widest opacity-60">
                  <span>Subtotal</span>
                  <span>${totalPrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-xs font-bold uppercase tracking-widest opacity-60">
                  <span>Envío</span>
                  <span>Gratis</span>
                </div>
                <div className="flex justify-between items-baseline pt-4">
                  <span className="text-xs font-black uppercase tracking-[0.2em]">Total Final</span>
                  <span className="text-4xl font-black italic">${totalPrice.toLocaleString()}</span>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading || paymentMethods.length === 0}
                className="w-full bg-white text-[#00397c] py-6 rounded-3xl font-black uppercase tracking-[0.3em] text-xs mt-10 hover:bg-white/90 transition-all shadow-xl hover:shadow-white/10 active:scale-95 disabled:opacity-50"
              >
                {loading ? "Procesando..." : "Confirmar y Pagar"}
              </button>
              
              <div className="mt-8 flex items-center justify-center gap-2 opacity-40">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                </svg>
                <span className="text-[9px] font-bold uppercase tracking-widest">Pago 100% Encriptado y Seguro</span>
              </div>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}
