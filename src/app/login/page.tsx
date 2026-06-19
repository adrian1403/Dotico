"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Logo from "@/components/ui/Logo";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (res.ok) {
      router.push(data.user.role === "ADMIN" ? "/admin/dashboard" : "/perfil");
      router.refresh();
    } else {
      if (res.status === 403 && data.requiresVerification) {
        router.push(`/verificar?email=${encodeURIComponent(email)}`);
      } else {
        setError(data.error || "Error al iniciar sesión");
      }
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-brand-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-2xl shadow-xl border border-brand-100">
        <div className="flex flex-col items-center">
          <Logo variant="dark" size="lg" className="mb-6" />
          <h2 className="text-center text-3xl font-extrabold text-brand-900 tracking-tight">
            Iniciar Sesión
          </h2>
          <p className="mt-2 text-center text-sm text-brand-500">
            Accede a tu cuenta de Dotico
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleLogin}>
          {error && <div className="text-red-500 text-sm text-center">{error}</div>}
          <div className="rounded-md shadow-sm space-y-4">
            <div>
              <label className="sr-only">Correo Electrónico</label>
                <input
                type="email"
                required
                autoComplete="email"
                className="appearance-none rounded-lg relative block w-full px-4 py-3 border border-brand-200 placeholder-brand-400 text-brand-900 focus:outline-none focus:ring-brand-500 focus:border-brand-500 focus:z-10 sm:text-sm transition-all"
                placeholder="Correo Electrónico"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="sr-only">Contraseña</label>
                <input
                type="password"
                required
                autoComplete="current-password"
                className="appearance-none rounded-lg relative block w-full px-4 py-3 border border-brand-200 placeholder-brand-400 text-brand-900 focus:outline-none focus:ring-brand-500 focus:border-brand-500 focus:z-10 sm:text-sm transition-all"
                placeholder="Contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-full text-white bg-brand-900 hover:bg-brand-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 transition-all shadow-md hover:shadow-lg"
            >
              Entrar
            </button>
          </div>
          <div className="text-center text-sm text-brand-500">
            ¿No tienes cuenta? <a href="/registro" className="text-brand-900 font-semibold hover:underline">Regístrate aquí</a>
          </div>
        </form>
      </div>
    </div>
  );
}
