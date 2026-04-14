"use client";

import { exportToExcel, exportToPDF } from "@/lib/exportUtils";

interface ExportSectionProps {
  salesData: any[]; // Raw orders from Prisma
  metricsData: any[]; // Monthly chart data
  isAdmin: boolean;
}

export default function ExportSection({ salesData, metricsData, isAdmin }: ExportSectionProps) {
  
  const handleExportSales = (format: 'pdf' | 'excel') => {
    // Format data for professional reports
    const formattedSales = salesData.map((order) => ({
      ID_PEDIDO: `#${order.id.slice(-6).toUpperCase()}`,
      CLIENTE: order.customerName || order.user?.name || 'Invitado',
      EMAIL: order.customerEmail || order.user?.email || 'N/A',
      TELÉFONO: order.customerPhone || order.user?.phone || '—',
      DIRECCIÓN: order.shippingAddress || 'N/A',
      ESTADO: order.shippingState || '—',
      FECHA: new Date(order.createdAt).toLocaleDateString(),
      TOTAL: `$${order.total.toLocaleString()}`,
      "ESTATUS DEL PROCESO": order.status,
    }));

    if (format === 'excel') {
      exportToExcel(formattedSales, "Reporte_Ventas_Dotico");
    } else {
      exportToPDF(formattedSales, "Historial de Ventas - Dotico", "Reporte_Ventas_Dotico");
    }
  };

  const handleExportMetrics = (format: 'pdf' | 'excel') => {
    // Format monthly data
    const formattedMetrics = metricsData.map((item) => ({
      MES: item.month,
      INGRESOS_TOTALES: `$${item.revenue.toLocaleString()}`,
      NUM_PEDIDOS: item.orders,
    }));

    if (format === 'excel') {
      exportToExcel(formattedMetrics, "RendimientoMensual_Dotico");
    } else {
      exportToPDF(formattedMetrics, "Rendimiento Mensual - Dotico", "RendimientoMensual_Dotico");
    }
  };

  if (!isAdmin) return null;

  return (
    <div className="flex flex-wrap gap-4 items-center mb-0 bg-white p-4 rounded-3xl border border-brand-100 shadow-sm relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-32 h-32 bg-brand-50 rounded-full -mr-16 -mt-16 blur-3xl opacity-50 group-hover:scale-150 transition-all duration-1000"></div>
      
      <div className="flex items-center gap-2 mr-4 relative">
        <div className="p-2 bg-brand-900 border border-brand-800 rounded-xl text-white">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <div>
           <p className="text-[10px] font-black text-brand-900 uppercase tracking-tighter italic">Exportar Reportes</p>
           <p className="text-[8px] font-bold text-brand-400 uppercase tracking-widest">Descargar datos operativos</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 relative">
          <button 
            onClick={() => handleExportSales('excel')}
            className="px-4 py-2.5 bg-brand-50 text-brand-900 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-green-500 hover:text-white transition-all shadow-sm border border-brand-100 hover:border-green-600 active:scale-95"
          >
            Ventas (XLSX)
          </button>
          <button 
            onClick={() => handleExportSales('pdf')}
            className="px-4 py-2.5 bg-brand-50 text-brand-900 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all shadow-sm border border-brand-100 hover:border-red-600 active:scale-95"
          >
            Ventas (PDF)
          </button>
          <div className="w-px h-8 bg-brand-50 mx-1 self-center"></div>
          <button 
            onClick={() => handleExportMetrics('excel')}
            className="px-4 py-2.5 bg-brand-900 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-brand-950 transition-all shadow-lg shadow-brand-900/10 active:scale-95 border border-brand-900"
          >
            Métricas de Rendimiento (XLSX)
          </button>
          <button 
            onClick={() => handleExportMetrics('pdf')}
            className="px-4 py-2.5 bg-brand-50 text-brand-900 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-brand-900 hover:text-white transition-all shadow-sm border border-brand-100 hover:border-brand-900 active:scale-95"
          >
            Métricas (PDF)
          </button>
      </div>
    </div>
  );
}
