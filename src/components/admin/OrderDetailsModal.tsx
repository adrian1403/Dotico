"use client";

import { useState } from "react";

interface OrderDetailsModalProps {
  order: any;
  onClose: () => void;
  isAdmin?: boolean;
  isStaff?: boolean;
  canEdit?: boolean;
  variant?: 'sales' | 'logistics';
}

export default function OrderDetailsModal({ order, onClose, isAdmin, isStaff, canEdit, variant = 'sales' }: OrderDetailsModalProps) {
  const [pendingStatus, setPendingStatus] = useState(order.status);
  const [pendingLogisticsStatus, setPendingLogisticsStatus] = useState(order.logisticsStatus || "Preparando");
  const [pendingShippedAt, setPendingShippedAt] = useState(order.shippedAt ? new Date(order.shippedAt).toISOString().split('T')[0] : "");
  const [isUpdating, setIsUpdating] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  if (!order) return null;

  const canEditStatus = canEdit || isAdmin;
  const initialShippedAt = order.shippedAt ? new Date(order.shippedAt).toISOString().split('T')[0] : "";

  const hasChanges =
    pendingStatus !== order.status ||
    pendingLogisticsStatus !== (order.logisticsStatus || "Preparando") ||
    pendingShippedAt !== initialShippedAt;

  const handleSaveStatus = async () => {
    if (!hasChanges) return;

    setIsUpdating(true);
    try {
      const payload: any = {
        status: pendingStatus,
        logisticsStatus: pendingLogisticsStatus,
        shippedAt: pendingShippedAt || null
      };

      const response = await fetch(`/api/admin/orders/${order.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        setShowSuccess(true);
        setIsSaved(true);
        window.location.reload();
      } else {
        alert("Error al actualizar el estado");
      }
    } catch (error) {
      console.error("Error updating status:", error);
      alert("Error de conexión");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleClose = () => {
    onClose();
  };

  const statusGlowMap: any = {
    "PAID": "bg-green-500/20 shadow-[0_0_20px_-5px_rgba(34,197,94,0.3)]",
    "Atendiendo": "bg-blue-500/20 shadow-[0_0_20px_-5px_rgba(59,130,246,0.3)]",
    "En Proceso": "bg-yellow-500/20 shadow-[0_0_20px_-5px_rgba(234,179,8,0.3)]",
    "Finalizado": "bg-pink-500/20 shadow-[0_0_20px_-5px_rgba(236,72,153,0.3)]",
    "Surtiendo Pedido": "bg-yellow-500/20 shadow-[0_0_20px_-5px_rgba(234,179,8,0.3)]",
    "En Reparto": "bg-blue-500/20 shadow-[0_0_20px_-5px_rgba(59,130,246,0.3)]",
    "Pedido Enviado": "bg-pink-500/20 shadow-[0_0_20px_-5px_rgba(236,72,153,0.3)]",
  };

  const currentGlow = variant === 'sales' ? statusGlowMap[pendingStatus] : statusGlowMap[pendingLogisticsStatus];

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 md:p-6 animate-in fade-in duration-300">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-primary/40 backdrop-blur-sm"
        onClick={handleClose}
      ></div>

      {/* Modal Content */}
      <div className="relative bg-white w-full max-w-2xl rounded-[2rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-300 border border-outline-variant">

        {/* Header Section */}
        <div className="bg-primary p-8 text-white">
          <div className="flex justify-between items-start">
            <div>
              <p className="font-label text-[10px] font-bold uppercase tracking-[0.3em] text-white/50 mb-1">Folio del Pedido</p>
              <h3 className="font-headline text-3xl font-bold tracking-tight uppercase">#{order.id.slice(-8).toUpperCase()}</h3>
            </div>
            <button
              onClick={handleClose}
              className="w-10 h-10 flex items-center justify-center bg-white/10 hover:bg-white/20 transition-all"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          <div className="mt-6 flex flex-wrap gap-4">
            {/* Estatus Comercial */}
            <div className={`px-4 py-2 rounded-xl flex flex-col min-w-[140px] border border-white/20 transition-all ${statusGlowMap[pendingStatus] || 'bg-white/10'}`}>
              <p className="font-label text-[8px] font-bold uppercase tracking-widest text-white/50">Estatus Comercial</p>
              {canEditStatus ? (
                <select
                  value={pendingStatus}
                  onChange={(e) => setPendingStatus(e.target.value)}
                  disabled={isUpdating}
                  className="bg-transparent text-[10px] font-bold uppercase tracking-[0.1em] outline-none cursor-pointer border-none p-0 focus:ring-0 appearance-none w-full"
                >
                  <option value="PAID" className="text-primary font-bold">Pagado</option>
                  <option value="Atendiendo" className="text-primary font-bold">Atendiendo</option>
                  <option value="En Proceso" className="text-primary font-bold">En Proceso</option>
                  <option value="Finalizado" className="text-primary font-bold">Finalizado</option>
                </select>
              ) : (
                <p className="font-label text-[10px] font-bold uppercase tracking-[0.1em]">{pendingStatus === "PAID" ? "Pagado" : pendingStatus}</p>
              )}
            </div>

            {/* Estatus Logístico */}
            <div className={`px-4 py-2 rounded-xl flex flex-col min-w-[140px] border border-white/20 transition-all ${statusGlowMap[pendingLogisticsStatus] || 'bg-white/10'}`}>
              <p className="font-label text-[8px] font-bold uppercase tracking-widest text-white/50">Estatus Logístico</p>
              {canEditStatus ? (
                <select
                  value={pendingLogisticsStatus}
                  onChange={(e) => setPendingLogisticsStatus(e.target.value)}
                  disabled={isUpdating}
                  className="bg-transparent text-[10px] font-bold uppercase tracking-[0.1em] outline-none cursor-pointer border-none p-0 focus:ring-0 appearance-none w-full"
                >
                  <option value="Preparando" className="text-primary font-bold">Preparando</option>
                  <option value="Surtiendo Pedido" className="text-primary font-bold">Surtiendo Pedido</option>
                  <option value="En Reparto" className="text-primary font-bold">En Reparto</option>
                  <option value="Pedido Enviado" className="text-primary font-bold">Pedido Enviado</option>
                </select>
              ) : (
                <p className="font-label text-[10px] font-bold uppercase tracking-[0.1em]">{pendingLogisticsStatus}</p>
              )}
            </div>

            {/* Fecha de Envío */}
            <div className={`px-4 py-2 bg-white/10 rounded-xl border border-white/10 transition-all ${pendingShippedAt ? 'bg-primary-container border-white/30' : ''}`}>
              <p className="font-label text-[8px] font-bold uppercase tracking-widest text-white/50">Fecha de Envío</p>
              {canEditStatus ? (
                <input
                  type="date"
                  value={pendingShippedAt}
                  onChange={(e) => setPendingShippedAt(e.target.value)}
                  className="bg-transparent text-[10px] font-bold uppercase tracking-[0.1em] outline-none cursor-pointer border-none p-0 focus:ring-0 w-full text-white"
                />
              ) : (
                <p className="font-label text-[10px] font-bold uppercase tracking-[0.1em] text-white">{pendingShippedAt || "PENDIENTE"}</p>
              )}
            </div>

            {showSuccess && (
              <div className="bg-green-500/20 px-4 py-2 rounded-xl flex items-center gap-2 border border-green-500/30 animate-in slide-in-from-top-2 duration-300 ml-auto">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                <p className="font-label text-[8px] font-bold uppercase tracking-widest text-green-400">Actualizado</p>
              </div>
            )}
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-8 md:p-10 space-y-10 custom-scrollbar bg-surface">

          {/* Client & Shipping Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {/* Info del Cliente */}
            <div className="space-y-4">
              <h4 className="flex items-center gap-2 font-label text-[10px] font-bold text-primary uppercase tracking-[0.2em] mb-4">
                <span className="w-1.5 h-1.5 bg-primary rounded-full"></span>
                Datos de Contacto
              </h4>
              <div className="space-y-3">
                <div>
                  <p className="font-label text-[8px] font-bold text-on-surface-variant uppercase tracking-widest">Nombre del Cliente</p>
                  <p className="text-sm font-bold text-primary">{order.customerName || order.user?.name || "Invitado"}</p>
                </div>
                <div>
                  <p className="font-label text-[8px] font-bold text-on-surface-variant uppercase tracking-widest">Email de Contacto</p>
                  <p className="text-sm font-bold text-primary">{order.customerEmail || order.user?.email}</p>
                </div>
                <div>
                  <p className="font-label text-[8px] font-bold text-on-surface-variant uppercase tracking-widest">Teléfono</p>
                  <p className="text-sm font-bold text-primary">{order.customerPhone || order.user?.phone || "—"}</p>
                </div>
              </div>
            </div>

            {/* Info de Envío */}
            <div className="space-y-4">
              <h4 className="flex items-center gap-2 font-label text-[10px] font-bold text-primary uppercase tracking-[0.2em] mb-4">
                <span className="w-1.5 h-1.5 bg-primary-container rounded-full"></span>
                Dirección de Envío
              </h4>
              <div className="space-y-3">
                <div>
                  <p className="font-label text-[8px] font-bold text-on-surface-variant uppercase tracking-widest">Domicilio Completo</p>
                  <p className="text-sm font-bold text-primary leading-relaxed">{order.shippingAddress || "No especificado"}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="font-label text-[8px] font-bold text-on-surface-variant uppercase tracking-widest">Estado/Ciudad</p>
                    <p className="text-sm font-bold text-primary">{order.shippingState || order.shippingCity || "—"}</p>
                  </div>
                  <div>
                    <p className="font-label text-[8px] font-bold text-on-surface-variant uppercase tracking-widest">Código Postal</p>
                    <p className="text-sm font-bold text-primary">{order.shippingZip || "—"}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Items Summary Table */}
          <div className="space-y-6">
            <h4 className="font-label text-[10px] font-bold text-primary uppercase tracking-[0.2em]">Resumen de Artículos</h4>
            <div className="bg-white rounded-2xl overflow-hidden border border-outline-variant shadow-sm">
              <table className="w-full text-left">
                <thead className="border-b border-outline-variant bg-surface">
                  <tr className="font-label text-[8px] font-bold text-on-surface-variant uppercase tracking-widest">
                    <th className="p-4">Producto</th>
                    <th className="p-4 text-center">Cant</th>
                    <th className="p-4 text-right">Precio</th>
                  </tr>
                </thead>
                <tbody className="font-label text-[10px] font-bold">
                  {order.items.map((item: any) => (
                    <tr key={item.id} className="border-b border-surface last:border-0">
                      <td className="p-4 text-primary">{item.product.name}</td>
                      <td className="p-4 text-center text-on-surface-variant">{item.quantity}</td>
                      <td className="p-4 text-right text-primary font-bold">${item.price.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="bg-surface-container p-4 flex justify-between items-center px-6">
                <span className="font-label text-[10px] font-bold text-primary uppercase tracking-widest">Total del Pedido</span>
                <span className="font-headline text-xl font-bold text-primary tracking-tight">${order.total.toLocaleString()}</span>
              </div>
            </div>
          </div>

        </div>

        {/* Footer Action */}
        <div className="p-8 border-t border-outline-variant bg-white flex justify-end gap-3">
          <button
            onClick={handleClose}
            className="px-8 py-4 font-label font-bold uppercase tracking-widest text-[9px] text-on-surface-variant hover:text-primary transition-all border border-outline-variant hover:bg-surface"
          >
            Cerrar
          </button>
          {canEditStatus && (
            <button
              onClick={handleSaveStatus}
              disabled={isUpdating || !hasChanges}
              className={`px-10 py-4 font-label font-bold uppercase tracking-widest text-[9px] shadow-lg transition-all active:scale-95 flex items-center gap-2 ${hasChanges
                  ? 'bg-primary-container text-white hover:bg-primary shadow-primary-container/20'
                  : 'bg-surface text-outline-variant cursor-not-allowed border border-outline-variant'
                }`}
            >
              {isUpdating ? (
                <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : null}
              {hasChanges ? 'Guardar Cambios' : 'Sin cambios'}
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
