"use client";

import { useRouter } from "next/navigation";

interface LogoutButtonProps {
  className?: string;
}

export default function LogoutButton({ className }: LogoutButtonProps) {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      if (res.ok) {
        // Clear local storage if any
        localStorage.clear();
        router.push('/login');
        router.refresh();
      }
    } catch (err) {
      console.error('Error logging out:', err);
    }
  };

  return (
    <button 
      onClick={handleLogout}
      className={className || "bg-brand-100 text-brand-900 px-4 py-2 rounded-full font-medium hover:bg-brand-200 transition-colors"}
    >
      Cerrar Sesión
    </button>
  );
}
