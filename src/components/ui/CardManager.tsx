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
  const [formData, setFormData] = useState({ number: '', brand: 'VISA', expiry: '' });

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
    
    const last4 = formData.number.slice(-4);
    
    try {
      const res = await fetch('/api/user/cards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          brand: formData.brand.toUpperCase(), 
          last4: last4 || '4242', 
          expiry: formData.expiry || '12/26' 
        }),
      });
      
      if (res.ok) {
        await fetchCards();
        setIsAdding(false);
        setFormData({ number: '', brand: 'VISA', expiry: '' });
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

  const getBrandIcon = (brand: string) => {
    const b = brand.toUpperCase();
    if (b.includes('VISA')) return (
      <div className="w-20 h-12 flex items-center justify-center shadow-sm rounded-xl overflow-hidden border border-brand-100 bg-white">
        <svg viewBox="0 0 38 24" xmlns="http://www.w3.org/2000/svg" role="img" width="38" height="24" aria-labelledby="pi-visa" className="w-full h-full p-2">
          <title id="pi-visa">Visa</title>
          <path opacity=".07" d="M35 0H3C1.3 0 0 1.3 0 3v18c0 1.7 1.4 3 3 3h32c1.7 0 3-1.3 3-3V3c0-1.7-1.4-3-3-3z"/>
          <path fill="#fff" d="M35 1c1.1 0 2 .9 2 2v18c0 1.1-.9 2-2 2H3c-1.1 0-2-.9-2-2V3c0-1.1.9-2 2-2h32"/>
          <path d="M28.3 10.1H28c-.4 1-.7 1.5-1 3h1.9c-.3-1.5-.3-2.2-.6-3zm2.9 5.9h-1.7c-.1 0-.1 0-.2-.1l-.2-.9-.1-.2h-2.4c-.1 0-.2 0-.2.2l-.3.9c0 .1-.1.1-.1.1h-2.1l.2-.5L27 8.7c0-.5.3-.7.8-.7h1.5c.1 0 .2 0 .2.2l1.4 6.5c.1.4.2.7.2 1.1.1.1.1.1.1.2zm-13.4-.3l.4-1.8c.1 0 .2.1.2.1.7.3 1.4.5 2.1.4.2 0 .5-.1.7-.2.5-.2.5-.7.1-1.1-.2-.2-.5-.3-.8-.5-.4-.2-.8-.4-1.1-.7-1.2-1-.8-2.4-.1-3.1.6-.4.9-.8 1.7-.8 1.2 0 2.5 0 3.1.2h.1c-.1.6-.2 1.1-.4 1.7-.5-.2-1-.4-1.5-.4-.3 0-.6 0-.9.1-.2 0-.3.1-.4.2-.2.2-.2.5 0 .7l.5.4c.4.2.8.4 1.1.6.5.3 1 .8 1.1 1.4.2.9-.1 1.7-.9 2.3-.5.4-.7.6-1.4.6-1.4 0-2.5.1-3.4-.2-.1.2-.1.2-.2.1zm-3.5.3c.1-.7.1-.7.2-1 .5-2.2 1-4.5 1.4-6.7.1-.2.1-.3.3-.3H18c-.2 1.2-.4 2.1-.7 3.2-.3 1.5-.6 3-1 4.5 0 .2-.1.2-.3.2M5 8.2c0-.1.2-.2.3-.2h3.4c.5 0 .9.3 1 .8l.9 4.4c0 .1 0 .1.1.2 0-.1.1-.1.1-.1l2.1-5.1c-.1-.1 0-.2.1-.2h2.1c0 .1 0 .1-.1.2l-3.1 7.3c-.1.2-.1.3-.2.4-.1.1-.3 0-.5 0H9.7c-.1 0-.2 0-.2-.2L7.9 9.5c-.2-.2-.5-.5-.9-.6-.6-.3-1.7-.5-1.9-.5L5 8.2z" fill="#142688"/>
        </svg>
      </div>
    );
    if (b.includes('MASTERCARD')) return (
      <div className="w-20 h-12 bg-white border border-brand-100 rounded-xl flex items-center justify-center p-2 shadow-sm">
        <svg viewBox="0 0 24 24" className="w-full h-full">
          <circle cx="9" cy="12" r="7" fill="#eb001b" opacity="0.8"/>
          <circle cx="15" cy="12" r="7" fill="#f79e1b" opacity="0.8"/>
        </svg>
      </div>
    );
    if (b.includes('PAYPAL')) return (
      <div className="w-20 h-12 bg-white border border-brand-100 rounded-xl flex items-center justify-center p-2 shadow-sm">
        <svg viewBox="0 0 24 24" className="w-full h-full" fill="#003087">
          <path d="M20.067 6.947c-.545-2.865-2.612-4.447-5.46-4.447H7.073a.813.813 0 00-.806.69L3.58 18.067a.407.407 0 00.403.47h3.337l.867-5.49a.81.813 0 01.804-.69h1.378c3.27 0 5.828-1.332 6.577-4.66.305-1.353.18-2.55-.679-3.493l.8-2.257z"/>
        </svg>
      </div>
    );
    return <div className="w-20 h-12 bg-brand-900 text-white rounded-xl flex items-center justify-center text-[10px] font-black uppercase shadow-sm">{b}</div>;
  };

  if (loading && cards.length === 0) return (
    <div className="flex items-center gap-3 p-4 bg-brand-50 rounded-2xl animate-pulse">
      <div className="w-10 h-6 bg-brand-200 rounded"></div>
      <div className="flex-1 space-y-2">
        <div className="h-2 w-24 bg-brand-200 rounded"></div>
        <div className="h-1 w-12 bg-brand-200 rounded"></div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {cards.length === 0 ? (
        <div className="text-center py-10 bg-brand-50 rounded-[2rem] border-2 border-dashed border-brand-200/50">
          <p className="text-brand-400 text-[10px] mb-6 font-black uppercase tracking-widest">No hay métodos vinculados</p>
          <button 
            onClick={() => setIsAdding(true)}
            className="text-brand-900 text-[10px] font-black uppercase tracking-[0.2em] hover:scale-105 transition-all bg-white px-8 py-4 rounded-2xl shadow-sm border border-brand-100"
          >
            + AGREGAR MÉTODO
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {cards.map((card) => (
            <div key={card.id} className="group bg-white p-6 rounded-[1.5rem] border border-brand-100 flex justify-between items-center hover:shadow-xl hover:shadow-brand-900/5 hover:border-brand-900/20 transition-all duration-500">
              <div className="flex items-center gap-5">
                <div className="flex-shrink-0">
                  {getBrandIcon(card.brand)}
                </div>
                <div>
                  <p className="text-sm font-black text-brand-900 tracking-tight flex items-center gap-2">
                    <span className="opacity-20 text-[10px]">•••• •••• ••••</span> 
                    {card.last4}
                  </p>
                  <p className="text-[9px] font-bold text-brand-400 uppercase tracking-widest mt-0.5">Expira: {card.expiry}</p>
                </div>
              </div>
              <button 
                onClick={() => handleDelete(card.id)}
                className="opacity-0 group-hover:opacity-100 p-2 text-brand-300 hover:text-red-500 transition-all transform translate-x-2 group-hover:translate-x-0"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          ))}
          <button 
            onClick={() => setIsAdding(true)}
            className="w-full py-4 mt-2 text-brand-400 hover:text-brand-900 text-[9px] font-black uppercase tracking-[0.3em] transition-colors"
          >
            + Vincular otro método
          </button>
        </div>
      )}

      {/* Selector de Métodos Rápidos */}
      <div className="pt-6 border-t border-brand-100">
        <p className="text-[8px] font-black text-brand-300 uppercase tracking-[0.3em] mb-4 text-center">O selecciona uno para vincular</p>
        <div className="flex flex-wrap justify-center gap-2">
          {['Stripe', 'PayPal', 'Visa', 'Mastercard', 'Google Pay'].map((method) => (
            <button 
              key={method} 
              onClick={() => { setFormData({ ...formData, brand: method.toUpperCase() }); setIsAdding(true); }}
              className="px-4 py-2 bg-brand-50 rounded-lg text-[7px] font-black uppercase tracking-widest text-brand-500 border border-brand-100 hover:bg-white hover:text-brand-900 transition-all"
            >
              {method}
            </button>
          ))}
        </div>
      </div>

      {/* Modal Moderno */}
      {isAdding && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-brand-900/20 backdrop-blur-sm" onClick={() => setIsAdding(false)}></div>
          <form 
            onSubmit={handleAddCard}
            className="relative bg-white w-full max-w-sm rounded-[2rem] shadow-2xl p-8 space-y-6 border border-brand-100"
          >
            <div>
              <h3 className="text-xl font-black text-brand-900 uppercase tracking-tight">Vincular {formData.brand}</h3>
              <p className="text-[9px] text-brand-400 font-bold uppercase tracking-widest mt-1">Conexión cifrada de extremo a extremo</p>
            </div>
            
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[8px] font-black text-brand-400 uppercase tracking-widest ml-1">Número de tarjeta / ID</label>
                <input 
                  type="text" 
                  maxLength={16}
                  placeholder="0000 0000 0000 0000" 
                  required
                  className="w-full bg-brand-50 border-b-2 border-brand-100 focus:border-brand-900 p-4 text-sm font-bold text-brand-900 focus:outline-none transition-all"
                  value={formData.number}
                  onChange={e => setFormData({ ...formData, number: e.target.value })}
                />
              </div>
              <div className="flex gap-4">
                <div className="flex-1 space-y-1">
                  <label className="text-[8px] font-black text-brand-400 uppercase tracking-widest ml-1">Expiración</label>
                  <input 
                    type="text" 
                    placeholder="MM/YY" 
                    required
                    className="w-full bg-brand-50 border-b-2 border-brand-100 focus:border-brand-900 p-4 text-sm font-bold text-brand-900 focus:outline-none transition-all"
                    value={formData.expiry}
                    onChange={e => setFormData({ ...formData, expiry: e.target.value })}
                  />
                </div>
                <div className="flex-1 space-y-1">
                  <label className="text-[8px] font-black text-brand-400 uppercase tracking-widest ml-1">CVV</label>
                  <input 
                    type="password" 
                    maxLength={3}
                    placeholder="***" 
                    required
                    className="w-full bg-brand-50 border-b-2 border-brand-100 focus:border-brand-900 p-4 text-sm font-bold text-brand-900 focus:outline-none transition-all"
                  />
                </div>
              </div>
            </div>
            <div className="flex gap-3 pt-4">
              <button 
                type="button" 
                onClick={() => setIsAdding(false)}
                className="flex-1 py-4 text-[9px] font-black uppercase tracking-widest text-brand-400 hover:text-brand-900 transition-colors"
              >
                Cancelar
              </button>
              <button 
                type="submit" 
                className="flex-1 py-4 bg-brand-900 text-white rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg active:scale-95 transition-all"
              >
                Vincular ahora
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
