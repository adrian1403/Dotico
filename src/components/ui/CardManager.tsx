"use client";

import { useState, useEffect } from 'react';

interface Card {
  id: string;
  brand: string;
  last4: string;
  expiry: string;
}

export default function CardManager() {
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({ number: '', brand: 'visa', expiry: '' });

  useEffect(() => {
    fetchCards();
  }, []);

  const fetchCards = async () => {
    try {
      const res = await fetch('/api/user/cards');
      const data = await res.json();
      if (!data.error) setCards(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCard = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Simple validation for simulation
    const last4 = formData.number.slice(-4);
    
    try {
      const res = await fetch('/api/user/cards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          brand: formData.brand, 
          last4: last4 || '4242', 
          expiry: formData.expiry || '12/26' 
        }),
      });
      
      if (res.ok) {
        await fetchCards();
        setIsAdding(false);
        setFormData({ number: '', brand: 'visa', expiry: '' });
      }
    } catch (err) {
      alert('Error al guardar la tarjeta');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Seguro que quieres eliminar esta tarjeta?')) return;
    
    try {
      const res = await fetch(`/api/user/cards?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        setCards(cards.filter(c => c.id !== id));
      }
    } catch (err) {
      alert('Error al eliminar');
    }
  };

  if (loading && cards.length === 0) return <p className="text-brand-500 text-sm">Cargando tarjetas...</p>;

  const startAdding = (brand: string) => {
    setFormData({ ...formData, brand });
    setIsAdding(true);
  };

  return (
    <div className="space-y-6">
      {cards.length === 0 ? (
        <div className="text-center py-12 bg-brand-50 rounded-[2rem] border-2 border-dashed border-brand-200/50 group hover:border-brand-900/20 transition-all">
          <p className="text-brand-400 text-sm mb-6 font-medium">No hay tarjetas vinculadas</p>
          <button 
            onClick={() => setIsAdding(true)}
            className="text-brand-900 text-xs font-black uppercase tracking-[0.2em] hover:scale-105 transition-all flex items-center justify-center gap-2 mx-auto bg-white px-8 py-4 rounded-2xl shadow-sm border border-brand-100"
          >
            + AGREGAR TARJETA
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {cards.map((card) => (
            <div key={card.id} className="relative group bg-white p-6 rounded-[2rem] shadow-sm border border-brand-100 flex justify-between items-center hover:shadow-md transition-all">
              <div className="flex items-center gap-4">
                <div className="w-14 h-9 bg-brand-900 text-white rounded-lg flex items-center justify-center font-black text-[8px] uppercase tracking-tighter text-center leading-tight p-1">
                  {card.brand}
                </div>
                <div>
                  <p className="text-sm font-black text-brand-900 tracking-tight">•••• •••• •••• {card.last4}</p>
                  <p className="text-[9px] font-bold text-brand-400 uppercase tracking-[0.2em]">Expira: {card.expiry}</p>
                </div>
              </div>
              <button 
                onClick={() => handleDelete(card.id)}
                className="opacity-0 group-hover:opacity-100 p-2 text-brand-300 hover:text-red-500 transition-all"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          ))}
          <button 
            onClick={() => setIsAdding(true)}
            className="w-full py-4 bg-brand-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] shadow-lg shadow-brand-900/20 active:scale-95 transition-all"
          >
            + VINCULAR OTRO MÉTODO
          </button>
        </div>
      )}

      {/* Trust Signals: Supported Methods */}
      <div className="pt-4 border-t border-brand-100">
        <p className="text-[9px] font-black text-brand-300 uppercase tracking-[0.3em] mb-4 text-center">Selecciona un método para vincular</p>
        <div className="flex flex-wrap justify-center gap-3">
          {['Stripe', 'PayPal', 'Visa', 'Mastercard', 'Apple Pay', 'Google Pay', 'Mercado Pago'].map((method) => (
            <button 
              key={method} 
              onClick={() => startAdding(method.toUpperCase())}
              className="px-4 py-2 bg-white rounded-xl text-[8px] font-black uppercase tracking-widest text-brand-900 border border-brand-100 shadow-sm hover:border-brand-900/40 hover:scale-105 transition-all active:bg-brand-50"
            >
              {method}
            </button>
          ))}
        </div>
      </div>

      {/* Modal simulating card addition */}
      {isAdding && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-brand-900/60 backdrop-blur-md" onClick={() => setIsAdding(false)}></div>
          <form 
            onSubmit={handleAddCard}
            className="relative bg-white w-full max-w-sm rounded-[3rem] shadow-2xl p-10 space-y-8 animate-in zoom-in-95 duration-300 border border-white/20"
          >
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-2xl font-black text-brand-900 uppercase tracking-tighter">Vincular {formData.brand}</h3>
                <p className="text-[10px] text-brand-400 font-bold uppercase tracking-widest mt-1">Simulación de pago seguro</p>
              </div>
              <div className="px-3 py-1 bg-brand-900 text-white rounded-full text-[8px] font-black">ACTIVE</div>
            </div>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[9px] font-black text-brand-400 uppercase tracking-[0.2em] ml-2">Identificador / Número</label>
                <input 
                  type="text" 
                  maxLength={16}
                  placeholder={formData.brand === 'PAYPAL' ? 'correo@ejemplo.com' : '0000 0000 0000 0000'} 
                  required
                  className="w-full bg-brand-50 border border-brand-100 rounded-2xl p-4 text-sm font-bold text-brand-900 focus:ring-4 focus:ring-brand-900/5 focus:outline-none transition-all"
                  value={formData.number}
                  onChange={e => setFormData({ ...formData, number: e.target.value })}
                />
              </div>
              <div className="flex gap-4">
                <div className="flex-1 space-y-2">
                  <label className="text-[9px] font-black text-brand-400 uppercase tracking-[0.2em] ml-2">Vencimiento</label>
                  <input 
                    type="text" 
                    placeholder="MM/YY" 
                    required
                    className="w-full bg-brand-50 border border-brand-100 rounded-2xl p-4 text-sm font-bold text-brand-900 focus:ring-4 focus:ring-brand-900/5 focus:outline-none transition-all"
                    value={formData.expiry}
                    onChange={e => setFormData({ ...formData, expiry: e.target.value })}
                  />
                </div>
                <div className="flex-1 space-y-2">
                  <label className="text-[9px] font-black text-brand-400 uppercase tracking-[0.2em] ml-2">Método</label>
                  <select 
                    className="w-full bg-brand-50 border border-brand-100 rounded-2xl p-4 text-sm font-bold text-brand-900 focus:ring-4 focus:ring-brand-900/5 focus:outline-none transition-all appearance-none uppercase"
                    value={formData.brand}
                    onChange={e => setFormData({ ...formData, brand: e.target.value })}
                  >
                    {['STRIPE', 'PAYPAL', 'VISA', 'MASTERCARD', 'APPLE PAY', 'GOOGLE PAY', 'MERCADO PAGO'].map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="flex gap-4">
              <button 
                type="button" 
                onClick={() => setIsAdding(false)}
                className="flex-1 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-brand-400 hover:text-brand-900 transition-colors"
              >
                Cerrar
              </button>
              <button 
                type="submit" 
                className="flex-1 py-4 bg-brand-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-brand-900/30 active:scale-95 transition-all"
              >
                VINCULAR
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
