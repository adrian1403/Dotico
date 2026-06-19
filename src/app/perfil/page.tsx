import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import CardManager from "@/components/ui/CardManager";
import LogoutButton from "@/components/ui/LogoutButton";
import DeleteAccountButton from "@/components/ui/DeleteAccountButton";
import Link from "next/link";

export default async function CustomerPortal() {
  const session = await getSession();
  if (!session) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.id },
    include: { orders: { include: { items: { include: { product: true } } } } },
  });

  if (!user) redirect("/login");

  return (
    <div className="min-h-screen bg-surface py-20 px-6">
      <div className="max-w-7xl mx-auto space-y-12">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 bg-white p-10 rounded-3xl border border-outline-variant shadow-xl shadow-primary/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-2xl opacity-50 group-hover:scale-150 transition-all duration-1000"></div>
          <div className="relative">
            <h1 className="font-headline text-4xl font-bold text-primary tracking-tight">Hola, {user.name || "Usuario"}! 👋</h1>
            <p className="font-label text-on-surface-variant font-medium mt-1">Bienvenido a tu portal de cliente de Dotico.</p>
          </div>
          <div className="flex flex-wrap gap-4 relative">
            {user.role !== 'CUSTOMER' && (
              <Link
                href="/admin/dashboard"
                className="bg-primary text-white px-8 py-4 rounded-xl font-label text-[10px] font-bold uppercase tracking-widest hover:bg-primary-container transition-all shadow-lg shadow-primary/20 active:scale-95"
              >
                Panel Administrativo
              </Link>
            )}
            <LogoutButton />
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-12">
            <section className="bg-white p-10 rounded-3xl border border-outline-variant shadow-sm">
              <h2 className="font-headline text-2xl font-bold text-primary mb-10 flex items-center gap-4">
                <span className="w-2 h-8 bg-primary rounded-full"></span>
                Mis Pedidos
              </h2>
              {user.orders.length === 0 ? (
                <div className="text-center py-20 bg-surface rounded-3xl border border-dashed border-outline-variant">
                  <p className="text-on-surface-variant font-medium">Aún no tienes pedidos registrados.</p>
                  <Link href="/productos" className="inline-block mt-6 bg-primary text-white px-10 py-4 rounded-xl font-label text-[10px] font-bold uppercase tracking-widest hover:bg-primary-container transition-all shadow-lg shadow-primary/20">
                    Explorar Catálogo
                  </Link>
                </div>
              ) : (
                <div className="space-y-6">
                  {user.orders.map((order: any) => (
                    <div key={order.id} className="group flex flex-col md:flex-row justify-between items-start md:items-center p-8 border border-surface rounded-3xl hover:bg-surface transition-all gap-6">
                      <div>
                        <p className="font-label text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-1">Folio: #{order.id.slice(-7).toUpperCase()}</p>
                        <p className="font-bold text-primary text-xl tracking-tight">{order.items.length} {order.items.length === 1 ? 'artículo' : 'artículos'}</p>
                        <p className="font-label text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mt-1 opacity-70">{new Date(order.createdAt).toLocaleDateString(undefined, { day: '2-digit', month: 'long', year: 'numeric' })}</p>
                      </div>
                      <div className="flex flex-col md:items-end gap-3 w-full md:w-auto">
                        <p className="text-2xl font-bold text-primary tracking-tighter">${order.total.toLocaleString()}</p>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`px-4 py-1.5 rounded-full text-[9px] font-bold uppercase tracking-widest border transition-all ${order.status === "PAID" ? "bg-green-100 text-green-900 border-green-300" :
                            order.status === "Finalizado" ? "bg-pink-100 text-pink-900 border-pink-300" : "bg-surface-variant text-primary border-outline-variant"
                            }`}>
                            {order.status === "PAID" ? "Pagado" : order.status}
                          </span>

                          <span className={`px-4 py-1.5 rounded-full text-[9px] font-bold uppercase tracking-widest border transition-all ${order.logisticsStatus === "Surtiendo Pedido" ? "bg-yellow-100 text-yellow-900 border-yellow-300" :
                            order.logisticsStatus === "En Reparto" ? "bg-blue-100 text-blue-900 border-blue-300" :
                              order.logisticsStatus === "Pedido Enviado" ? "bg-pink-100 text-pink-900 border-pink-300" : "bg-surface-variant text-primary border-outline-variant"
                            }`}>
                            {order.logisticsStatus || "Preparando"}
                          </span>
                        </div>
                        {order.shippedAt && (
                          <div className="flex items-center gap-2 mt-1">
                            <span className="font-label text-[9px] font-bold text-blue-600 uppercase tracking-widest italic opacity-70">Enviado el:</span>
                            <span className="font-label text-[10px] font-bold text-primary uppercase tracking-widest">
                              {new Date(order.shippedAt).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })}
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

          <div className="space-y-12">
            <section className="bg-white p-10 rounded-3xl border border-outline-variant shadow-sm">
              <h2 className="font-headline text-xl font-bold text-primary mb-8 uppercase tracking-tight">Mi Información</h2>
              <div className="space-y-6">
                <div>
                  <p className="font-label text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-1">Nombre Completo</p>
                  <p className="font-bold text-primary text-lg tracking-tight">{user.name}</p>
                </div>
                <div>
                  <p className="font-label text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-1">Correo Electrónico</p>
                  <p className="font-bold text-primary text-lg tracking-tight">{user.email}</p>
                </div>
                {user.role !== 'CUSTOMER' && (
                  <div>
                    <p className="font-label text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-1">Nivel de Acceso</p>
                    <span className="inline-block px-3 py-1 bg-primary/10 text-primary rounded-lg font-bold text-[10px] uppercase tracking-widest border border-primary/20">
                      {user.role}
                    </span>
                  </div>
                )}
              </div>
              <div className="mt-10 pt-10 border-t border-outline-variant">
                <DeleteAccountButton />
              </div>
            </section>

            <section className="bg-white p-10 rounded-3xl border border-outline-variant shadow-sm">
              <h2 className="font-headline text-xl font-bold text-primary mb-8 uppercase tracking-tight">Métodos de Pago</h2>
              <CardManager />
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
