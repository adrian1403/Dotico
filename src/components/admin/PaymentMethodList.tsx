"use client";

import { useState, useEffect } from 'react';

const PROVIDERS = [
  { 
    id: 'applepay', 
    name: 'Apple Pay', 
    icon: (
      <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
        <path d="M17.05 20.28c-.98.95-2.05 1.72-3.2 1.72-1.13 0-1.5-.68-2.8-.68-1.3 0-1.74.66-2.82.68-1.1.02-2.32-.88-3.35-1.87-2.12-2.02-3.75-5.7-3.75-8.98 0-3.3 2.1-5.07 4.1-5.07 1.08 0 2.1.75 2.76.75s1.7-.77 2.94-.77c1.3 0 2.44.47 3.23 1.25-1.93 1.15-2.28 3.75-.4 5.3 1 1.2 2.3 2.13 3.3 2.13-.07.45-.18.9-.33 1.34V16c-.05 1.55-.42 3.23-1.48 4.28zM12.03 5.4c.54-.65.9-1.57.9-2.5 0-1.07-.46-2.07-1.2-2.9C10.96-.86 10-.14 9.46.5c-.56.67-.9 1.6-.9 2.5 0 1.05.5 2 1.23 2.73.74.74 1.7.34 2.24-.33z"/>
      </svg>
    ) 
  },
  { 
    id: 'mercadopago', 
    name: 'Mercado Pago', 
    icon: (
      <svg className="w-8 h-8 text-blue-500" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 14.5V18h-2v-1.5H10v-1h3.5v-1.5H10c-.55 0-1-.45-1-1v-2c0-.55.45-1 1-1h1V8h2v1.5h1v1h-3.5v1.5H14c.55 0 1 .45 1 1v2c0 .55-.45 1-1 1h-1z"/>
      </svg>
    )
  },
  { 
    id: 'visa_mastercard', 
    name: 'Tarjetas', 
    icon: (
      <svg className="w-8 h-8 text-brand-900" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <line x1="2" y1="10" x2="22" y2="10" />
      </svg>
    )
  },
  { 
    id: 'stripe', 
    name: 'Stripe', 
    icon: (
      <svg className="w-8 h-8 text-[#635bff]" viewBox="0 0 24 24" fill="currentColor">
        <path d="M13.962 8.885c0-2.45-2.248-2.45-3.007-2.45-3.274 0-3.274 4.566 2.022 4.733 3.536.19 3.536 4.392.15 4.392-2.851 0-3.413-1.408-3.413-2.59H3.72c0 2.52 2.261 4.092 5.093 4.092 4.045 0 6.136-2.177 6.136-4.524 0-4.566-5.354-4.733-5.354-7.483 0-2.45 2.127-2.45 2.993-2.45 2.852 0 3.235 1.408 3.235 2.59h2.993v.693z"/>
      </svg>
    )
  },
  { 
    id: 'paypal', 
    name: 'PayPal', 
    icon: (
      <svg className="w-8 h-8 text-[#003087]" viewBox="0 0 24 24" fill="currentColor">
        <path d="M20.067 6.947c-.545-2.865-2.612-4.447-5.46-4.447H7.073a.813.813 0 00-.806.69L3.58 18.067a.407.407 0 00.403.47h3.337l.867-5.49a.81.813 0 01.804-.69h1.378c3.27 0 5.828-1.332 6.577-4.66.305-1.353.18-2.55-.679-3.493l.8-2.257z"/>
      </svg>
    )
  },
  { 
    id: 'googlepay', 
    name: 'Google Pay', 
    icon: (
      <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
        <path d="M21.35 11.1h-9.17v2.73h6.51c-.3.81-.81 1.5-1.5 2.01-1.29.87-3 1.38-5.01 1.38-3.42 0-6.33-2.31-7.38-5.43a7.86 7.86 0 010-4.59c1.05-3.12 3.96-5.43 7.38-5.43 1.89 0 3.51.69 4.8 1.83l2.1-2.1C17.16.84 14.7.12 12 .12a11.88 11.88 0 00-11 7.29 11.88 11.88 0 000 9.18A11.88 11.88 0 0012 23.88c2.97 0 5.46-1 7.47-2.7a11.12 11.12 0 003.3-8.31c0-.57-.06-1.14-.15-1.77h-1.27z"/>
      </svg>
    )
  },
];

export default function PaymentMethodList() {
  const [methods, setMethods] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingProvider, setEditingProvider] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/admin/payment-methods')
      .then(res => res.json())
      .then(data => {
        if (!data.error) setMethods(data);
        setLoading(false);
      });
  }, []);

  const getMethod = (providerId: string) => 
    methods.find(m => m.provider === providerId) || { isActive: false, publicKey: '', secretKey: '' };

  const handleSave = async (providerId: string, name: string, e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const publicKey = formData.get('publicKey') as string;
    const secretKey = formData.get('secretKey') as string;
    const isActive = formData.get('isActive') === 'on';

    try {
      const res = await fetch('/api/admin/payment-methods', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider: providerId, name, isActive, publicKey, secretKey }),
      });
      if (res.ok) {
        const updated = await res.json();
        setMethods(prev => {
          const exists = prev.find(m => m.provider === providerId);
          if (exists) return prev.map(m => m.provider === providerId ? updated : m);
          return [...prev, updated];
        });
        setEditingProvider(null);
      }
    } catch (err) {
      alert('Error al guardar configuración');
    }
  };

  if (loading) return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-pulse">
      {[1,2,3].map(i => <div key={i} className="h-40 bg-white rounded-3xl border border-brand-100" />)}
    </div>
  );

  return (
    <div className="relative">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {PROVIDERS.map(p => {
          const data = getMethod(p.id);

          return (
            <div key={p.id} className="relative bg-brand-50/50 p-6 rounded-3xl border border-brand-100 flex flex-col justify-between hover:bg-white hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group overflow-hidden">
              <div className="absolute top-0 right-0 w-20 h-20 bg-brand-900/5 rounded-full -mr-8 -mt-8 opacity-40 group-hover:scale-150 transition-all duration-700"></div>
              
              <div className="relative">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-white rounded-2xl group-hover:bg-brand-900 group-hover:text-white transition-colors duration-500 shadow-sm">
                    {p.icon}
                  </div>
                  <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${data.isActive ? 'bg-green-100 text-green-700' : 'bg-brand-100 text-brand-300'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${data.isActive ? 'bg-green-500 animate-pulse' : 'bg-brand-200'}`}></span>
                    {data.isActive ? 'Activo' : 'Off'}
                  </div>
                </div>
                
                <h3 className="font-black text-brand-900 text-lg tracking-tighter uppercase mb-1">{p.name}</h3>
                <p className="text-[9px] font-bold text-brand-400 uppercase tracking-widest mb-6">Método seguro</p>
              </div>

              <button 
                onClick={() => setEditingProvider(p.id)} 
                className="relative w-full bg-brand-900 text-white py-3.5 rounded-xl font-black text-[9px] uppercase tracking-[0.2em] shadow-lg shadow-brand-900/10 hover:shadow-brand-900/30 active:scale-95 transition-all overflow-hidden"
              >
                <span className="relative z-10">Configurar</span>
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 -translate-x-full group-hover:translate-x-full transition-all duration-1000"></div>
              </button>
            </div>
          );
        })}
      </div>

      {/* MODAL OVERLAY */}
      {editingProvider && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-brand-900/80 backdrop-blur-xl animate-in fade-in duration-500"
            onClick={() => setEditingProvider(null)}
          ></div>
          
          <div className="relative bg-white w-full max-w-lg rounded-[3.5rem] shadow-2xl border border-white/20 overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-8 duration-500">
            {PROVIDERS.find(p => p.id === editingProvider) && (() => {
              const p = PROVIDERS.find(prov => prov.id === editingProvider)!;
              const data = getMethod(p.id);
              
              return (
                <div className="flex flex-col">
                  {/* Modal Header */}
                  <div className="flex items-center justify-between p-10 border-b border-brand-50">
                    <div className="flex items-center gap-5">
                      <div className="p-4 bg-brand-50 rounded-[1.5rem] text-brand-900">
                        {p.icon}
                      </div>
                      <div>
                        <h3 className="text-3xl font-black text-brand-900 uppercase tracking-tighter italic">{p.name}</h3>
                        <p className="text-[10px] font-bold text-brand-400 uppercase tracking-widest mt-1">Configuración del Terminal</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => setEditingProvider(null)}
                      className="w-12 h-12 flex items-center justify-center hover:bg-brand-50 rounded-full transition-all text-brand-300 hover:text-brand-900"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>

                  {/* Modal Body */}
                  <form onSubmit={(e) => handleSave(p.id, p.name, e)} className="p-10 space-y-8">
                    <div className="group relative flex items-center justify-between p-6 bg-brand-50/50 rounded-[2rem] border border-brand-50 hover:border-brand-100 transition-all">
                      <div>
                        <p className="text-xs font-black text-brand-900 uppercase tracking-widest">Habilitar canal</p>
                        <p className="text-[10px] font-bold text-brand-400 uppercase tracking-widest mt-1">Activar pagos en tiempo real</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer scale-110">
                        <input type="checkbox" name="isActive" defaultChecked={data.isActive} className="sr-only peer" />
                        <div className="w-14 h-8 bg-brand-100 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-green-500 shadow-inner"></div>
                      </label>
                    </div>

                    <div className="space-y-6">
                      <div className="space-y-2">
                        <label className="block text-[10px] font-black text-brand-400 uppercase tracking-widest ml-4">Clave Pública / API Key</label>
                        <input 
                          type="text" 
                          name="publicKey" 
                          defaultValue={data.publicKey || ''} 
                          className="w-full bg-brand-50/50 border border-brand-100 rounded-[1.5rem] p-5 text-sm font-bold text-brand-900 focus:ring-4 focus:ring-brand-900/5 focus:outline-none transition-all placeholder:text-brand-200" 
                          placeholder="pk_test_..."
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="block text-[10px] font-black text-brand-400 uppercase tracking-widest ml-4">Clave Secreta de Producción</label>
                        <input 
                          type="password" 
                          name="secretKey" 
                          defaultValue={data.secretKey || ''} 
                          className="w-full bg-brand-50/50 border border-brand-100 rounded-[1.5rem] p-5 text-sm font-bold text-brand-900 focus:ring-4 focus:ring-brand-900/5 focus:outline-none transition-all placeholder:text-brand-200" 
                          placeholder="••••••••••••••••"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-6">
                      <button 
                        type="button" 
                        onClick={() => setEditingProvider(null)}
                        className="py-5 rounded-2xl font-black text-[10px] uppercase tracking-widest text-brand-400 hover:text-brand-900 bg-brand-50 transition-all border border-transparent hover:border-brand-100"
                      >
                        Descartar
                      </button>
                      <button 
                        type="submit" 
                        className="py-5 rounded-2xl font-black text-[10px] uppercase tracking-widest text-white bg-brand-900 hover:bg-brand-950 shadow-2xl shadow-brand-900/20 active:scale-95 transition-all"
                      >
                        Confirmar Cambios
                      </button>
                    </div>
                  </form>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
