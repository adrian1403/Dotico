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
    <div className="flex flex-wrap gap-4 items-center mb-0 bg-white p-6 rounded-3xl border border-outline-variant shadow-sm relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-3xl opacity-50 group-hover:scale-150 transition-all duration-1000"></div>
      
      <div className="flex items-center gap-3 mr-4 relative">
        <div className="p-3 bg-primary border border-primary rounded-xl text-white shadow-lg shadow-primary/20">
          <span className="material-symbols-outlined text-base">download</span>
        </div>
        <div>
           <p className="font-headline text-[10px] font-bold text-primary uppercase tracking-tight">Exportar Reportes</p>
           <p className="font-label text-[8px] font-bold text-on-surface-variant uppercase tracking-widest">Descargar datos operativos</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 relative">
          <button 
            onClick={() => handleExportSales('excel')}
            className="px-6 py-3 bg-surface text-primary rounded-xl font-label text-[9px] font-bold uppercase tracking-widest hover:bg-green-600 hover:text-white transition-all shadow-sm border border-outline-variant hover:border-green-700 active:scale-95"
          >
            Ventas (XLSX)
          </button>
          <button 
            onClick={() => handleExportSales('pdf')}
            className="px-6 py-3 bg-surface text-primary rounded-xl font-label text-[9px] font-bold uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all shadow-sm border border-outline-variant hover:border-red-700 active:scale-95"
          >
            Ventas (PDF)
          </button>
          
          <div className="w-px h-8 bg-outline-variant mx-1 self-center"></div>
          
          <button 
            onClick={() => handleExportMetrics('excel')}
            className="px-6 py-3 bg-surface text-primary rounded-xl font-label text-[9px] font-bold uppercase tracking-widest hover:bg-primary hover:text-white transition-all shadow-sm border border-outline-variant hover:border-primary active:scale-95"
          >
            Rendimiento (XLSX)
          </button>
          <button 
            onClick={() => handleExportMetrics('pdf')}
            className="px-6 py-3 bg-surface text-primary rounded-xl font-label text-[9px] font-bold uppercase tracking-widest hover:bg-primary hover:text-white transition-all shadow-sm border border-outline-variant hover:border-primary active:scale-95"
          >
            Métricas (PDF)
          </button>
      </div>
    </div>
  );
}
