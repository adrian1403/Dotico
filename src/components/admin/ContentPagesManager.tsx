"use client";

import { useEffect, useState } from "react";

type FaqItem = { question: string; answer: string };

type PageKey = "faq_items" | "nosotros_content" | "privacy_policy";

type StatusMessage = { type: "success" | "error"; text: string } | null;

export default function ContentPagesManager() {
  const [activeTab, setActiveTab] = useState<"faq" | "nosotros" | "privacy">("faq");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<StatusMessage>(null);
  const [faqItems, setFaqItems] = useState<FaqItem[]>([]);
  const [faqContent, setFaqContent] = useState("");
  const [nosotrosContent, setNosotrosContent] = useState("");
  const [privacyContent, setPrivacyContent] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [faqProcessedContent, setFaqProcessedContent] = useState("");

  useEffect(() => {
    fetchPageSettings();
  }, []);

  const fetchPageSettings = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/settings");
      const data = await res.json();
      if (!data.error) {
        try {
          const parsedFaqItems = data.faq_items ? JSON.parse(data.faq_items) : [];
          if (Array.isArray(parsedFaqItems)) {
            setFaqItems(parsedFaqItems);
          } else {
            setFaqItems([]);
          }
        } catch (err) {
          setFaqItems([]);
        }
        setNosotrosContent(data.nosotros_content || "");
        setPrivacyContent(data.privacy_policy || "");
        setFaqContent(data.faq_content || "");
      }
    } catch (err) {
      console.error("Error fetching page content settings:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setStatusMessage(null);

    const payload: Record<string, string> = {};
    if (activeTab === "faq") {
      payload.faq_items = JSON.stringify(faqItems.filter((item) => item.question || item.answer));
      if (faqContent) {
        payload.faq_content = faqContent;
      }
    }
    if (activeTab === "nosotros") {
      // Save as HTML to preserve formatting
      payload.nosotros_content = nosotrosContent;
    }
    if (activeTab === "privacy") {
      // Save as HTML to preserve formatting
      payload.privacy_policy = privacyContent;
    }

    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.status === "success") {
        setStatusMessage({ type: "success", text: "Guardado correctamente. Los cambios ya están activos en el sitio." });
      } else {
        setStatusMessage({ type: "error", text: data.error || "Ocurrió un error al guardar." });
      }
    } catch (err) {
      console.error("Error saving page settings:", err);
      setStatusMessage({ type: "error", text: "Error de conexión. Intenta de nuevo." });
    } finally {
      setSaving(false);
      setTimeout(() => setStatusMessage(null), 5000);
    }
  };

  const updateFaqItem = (index: number, field: keyof FaqItem, value: string) => {
    setFaqItems((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
  };

  const addFaqItem = () => {
    setFaqItems((prev) => [...prev, { question: "", answer: "" }]);
  };

  const removeFaqItem = (index: number) => {
    setFaqItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setStatusMessage(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("pageType", activeTab);

      const res = await fetch("/api/admin/process-document", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (res.ok && data.status === "success") {
        if (activeTab === "nosotros") {
          setNosotrosContent(data.content);
        } else if (activeTab === "privacy") {
          setPrivacyContent(data.content);
        } else if (activeTab === "faq") {
          setFaqProcessedContent(data.content);
          setFaqContent(data.content);
        }
        setStatusMessage({ type: "success", text: "Documento procesado correctamente. Revisa el contenido y guarda los cambios." });
        setShowPreview(true);
      } else {
        setStatusMessage({ type: "error", text: data.error || "Error al procesar el documento." });
      }
    } catch (err) {
      console.error("Error uploading document:", err);
      setStatusMessage({ type: "error", text: "Error al subir el documento." });
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const activeTitle = activeTab === "faq" ? "FAQ" : activeTab === "nosotros" ? "Nosotros" : "Aviso de Privacidad";

  return (
    <div className="bg-white p-8 rounded-3xl border border-outline-variant shadow-xl shadow-primary/5">
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-6 mb-8">
        <div>
          <p className="font-label text-[10px] uppercase tracking-[0.3em] text-on-surface-variant font-bold mb-2">Contenido público</p>
          <h2 className="font-headline text-2xl md:text-3xl font-bold text-primary">Gestión de páginas de información</h2>
          <p className="text-sm text-on-surface-variant mt-2 max-w-2xl">
            Administra el contenido de FAQ, Nosotros y Aviso de Privacidad para que los usuarios vean la información correcta.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setActiveTab("faq")}
            className={`px-5 py-3 rounded-full text-sm font-bold uppercase tracking-[0.2em] transition-all ${
              activeTab === "faq" ? "bg-primary text-white" : "bg-surface-container text-on-surface hover:bg-surface"
            }`}
          >
            FAQ
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("nosotros")}
            className={`px-5 py-3 rounded-full text-sm font-bold uppercase tracking-[0.2em] transition-all ${
              activeTab === "nosotros" ? "bg-primary text-white" : "bg-surface-container text-on-surface hover:bg-surface"
            }`}
          >
            Nosotros
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("privacy")}
            className={`px-5 py-3 rounded-full text-sm font-bold uppercase tracking-[0.2em] transition-all ${
              activeTab === "privacy" ? "bg-primary text-white" : "bg-surface-container text-on-surface hover:bg-surface"
            }`}
          >
            Aviso de Privacidad
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className={`p-4 rounded-2xl border mb-6 ${statusMessage.type === "success" ? "bg-green-50 border-green-200 text-green-800" : "bg-red-50 border-red-200 text-red-800"}`}>
          {statusMessage.text}
        </div>
      )}

      {loading ? (
        <div className="py-16 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="space-y-8">
          {activeTab === "faq" ? (
            <div className="space-y-6">
              <div className="flex flex-col gap-4">
                <p className="font-label text-[10px] uppercase tracking-[0.3em] text-on-surface-variant font-bold">Cargar documento (WORD o PDF)</p>
                <label className="flex items-center justify-center gap-2 px-6 py-4 border-2 border-dashed border-primary rounded-2xl cursor-pointer hover:bg-primary/5 transition-all">
                  <span className="material-symbols-outlined text-primary">upload_file</span>
                  <span className="text-sm font-semibold text-primary">
                    {uploading ? "Procesando..." : "Haz clic para subir WORD o PDF"}
                  </span>
                  <input
                    type="file"
                    accept=".docx,.pdf"
                    onChange={handleFileUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                </label>
                <p className="text-xs text-on-surface-variant">
                  Formatos soportados: Word (.docx), PDF. Se respetarán títulos, colores y formatos.
                </p>
              </div>

              {faqProcessedContent && (
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setShowPreview(!showPreview)}
                      className="px-5 py-3 rounded-full text-sm font-bold uppercase tracking-[0.2em] border border-primary text-primary hover:bg-primary/10 transition-all"
                    >
                      {showPreview ? "Ocultar preview" : "Ver preview"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFaqProcessedContent("");
                        setFaqContent("");
                      }}
                      className="px-5 py-3 rounded-full text-sm font-bold uppercase tracking-[0.2em] border border-red-500 text-red-500 hover:bg-red-50 transition-all"
                    >
                      Limpiar
                    </button>
                  </div>

                  {showPreview && (
                    <div className="rounded-3xl border border-outline-variant p-6 bg-surface-container max-h-96 overflow-y-auto">
                      <p className="font-label text-[10px] uppercase tracking-[0.3em] text-on-surface-variant font-bold mb-4">Preview del documento procesado:</p>
                      <p className="text-xs text-yellow-700 bg-yellow-50 p-3 rounded-lg mb-4">Este contenido se guardará cuando hagas clic en "Guardar cambios"</p>
                      <div className="prose prose-sm max-w-none text-on-surface [&_h1]:text-lg [&_h1]:font-bold [&_h2]:text-base [&_h2]:font-bold [&_p]:my-2 [&_strong]:font-bold [&_em]:italic [&_u]:underline">
                        <div dangerouslySetInnerHTML={{ __html: faqProcessedContent }} />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {faqItems.length === 0 && !faqProcessedContent && (
                <div className="rounded-3xl border border-dashed border-outline-variant/40 bg-surface p-8 text-center text-on-surface-variant">
                  No hay elementos FAQ guardados. Carga un documento o añade preguntas manualmente.
                </div>
              )}
              {faqItems.map((item, index) => (
                <div key={index} className="space-y-4 rounded-3xl border border-outline-variant p-6 bg-surface-container">
                  <div className="flex flex-col gap-2">
                    <label className="font-label text-[10px] uppercase tracking-[0.3em] text-on-surface-variant font-bold">Pregunta</label>
                    <input
                      type="text"
                      value={item.question}
                      onChange={(e) => updateFaqItem(index, "question", e.target.value)}
                      placeholder="Escribe la pregunta"
                      className="w-full rounded-2xl border border-outline-variant px-4 py-3 bg-white text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="font-label text-[10px] uppercase tracking-[0.3em] text-on-surface-variant font-bold">Respuesta</label>
                    <textarea
                      value={item.answer}
                      onChange={(e) => updateFaqItem(index, "answer", e.target.value)}
                      placeholder="Escribe la respuesta"
                      rows={4}
                      className="w-full rounded-2xl border border-outline-variant px-4 py-3 bg-white text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => removeFaqItem(index)}
                      className="text-red-700 text-xs uppercase tracking-[0.2em] font-bold hover:text-red-900"
                    >
                      Eliminar pregunta
                    </button>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={addFaqItem}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-primary text-primary font-semibold uppercase tracking-[0.2em] hover:bg-primary/10 transition-all"
              >
                <span className="material-symbols-outlined">add</span>
                Agregar pregunta
              </button>
            </div>
          ) : activeTab === "nosotros" ? (
            <div className="space-y-6">
              <div className="flex flex-col gap-4">
                <p className="font-label text-[10px] uppercase tracking-[0.3em] text-on-surface-variant font-bold">Cargar documento (WORD o PDF)</p>
                <label className="flex items-center justify-center gap-2 px-6 py-4 border-2 border-dashed border-primary rounded-2xl cursor-pointer hover:bg-primary/5 transition-all">
                  <span className="material-symbols-outlined text-primary">upload_file</span>
                  <span className="text-sm font-semibold text-primary">
                    {uploading ? "Procesando..." : "Haz clic para subir WORD o PDF"}
                  </span>
                  <input
                    type="file"
                    accept=".docx,.pdf"
                    onChange={handleFileUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                </label>
                <p className="text-xs text-on-surface-variant">
                  Formatos soportados: Word (.docx), PDF. Se respetarán títulos, colores y formatos.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowPreview(!showPreview)}
                  className="px-5 py-3 rounded-full text-sm font-bold uppercase tracking-[0.2em] border border-primary text-primary hover:bg-primary/10 transition-all"
                >
                  {showPreview ? "Editar" : "Preview"}
                </button>
              </div>

              {showPreview ? (
                <div className="rounded-3xl border border-outline-variant p-6 bg-surface-container max-h-96 overflow-y-auto">
                  <div className="prose prose-sm max-w-none text-on-surface">
                    <div dangerouslySetInnerHTML={{ __html: nosotrosContent }} />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <label className="font-label text-[10px] uppercase tracking-[0.3em] text-on-surface-variant font-bold">Contenido de la página Nosotros</label>
                  <textarea
                    value={nosotrosContent}
                    onChange={(e) => setNosotrosContent(e.target.value)}
                    rows={12}
                    placeholder="Escribe aquí la información de tu empresa o pega contenido procesado de un documento."
                    className="w-full rounded-3xl border border-outline-variant bg-white px-5 py-4 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 font-mono"
                  />
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-col gap-4">
                <p className="font-label text-[10px] uppercase tracking-[0.3em] text-on-surface-variant font-bold">Cargar documento (WORD o PDF)</p>
                <label className="flex items-center justify-center gap-2 px-6 py-4 border-2 border-dashed border-primary rounded-2xl cursor-pointer hover:bg-primary/5 transition-all">
                  <span className="material-symbols-outlined text-primary">upload_file</span>
                  <span className="text-sm font-semibold text-primary">
                    {uploading ? "Procesando..." : "Haz clic para subir WORD o PDF"}
                  </span>
                  <input
                    type="file"
                    accept=".docx,.pdf"
                    onChange={handleFileUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                </label>
                <p className="text-xs text-on-surface-variant">
                  Formatos soportados: Word (.docx), PDF. Se respetarán títulos, colores y formatos.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowPreview(!showPreview)}
                  className="px-5 py-3 rounded-full text-sm font-bold uppercase tracking-[0.2em] border border-primary text-primary hover:bg-primary/10 transition-all"
                >
                  {showPreview ? "Editar" : "Preview"}
                </button>
              </div>

              {showPreview ? (
                <div className="rounded-3xl border border-outline-variant p-6 bg-surface-container max-h-96 overflow-y-auto">
                  <div className="prose prose-sm max-w-none text-on-surface">
                    <div dangerouslySetInnerHTML={{ __html: privacyContent }} />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <label className="font-label text-[10px] uppercase tracking-[0.3em] text-on-surface-variant font-bold">Contenido de Aviso de Privacidad</label>
                  <textarea
                    value={privacyContent}
                    onChange={(e) => setPrivacyContent(e.target.value)}
                    rows={12}
                    placeholder="Escribe aquí tu aviso de privacidad o pega contenido procesado de un documento."
                    className="w-full rounded-3xl border border-outline-variant bg-white px-5 py-4 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 font-mono"
                  />
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-3 bg-primary text-white px-8 py-4 rounded-full font-bold uppercase tracking-[0.2em] hover:bg-primary-container transition-all disabled:opacity-50"
            >
              {saving ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Guardando...
                </>
              ) : (
                "Guardar cambios"
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
