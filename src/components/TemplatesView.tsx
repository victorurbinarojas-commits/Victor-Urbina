import React, {useState} from 'react';
import {
  Check,
  Copy,
  Download,
  Lock,
  Printer,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {GrantTemplate, SubscriptionState} from '../types';
import {IllustratedFrame} from './IllustratedFrame';

interface TemplatesViewProps {
  templates: GrantTemplate[];
  drafts: Record<string, Record<string, string>>;
  subscription: SubscriptionState;
  onUpdateField: (templateId: string, fieldId: string, value: string) => void;
  onResetTemplate: (templateId: string) => void;
  onRequestUpgrade: () => void;
}

export const TemplatesView: React.FC<TemplatesViewProps> = ({
  templates,
  drafts,
  subscription,
  onUpdateField,
  onResetTemplate,
  onRequestUpgrade,
}) => {
  const [activeTemplateId, setActiveTemplateId] = useState<string>(templates[0].id);
  const [copiedNotice, setCopiedNotice] = useState(false);

  const activeTemplate = templates.find((t) => t.id === activeTemplateId) || templates[0];
  const isProUser = subscription.tier !== 'free';
  const isLocked = activeTemplate.tier === 'pro' && !isProUser;

  const getFieldValue = (templateId: string, fieldId: string, defaultValue: string) => {
    return drafts[templateId]?.[fieldId] ?? defaultValue;
  };

  const buildPlainText = () => {
    const lines = [
      `FONDO CLARO — ${activeTemplate.title.toUpperCase()}`,
      activeTemplate.subtitle,
      '------------------------------------------------------------',
      '',
    ];
    for (const field of activeTemplate.fields) {
      const val = getFieldValue(activeTemplate.id, field.id, field.defaultValue);
      lines.push(`${field.label}`);
      lines.push(val.trim() || '[Sin completar]');
      lines.push('');
    }
    return lines.join('\n');
  };

  const handleCopy = async () => {
    if (isLocked) {
      onRequestUpgrade();
      return;
    }
    try {
      await navigator.clipboard.writeText(buildPlainText());
      setCopiedNotice(true);
      setTimeout(() => setCopiedNotice(false), 2000);
    } catch {
      // Clipboard blocked in restricted iframe fallback
    }
  };

  const handleDownloadTxt = () => {
    if (isLocked) {
      onRequestUpgrade();
      return;
    }
    const blob = new Blob([buildPlainText()], {type: 'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fondo-claro-${activeTemplate.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Header Plate */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 bg-[#FFFDF8] border border-[#152C52]/12 rounded-2xl p-6 sm:p-7 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <p className="text-xs text-[#647896] font-medium">
              Capítulo 02 · Redacción de proyecto
            </p>
            <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#152C52]">
              Plantillas editables para fondos chilenos
            </h1>
            <p className="text-sm text-[#3C5275] max-w-2xl leading-relaxed">
              Escribe directamente sobre las hojas rayadas de tu cuaderno con contador de caracteres
              compatible con la plataforma oficial y consejos concretos de evaluación. Tus
              borradores se guardan automáticamente sin conexión.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#465B7A]">
            <span>{templates.length} formatos disponibles</span>
            <span aria-hidden="true">·</span>
            <span>Autoguardado local</span>
            <span aria-hidden="true">·</span>
            <span>Exportación a texto plano e impresión</span>
          </div>
        </div>
        <div className="lg:col-span-4">
          <IllustratedFrame
            src="/src/assets/images/illus_templates_quill_1796311506045.jpg"
            alt="Ilustración en tinta azul de pluma fuente sobre hoja rayada y bocetos teatrales"
            className="h-full min-h-[180px] rounded-2xl"
          />
        </div>
      </div>

      {/* Two-Page Notebook Spread: Index Left + Ruled Page Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Page: Template Index */}
        <aside className="lg:col-span-4 bg-[#FFFDF8] border border-[#152C52]/12 rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="px-2 pb-2 border-b border-[#152C52]/10 flex items-center justify-between">
            <h2 className="font-serif-display text-lg font-semibold text-[#152C52]">
              Índice de plantillas
            </h2>
            <span className="text-xs text-[#647896] font-mono-ledger">
              {isProUser ? '7/7 activas' : '2 incluidas'}
            </span>
          </div>

          <div className="space-y-1.5">
            {templates.map((tpl, idx) => {
              const selected = tpl.id === activeTemplate.id;
              const locked = tpl.tier === 'pro' && !isProUser;
              const filledCount = tpl.fields.filter((f) =>
                (drafts[tpl.id]?.[f.id] ?? f.defaultValue).trim().length > 0,
              ).length;

              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setActiveTemplateId(tpl.id)}
                  className={`w-full min-h-[56px] text-left px-3.5 py-3 rounded-xl transition-colors flex items-start justify-between gap-3 cursor-pointer ${
                    selected
                      ? 'bg-[#152C52] text-[#FAF7F0]'
                      : 'bg-transparent hover:bg-[#F2ECE0]/70 text-[#152C52]'
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div
                      className={`text-[11px] font-medium ${
                        selected ? 'text-[#B9CCE6]' : 'text-[#647896]'
                      }`}
                    >
                      0{idx + 1} · {tpl.category}
                    </div>
                    <div className="text-sm font-semibold leading-snug">{tpl.title}</div>
                    <div
                      className={`text-xs font-mono-ledger ${
                        selected ? 'text-[#D6E1F0]' : 'text-[#647896]'
                      }`}
                    >
                      {filledCount}/{tpl.fields.length} secciones
                    </div>
                  </div>
                  {locked && (
                    <Lock
                      className={`w-4 h-4 mt-1 shrink-0 ${
                        selected ? 'text-[#FAF7F0]' : 'text-[#647896]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Page: Ruled Writing Sheet */}
        <section className="lg:col-span-8 bg-[#FFFDF8] border border-[#152C52]/14 rounded-2xl overflow-hidden">
          {/* Toolbar */}
          <div className="p-5 sm:p-6 border-b border-[#152C52]/12 bg-[#FAF7F0]/70 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs text-[#647896]">
                {activeTemplate.category} · ~{activeTemplate.estimatedMinutes} min estimados ·{' '}
                {activeTemplate.tier === 'free' ? 'Plantilla incluida' : 'Edición Gestión Cultural'}
              </div>
              <h2 className="font-serif-display text-xl sm:text-2xl font-semibold text-[#152C52]">
                {activeTemplate.title}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 no-print">
              <button
                type="button"
                onClick={handleCopy}
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#152C52]/20 bg-[#FFFDF8] text-[#152C52] text-xs font-semibold hover:bg-[#F2ECE0] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                {copiedNotice ? (
                  <>
                    <Check className="w-4 h-4 text-[#2A6558]" />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copiar
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleDownloadTxt}
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#152C52]/20 bg-[#FFFDF8] text-[#152C52] text-xs font-semibold hover:bg-[#F2ECE0] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Exportar .txt
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#152C52]/20 bg-[#FFFDF8] text-[#152C52] text-xs font-semibold hover:bg-[#F2ECE0] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Imprimir
              </button>
              {!isLocked && (
                <button
                  type="button"
                  onClick={() => onResetTemplate(activeTemplate.id)}
                  className="min-h-[44px] min-w-[44px] rounded-xl border border-[#152C52]/15 bg-[#FFFDF8] text-[#647896] hover:text-[#9E3B33] flex items-center justify-center cursor-pointer"
                  title="Limpiar borrador"
                  aria-label="Limpiar borrador"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Ruled Writing Area */}
          {isLocked ? (
            <div className="p-6 sm:p-10 space-y-6 notebook-ruled">
              <div className="bg-[#FFFDF8]/95 border border-[#152C52]/18 rounded-2xl p-6 sm:p-8 max-w-xl mx-auto space-y-4">
                <div className="flex items-center gap-2 text-xs font-medium text-[#214E8C]">
                  <Lock className="w-4 h-4" />
                  <span>Plantilla de Edición Gestión Cultural</span>
                </div>
                <h3 className="font-serif-display text-2xl font-semibold text-[#152C52]">
                  Desbloquea «{activeTemplate.title}»
                </h3>
                <p className="text-sm text-[#3C5275] leading-relaxed">
                  {activeTemplate.subtitle} Incluye {activeTemplate.fields.length} secciones
                  guiadas con criterios reales de admisibilidad y rúbrica de jurado en Chile:
                </p>
                <ul className="space-y-1.5 text-sm text-[#152C52] border-t border-[#152C52]/10 pt-3">
                  {activeTemplate.fields.map((f) => (
                    <li key={f.id}>· {f.label}</li>
                  ))}
                </ul>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={onRequestUpgrade}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#152C52] text-[#FAF7F0] text-sm font-semibold hover:bg-[#1E3D70] inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    Activar prueba gratuita de 7 días
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-6 sm:p-8 notebook-ruled notebook-margin-rule space-y-7">
              <p className="lg:pl-8 text-sm text-[#465B7A] italic">{activeTemplate.subtitle}</p>
              {activeTemplate.fields.map((field) => {
                const value = getFieldValue(activeTemplate.id, field.id, field.defaultValue);
                const overLimit = value.length > field.maxChars;
                return (
                  <div key={field.id} className="lg:pl-8 space-y-2">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <label
                        htmlFor={`${activeTemplate.id}-${field.id}`}
                        className="text-sm font-semibold text-[#152C52]"
                      >
                        {field.label}
                      </label>
                      <span
                        className={`font-mono-ledger text-xs ${
                          overLimit ? 'text-[#9E3B33] font-semibold' : 'text-[#647896]'
                        }`}
                      >
                        {value.length} / {field.maxChars} caracteres
                      </span>
                    </div>

                    <textarea
                      id={`${activeTemplate.id}-${field.id}`}
                      rows={field.rows}
                      value={value}
                      onChange={(e) =>
                        onUpdateField(activeTemplate.id, field.id, e.target.value)
                      }
                      placeholder={field.placeholder}
                      className="w-full p-3.5 rounded-xl border border-[#152C52]/18 bg-[#FFFDF8]/90 text-[15px] leading-[1.6] text-[#152C52] placeholder:text-[#647896]/70 focus:outline-none focus:border-[#214E8C]"
                    />

                    <p className="text-xs text-[#465B7A]">
                      <strong className="font-medium text-[#152C52]">Consejo de jurado: </strong>
                      {field.hint}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
