import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import CardManager from "@/components/ui/CardManager";
import LogoutButton from "@/components/ui/LogoutButton";
import DeleteAccountButton from "@/components/ui/DeleteAccountButton";

export default async function CustomerPortal() {
  const session = await getSession();
  if (!session) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.id },
    include: { orders: { include: { items: { include: { product: true } } } } },
  });

  if (!user) redirect("/login");

  return (
    <div className="min-h-screen bg-brand-50 py-12 px-6">
      <div className="container mx-auto space-y-8">
        <header className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-brand-100">
          <div>
            <h1 className="text-3xl font-bold text-brand-900 tracking-tight">Hola, {user.name || "Usuario"}! 👋</h1>
            <p className="text-brand-500 mt-1">Bienvenido a tu portal de cliente de Dotico.</p>
          </div>
          <LogoutButton />
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="col-span-1 md:col-span-2 space-y-8">
            <section className="bg-white p-8 rounded-2xl shadow-sm border border-brand-100">
              <h2 className="text-xl font-semibold text-brand-900 mb-6">Mis Pedidos</h2>
              {user.orders.length === 0 ? (
                <div className="text-center py-12 bg-brand-50 rounded-xl border border-dashed border-brand-200">
                  <p className="text-brand-500">Aún no tienes pedidos.</p>
                  <a href="/" className="inline-block mt-4 bg-brand-900 text-white px-6 py-2 rounded-full text-sm font-medium hover:bg-brand-800 transition-colors">
                    Explorar Tienda
                  </a>
                </div>
              ) : (
                <div className="space-y-4">
                  {user.orders.map((order: any) => (
                    <div key={order.id} className="group flex flex-col md:flex-row justify-between items-start md:items-center p-6 border border-brand-100 rounded-[2rem] hover:bg-brand-50 transition-all gap-4">
                      <div>
                        <p className="text-[10px] font-black text-brand-400 uppercase tracking-widest mb-1">Folio: #{order.id.slice(-6).toUpperCase()}</p>
                        <p className="font-bold text-brand-900 text-lg">{order.items.length} {order.items.length === 1 ? 'artículo' : 'artículos'}</p>
                        <p className="text-[10px] font-bold text-brand-400 uppercase">{new Date(order.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div className="flex flex-col md:items-end gap-2 w-full md:w-auto">
                        <p className="text-xl font-black text-brand-900 italic tracking-tighter">${order.total.toLocaleString()}</p>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          {/* Estatus Comercial (Pago) */}
                          <span className={`px-4 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border transition-all ${order.status === "PAID" ? "bg-green-100 text-green-700 border-green-200 shadow-sm" :
                              order.status === "Finalizado" ? "bg-pink-100 text-pink-700 border-pink-200 shadow-sm" : "bg-brand-50 text-brand-400 border-brand-100"
                            }`}>
                            {order.status === "PAID" ? "Pagado" : order.status}
                          </span>

                          {/* Estatus Logístico */}
                          <span className={`px-4 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border transition-all ${order.logisticsStatus === "Surtiendo Pedido" ? "bg-yellow-100 text-yellow-700 border-yellow-200" :
                              order.logisticsStatus === "En Reparto" ? "bg-blue-100 text-blue-700 border-blue-200" :
                                order.logisticsStatus === "Pedido Enviado" ? "bg-pink-100 text-pink-700 border-pink-200" : "bg-blue-50 text-blue-400 border-blue-100"
                            }`}>
                            {order.logisticsStatus || "Preparando"}
                          </span>
                        </div>
                        {order.shippedAt && (
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[8px] font-black text-blue-500 uppercase tracking-widest italic">🚀 Fecha de Envío:</span>
                            <span className="text-[10px] font-bold text-brand-900 uppercase">
                              {new Date(order.shippedAt).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          <div className="col-span-1 space-y-8">
            <section className="bg-white p-8 rounded-2xl shadow-sm border border-brand-100">
              <h2 className="text-xl font-semibold text-brand-900 mb-6">Mi Información</h2>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-brand-500">Nombre</p>
                  <p className="font-medium text-brand-900">{user.name}</p>
                </div>
                <div>
                  <p className="text-sm text-brand-500">Correo Electrónico</p>
                  <p className="font-medium text-brand-900">{user.email}</p>
                </div>
                {user.role !== 'CUSTOMER' && (
                  <div>
                    <p className="text-sm text-brand-500">Rol de Acceso</p>
                    <p className="font-medium text-brand-900 capitalize">{user.role.toLowerCase()}</p>
                  </div>
                )}
              </div>
              <DeleteAccountButton />
            </section>

            <section className="bg-white p-8 rounded-2xl shadow-sm border border-brand-100">
              <h2 className="text-xl font-semibold text-brand-900 mb-6 uppercase tracking-tight">Métodos de Pago</h2>
              <CardManager />
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
