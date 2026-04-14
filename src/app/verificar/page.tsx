"use client";

import { useState, useRef, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function VerificationForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const email = searchParams.get('email');
    
    const [code, setCode] = useState(["", "", "", "", "", ""]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const inputRefs = [
      useRef<HTMLInputElement>(null),
      useRef<HTMLInputElement>(null),
      useRef<HTMLInputElement>(null),
      useRef<HTMLInputElement>(null),
      useRef<HTMLInputElement>(null),
      useRef<HTMLInputElement>(null),
    ];

    useEffect(() => {
        if (!email) router.push('/registro');
    }, [email, router]);

    const handleChange = (index: number, value: string) => {
      if (!/^\d*$/.test(value)) return;

      const newCode = [...code];
      newCode[index] = value.slice(-1);
      setCode(newCode);

      if (value && index < 5) {
        inputRefs[index + 1].current?.focus();
      }
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Backspace" && !code[index] && index > 0) {
        inputRefs[index - 1].current?.focus();
      }
    };

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      const verificationCode = code.join("");
      if (verificationCode.length !== 6) return;

      setLoading(true);
      setError("");

      try {
        const res = await fetch("/api/auth/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, code: verificationCode }),
        });

        const data = await res.json();

        if (res.ok) {
          router.push("/perfil?welcome=true");
        } else {
          setError(data.error || "Algo salió mal");
          setCode(["", "", "", "", "", ""]);
          inputRefs[0].current?.focus();
        }
      } catch (err) {
        setError("Error de conexión");
      } finally {
        setLoading(false);
      }
    };

    return (
      <div className="min-h-screen bg-[#F5F8FC] flex flex-col justify-center items-center px-6">
        <div className="w-full max-w-md bg-white rounded-[3rem] p-10 shadow-xl border border-brand-100 relative overflow-hidden">
          {/* Decorative element */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-brand-50 rounded-full -mr-16 -mt-16 opacity-50 blur-2xl"></div>
          
          <div className="relative mb-10 text-center">
            <h1 className="text-3xl font-black text-brand-900 uppercase tracking-tighter italic mb-2">Verifica tu Cuenta</h1>
            <p className="text-brand-400 text-xs font-bold uppercase tracking-widest leading-relaxed">
              Hemos enviado un código de 6 dígitos a <br/>
              <span className="text-brand-900 font-black lowercase">{email}</span>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="flex justify-between gap-2 sm:gap-4">
              {code.map((digit, index) => (
                <input
                  key={index}
                  ref={inputRefs[index]}
                  type="text"
                  maxLength={1}
                  value={digit}
                  disabled={loading}
                  onChange={(e) => handleChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  onPaste={(e) => {
                    e.preventDefault();
                    const pasteData = e.clipboardData.getData("text").slice(0, 6).split("");
                    if (pasteData.every(char => /^\d$/.test(char))) {
                      const newCode = [...code];
                      pasteData.forEach((char, i) => { if(i < 6) newCode[i] = char; });
                      setCode(newCode);
                      inputRefs[Math.min(pasteData.length, 5)].current?.focus();
                    }
                  }}
                  className="w-full h-14 sm:h-16 text-center text-xl font-black text-brand-900 bg-brand-50 border border-brand-100 rounded-2xl focus:ring-4 focus:ring-brand-900/10 focus:border-brand-900 focus:outline-none transition-all disabled:opacity-50"
                  required
                />
              ))}
            </div>

            {error && (
              <p className="bg-red-50 text-red-500 text-[10px] font-black uppercase tracking-widest p-4 rounded-2xl border border-red-100 animate-pulse text-center">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || code.some(d => !d)}
              className="w-full bg-brand-900 text-white font-black uppercase tracking-widest py-5 rounded-[2rem] hover:bg-brand-950 transition-all shadow-xl shadow-brand-900/20 disabled:opacity-50 disabled:grayscale disabled:scale-95 active:scale-95 flex justify-center items-center gap-2"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                "Validar y Activar"
              )}
            </button>
          </form>

          <div className="mt-10 text-center">
             <Link href="/registro" className="text-brand-400 text-[10px] font-black uppercase tracking-widest hover:text-brand-900 transition-all">
               ¿No recibiste el código? Volver a registrarse
             </Link>
          </div>
        </div>
        
        <p className="mt-8 text-brand-300 text-[10px] font-black uppercase tracking-widest italic opacity-50">DOTICO Security Protocol 1.0</p>
      </div>
    );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5F8FC] flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-brand-900 border-t-transparent rounded-full animate-spin"></div>
    </div>}>
      <VerificationForm />
    </Suspense>
  )
}
