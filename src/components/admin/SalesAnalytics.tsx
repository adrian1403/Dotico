"use client";

import { useState, useEffect } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend, Cell
} from 'recharts';

interface MonthlyData {
  month: string;
  revenue: number;
  orders: number;
}

interface SalesAnalyticsProps {
  data: MonthlyData[];
}

export default function SalesAnalytics({ data }: SalesAnalyticsProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Calculate some quick stats from the data
  const totalRevenue = data.reduce((acc, item) => acc + item.revenue, 0);
  const totalOrders = data.reduce((acc, item) => acc + item.orders, 0);
  const averageTicket = totalOrders > 0 ? (totalRevenue / totalOrders).toFixed(2) : 0;

  return (
    <div className="space-y-8">
      {/* Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Revenue Area Chart */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-outline-variant">
          <div className="mb-6">
            <h3 className="font-headline text-xl font-bold text-primary tracking-tight">Ingresos Mensuales</h3>
            <p className="font-label text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mt-1">Tendencia de los últimos 12 meses</p>
          </div>
          <div className="h-[300px] w-full flex items-center justify-center">
            {isMounted ? (
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-outline-variant)" opacity={0.3} />
                  <XAxis 
                    dataKey="month" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fontWeight: 700, fill: 'var(--color-on-surface-variant)' }}
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fontWeight: 700, fill: 'var(--color-on-surface-variant)' }}
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px', backgroundColor: 'var(--color-surface)' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="var(--color-primary)" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorRev)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-on-surface-variant/40 font-bold text-xs uppercase tracking-widest animate-pulse">
                Cargando datos...
              </div>
            )}
          </div>
        </div>

        {/* Orders Bar Chart */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-outline-variant">
          <div className="mb-6">
            <h3 className="font-headline text-xl font-bold text-primary tracking-tight">Volumen de Pedidos</h3>
            <p className="font-label text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mt-1">Cantidad de ventas concretadas</p>
          </div>
          <div className="h-[300px] w-full flex items-center justify-center">
            {isMounted ? (
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-outline-variant)" opacity={0.3} />
                  <XAxis 
                    dataKey="month" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fontWeight: 700, fill: 'var(--color-on-surface-variant)' }}
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fontWeight: 700, fill: 'var(--color-on-surface-variant)' }}
                  />
                  <Tooltip 
                    cursor={{ fill: 'var(--color-surface-container)' }}
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px', backgroundColor: 'var(--color-surface)' }}
                  />
                  <Bar dataKey="orders" fill="var(--color-primary)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-on-surface-variant/40 font-bold text-xs uppercase tracking-widest animate-pulse">
                Cargando datos...
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Historical Table Section */}
      <div className="bg-primary text-white p-8 md:p-10 rounded-3xl shadow-xl overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
          <div>
            <h3 className="font-headline text-2xl font-bold uppercase tracking-tight">Histórico de Ventas</h3>
            <p className="font-label text-[10px] font-bold text-white/50 uppercase tracking-[0.3em] mt-2">Métricas de rendimiento mensual</p>
          </div>
          <div className="flex gap-4 md:gap-8">
            <div className="text-center">
              <p className="font-label text-[8px] font-bold uppercase tracking-widest text-white/50 mb-1">Ticket Promedio</p>
              <p className="text-xl font-bold italic tracking-tight">${averageTicket}</p>
            </div>
            <div className="text-center">
              <p className="font-label text-[8px] font-bold uppercase tracking-widest text-white/50 mb-1">Total Periodo</p>
              <p className="text-xl font-bold italic tracking-tight">${totalRevenue.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/10 text-[10px] uppercase tracking-[0.2em] font-bold text-white/40">
                <th className="pb-4">Periodo</th>
                <th className="pb-4">Ingresos</th>
                <th className="pb-4">Pedidos</th>
                <th className="pb-4 text-right">Rendimiento</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {data.map((item, idx) => (
                <tr key={idx} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors group">
                  <td className="py-5 font-bold uppercase tracking-tight">{item.month}</td>
                  <td className="py-5 font-bold italic">${item.revenue.toLocaleString()}</td>
                  <td className="py-5 opacity-60 font-medium">{item.orders} órdenes</td>
                  <td className="py-5 text-right">
                    <span className="inline-block px-3 py-1 bg-white/10 rounded-full text-[9px] font-bold uppercase tracking-widest">
                      {item.revenue > 0 ? "Activo" : "Sin Datos"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
