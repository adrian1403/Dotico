"use client";

import { useState, useRef } from "react";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const firstErrorRef = useRef<HTMLInputElement | null>(null);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setErrorMessage("");

    if (!formData.name || !formData.phone || !formData.email || !formData.message) {
      setStatus("error");
      setErrorMessage("Por favor, completa todos los campos obligatorios.");
      setTimeout(() => {
        if (!formData.name && firstErrorRef.current) firstErrorRef.current.focus();
      }, 100);
      return;
    }

    try {
      const res = await fetch("/api/contacto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        setStatus("success");
        setFormData({ name: "", phone: "", email: "", message: "" });
      } else {
        setStatus("error");
        setErrorMessage(data.error || "Ocurrió un error al enviar el mensaje.");
      }
    } catch (err) {
      setStatus("error");
      setErrorMessage("Error de conexión. Por favor, intenta de nuevo más tarde.");
    }
  };

  return (
    <div className="min-h-screen bg-surface py-24 px-6">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-16">
          <span className="font-label text-[10px] uppercase tracking-[0.4em] text-primary-container font-bold block mb-4">Estamos aquí para ayudarte</span>
          <h1 className="font-headline text-4xl md:text-6xl text-primary mb-6 tracking-tight">
            Contáctanos
          </h1>
          <p className="font-body text-on-surface-variant max-w-xl mx-auto leading-relaxed">
            Cuéntanos sobre tu interés en nuestros productos y descubre cómo podemos ayudarte a crear el espacio de tus sueños.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white p-8 md:p-16 border border-outline-variant flex flex-col gap-8 shadow-xl shadow-primary-container/5">
          {status === 'success' && (
            <div className="bg-primary/5 text-primary text-xs font-bold p-5 border border-primary/20 text-center uppercase tracking-widest">
              ¡Tu mensaje ha sido enviado! Nos pondremos en contacto pronto.
            </div>
          )}
          {status === 'error' && errorMessage && (
            <div className="bg-error/5 text-error text-xs font-bold p-5 border border-error/20 text-center uppercase tracking-widest">
              {errorMessage}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex flex-col gap-2">
              <label htmlFor="name" className="font-label text-[10px] font-bold text-primary uppercase tracking-widest">Nombre Completo *</label>
              <input
                required
                id="name"
                name="name"
                type="text"
                placeholder="Ej. Adrian Ulloa"
                value={formData.name}
                onChange={handleChange}
                className="w-full bg-surface border border-outline-variant p-4 text-sm font-medium focus:border-primary outline-none transition-all"
                ref={firstErrorRef}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="phone" className="font-label text-[10px] font-bold text-primary uppercase tracking-widest">Teléfono *</label>
              <input
                required
                id="phone"
                name="phone"
                type="tel"
                placeholder="+52 123 456 7890"
                value={formData.phone}
                onChange={handleChange}
                className="w-full bg-surface border border-outline-variant p-4 text-sm font-medium focus:border-primary outline-none transition-all"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="email" className="font-label text-[10px] font-bold text-primary uppercase tracking-widest">Correo Electrónico *</label>
            <input
              required
              id="email"
              name="email"
              type="email"
              placeholder="tu@email.com"
              value={formData.email}
              onChange={handleChange}
              className="w-full bg-surface border border-outline-variant p-4 text-sm font-medium focus:border-primary outline-none transition-all"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="message" className="font-label text-[10px] font-bold text-primary uppercase tracking-widest">Mensaje *</label>
            <textarea
              required
              id="message"
              name="message"
              rows={5}
              placeholder="¿En qué podemos ayudarte?"
              value={formData.message}
              onChange={handleChange}
              className="w-full bg-surface border border-outline-variant p-4 text-sm font-medium focus:border-primary outline-none transition-all resize-none"
            ></textarea>
          </div>

          <button
            type="submit"
            disabled={status === "loading"}
            className="w-full bg-primary-container text-white py-5 font-label text-xs font-bold uppercase tracking-widest hover:bg-primary transition-all shadow-lg shadow-primary-container/20 active:scale-95 disabled:opacity-50"
          >
            {status === "loading" ? "Enviando..." : "Enviar Mensaje"}
          </button>
        </form>
      </div>
    </div>
  );
}
