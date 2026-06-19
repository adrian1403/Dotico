import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";

export const dynamic = 'force-dynamic';
export const revalidate = 0;
import OrdersTable from "@/components/admin/OrdersTable";
import SalesAnalytics from "@/components/admin/SalesAnalytics";
import UserManager from "@/components/admin/UserManager";
import StaffManager from "@/components/admin/StaffManager";
import PaymentMethodList from "@/components/admin/PaymentMethodList";
import ExportSection from "@/components/admin/ExportSection";
import SliderManager from "@/components/admin/SliderManager";
import StoreSettingsManager from "@/components/admin/StoreSettingsManager";
import ContentPagesManager from "@/components/admin/ContentPagesManager";
import Logo from "@/components/ui/Logo";
import LogoutButton from "@/components/ui/LogoutButton";
import Link from "next/link";

export default async function AdminDashboard() {
  const session = await getSession();

  if (!session || (session.role !== "ADMIN" && session.role !== "STAFF" && session.role !== "LOGISTICS" && session.role !== "ALMACEN")) {
    redirect("/login");
  }

  const isAdmin = session.role === "ADMIN";
  const isStaff = session.role === "STAFF";
  const isLogistics = session.role === "LOGISTICS";
  const isAlmacen = session.role === "ALMACEN";
  const canEditOrders = isAdmin || isLogistics;
  const canEditProducts = isAdmin || isAlmacen;

  const orders = await prisma.order.findMany({
    include: {
      items: {
        include: {
          product: true,
        },
      },
      user: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  const products = await prisma.product.findMany({
    orderBy: {
      createdAt: 'desc',
    },
  });

  // Prepare data for the analytics component (last 12 months)
  const chartData = Array.from({ length: 12 }, (_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (11 - i));
    const monthName = d.toLocaleString('es-ES', { month: 'short' }).toUpperCase();

    const monthlyOrders = orders.filter(o => {
      const orderDate = new Date(o.createdAt);
      return orderDate.getMonth() === d.getMonth() && orderDate.getFullYear() === d.getFullYear();
    });

    return {
      month: monthName,
      revenue: monthlyOrders.reduce((acc, o) => acc + o.total, 0),
      orders: monthlyOrders.length
    };
  });

  return (
    <div className="min-h-screen bg-surface pb-24">
      {/* Header Section */}
      <div className="bg-primary text-white pt-20 pb-32 px-6 md:px-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          <div className="flex flex-col gap-4">
            <Logo variant="light" size="md" className="self-start" />
            <h1 className="font-headline text-4xl md:text-6xl font-bold tracking-tight leading-none">Panel de Control</h1>
            <p className="font-label text-on-primary-container font-bold uppercase tracking-[0.3em] text-[10px]">Administración Dotico Global v3.0</p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            {canEditProducts && (
              <Link
                href="/admin/productos/nuevo"
                className="bg-white text-primary px-10 py-5 font-label text-xs font-bold uppercase tracking-widest hover:bg-surface-container transition-all shadow-2xl shadow-black/10 active:scale-95"
              >
                + Nuevo Producto
              </Link>
            )}
            <Link
              href="/perfil"
              className="bg-white/10 text-white border border-white/20 px-6 py-4 font-label text-xs font-bold uppercase tracking-widest hover:bg-white/20 transition-all rounded-full shadow-lg shadow-black/10"
            >
              Mi Cuenta
            </Link>
            <LogoutButton className="bg-white text-primary px-6 py-4 font-label text-xs font-bold uppercase tracking-widest hover:bg-surface-container transition-all rounded-full shadow-lg shadow-black/10" />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 -mt-16 space-y-12">

        {/* Solo Admin ve Analítica Detallada y Gestión de Personal/Clientes/Pagos */}
        {isAdmin && (
          <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* ANÁLISIS DE VENTAS */}
            <div className="bg-white p-8 md:p-10 border border-outline-variant relative overflow-hidden shadow-xl shadow-primary/5">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-2xl opacity-50"></div>
              <h2 className="font-headline text-2xl font-bold text-primary tracking-tight mb-10 flex items-center gap-4">
                <span className="w-2 h-8 bg-primary rounded-full"></span>
                Análisis de Ventas
              </h2>
              <SalesAnalytics data={chartData} />
            </div>

            <div className="bg-white p-8 md:p-10 border border-outline-variant relative overflow-hidden shadow-xl shadow-primary/5">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-2xl opacity-50"></div>
              <h2 className="font-headline text-2xl font-bold text-primary tracking-tight mb-10 flex items-center gap-4">
                <span className="w-2 h-8 bg-primary rounded-full"></span>
                Gestión del Slider (Inicio)
              </h2>
              <SliderManager />
            </div>

            <div className="bg-white p-8 md:p-10 border border-outline-variant relative overflow-hidden shadow-xl shadow-primary/5">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-2xl opacity-50"></div>
              <h2 className="font-headline text-2xl font-bold text-primary tracking-tight mb-10 flex items-center gap-4">
                <span className="w-2 h-8 bg-primary rounded-full"></span>
                Enlaces a Tiendas Oficiales (Footer)
              </h2>
              <StoreSettingsManager />
            </div>

            <ContentPagesManager />

            {/* OPCIONES DE EXPORTACIÓN */}
            <ExportSection 
              salesData={orders} 
              metricsData={chartData} 
              isAdmin={isAdmin} 
            />

            {/* GESTIÓN DE PERSONAL Y CLIENTES */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div className="bg-white p-8 md:p-10 border border-outline-variant relative overflow-hidden shadow-xl shadow-primary/5">
                <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50 rounded-full -mr-16 -mt-16 blur-2xl opacity-50"></div>
                <h2 className="font-headline text-2xl font-bold text-primary tracking-tight mb-10 flex items-center gap-4">
                  <span className="w-2 h-8 bg-orange-500 rounded-full"></span>
                  Gestión de Personal
                </h2>
                <StaffManager isAdmin={isAdmin} />
              </div>
              <div className="bg-white p-8 md:p-10 border border-outline-variant relative overflow-hidden shadow-xl shadow-primary/5">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-2xl opacity-0"></div>
                <h2 className="font-headline text-2xl font-bold text-primary tracking-tight mb-10 flex items-center gap-4">
                  <span className="w-2 h-8 bg-primary rounded-full"></span>
                  Gestión de Clientes
                </h2>
                <UserManager />
              </div>
            </div>

            {/* MÉTODOS DE PAGO */}
            <div className="bg-white p-8 md:p-10 border border-outline-variant relative overflow-hidden shadow-xl shadow-primary/5">
              <div className="absolute top-0 right-0 w-32 h-32 bg-green-50 rounded-full -mr-16 -mt-16 blur-2xl opacity-50"></div>
              <h2 className="font-headline text-2xl font-bold text-primary tracking-tight mb-10 flex items-center gap-4">
                <span className="w-2 h-8 bg-green-500 rounded-full"></span>
                Métodos de Pago
              </h2>
              <PaymentMethodList />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-12">
          {/* ÚLTIMAS VENTAS (COMERCIAL) - Oculto para Almacén */}
          {!isAlmacen && (
            <div className="bg-white p-8 md:p-10 border border-outline-variant relative overflow-hidden shadow-xl shadow-primary/5">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-2xl opacity-50"></div>
            <h2 className="font-headline text-2xl font-bold text-primary tracking-tight mb-10 flex items-center gap-4">
              <span className="w-2 h-8 bg-primary rounded-full"></span>
              Últimas Ventas
            </h2>
            <OrdersTable
              orders={orders}
              isAdmin={isAdmin}
              isStaff={isStaff}
              canEdit={canEditOrders}
              variant="sales"
              showTotal={true}
            />
          </div>
          )}

          {/* PEDIDOS ENVIADOS (LOGÍSTICA) - Oculto para Almacén */}
          {!isAlmacen && (
            <div className="bg-white p-8 md:p-10 border border-outline-variant relative overflow-hidden shadow-xl shadow-primary/5">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full -mr-16 -mt-16 blur-2xl opacity-50"></div>
            <h2 className="font-headline text-2xl font-bold text-primary tracking-tight mb-10 flex items-center gap-4">
              <span className="w-2 h-8 bg-blue-600 rounded-full"></span>
              Pedidos Enviados
            </h2>
            <OrdersTable
              orders={orders.filter(o => o.status === "En Proceso" || ["Surtiendo Pedido", "En Reparto", "Pedido Enviado"].includes(o.logisticsStatus || ""))}
              isAdmin={isAdmin}
              isStaff={isStaff}
              canEdit={canEditOrders}
              variant="logistics"
              showTotal={false}
            />
          </div>
          )}

          {/* LISTA DE PRODUCTOS - Solo Admin, Staff y Almacén */}
          {(isAdmin || isStaff || isAlmacen) && (
            <div className="bg-white p-8 md:p-10 border border-outline-variant relative overflow-hidden shadow-xl shadow-primary/5">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-2xl opacity-50"></div>
              <h2 className="font-headline text-2xl font-bold text-primary tracking-tight mb-10 flex items-center gap-4">
                <span className="w-2 h-8 bg-primary rounded-full"></span>
                Catálogo de Productos
              </h2>
              {products.length === 0 ? (
                <div className="text-center py-12 bg-surface rounded-xl border border-dashed border-outline-variant">
                  <p className="text-on-surface-variant font-medium">No hay productos en la tienda.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-outline-variant text-[10px] uppercase tracking-[0.2em] font-bold text-on-surface-variant">
                        <th className="pb-5">Producto</th>
                        <th className="pb-5">Categoría</th>
                        <th className="pb-5">Precio</th>
                        <th className="pb-5">Stock</th>
                        <th className="pb-5 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm">
                      {products.map((product) => (
                        <tr key={product.id} className="border-b border-surface last:border-0 hover:bg-surface transition-colors">
                          <td className="py-5 font-bold text-primary">{product.name}</td>
                          <td className="py-5 text-on-surface-variant uppercase text-[10px] font-bold">{product.category || '—'}</td>
                          <td className="py-5 font-bold tracking-tight text-primary">${product.price.toLocaleString()}</td>
                          <td className="py-5 text-primary font-bold">{product.stock}</td>
                          <td className="py-5 text-right">
                            {canEditProducts ? (
                              <a href={`/admin/productos/${product.id}/editar`} className="bg-primary-container text-white px-5 py-3 font-label text-[9px] font-bold uppercase tracking-widest hover:bg-primary transition-all shadow-md">
                                Editar
                              </a>
                            ) : (
                              <span className="text-[8px] font-bold text-outline-variant uppercase tracking-widest">Solo Lectura</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
