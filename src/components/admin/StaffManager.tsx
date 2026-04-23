"use client";

import { useState, useEffect } from "react";

interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'STAFF' | 'LOGISTICS' | 'ALMACEN';
  createdAt: string;
}

interface StaffManagerProps {
  isAdmin?: boolean;
}

export default function StaffManager({ isAdmin }: StaffManagerProps) {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [editingMember, setEditingMember] = useState<StaffMember | null>(null);
  const [newPass, setNewPass] = useState("");
  const [editRole, setEditRole] = useState<StaffMember['role']>('STAFF');
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "STAFF"
  });

  useEffect(() => {
    fetchStaff();
  }, []);

  const fetchStaff = async () => {
    try {
      const res = await fetch('/api/admin/staff');
      const data = await res.json();
      if (!data.error) setStaff(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/staff', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        setIsAdding(false);
        fetchStaff();
        setFormData({ name: "", email: "", password: "", role: "STAFF" });
      } else {
        alert(data.error);
      }
    } catch (err) {
      alert("Error al conectar");
    }
  };

  const handleUpdateMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass && newPass.length < 6) return alert("Contraseña muy corta");
    
    try {
      const res = await fetch('/api/admin/staff', {
        method: 'PATCH',
        body: JSON.stringify({ 
          id: editingMember?.id, 
          password: newPass || undefined, 
          role: editRole 
        }),
      });
      if (res.ok) {
        alert("Acceso actualizado");
        setEditingMember(null);
        setNewPass("");
        fetchStaff();
      } else {
        alert("Error al actualizar");
      }
    } catch (err) {
      alert("Error de conexión");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("¿Eliminar este acceso?")) return;
    try {
      const res = await fetch(`/api/admin/staff?id=${id}`, { method: 'DELETE' });
      if (res.ok) fetchStaff();
    } catch (err) {
      alert("Error de conexión");
    }
  };

  return (
    <>
      <div className="flex justify-between items-center mb-8">
        <div>
          <p className="text-[10px] font-bold text-brand-400 uppercase tracking-widest">Control de accesos y jerarquías</p>
        </div>
        {isAdmin && (
          <button 
            onClick={() => setIsAdding(true)}
            className="bg-brand-900 text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-brand-800 transition-all shadow-lg shadow-brand-900/10 active:scale-95"
          >
            + Agregar Personal
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-brand-100 text-[10px] uppercase tracking-[0.2em] font-black text-brand-400">
              <th className="pb-5">Nombre</th>
              <th className="pb-5">Correo</th>
              <th className="pb-5">Rol</th>
              <th className="pb-5">Fecha Alta</th>
              {isAdmin && <th className="pb-5 text-right">Acciones</th>}
            </tr>
          </thead>
          <tbody className="text-sm">
            {staff.map((member) => (
              <tr key={member.id} className="border-b border-brand-50 last:border-0 hover:bg-brand-50/50 transition-colors">
                <td className="py-5 font-bold text-brand-900">{member.name}</td>
                <td className="py-5 text-brand-400 text-[10px] uppercase font-bold tracking-tight">{member.email}</td>
                <td className="py-5">
                  <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border ${
                    member.role === 'ADMIN' ? 'bg-orange-100 text-orange-600 border-orange-200' : 
                    member.role === 'LOGISTICS' ? 'bg-blue-100 text-blue-600 border-blue-200' :
                    member.role === 'ALMACEN' ? 'bg-purple-100 text-purple-600 border-purple-200' :
                    'bg-brand-100 text-brand-600 border-brand-200'
                  }`}>
                    {member.role === 'LOGISTICS' ? 'Logística' : 
                     member.role === 'ALMACEN' ? 'Almacén' :
                     member.role === 'STAFF' ? 'Personal' : member.role}
                  </span>
                </td>
                <td className="py-5 text-brand-300 text-[10px] font-bold">
                  {new Date(member.createdAt).toLocaleDateString()}
                </td>
                {isAdmin && (
                  <td className="py-5 text-right space-x-4">
                    <button 
                      onClick={() => {
                        setEditingMember(member);
                        setEditRole(member.role);
                        setNewPass("");
                      }}
                      className="text-brand-400 hover:text-brand-900 font-bold text-[9px] uppercase tracking-widest transition-colors"
                    >
                      Modificar
                    </button>
                    <button 
                      onClick={() => handleDelete(member.id)}
                      className="text-red-400 hover:text-red-600 font-bold text-[9px] uppercase tracking-widest transition-colors"
                    >
                      Dar de Baja
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Agregar */}
      {isAdding && (
        <div className="fixed inset-0 bg-brand-900/40 backdrop-blur-md z-50 flex items-center justify-center p-6">
          <form onSubmit={handleAdd} className="bg-white p-10 rounded-[3rem] shadow-2xl w-full max-w-md border border-brand-100 animate-in fade-in zoom-in duration-300">
            <h3 className="text-2xl font-black text-brand-900 uppercase tracking-tighter italic mb-8">Nuevo Personal</h3>
            <div className="space-y-6">
              <input 
                type="text" required placeholder="Nombre completo"
                className="w-full bg-brand-50 rounded-2xl p-4 text-[10px] font-bold uppercase tracking-widest outline-none border border-transparent focus:border-brand-900 transition-all"
                value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
              />
              <input 
                type="email" required placeholder="Email"
                className="w-full bg-brand-50 rounded-2xl p-4 text-[10px] font-bold uppercase tracking-widest outline-none border border-transparent focus:border-brand-900 transition-all"
                value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})}
              />
              <input 
                type="password" required placeholder="Contraseña inicial"
                className="w-full bg-brand-50 rounded-2xl p-4 text-[10px] font-bold uppercase tracking-widest outline-none border border-transparent focus:border-brand-900 transition-all"
                value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})}
              />
              <select 
                className="w-full bg-brand-50 rounded-2xl p-4 text-[10px] font-black uppercase tracking-widest outline-none border border-transparent focus:border-brand-900 transition-all appearance-none cursor-pointer"
                value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}
              >
                <option value="STAFF">Personal (Solo Lectura)</option>
                <option value="LOGISTICS">Logística (Edición de Pedidos)</option>
                <option value="ALMACEN">Almacén y Artículos (Gestión de Productos)</option>
                <option value="ADMIN">Administrador (Total)</option>
              </select>
            </div>
            <div className="flex gap-4 mt-10">
              <button type="button" onClick={() => setIsAdding(false)} className="flex-1 text-[10px] font-black uppercase tracking-widest text-brand-400">Cancelar</button>
              <button type="submit" className="flex-2 bg-brand-900 text-white px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-brand-900/20">Crear Acceso</button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Cambio Contraseña y Rol */}
      {editingMember && (
        <div className="fixed inset-0 bg-brand-900/40 backdrop-blur-md z-50 flex items-center justify-center p-6 text-left">
          <form onSubmit={handleUpdateMember} className="bg-white p-10 rounded-[3rem] shadow-2xl w-full max-w-sm border border-brand-100 animate-in fade-in zoom-in duration-300">
            <h3 className="text-xl font-black text-brand-900 uppercase tracking-tighter italic mb-4">Gestión de Acceso</h3>
            <p className="text-[10px] font-bold text-brand-400 uppercase tracking-widest mb-8">Modifica el rol o la llave de entrada</p>
            
            <div className="space-y-6">
              <div>
                <label className="text-[8px] font-black text-brand-400 uppercase tracking-widest ml-1 mb-2 block">Rol de Usuario</label>
                <select 
                  className="w-full bg-brand-50 rounded-2xl p-4 text-[10px] font-black uppercase tracking-widest outline-none border border-transparent focus:border-brand-900 transition-all appearance-none cursor-pointer"
                  value={editRole} onChange={e => setEditRole(e.target.value as any)}
                >
                  <option value="STAFF">Personal (Solo Lectura)</option>
                  <option value="LOGISTICS">Logística (Pedidos)</option>
                  <option value="ALMACEN">Almacén (Productos)</option>
                  <option value="ADMIN">Administrador (Total)</option>
                </select>
              </div>

              <div>
                <label className="text-[8px] font-black text-brand-400 uppercase tracking-widest ml-1 mb-2 block">Nueva Contraseña (Opcional)</label>
                <input 
                  type="text" placeholder="Dejar vacío para no cambiar"
                  className="w-full bg-brand-50 rounded-2xl p-4 text-[10px] font-bold uppercase tracking-widest outline-none border border-transparent focus:border-brand-900 transition-all"
                  value={newPass} onChange={e => setNewPass(e.target.value)}
                />
              </div>
            </div>

            <div className="flex gap-4 mt-10">
              <button type="button" onClick={() => setEditingMember(null)} className="flex-1 text-[10px] font-black uppercase tracking-widest text-brand-400 border border-brand-100 rounded-2xl hover:bg-brand-50">Cancelar</button>
              <button type="button" onClick={() => { if(editingMember) handleDelete(editingMember.id); setEditingMember(null); }} className="flex-1 text-[10px] font-black uppercase tracking-widest text-red-500 border border-red-100 rounded-2xl hover:bg-red-50">Dar de Baja</button>
              <button type="submit" className="flex-1 bg-brand-900 text-white px-6 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl">Guardar</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
