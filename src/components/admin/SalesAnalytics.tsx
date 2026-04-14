"use client";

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
  // Calculate some quick stats from the data
  const totalRevenue = data.reduce((acc, item) => acc + item.revenue, 0);
  const totalOrders = data.reduce((acc, item) => acc + item.orders, 0);
  const averageTicket = totalOrders > 0 ? (totalRevenue / totalOrders).toFixed(2) : 0;

  return (
    <div className="space-y-8">
      {/* Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Revenue Area Chart */}
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-brand-100">
          <div className="mb-6">
            <h3 className="text-xl font-black text-brand-900 uppercase tracking-tight">Ingresos Mensuales</h3>
            <p className="text-[10px] font-bold text-brand-400 uppercase tracking-widest mt-1">Tendencia de los últimos 12 meses</p>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00397c" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#00397c" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis 
                  dataKey="month" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#00397c" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorRev)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Orders Bar Chart */}
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-brand-100">
          <div className="mb-6">
            <h3 className="text-xl font-black text-brand-900 uppercase tracking-tight">Volumen de Pedidos</h3>
            <p className="text-[10px] font-bold text-brand-400 uppercase tracking-widest mt-1">Cantidad de ventas concretadas</p>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis 
                  dataKey="month" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }}
                />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
                />
                <Bar dataKey="orders" fill="#00397c" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Historical Table Section */}
      <div className="bg-[#00397c] text-white p-8 md:p-10 rounded-[2.5rem] shadow-xl overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
          <div>
            <h3 className="text-2xl font-black uppercase tracking-tighter italic">Histórico de Ventas</h3>
            <p className="text-[10px] font-bold text-white/40 uppercase tracking-[0.3em] mt-2">Métricas de rendimiento mensual</p>
          </div>
          <div className="flex gap-4 md:gap-8">
            <div className="text-center">
              <p className="text-[8px] font-black uppercase tracking-widest text-white/40 mb-1">Ticket Promedio</p>
              <p className="text-xl font-black italic">${averageTicket}</p>
            </div>
            <div className="text-center">
              <p className="text-[8px] font-black uppercase tracking-widest text-white/40 mb-1">Total Periodo</p>
              <p className="text-xl font-black italic">${totalRevenue.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/10 text-[10px] uppercase tracking-[0.2em] font-black text-white/40">
                <th className="pb-4">Periodo</th>
                <th className="pb-4">Ingresos</th>
                <th className="pb-4">Pedidos</th>
                <th className="pb-4 text-right">Rendimiento</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {data.map((item, idx) => (
                <tr key={idx} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors group">
                  <td className="py-5 font-black uppercase tracking-tight">{item.month}</td>
                  <td className="py-5 font-bold italic">${item.revenue.toLocaleString()}</td>
                  <td className="py-5 opacity-60 font-medium">{item.orders} órdenes</td>
                  <td className="py-5 text-right">
                    <span className="inline-block px-3 py-1 bg-white/10 rounded-full text-[9px] font-black uppercase tracking-widest">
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
