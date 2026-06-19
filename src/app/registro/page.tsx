"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Logo from "@/components/ui/Logo";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [country, setCountry] = useState("");
  const [state, setState] = useState("");
  const [error, setError] = useState("");
  const firstErrorRef = useRef<HTMLInputElement | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Validación accesible en frontend
    if (!name || !email || !password || !phone || !address || !country || !state) {
      setError("Por favor, completa todos los campos obligatorios.");
      setTimeout(() => {
        if (!name && firstErrorRef.current) firstErrorRef.current.focus();
      }, 100);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, phone, address, country, state }),
      });

      const data = await res.json();

      if (res.ok) {
        if (data.requiresVerification) {
          router.push(`/verificar?email=${encodeURIComponent(email)}`);
        } else {
          router.push("/perfil");
          router.refresh();
        }
      } else {
        setError(data.error || "Error al registrarse");
      }
    } catch (err) {
      setError("Error de conexión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F5F8FC] py-20 px-4">
      <div className="max-w-4xl w-full bg-white rounded-[3rem] shadow-2xl border border-brand-100 overflow-hidden flex flex-col md:flex-row">
        {/* Decorative Side Panel */}
        <div className="md:w-1/3 bg-brand-900 p-12 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
          <div className="relative z-10 flex flex-col gap-6">
            <Logo variant="light" size="sm" className="self-start" />
            <div>
              <h1 className="text-4xl font-black uppercase italic tracking-tighter leading-none mb-4">Bienvenido a Dotico</h1>
              <p className="text-brand-200 text-xs font-bold uppercase tracking-widest leading-relaxed opacity-80">
                Únete a nuestra comunidad exclusiva de diseño y remodelación.
              </p>
            </div>
          </div>

        </div>

        {/* Form Panel */}
        <div className="md:w-2/3 p-10 md:p-16">
          <div className="mb-10">
            <h2 className="text-3xl font-black text-brand-900 tracking-tighter uppercase italic">Crear Cuenta</h2>
            <p className="text-brand-400 text-xs font-bold uppercase tracking-widest mt-2">Completa tu perfil profesional para comenzar</p>
          </div>

          <form onSubmit={handleRegister} className="space-y-8">
            {error && (
              <div className="bg-red-50 text-red-500 text-[10px] font-black uppercase tracking-widest p-4 rounded-2xl border border-red-100 animate-pulse" role="alert" aria-live="assertive">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Profile Section */}
              <div className="space-y-4">
                <label className="text-[10px] font-black text-brand-900 uppercase tracking-widest ml-1">Seguridad e Identidad</label>
                <input
                  type="text" required placeholder="Nombre Completo"
                  className="w-full bg-brand-50 border border-brand-100 rounded-2xl p-4 text-sm font-bold focus:ring-4 focus:ring-brand-900/5 focus:outline-none transition-all"
                  value={name} onChange={(e) => setName(e.target.value)}
                  ref={firstErrorRef}
                  aria-required="true"
                  aria-invalid={!!(error && !name)}
                />
                <input
                  type="email" required placeholder="Correo Electrónico"
                  className="w-full bg-brand-50 border border-brand-100 rounded-2xl p-4 text-sm font-bold focus:ring-4 focus:ring-brand-900/5 focus:outline-none transition-all"
                  value={email} onChange={(e) => setEmail(e.target.value)}
                />
                <input
                  type="password" required placeholder="Contraseña"
                  className="w-full bg-brand-50 border border-brand-100 rounded-2xl p-4 text-sm font-bold focus:ring-4 focus:ring-brand-900/5 focus:outline-none transition-all"
                  value={password} onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {/* Location Section */}
              <div className="space-y-4">
                <label className="text-[10px] font-black text-brand-900 uppercase tracking-widest ml-1">Contacto y Domicilio</label>
                <input
                  type="tel" required placeholder="Teléfono"
                  className="w-full bg-brand-50 border border-brand-100 rounded-2xl p-4 text-sm font-bold focus:ring-4 focus:ring-brand-900/5 focus:outline-none transition-all"
                  value={phone} onChange={(e) => setPhone(e.target.value)}
                />
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text" required placeholder="País"
                    className="w-full bg-brand-50 border border-brand-100 rounded-2xl p-4 text-sm font-bold focus:ring-4 focus:ring-brand-900/5 focus:outline-none transition-all"
                    value={country} onChange={(e) => setCountry(e.target.value)}
                  />
                  <input
                    type="text" required placeholder="Estado"
                    className="w-full bg-brand-50 border border-brand-100 rounded-2xl p-4 text-sm font-bold focus:ring-4 focus:ring-brand-900/5 focus:outline-none transition-all"
                    value={state} onChange={(e) => setState(e.target.value)}
                  />
                </div>
                <input
                  type="text" required placeholder="Dirección de domicilio"
                  className="w-full bg-brand-50 border border-brand-100 rounded-2xl p-4 text-sm font-bold focus:ring-4 focus:ring-brand-900/5 focus:outline-none transition-all"
                  value={address} onChange={(e) => setAddress(e.target.value)}
                />
              </div>
            </div>

            <div className="pt-4 flex flex-col md:flex-row items-center justify-between gap-6">
              <button
                type="submit" disabled={loading}
                className="w-full md:w-auto bg-brand-900 text-white px-12 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs shadow-xl shadow-brand-900/30 hover:bg-brand-950 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3"
              >
                {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : "Crear Mi Cuenta"}
              </button>
              
              <Link href="/login" className="text-brand-400 text-[10px] font-black uppercase tracking-widest hover:text-brand-900 transition-all">
                ¿Ya eres miembro? <span className="text-brand-900 underline underline-offset-4">Ingresa aquí</span>
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
