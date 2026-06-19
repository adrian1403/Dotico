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
      <div className="text-center py-12 bg-surface rounded-xl border border-dashed border-outline-variant">
        <p className="text-on-surface-variant font-bold text-sm uppercase tracking-widest">Aún no hay registros en esta categoría.</p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-outline-variant text-[10px] uppercase tracking-[0.2em] font-bold text-on-surface-variant">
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
                "PAID": "bg-green-100 text-green-900 border-green-300",
                "Atendiendo": "bg-blue-100 text-blue-900 border-blue-300",
                "En Proceso": "bg-yellow-100 text-yellow-900 border-yellow-300",
                "Finalizado": "bg-pink-100 text-pink-900 border-pink-300",
                "Preparando": "bg-surface-variant text-primary border-outline-variant",
                "Surtiendo Pedido": "bg-yellow-100 text-yellow-900 border-yellow-300",
                "En Reparto": "bg-blue-100 text-blue-900 border-blue-300",
                "Pedido Enviado": "bg-pink-100 text-pink-900 border-pink-300",
              };

              const colorClasses = statusColors[currentStatus] || "bg-surface-variant text-primary border-outline-variant";

              return (
                <tr key={order.id} className="border-b border-surface last:border-0 hover:bg-surface transition-colors group">
                  <td className="py-5 font-bold text-primary tracking-tighter">#{order.id.slice(-7).toUpperCase()}</td>
                  <td className="py-5">
                    <div className="flex flex-col">
                      <span className="text-primary font-bold uppercase text-[10px] tracking-tight">{order.customerName || order.user?.name || "Invitado"}</span>
                      <span className="text-on-surface-variant text-[8px] font-bold tracking-widest">{order.customerEmail || order.user?.email || "N/A"}</span>
                    </div>
                  </td>
                  <td className="py-5 text-on-surface-variant text-[10px] font-bold tracking-widest">{new Date(order.createdAt).toLocaleDateString()}</td>
                  {variant === 'logistics' && (
                    <td className="py-5 text-primary text-[10px] font-bold uppercase tracking-widest italic">
                      {order.shippedAt ? new Date(order.shippedAt).toLocaleDateString() : "—"}
                    </td>
                  )}
                  {showTotal && <td className="py-5 text-center font-bold tracking-tight text-primary">${order.total.toLocaleString()}</td>}
                  <td className="py-5 text-right flex items-center justify-end gap-4 h-full mt-2">
                    <span className={`hidden md:inline-block ${colorClasses} px-3 py-1 rounded-full text-[8px] font-bold uppercase tracking-widest border transition-all shadow-sm`}>
                      {currentStatus === "PAID" ? "Pagado" : currentStatus}
                    </span>
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="bg-primary-container text-white px-5 py-2 font-label text-[9px] font-bold uppercase tracking-widest hover:bg-primary transition-all shadow-md active:scale-95"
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
