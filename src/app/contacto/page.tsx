"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setErrorMessage("");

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
    <div className="min-h-screen flex items-center justify-center bg-[#F5F8FC] py-20 px-4">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tighter" style={{ color: '#00397c' }}>
            Contáctanos
          </h1>
          <p className="text-gray-500 text-sm md:text-base font-medium">
            Cuéntanos sobre tu proyecto o interés en nuestros productos y descubre cómo podemos ayudarte
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-[#FAFAFA] p-8 md:p-12 rounded-[2rem] shadow-sm border border-gray-100 flex flex-col gap-6">
          {status === 'success' && (
            <div className="bg-green-50 text-green-600 text-sm font-bold p-4 rounded-xl border border-green-200 text-center">
              ¡Tu mensaje ha sido enviado correctamente! Nos pondremos en contacto contigo pronto.
            </div>
          )}
          
          {status === 'error' && (
            <div className="bg-red-50 text-red-500 text-sm font-bold p-4 rounded-xl border border-red-200 text-center">
              {errorMessage}
            </div>
          )}

          <div className="flex flex-col gap-2">
            <label htmlFor="name" className="text-xs font-bold text-gray-700 ml-1">Nombre *</label>
            <input
              required
              id="name"
              name="name"
              type="text"
              placeholder="Tu nombre completo"
              value={formData.name}
              onChange={handleChange}
              className="w-full bg-white border border-[#00397c] rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#00397c]/20 focus:outline-none transition-all"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="phone" className="text-xs font-bold text-gray-700 ml-1">Teléfono *</label>
            <input
              required
              id="phone"
              name="phone"
              type="tel"
              placeholder="+52 123 456 7890"
              value={formData.phone}
              onChange={handleChange}
              className="w-full bg-[#fcfcfc] border border-gray-200 rounded-xl p-3 text-sm focus:border-[#00397c] focus:ring-2 focus:ring-[#00397c]/20 focus:outline-none transition-all"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="email" className="text-xs font-bold text-gray-700 ml-1">Correo Electrónico *</label>
            <input
              required
              id="email"
              name="email"
              type="email"
              placeholder="tu@email.com"
              value={formData.email}
              onChange={handleChange}
              className="w-full bg-[#fcfcfc] border border-gray-200 rounded-xl p-3 text-sm focus:border-[#00397c] focus:ring-2 focus:ring-[#00397c]/20 focus:outline-none transition-all"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="message" className="text-xs font-bold text-gray-700 ml-1">Mensaje</label>
            <textarea
              required
              id="message"
              name="message"
              rows={4}
              placeholder="Cuéntanos más sobre tu proyecto..."
              value={formData.message}
              onChange={handleChange}
              className="w-full bg-[#fcfcfc] border border-gray-200 rounded-xl p-3 text-sm focus:border-[#00397c] focus:ring-2 focus:ring-[#00397c]/20 focus:outline-none transition-all resize-none"
            ></textarea>
          </div>

          <button
            type="submit"
            disabled={status === "loading"}
            className="mt-4 w-full bg-[#f4f6fa] text-[#4a5568] hover:bg-gray-200 transition-colors py-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2"
          >
            {status === "loading" ? (
              <div className="w-5 h-5 border-2 border-[#4a5568]/30 border-t-[#4a5568] rounded-full animate-spin"></div>
            ) : "Enviar Mensaje"}
          </button>
        </form>
      </div>
    </div>
  );
}
