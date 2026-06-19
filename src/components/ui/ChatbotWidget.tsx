"use client";

import { useState } from "react";

export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: "user" | "bot", text: string}[]>([
    { role: "bot", text: "¡Hola! Bienvenido a Dotico. ¿En qué puedo ayudarte hoy?" }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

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
        body: JSON.stringify({ message: input, timestamp: new Date().toISOString() })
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
      <div className={`fixed bottom-4 right-4 md:right-8 z-50 flex flex-col items-end gap-3 transition-all ${isOpen ? 'hidden' : 'flex'}`}>
        <div className="bg-white text-primary font-label text-[8px] md:text-[10px] font-bold uppercase tracking-[0.2em] px-3 md:px-5 py-2 shadow-2xl border border-outline-variant flex items-center gap-2 animate-bounce">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary/40 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-primary"></span>
          </span>
          Asistencia Dotico
        </div>
        <button 
          onClick={() => setIsOpen(true)}
          className="w-12 h-12 md:w-16 md:h-16 bg-primary-container text-white shadow-2xl flex items-center justify-center hover:bg-primary transition-all active:scale-95 group"
        >
          <span className="material-symbols-outlined text-2xl md:text-3xl group-hover:scale-110 transition-transform">chat</span>
        </button>
      </div>

      {isOpen && (
        <div className="fixed bottom-8 right-8 w-[90vw] sm:w-96 bg-white shadow-[0_20px_50px_rgba(0,0,0,0.2)] border border-outline-variant z-50 animate-fade-in-up flex flex-col overflow-hidden h-[550px] max-h-[85vh]">
          {/* Header */}
          <div className="bg-primary text-white p-6 flex justify-between items-center">
            <div>
              <h3 className="font-headline text-lg tracking-tight">Dotico Assistant</h3>
              <p className="font-label text-[10px] uppercase tracking-widest text-white/70">Expertos en descanso</p>
            </div>
            <button onClick={() => setIsOpen(false)} className="w-10 h-10 flex items-center justify-center hover:bg-white/10 transition-colors">
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-surface scroll-smooth">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] px-5 py-4 text-sm font-medium transition-all ${
                  m.role === 'user' 
                    ? 'bg-primary-container text-white' 
                    : 'bg-white border border-outline-variant text-primary shadow-sm'
                }`}>
                  {m.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-outline-variant px-5 py-4 flex gap-1">
                  <span className="w-1.5 h-1.5 bg-outline-variant rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="w-1.5 h-1.5 bg-outline-variant rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="w-1.5 h-1.5 bg-outline-variant rounded-full animate-bounce"></span>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <form onSubmit={sendMessage} className="p-6 bg-white border-t border-outline-variant flex gap-3">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe tu consulta..."
              className="flex-1 px-5 py-4 border border-outline-variant bg-surface text-sm font-medium focus:outline-none focus:border-primary transition-all"
            />
            <button 
              type="submit" 
              disabled={isLoading || !input.trim()}
              className="bg-primary-container text-white w-14 h-14 flex items-center justify-center hover:bg-primary disabled:opacity-50 transition-all flex-shrink-0 active:scale-95"
            >
              <span className="material-symbols-outlined">send</span>
            </button>
          </form>
        </div>
      )}
    </>
  );
}
