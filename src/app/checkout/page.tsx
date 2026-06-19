"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
const CartSidebar = dynamic(() => import("@/components/ui/CartSidebar"), { ssr: false });
import { useCart } from "@/lib/context/CartContext";
import Link from "next/link";
import SafeImage from "@/components/ui/SafeImage";

export default function CheckoutPage() {
  const { cart, totalPrice, clearCart } = useCart();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<string>("");
  const [showMobileSummary, setShowMobileSummary] = useState(false);
  
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardErrors, setCardErrors] = useState<{ [key: string]: string }>({});
  const [expressModal, setExpressModal] = useState<{ isOpen: boolean; type: string }>({ isOpen: false, type: "" });

  useEffect(() => {
    // Load active payment methods
    fetch('/api/payment-methods-public')
      .then(res => res.json())
      .then(data => {
        if (data && Array.isArray(data) && data.length > 0) {
          setPaymentMethods(data);
          setSelectedMethod(data[0].provider);
        } else {
          // Fallback static method for redesign demonstration
          const fallback = [{ id: 'static-card', provider: 'visa_mastercard', name: 'Tarjeta de crédito o débito' }];
          setPaymentMethods(fallback);
          setSelectedMethod('visa_mastercard');
        }
      })
      .catch(err => {
        console.error("Error loading payments", err);
        // Fallback on error too
        const fallback = [{ id: 'static-card', provider: 'visa_mastercard', name: 'Tarjeta de crédito o débito' }];
        setPaymentMethods(fallback);
        setSelectedMethod('visa_mastercard');
      });
  }, []);

  if (cart.length === 0 && !loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-surface-container-low">
        <h1 className="text-2xl font-black text-primary mb-4 uppercase tracking-tighter">Tu carrito está vacío</h1>
        <Link href="/productos" className="bg-primary text-white px-8 py-4 rounded-full font-bold uppercase tracking-widest text-xs hover:bg-primary-container transition-all">
          Ir a Productos
        </Link>
      </div>
    );
  }

  const validateLuhn = (code: string) => {
    const cleanCode = code.replace(/\s+/g, '');
    if (!/^\d{16}$/.test(cleanCode)) return false;
    let sum = 0;
    let shouldDouble = false;
    for (let i = cleanCode.length - 1; i >= 0; i--) {
      let digit = parseInt(cleanCode.charAt(i));
      if (shouldDouble) {
        if ((digit *= 2) > 9) digit -= 9;
      }
      sum += digit;
      shouldDouble = !shouldDouble;
    }
    return sum % 10 === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setCardErrors({});

    if (selectedMethod === 'visa_mastercard') {
      const errors: { [key: string]: string } = {};
      const cleanCard = cardNumber.replace(/\s+/g, '');
      
      if (!validateLuhn(cleanCard)) {
        errors.cardNumber = "Número de tarjeta inválido (debe ser de 16 dígitos).";
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
        errors.cardExpiry = "Formato inválido (MM/AA).";
      }
      if (!/^\d{3,4}$/.test(cardCvv)) {
        errors.cardCvv = "CVV inválido (3 o 4 dígitos).";
      }
      if (cardName.trim().length < 3) {
        errors.cardName = "Nombre requerido.";
      }

      if (Object.keys(errors).length > 0) {
        setCardErrors(errors);
        return;
      }
    }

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
      paymentDetails: selectedMethod === 'visa_mastercard' ? {
        lastFour: cardNumber.replace(/\s+/g, '').slice(-4),
        cardName: cardName,
      } : null,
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
        const errorData = await res.json();
        alert(errorData.error || "Error al procesar el pedido. Intenta de nuevo.");
      }
    } catch (error) {
      console.error(error);
      alert("Error de conexión con el servidor.");
    } finally {
      setLoading(false);
    }
  };

  const faqs = [
    { q: "¿Es seguro mi pago?", a: "Utilizamos encriptación SSL de 256 bits para garantizar que tu información esté 100% protegida." },
    { q: "¿Cuánto tarda el envío?", a: "El tiempo estimado de entrega es de 3 a 5 días hábiles dependiendo de tu ubicación." },
    { q: "¿Puedo cancelar mi orden?", a: "Puedes cancelar tu orden dentro de las primeras 12 horas después de la compra." }
  ];

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      {/* Header Minimalista */}
      <header className="border-b border-outline-variant py-4 sm:py-6 bg-white sticky top-0 z-[60]">
        <div className="container mx-auto px-4 sm:px-6 max-w-7xl flex justify-between items-center">
          <Link href="/productos" className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant hover:text-primary transition-colors flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="hidden sm:inline">Volver a la tienda</span>
            <span className="sm:hidden">Volver</span>
          </Link>
          <div className="text-sm font-black uppercase tracking-tighter">Checkout</div>
        </div>
      </header>

      {/* Resumen Móvil Colapsable */}
      <div className="lg:hidden sticky top-[61px] z-50 bg-surface-container-low border-b border-outline-variant">
        <button
          onClick={() => setShowMobileSummary(!showMobileSummary)}
          className="w-full px-6 py-4 flex justify-between items-center text-left"
        >
          <div className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span className="text-[10px] font-black uppercase tracking-widest">
              {showMobileSummary ? 'Ocultar pedido' : 'Mostrar pedido'}
            </span>
            <svg xmlns="http://www.w3.org/2000/svg" className={`h-3 w-3 transition-transform ${showMobileSummary ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
          <span className="text-sm font-black italic text-primary">${totalPrice.toLocaleString()}</span>
        </button>

        {showMobileSummary && (
          <div className="px-6 pb-6 animate-in slide-in-from-top-4 duration-300">
            <div className="space-y-6 pt-6 border-t border-outline-variant">
              {cart.map((item) => (
                <div key={item.id} className="flex justify-between items-center gap-4">
                  <div className="flex items-center gap-4">
                    <div className="relative pt-1 pr-1">
                      <div className="relative w-12 h-12 bg-white rounded-lg border border-outline-variant overflow-hidden">
                        <SafeImage src={item.imageUrl || ""} alt={item.name} className="w-full h-full object-cover" fill sizes="96px" priority={false} />
                      </div>
                      <span className="absolute top-0 right-0 w-4 h-4 bg-primary text-white text-[8px] font-black rounded-full flex items-center justify-center translate-x-1/4 -translate-y-1/4 shadow-sm">
                        {item.quantity}
                      </span>
                    </div>
                    <p className="text-[10px] font-black uppercase line-clamp-1">{item.name}</p>
                  </div>
                  <span className="text-xs font-black italic">${(item.price * item.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="w-full mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-12">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-16">

          {/* Columna Izquierda: Formularios */}
          <div className="lg:col-span-7 space-y-12">

            {/* Express Checkout */}
            <section>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-outline mb-4 text-center">Pago rápido</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div 
                  onClick={() => setExpressModal({ isOpen: true, type: "Shop Pay" })}
                  className="h-12 bg-[#5a31f4] rounded-lg flex items-center justify-center cursor-pointer hover:opacity-90 transition-opacity shadow-sm"
                >
                  <span className="text-white font-bold italic">Shop Pay</span>
                </div>
                <div 
                  onClick={() => setExpressModal({ isOpen: true, type: "PayPal" })}
                  className="h-12 bg-[#ffc439] rounded-lg flex items-center justify-center cursor-pointer hover:opacity-90 transition-opacity shadow-sm"
                >
                  <span className="text-[#003087] font-bold italic">PayPal</span>
                </div>
                <div 
                  onClick={() => setExpressModal({ isOpen: true, type: "Google Pay" })}
                  className="h-12 bg-black rounded-lg flex items-center justify-center cursor-pointer hover:opacity-90 transition-opacity shadow-sm"
                >
                  <span className="text-white font-bold">G Pay</span>
                </div>
              </div>
              <div className="relative flex items-center justify-center my-10">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-outline-variant"></div></div>
                <span className="relative bg-white px-4 text-[10px] font-bold text-outline-variant uppercase tracking-widest">O continúa con tu pedido</span>
              </div>
            </section>

            {/* Paso 1: Contacto */}
            <section className="space-y-6">
              <div className="flex items-center gap-4">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-xs font-black">1</span>
                <h2 className="text-xl font-black uppercase tracking-tight">Información de contacto</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1 md:col-span-2">
                  <label className="text-[9px] font-black uppercase tracking-widest text-outline ml-1">Correo electrónico</label>
                  <input type="email" name="email" required className="w-full border-b-2 border-outline-variant focus:border-primary p-4 text-sm focus:outline-none transition-colors bg-transparent" placeholder="ejemplo@correo.com" />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase tracking-widest text-outline ml-1">Nombre</label>
                  <input type="text" name="name" required className="w-full border-b-2 border-outline-variant focus:border-primary p-4 text-sm focus:outline-none transition-colors bg-transparent" placeholder="Tu nombre" />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase tracking-widest text-outline ml-1">Teléfono</label>
                  <input type="tel" name="phone" required className="w-full border-b-2 border-outline-variant focus:border-primary p-4 text-sm focus:outline-none transition-colors bg-transparent" placeholder="55 0000 0000" />
                </div>
              </div>
            </section>

            {/* Paso 2: Envío */}
            <section className="space-y-6 pt-6">
              <div className="flex items-center gap-4">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-xs font-black">2</span>
                <h2 className="text-xl font-black uppercase tracking-tight">Dirección de envío</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1 md:col-span-2">
                  <label className="text-[9px] font-black uppercase tracking-widest text-outline ml-1">Calle y número</label>
                  <input type="text" name="address" required className="w-full border-b-2 border-outline-variant focus:border-primary p-4 text-sm focus:outline-none transition-colors bg-transparent" />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase tracking-widest text-outline ml-1">Ciudad</label>
                  <input type="text" name="city" required className="w-full border-b-2 border-outline-variant focus:border-primary p-4 text-sm focus:outline-none transition-colors bg-transparent" />
                </div>
                <div className="space-y-1 text-center md:text-left">
                  <label className="text-[9px] font-black uppercase tracking-widest text-outline ml-1">Estado</label>
                  <input type="text" name="state" required className="w-full border-b-2 border-outline-variant focus:border-primary p-4 text-sm focus:outline-none transition-colors bg-transparent" />
                </div>
                <div className="space-y-1 md:col-span-2">
                  <label className="text-[9px] font-black uppercase tracking-widest text-outline ml-1">Código Postal</label>
                  <input type="text" name="zip" required className="w-full border-b-2 border-outline-variant focus:border-primary p-4 text-sm focus:outline-none transition-colors bg-transparent" />
                </div>
              </div>
            </section>

            {/* Paso 3: Pago */}
            <section className="space-y-6 pt-6">
              <div className="flex items-center gap-4">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-xs font-black">3</span>
                <h2 className="text-xl font-black uppercase tracking-tight">Método de pago</h2>
              </div>
              <div className="border border-outline-variant rounded-2xl overflow-visible divide-y divide-outline-variant bg-white">
                {paymentMethods.length > 0 ? (
                  paymentMethods.map((m, index) => (
                    <div key={m.id}>
                      <label className={`flex items-center justify-between p-6 cursor-pointer hover:bg-surface-container-low transition-colors select-none group ${selectedMethod === m.provider ? 'bg-surface-container-low' : ''} ${index === 0 ? 'rounded-t-2xl' : ''} ${index === paymentMethods.length - 1 ? 'rounded-b-2xl' : ''}`}>
                        <div className="flex items-center gap-4">
                          <input
                            type="radio"
                            name="paymentMethod"
                            value={m.provider}
                            required
                            checked={selectedMethod === m.provider}
                            onChange={() => setSelectedMethod(m.provider)}
                            className="w-4 h-4 text-primary border-brand-200 focus:ring-primary/10 cursor-pointer"
                          />
                          <div className="space-y-0.5">
                            <span className="text-sm font-black uppercase tracking-tight text-primary">{m.name}</span>
                            <p className="text-[10px] text-outline font-medium">Pago seguro via {m.provider === 'visa_mastercard' ? 'Visa / Mastercard' : m.provider}</p>
                          </div>
                        </div>
                        <div className="flex gap-1 sm:gap-2 flex-wrap justify-end max-w-[150px] sm:max-w-none">
                          {m.provider === 'visa_mastercard' ? (
                            <div className="flex gap-2 items-center">
                              {/* More Icon with Tooltip */}
                              <div className="relative group">
                                <div className="w-10 h-8 sm:w-16 sm:h-12 bg-white border border-outline-variant rounded-lg sm:rounded-xl flex items-center justify-center shadow-sm cursor-help transition-colors group-hover:border-brand-300">
                                  <span className="text-[10px] sm:text-xs font-black text-outline-variant">+5</span>
                                </div>

                                {/* Tooltip Content */}
                                <div className="absolute bottom-full left-0 mb-4 w-[260px] sm:w-80 bg-[#1a1a1a] rounded-[1.5rem] sm:rounded-[2rem] p-4 sm:p-6 shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-[100] pointer-events-none">
                                  <div className="grid grid-cols-3 gap-3 sm:gap-4">
                                    <div className="w-full h-10 sm:h-12 bg-white border border-outline-variant rounded-lg sm:rounded-xl flex items-center justify-center p-1 sm:p-2 shadow-sm text-[8px] font-black text-[#ff6000]">DISCOVER</div>
                                    <div className="w-full h-10 sm:h-12 bg-white border border-outline-variant rounded-lg sm:rounded-xl flex items-center justify-center p-1 sm:p-2 shadow-sm text-[8px] font-black text-[#003087] italic">Diners</div>
                                    <div className="w-full h-10 sm:h-12 bg-white border border-outline-variant rounded-lg sm:rounded-xl flex items-center justify-center p-1 sm:p-2 shadow-sm text-[8px] font-black text-[#00524d]">ELO</div>
                                    <div className="w-full h-10 sm:h-12 bg-white border border-outline-variant rounded-lg sm:rounded-xl flex items-center justify-center p-1 sm:p-2 shadow-sm text-[9px] font-black flex-col leading-none">
                                      <span className="text-blue-500">J</span>
                                      <span className="text-red-500">C</span>
                                      <span className="text-green-500">B</span>
                                    </div>
                                    <div className="w-full h-10 sm:h-12 bg-white border border-outline-variant rounded-lg sm:rounded-xl flex items-center justify-center p-1 sm:p-2 shadow-sm text-[8px] font-black text-[#003980]">UnionPay</div>
                                  </div>
                                  {/* Triangle arrow */}
                                  <div className="absolute top-full left-4 border-[10px] border-transparent border-t-[#1a1a1a]"></div>
                                </div>
                              </div>

                              {/* Visa Logo */}
                              <div className="w-12 h-8 sm:w-20 sm:h-12 flex items-center justify-center shadow-sm rounded-lg sm:rounded-xl overflow-hidden border border-outline-variant bg-white">
                                <svg viewBox="0 0 38 24" xmlns="http://www.w3.org/2000/svg" role="img" width="38" height="24" aria-labelledby="pi-visa" className="w-full h-full p-1 sm:p-2">
                                  <title id="pi-visa">Visa</title>
                                  <path opacity=".07" d="M35 0H3C1.3 0 0 1.3 0 3v18c0 1.7 1.4 3 3 3h32c1.7 0 3-1.3 3-3V3c0-1.7-1.4-3-3-3z" />
                                  <path fill="#fff" d="M35 1c1.1 0 2 .9 2 2v18c0 1.1-.9 2-2 2H3c-1.1 0-2-.9-2-2V3c0-1.1.9-2 2-2h32" />
                                  <path d="M28.3 10.1H28c-.4 1-.7 1.5-1 3h1.9c-.3-1.5-.3-2.2-.6-3zm2.9 5.9h-1.7c-.1 0-.1 0-.2-.1l-.2-.9-.1-.2h-2.4c-.1 0-.2 0-.2.2l-.3.9c0 .1-.1.1-.1.1h-2.1l.2-.5L27 8.7c0-.5.3-.7.8-.7h1.5c.1 0 .2 0 .2.2l1.4 6.5c.1.4.2.7.2 1.1.1.1.1.1.1.2zm-13.4-.3l.4-1.8c.1 0 .2.1.2.1.7.3 1.4.5 2.1.4.2 0 .5-.1.7-.2.5-.2.5-.7.1-1.1-.2-.2-.5-.3-.8-.5-.4-.2-.8-.4-1.1-.7-1.2-1-.8-2.4-.1-3.1.6-.4.9-.8 1.7-.8 1.2 0 2.5 0 3.1.2h.1c-.1.6-.2 1.1-.4 1.7-.5-.2-1-.4-1.5-.4-.3 0-.6 0-.9.1-.2 0-.3.1-.4.2-.2.2-.2.5 0 .7l.5.4c.4.2.8.4 1.1.6.5.3 1 .8 1.1 1.4.2.9-.1 1.7-.9 2.3-.5.4-.7.6-1.4.6-1.4 0-2.5.1-3.4-.2-.1.2-.1.2-.2.1zm-3.5.3c.1-.7.1-.7.2-1 .5-2.2 1-4.5 1.4-6.7.1-.2.1-.3.3-.3H18c-.2 1.2-.4 2.1-.7 3.2-.3 1.5-.6 3-1 4.5 0 .2-.1.2-.3.2M5 8.2c0-.1.2-.2.3-.2h3.4c.5 0 .9.3 1 .8l.9 4.4c0 .1 0 .1.1.2 0-.1.1-.1.1-.1l2.1-5.1c-.1-.1 0-.2.1-.2h2.1c0 .1 0 .1-.1.2l-3.1 7.3c-.1.2-.1.3-.2.4-.1.1-.3 0-.5 0H9.7c-.1 0-.2 0-.2-.2L7.9 9.5c-.2-.2-.5-.5-.9-.6-.6-.3-1.7-.5-1.9-.5L5 8.2z" fill="#142688" />
                                </svg>
                              </div>
                              {/* Mastercard Logo */}
                              <div className="w-12 h-8 sm:w-20 sm:h-12 bg-white border border-outline-variant rounded-lg sm:rounded-xl flex items-center justify-center p-1 sm:p-2 shadow-sm">
                                <svg viewBox="0 0 24 24" className="w-full h-full">
                                  <circle cx="9" cy="12" r="7" fill="#eb001b" opacity="0.8" />
                                  <circle cx="15" cy="12" r="7" fill="#f79e1b" opacity="0.8" />
                                </svg>
                              </div>
                              {/* Amex Logo */}
                              <div className="w-12 h-8 sm:w-20 sm:h-12 bg-[#0070cd] rounded-lg sm:rounded-xl flex items-center justify-center p-1 sm:p-2 shadow-sm">
                                <span className="text-[10px] sm:text-sm text-white font-black italic tracking-tighter">AMEX</span>
                              </div>
                            </div>
                          ) : (
                            <div className="px-4 py-2 bg-outline-variant rounded-lg text-[10px] font-black uppercase opacity-60 shadow-sm">{m.name}</div>
                          )}
                        </div>
                      </label>

                      {/* Card Details Drawer (Only for visa_mastercard) */}
                      {m.provider === 'visa_mastercard' && selectedMethod === 'visa_mastercard' && (
                        <div className="p-6 bg-[#f9f9f9] border-t border-outline-variant space-y-4 animate-in slide-in-from-top-2 duration-300">
                          <div className="relative">
                            <input
                              type="text"
                              value={cardNumber}
                              onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').replace(/(\d{4})/g, '$1 ').trim().slice(0, 19))}
                              placeholder="Número de tarjeta"
                              className={`w-full bg-white border ${cardErrors.cardNumber ? 'border-red-500' : 'border-brand-200'} rounded-lg p-4 text-sm focus:outline-none focus:border-primary transition-colors pr-12`}
                            />
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-20">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                              </svg>
                            </div>
                            {cardErrors.cardNumber && <p className="text-[9px] text-red-500 mt-1 ml-1">{cardErrors.cardNumber}</p>}
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <input
                                type="text"
                                value={cardExpiry}
                                onChange={(e) => {
                                  let val = e.target.value.replace(/\D/g, '');
                                  if (val.length > 2) val = val.slice(0, 2) + '/' + val.slice(2, 4);
                                  setCardExpiry(val.slice(0, 5));
                                }}
                                placeholder="MM / AA"
                                className={`w-full bg-white border ${cardErrors.cardExpiry ? 'border-red-500' : 'border-brand-200'} rounded-lg p-4 text-sm focus:outline-none focus:border-primary transition-colors`}
                              />
                              {cardErrors.cardExpiry && <p className="text-[9px] text-red-500 mt-1 ml-1">{cardErrors.cardExpiry}</p>}
                            </div>
                            <div className="relative">
                              <input
                                type="password"
                                value={cardCvv}
                                onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                                placeholder="CVV"
                                className={`w-full bg-white border ${cardErrors.cardCvv ? 'border-red-500' : 'border-brand-200'} rounded-lg p-4 text-sm focus:outline-none focus:border-primary transition-colors pr-12`}
                              />
                              <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-20" title="Código de 3 o 4 dígitos">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                                </svg>
                              </div>
                              {cardErrors.cardCvv && <p className="text-[9px] text-red-500 mt-1 ml-1">{cardErrors.cardCvv}</p>}
                            </div>
                          </div>
                          <div>
                            <input
                              type="text"
                              value={cardName}
                              onChange={(e) => setCardName(e.target.value)}
                              placeholder="Nombre en la tarjeta"
                              className={`w-full bg-white border ${cardErrors.cardName ? 'border-red-500' : 'border-brand-200'} rounded-lg p-4 text-sm focus:outline-none focus:border-primary transition-colors`}
                            />
                            {cardErrors.cardName && <p className="text-[9px] text-red-500 mt-1 ml-1">{cardErrors.cardName}</p>}
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="p-6 text-sm text-outline italic">No hay métodos de pago activos.</p>
                )}
              </div>
            </section>
          </div>

          {/* Columna Derecha: Resumen (Sticky) */}
          <aside className="lg:col-span-5 space-y-8 pb-32 lg:pb-0">
            <div className="bg-surface-container-low p-6 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] sticky top-32 border border-outline-variant/50 shadow-sm">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-outline mb-8">Tu Pedido</h3>

              <div className="space-y-6 mb-8 max-h-[300px] overflow-y-auto pt-2 pr-3 custom-scrollbar">
                {cart.map((item) => (
                  <div key={item.id} className="flex justify-between items-center gap-4">
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <div className="relative w-16 h-16 bg-white rounded-xl border border-outline-variant overflow-hidden flex-shrink-0">
                          <SafeImage src={item.imageUrl || ""} alt={item.name} className="w-full h-full object-cover" fill sizes="96px" priority={false} />
                        </div>
                        <span className="absolute top-0 right-0 w-5 h-5 bg-primary text-white text-[10px] font-black rounded-full flex items-center justify-center translate-x-1/3 -translate-y-1/3 shadow-sm">
                          {item.quantity}
                        </span>
                      </div>
                      <div>
                        <p className="text-xs font-black uppercase line-clamp-1">{item.name}</p>
                        <p className="text-[10px] text-outline font-bold uppercase tracking-widest mt-0.5">${item.price.toLocaleString()} c/u</p>
                      </div>
                    </div>
                    <span className="text-sm font-black italic text-primary">${(item.price * item.quantity).toLocaleString()}</span>
                  </div>
                ))}
              </div>

              {/* Descuento */}
              <div className="flex gap-2 mb-8 pt-6 border-t border-outline-variant">
                <input type="text" placeholder="Código de descuento" className="flex-1 bg-white border border-brand-200 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-primary transition-colors uppercase font-bold" />
                <button type="button" className="bg-brand-200 text-brand-600 px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-primary hover:text-white transition-all">Aplicar</button>
              </div>

              <div className="space-y-4 mb-10">
                <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-outline">
                  <span>Subtotal</span>
                  <span>${totalPrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-outline">
                  <span>Envío</span>
                  <span className="text-primary">Gratis</span>
                </div>
                <div className="flex justify-between items-baseline pt-4 border-t border-outline-variant">
                  <span className="text-xs font-black uppercase tracking-[0.2em]">Total Final</span>
                  <div className="text-right">
                    <span className="text-[10px] text-on-surface-variant font-bold uppercase tracking-widest mr-2">MXN</span>
                    <span className="text-2xl sm:text-4xl font-black italic">${totalPrice.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || paymentMethods.length === 0}
                className="w-full bg-primary text-white py-6 rounded-2xl font-black uppercase tracking-[0.3em] text-[10px] hover:bg-primary-container transition-all shadow-xl shadow-primary/10 active:scale-95 disabled:opacity-50"
              >
                {loading ? "Procesando..." : "Finalizar Pedido"}
              </button>

              {/* Trust Badges */}
              <div className="mt-12 grid grid-cols-2 gap-4 border-t border-outline-variant pt-8">
                <div className="flex flex-col items-center text-center">
                  <div className="w-10 h-10 bg-outline-variant rounded-full flex items-center justify-center mb-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-primary" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <span className="text-[8px] font-black uppercase tracking-widest leading-tight">Pago 100%<br />Seguro</span>
                </div>
                <div className="flex flex-col items-center text-center">
                  <div className="w-10 h-10 bg-outline-variant rounded-full flex items-center justify-center mb-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-primary" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                      <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <span className="text-[8px] font-black uppercase tracking-widest leading-tight">+10,000<br />Clientes</span>
                </div>
              </div>

              {/* FAQ Accordion */}
              <div className="mt-8 space-y-2">
                {faqs.map((faq, i) => (
                  <div key={i} className="border-b border-outline-variant last:border-0">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(openFaq === i ? null : i)}
                      className="w-full py-4 flex justify-between items-center text-left"
                    >
                      <span className="text-[9px] font-black uppercase tracking-widest">{faq.q}</span>
                      <svg xmlns="http://www.w3.org/2000/svg" className={`h-3 w-3 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    {openFaq === i && (
                      <div className="pb-4 animate-in fade-in slide-in-from-top-2 duration-300">
                        <p className="text-[10px] text-on-surface-variant font-medium leading-relaxed">{faq.a}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>

            </div>
          </aside>

        </form>

        {/* Express Checkout Modal */}
        {expressModal.isOpen && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[100] animate-in fade-in duration-300">
            <div className="bg-white p-8 rounded-[2rem] max-w-md w-full mx-4 shadow-2xl border border-outline-variant text-center space-y-6">
              <div className="w-16 h-16 bg-surface-container-low rounded-full flex items-center justify-center mx-auto">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
              </div>
              <h3 className="text-xl font-black uppercase tracking-tight">Conectando con {expressModal.type}</h3>
              <p className="text-xs text-on-surface-variant leading-relaxed">Por favor, no cierres esta ventana mientras procesamos tu solicitud de pago rápido.</p>
              <button 
                onClick={() => setExpressModal({ isOpen: false, type: "" })}
                className="mt-4 text-[10px] font-black uppercase tracking-widest text-outline hover:text-primary transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
