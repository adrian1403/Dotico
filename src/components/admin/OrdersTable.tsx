"use client";

import { useState } from "react";
import OrderDetailsModal from "./OrderDetailsModal";

interface OrdersTableProps {
  orders: any[];
  isAdmin?: boolean;
  isStaff?: boolean;
  variant?: 'sales' | 'logistics';
  showTotal?: boolean;
  canEdit?: boolean;
}

export default function OrdersTable({
  orders,
  isAdmin,
  isStaff,
  variant = 'sales',
  showTotal = true,
  canEdit = false
}: OrdersTableProps) {
  const [selectedOrder, setSelectedOrder] = useState<any>(null);

  if (orders.length === 0) {
    return (
      <div className="text-center py-12 bg-brand-50 rounded-xl border border-dashed border-brand-200">
        <p className="text-brand-500 font-bold text-sm uppercase tracking-widest">Aún no hay registros en esta categoría.</p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-brand-100 text-[10px] uppercase tracking-[0.2em] font-black text-brand-400">
              <th className="pb-5">ID Pedido</th>
              <th className="pb-5">Cliente</th>
              <th className="pb-5">Fecha</th>
              {showTotal && <th className="pb-5 text-center">Total</th>}
              {variant === 'logistics' && <th className="pb-5">Fecha Envío</th>}
              <th className="pb-5 text-right">{variant === 'logistics' ? 'Estatus Logístico' : 'Estado'}</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {orders.map((order: any) => {
              const currentStatus = variant === 'sales' ? order.status : (order.logisticsStatus || "Preparando");

              const statusColors: any = {
                "PAID": "bg-green-100 text-green-700 border-green-200",
                "Atendiendo": "bg-blue-100 text-blue-700 border-blue-200",
                "En Proceso": "bg-yellow-100 text-yellow-700 border-yellow-200",
                "Finalizado": "bg-pink-100 text-pink-700 border-pink-200",
                "Preparando": "bg-brand-100 text-brand-700 border-brand-200",
                "Surtiendo Pedido": "bg-yellow-100 text-yellow-700 border-yellow-200",
                "En Reparto": "bg-blue-100 text-blue-700 border-blue-200",
                "Pedido Enviado": "bg-pink-100 text-pink-700 border-pink-200",
              };

              const colorClasses = statusColors[currentStatus] || "bg-brand-50 text-brand-900 border-brand-100";

              return (
                <tr key={order.id} className="border-b border-brand-50 last:border-0 hover:bg-brand-50 transition-colors group">
                  <td className="py-5 font-black text-brand-900 tracking-tighter">#{order.id.slice(-6).toUpperCase()}</td>
                  <td className="py-5">
                    <div className="flex flex-col">
                      <span className="text-brand-900 font-black uppercase text-[10px] tracking-tight">{order.customerName || order.user?.name || "Invitado"}</span>
                      <span className="text-brand-400 text-[8px] font-bold tracking-widest">{order.customerEmail || order.user?.email || "N/A"}</span>
                    </div>
                  </td>
                  <td className="py-5 text-brand-400 text-[10px] font-bold tracking-widest">{new Date(order.createdAt).toLocaleDateString()}</td>
                  {variant === 'logistics' && (
                    <td className="py-5 text-brand-900 text-[10px] font-black uppercase tracking-widest italic">
                      {order.shippedAt ? new Date(order.shippedAt).toLocaleDateString() : "—"}
                    </td>
                  )}
                  {showTotal && <td className="py-5 text-center font-black italic tracking-tight text-brand-900">${order.total.toLocaleString()}</td>}
                  <td className="py-5 text-right flex items-center justify-end gap-4 h-full mt-2">
                    <span className={`hidden md:inline-block ${colorClasses} px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border transition-all`}>
                      {currentStatus === "PAID" ? "Pagado" : currentStatus}
                    </span>
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="bg-blue-600 text-white px-5 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 active:scale-95"
                    >
                      Ver Pedido
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {selectedOrder && (
        <OrderDetailsModal
          order={selectedOrder}
          isAdmin={isAdmin}
          isStaff={isStaff}
          canEdit={canEdit}
          variant={variant}
          onClose={() => setSelectedOrder(null)}
        />
      )}
    </>
  );
}
