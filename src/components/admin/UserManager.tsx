"use client";

import { useState, useEffect } from "react";

interface Customer {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  _count: {
    orders: number;
  };
}

export default function UserManager() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const res = await fetch('/api/admin/users');
      const data = await res.json();
      if (!data.error) setCustomers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredCustomers = customers.filter(c => 
    (c.name?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredCustomers.length / itemsPerPage);
  const paginatedCustomers = filteredCustomers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleDelete = async (id: string, name: string) => {
    const confirmDelete = confirm(`¿Estás COMPLETAMENTE seguro de borrar la cuenta de ${name}? \n\n¡ADVERTENCIA!:\nSe eliminarán permanentemente todos sus pedidos y datos asociados. Esta acción no se puede deshacer.`);
    
    if (!confirmDelete) return;

    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/users?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      
      if (res.ok) {
        setCustomers(customers.filter(c => c.id !== id));
      } else {
        alert(data.error || 'Error al eliminar usuario');
      }
    } catch (err) {
      alert('Error de conexión');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <p className="font-label text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mt-1">Cuentas registradas en la plataforma</p>
        </div>
        <div className="bg-surface-container px-4 py-2 rounded-2xl flex items-center gap-2 border border-outline-variant">
          <span className="w-2 h-2 bg-primary rounded-full animate-pulse"></span>
          <span className="font-label text-[10px] font-bold text-primary uppercase tracking-widest">{filteredCustomers.length} Encontrados</span>
        </div>
      </div>

      <div className="mb-8 relative group">
        <input 
          type="text" 
          placeholder="BUSCAR POR NOMBRE O CORREO..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
          className="w-full bg-surface-container border border-outline-variant rounded-2xl p-4 font-label text-[10px] font-bold uppercase tracking-widest text-primary focus:ring-4 focus:ring-primary/5 focus:outline-none transition-all placeholder:text-on-surface-variant"
        />
        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant">
          <span className="material-symbols-outlined text-base">search</span>
        </div>
      </div>

      {loading ? (
        <div className="flex-1 flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-outline-variant text-[10px] uppercase tracking-widest font-bold text-on-surface-variant">
                <th className="pb-5">Cliente</th>
                <th className="pb-5">Pedidos</th>
                <th className="pb-5">Registro</th>
                <th className="pb-5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {paginatedCustomers.map((c) => (
                <tr key={c.id} className="border-b border-surface last:border-0 hover:bg-surface transition-colors group">
                  <td className="py-5">
                    <p className="font-bold text-primary">{c.name || 'Usuario Sin Nombre'}</p>
                    <p className="text-[10px] text-on-surface-variant font-medium">{c.email}</p>
                  </td>
                  <td className="py-5">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${c._count.orders > 0 ? 'bg-green-100 text-green-900 border border-green-300' : 'bg-surface-variant text-on-surface-variant border border-outline-variant'}`}>
                      {c._count.orders} {c._count.orders === 1 ? 'Pedido' : 'Pedidos'}
                    </span>
                  </td>
                  <td className="py-5 text-on-surface-variant text-[10px] font-bold tracking-tight">
                    {new Date(c.createdAt).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="py-5 text-right">
                    <button 
                      onClick={() => handleDelete(c.id, c.name || c.email)}
                      disabled={deletingId === c.id}
                      className={`text-red-600 hover:text-red-800 font-bold text-[10px] uppercase tracking-widest p-2 rounded-xl hover:bg-red-50 transition-all ${deletingId === c.id ? 'opacity-50 cursor-not-allowed italic' : ''}`}
                    >
                      {deletingId === c.id ? 'Borrando...' : 'Eliminar Cuenta'}
                    </button>
                  </td>
                </tr>
              ))}
              {paginatedCustomers.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-20 text-center text-on-surface-variant italic text-sm">No se encontraron clientes con esos criterios.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-8 flex justify-between items-center bg-surface-container p-4 rounded-2xl border border-outline-variant">
          <button 
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(prev => prev - 1)}
            className="font-label text-[10px] font-bold text-primary uppercase tracking-widest disabled:opacity-30 disabled:cursor-not-allowed hover:bg-surface px-4 py-2 rounded-xl transition-all border border-transparent hover:border-outline-variant"
          >
            ← Anterior
          </button>
          <p className="font-label text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">
            Página {currentPage} de {totalPages}
          </p>
          <button 
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(prev => prev + 1)}
            className="font-label text-[10px] font-bold text-primary uppercase tracking-widest disabled:opacity-30 disabled:cursor-not-allowed hover:bg-surface px-4 py-2 rounded-xl transition-all border border-transparent hover:border-outline-variant"
          >
            Siguiente →
          </button>
        </div>
      )}
    </>
  );
}
