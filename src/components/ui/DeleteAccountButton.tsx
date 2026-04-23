"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function DeleteAccountButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    const isSure = confirm("¿Estás seguro de que deseas ELIMINAR tu cuenta? Esta acción borrará todos tus datos personales permanentemente y no se puede deshacer.");
    if (!isSure) return;

    setLoading(true);
    try {
      const res = await fetch('/api/auth/delete', { method: 'DELETE' });
      if (res.ok) {
        alert("Tu cuenta ha sido eliminada. Lamentamos verte partir.");
        // Redirect clears the state naturally, but the API should clear the cookie
        window.location.href = '/'; 
      } else {
        const data = await res.json();
        alert(data.error || "Hubo un error al eliminar tu cuenta.");
        setLoading(false);
      }
    } catch (err) {
      alert("Error de conexión. Intente nuevamente.");
      setLoading(false);
    }
  };

  return (
    <button 
      onClick={handleDelete}
      disabled={loading}
      className="w-full mt-6 py-4 bg-red-50 text-red-600 font-bold text-xs uppercase tracking-widest rounded-2xl border border-red-100 hover:bg-red-600 hover:text-white transition-all disabled:opacity-50"
    >
      {loading ? "Eliminando..." : "Eliminar Mi Cuenta Para Siempre"}
    </button>
  );
}
