"use client";

import { useState, useEffect } from "react";

export default function StoreSettingsManager() {
  const [mercadoLibreUrl, setMercadoLibreUrl] = useState("https://www.mercadolibre.com.mx");
  const [amazonStoreUrl, setAmazonStoreUrl] = useState("https://www.amazon.com.mx");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/admin/settings");
      const data = await res.json();
      if (!data.error) {
        setMercadoLibreUrl(data.mercado_libre_url);
        setAmazonStoreUrl(data.amazon_store_url);
      }
    } catch (err) {
      console.error("Error fetching store settings:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mercado_libre_url: mercadoLibreUrl,
          amazon_store_url: amazonStoreUrl,
        }),
      });

      const data = await res.json();
      if (res.ok && data.status === "success") {
        setStatusMessage({
          type: "success",
          text: "Configuración de enlaces guardada correctamente. Los cambios ya están activos.",
        });
        // Clear message after 4 seconds
        setTimeout(() => setStatusMessage(null), 4000);
      } else {
        setStatusMessage({
          type: "error",
          text: data.error || "Ocurrió un error al guardar la configuración.",
        });
      }
    } catch (err) {
      console.error("Error saving store settings:", err);
      setStatusMessage({
        type: "error",
        text: "Error de conexión con el servidor. Intente nuevamente.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
        <div>
          <p className="font-label text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mt-1">
            Configura los enlaces a tus canales de venta oficiales
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-8 max-w-2xl">
          {statusMessage && (
            <div
              className={`p-4 rounded-xl border font-body text-xs flex items-start gap-3 animate-in fade-in duration-300 ${
                statusMessage.type === "success"
                  ? "bg-green-50 border-green-200 text-green-800"
                  : "bg-red-50 border-red-200 text-red-800"
              }`}
            >
              <span className="material-symbols-outlined text-sm mt-0.5">
                {statusMessage.type === "success" ? "check_circle" : "error"}
              </span>
              <span>{statusMessage.text}</span>
            </div>
          )}

          <div className="space-y-6 bg-surface-container/20 p-6 rounded-2xl border border-outline-variant/30">
            {/* Mercado Libre Field */}
            <div className="space-y-2">
              <label htmlFor="mercado-libre" className="font-label text-[10px] font-bold text-on-surface-variant uppercase tracking-widest flex items-center gap-2">
                <span className="material-symbols-outlined text-base text-primary">shopping_basket</span>
                Enlace a Mercado Libre Oficial
              </label>
              <input
                id="mercado-libre"
                type="url"
                required
                placeholder="https://www.mercadolibre.com.mx/pagina-oficial"
                value={mercadoLibreUrl}
                onChange={(e) => setMercadoLibreUrl(e.target.value)}
                className="w-full bg-surface-container border border-outline-variant rounded-2xl p-4 font-body text-xs text-primary focus:ring-4 focus:ring-primary/5 focus:outline-none transition-all placeholder:text-on-surface-variant/40"
              />
              <p className="text-[10px] text-on-surface-variant/70 italic px-1">
                La URL del sitio oficial o tienda dentro de Mercado Libre donde los usuarios pueden comprar tus productos.
              </p>
            </div>

            <hr className="border-outline-variant/20" />

            {/* Amazon Store Field */}
            <div className="space-y-2">
              <label htmlFor="amazon-store" className="font-label text-[10px] font-bold text-on-surface-variant uppercase tracking-widest flex items-center gap-2">
                <span className="material-symbols-outlined text-base text-primary">storefront</span>
                Enlace a Amazon Store Oficial
              </label>
              <input
                id="amazon-store"
                type="url"
                required
                placeholder="https://www.amazon.com.mx/stores/page"
                value={amazonStoreUrl}
                onChange={(e) => setAmazonStoreUrl(e.target.value)}
                className="w-full bg-surface-container border border-outline-variant rounded-2xl p-4 font-body text-xs text-primary focus:ring-4 focus:ring-primary/5 focus:outline-none transition-all placeholder:text-on-surface-variant/40"
              />
              <p className="text-[10px] text-on-surface-variant/70 italic px-1">
                La URL de tu tienda oficial de Amazon o del listado de tus productos en el portal.
              </p>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="bg-primary text-white font-label text-[10px] font-bold uppercase tracking-widest px-10 py-5 hover:bg-primary-container transition-all active:scale-95 flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-primary/10"
            >
              {saving ? (
                <>
                  <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Guardando...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-sm">save</span>
                  Guardar Configuración
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
