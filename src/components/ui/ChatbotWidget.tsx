"use client";

import { useState, useEffect } from "react";

export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: "user" | "bot", text: string}[]>([
    { role: "bot", text: "¡Hola! Bienvenido a Dotico. Antes de comenzar, ¿podrías dejarnos tus datos para darte un mejor seguimiento?" }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isLeadCaptured, setIsLeadCaptured] = useState(false);
  
  // Lead form state
  const [leadForm, setLeadForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: ""
  });

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(leadForm)
      });

      if (res.ok) {
        setIsLeadCaptured(true);
        setMessages([
          ...messages,
          { role: "bot", text: `¡Gracias ${leadForm.firstName}! Ahora dime, ¿en qué puedo ayudarte?` }
        ]);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const newMessages = [...messages, { role: "user" as const, text: input }];
    setMessages(newMessages);
    setInput("");
    setIsLoading(true);

    try {
      const WEBHOOK_URL = process.env.NEXT_PUBLIC_CHATBOT_WEBHOOK || "/api/chatbot/mock";
      const res = await fetch(WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...leadForm, message: input, timestamp: new Date().toISOString() })
      });

      if (res.ok) {
        const data = await res.json();
        const botReply = data.reply || data.message || "Recibido. Me pondré en contacto contigo pronto.";
        setMessages([...newMessages, { role: "bot", text: botReply }]);
      } else {
        throw new Error("Webhook failed");
      }
    } catch (error) {
      console.error(error);
      setMessages([...newMessages, { role: "bot", text: "Lo siento, tuve un problema conectando al servidor." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className={`fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3 transition-all animate-fade-in-up ${isOpen ? 'hidden' : 'flex'}`}>
        <div className="bg-white text-brand-900 text-[10px] sm:text-xs font-black uppercase tracking-widest px-4 py-2 rounded-2xl shadow-xl border border-brand-100 flex items-center gap-2 animate-bounce">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
          </span>
          Asistencia 24/7
        </div>
        <button 
          onClick={() => setIsOpen(true)}
          className="w-14 h-14 bg-brand-900 text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
        </button>
      </div>

      {isOpen && (
        <div className="fixed bottom-6 right-6 w-[90vw] sm:w-96 bg-white rounded-3xl shadow-2xl border border-brand-100 z-50 animate-fade-in-up flex flex-col overflow-hidden h-[500px] max-h-[80vh]">
          <div className="bg-brand-900 text-white p-6 flex justify-between items-center">
            <div>
              <h3 className="font-bold text-lg leading-tight">Dotico Assistant</h3>
              <p className="text-xs text-brand-300">Asistencia 24/7</p>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-brand-300 hover:text-white transition-colors p-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-brand-50 scroll-smooth">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-3xl px-5 py-3 text-sm font-medium shadow-sm transition-all ${
                  m.role === 'user' 
                    ? 'bg-brand-900 text-white rounded-br-sm' 
                    : 'bg-white border border-brand-100 text-brand-900 rounded-bl-sm'
                }`}>
                  {m.text}
                </div>
              </div>
            ))}

            {!isLeadCaptured && (
              <form onSubmit={handleLeadSubmit} className="bg-white p-6 rounded-3xl border border-brand-100 shadow-md space-y-3 animate-fade-in">
                <p className="text-xs font-bold text-brand-500 uppercase tracking-widest mb-2">Formulario de Contacto</p>
                <div className="grid grid-cols-2 gap-2">
                  <input 
                    required 
                    placeholder="Nombre" 
                    className="w-full text-xs p-3 border border-brand-100 rounded-xl bg-brand-50 focus:outline-none focus:ring-1 focus:ring-brand-900"
                    value={leadForm.firstName}
                    onChange={e => setLeadForm({...leadForm, firstName: e.target.value})}
                  />
                  <input 
                    required 
                    placeholder="Apellido" 
                    className="w-full text-xs p-3 border border-brand-100 rounded-xl bg-brand-50 focus:outline-none focus:ring-1 focus:ring-brand-900"
                    value={leadForm.lastName}
                    onChange={e => setLeadForm({...leadForm, lastName: e.target.value})}
                  />
                </div>
                <input 
                  required 
                  type="email" 
                  placeholder="Correo" 
                  className="w-full text-xs p-3 border border-brand-100 rounded-xl bg-brand-50 focus:outline-none focus:ring-1 focus:ring-brand-900"
                  value={leadForm.email}
                  onChange={e => setLeadForm({...leadForm, email: e.target.value})}
                />
                <input 
                  required 
                  type="tel" 
                  placeholder="Teléfono" 
                  className="w-full text-xs p-3 border border-brand-100 rounded-xl bg-brand-50 focus:outline-none focus:ring-1 focus:ring-brand-900"
                  value={leadForm.phone}
                  onChange={e => setLeadForm({...leadForm, phone: e.target.value})}
                />
                <button 
                  type="submit" 
                  disabled={isLoading}
                  className="w-full bg-brand-900 text-white py-3 rounded-xl text-xs font-bold hover:bg-brand-800 transition-all disabled:opacity-50"
                >
                  {isLoading ? 'Guardando...' : 'Comenzar Chat'}
                </button>
              </form>
            )}

            {isLoading && isLeadCaptured && (
              <div className="flex justify-start">
                <div className="bg-white border border-brand-100 rounded-3xl rounded-bl-sm px-5 py-3 shadow-sm flex space-x-1">
                  <div className="w-2 h-2 bg-brand-300 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-brand-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-brand-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            )}
          </div>

          {isLeadCaptured && (
            <form onSubmit={sendMessage} className="p-4 bg-white border-t border-brand-100 flex gap-2">
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Escribe un mensaje..."
                className="flex-1 px-5 py-3 border border-brand-100 rounded-full text-sm focus:outline-none focus:ring-1 focus:ring-brand-900 bg-brand-50"
              />
              <button 
                type="submit" 
                disabled={isLoading || !input.trim()}
                className="bg-brand-900 text-white w-12 h-12 rounded-full flex items-center justify-center hover:bg-brand-800 disabled:opacity-50 transition-all flex-shrink-0"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                </svg>
              </button>
            </form>
          )}
        </div>
      )}
    </>
  );
}
