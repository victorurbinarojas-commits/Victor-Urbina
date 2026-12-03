import React from 'react';
import {
  ArrowRight,
  Bookmark,
  Calendar,
  Calculator,
  CheckCircle2,
  FileText,
  Sparkles,
} from 'lucide-react';
import {
  AppTab,
  CulturalGrant,
  CustomMilestone,
  GrantTemplate,
  ProjectBudget,
  SubscriptionState,
} from '../types';
import {computeBudgetItemTotal, formatCLP} from '../data/chileanGrants';
import {IllustratedFrame} from './IllustratedFrame';

interface NotebookOverviewProps {
  grants: CulturalGrant[];
  bookmarkedGrantIds: string[];
  milestones: CustomMilestone[];
  templates: GrantTemplate[];
  templateDrafts: Record<string, Record<string, string>>;
  activeBudget: ProjectBudget;
  subscription: SubscriptionState;
  onNavigate: (tab: AppTab) => void;
  onToggleMilestone: (id: string) => void;
}

const formatShortDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  return `${d} ${months[(m || 1) - 1]} ${y}`;
};

export const NotebookOverview: React.FC<NotebookOverviewProps> = ({
  grants,
  bookmarkedGrantIds,
  milestones,
  templates,
  templateDrafts,
  activeBudget,
  subscription,
  onNavigate,
  onToggleMilestone,
}) => {
  const openCount = grants.filter(
    (g) => g.status === 'Abierta' || g.status === 'Cierre próximo',
  ).length;

  const urgentGrant =
    grants.find((g) => g.status === 'Cierre próximo') ||
    grants.find((g) => g.status === 'Abierta') ||
    grants[0];

  const completedTemplatesCount = templates.filter((tpl) => {
    const draft = templateDrafts[tpl.id];
    if (!draft) return false;
    return Object.values(draft).some((v) => v.trim().length > 10);
  }).length;

  const requestedTotal = activeBudget.items
    .filter((item) => item.source === 'Fondo Solicitado')
    .reduce(
      (sum, item) => sum + computeBudgetItemTotal(item, activeBudget.retentionRate).grossTotal,
      0,
    );

  const upcomingMilestones = [...milestones]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 4);

  return (
    <div className="space-y-10">
      {/* Hero Split — Notebook Cover & Editorial Lead */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        <div className="lg:col-span-6 bg-[#FFFDF8] border border-[#152C52]/14 rounded-2xl p-6 sm:p-8 lg:p-10 flex flex-col justify-between notebook-margin-rule">
          <div className="pl-0 lg:pl-8 space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#465B7A] font-medium">
              <span>Cuaderno de postulación</span>
              <span aria-hidden="true">·</span>
              <span>Chile 2026–2027</span>
              <span aria-hidden="true">·</span>
              <span>
                {subscription.tier === 'free'
                  ? 'Cuaderno Inicial'
                  : subscription.tier === 'creator'
                    ? 'Acceso Creador'
                    : 'Edición Gestión Cultural'}
              </span>
            </div>

            <h1 className="font-serif-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold leading-[1.12] tracking-tight text-[#152C52] [text-wrap:balance]">
              Tu cuaderno claro para postular a fondos culturales en Chile
            </h1>

            <p className="text-[15px] sm:text-base leading-relaxed text-[#3C5275] max-w-xl">
              Organiza convocatorias del Ministerio de las Culturas, redacta tus formularios con
              plantillas guiadas y cuadra presupuestos en CLP con cálculo automático de boletas de
              honorarios, disponible en iPhone, iPad y Android.
            </p>
          </div>

          <div className="pl-0 lg:pl-8 pt-6 mt-6 border-t border-[#152C52]/10 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('calendario')}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#152C52] text-[#FAF7F0] text-sm font-semibold hover:bg-[#1E3D70] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Calendar className="w-4 h-4" />
              Abrir calendario 2027
            </button>
            <button
              type="button"
              onClick={() => onNavigate('presupuestos')}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#152C52]/20 bg-[#FAF7F0] text-[#152C52] text-sm font-medium hover:bg-[#F2ECE0] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Cuadrar presupuesto
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <IllustratedFrame
            src="/src/assets/images/hero_notebook_cover_1796311505865.jpg"
            alt="Ilustración en azul tinta sobre papel algodón de un cuaderno abierto con teatro, guitarra, libro, cine y la cordillera de los Andes"
            className="h-full min-h-[240px] lg:min-h-[380px] rounded-2xl"
            imgClassName="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* 4-Column Summary Strip below hero */}
      <section
        aria-label="Resumen del cuaderno"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <button
          type="button"
          onClick={() => onNavigate('calendario')}
          className="text-left bg-[#FFFDF8] border border-[#152C52]/12 rounded-2xl p-4 sm:p-5 hover:border-[#152C52]/30 transition-colors cursor-pointer"
        >
          <p className="text-xs text-[#647896]">Convocatorias vigentes</p>
          <p className="mt-1.5 font-serif-display text-2xl sm:text-3xl font-semibold text-[#152C52] font-mono-ledger">
            {openCount}
          </p>
          <p className="mt-1 text-xs text-[#2A6558] font-medium">En curso y próximas</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('calendario')}
          className="text-left bg-[#FFFDF8] border border-[#152C52]/12 rounded-2xl p-4 sm:p-5 hover:border-[#152C52]/30 transition-colors cursor-pointer"
        >
          <p className="text-xs text-[#647896]">Fondos guardados</p>
          <p className="mt-1.5 font-serif-display text-2xl sm:text-3xl font-semibold text-[#152C52] font-mono-ledger">
            {bookmarkedGrantIds.length}
          </p>
          <p className="mt-1 text-xs text-[#465B7A]">Marcados con recordatorio</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('plantillas')}
          className="text-left bg-[#FFFDF8] border border-[#152C52]/12 rounded-2xl p-4 sm:p-5 hover:border-[#152C52]/30 transition-colors cursor-pointer"
        >
          <p className="text-xs text-[#647896]">Plantillas iniciadas</p>
          <p className="mt-1.5 font-serif-display text-2xl sm:text-3xl font-semibold text-[#152C52] font-mono-ledger">
            {completedTemplatesCount} / {templates.length}
          </p>
          <p className="mt-1 text-xs text-[#465B7A]">Borradores en tu cuaderno</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('presupuestos')}
          className="text-left bg-[#FFFDF8] border border-[#152C52]/12 rounded-2xl p-4 sm:p-5 hover:border-[#152C52]/30 transition-colors cursor-pointer"
        >
          <p className="text-xs text-[#647896]">Presupuesto activo</p>
          <p className="mt-1.5 font-mono-ledger text-xl sm:text-2xl font-medium text-[#152C52] truncate">
            {formatCLP(requestedTotal)}
          </p>
          <p className="mt-1 text-xs text-[#465B7A] truncate">{activeBudget.name}</p>
        </button>
      </section>

      {/* Three Illustrated Chapters */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-4 border-b border-[#152C52]/12 pb-3">
          <h2 className="font-serif-display text-2xl font-semibold text-[#152C52]">
            Capítulos del cuaderno
          </h2>
          <span className="text-xs text-[#647896]">Calendario · Plantillas · Presupuestos</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Chapter 1: Calendar */}
          <article className="bg-[#FFFDF8] border border-[#152C52]/12 rounded-2xl overflow-hidden flex flex-col">
            <IllustratedFrame
              src="/src/assets/images/illus_calendar_compass_1796311505736.jpg"
              alt="Ilustración en tinta azul de agenda abierta, brújula y hojas botánicas chilenas"
              className="aspect-[4/3] border-0 border-b border-[#152C52]/10"
            />
            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="text-xs text-[#647896]">
                  01 · Calendario de convocatorias
                </div>
                <h3 className="font-serif-display text-xl font-semibold text-[#152C52]">
                  Fechas MINCAP, regionales e internacionales
                </h3>
                <p className="text-sm text-[#3C5275] leading-relaxed">
                  Próximo cierre destacado: <strong className="font-semibold text-[#152C52]">{urgentGrant.title}</strong> ({formatShortDate(urgentGrant.closeDate)}).
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('calendario')}
                className="min-h-[44px] w-full px-4 py-2 rounded-xl border border-[#152C52]/20 bg-[#FAF7F0] text-[#152C52] text-sm font-medium hover:bg-[#F2ECE0] transition-colors inline-flex items-center justify-between cursor-pointer"
              >
                <span>Ver fechas y recordatorios</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </article>

          {/* Chapter 2: Templates */}
          <article className="bg-[#FFFDF8] border border-[#152C52]/12 rounded-2xl overflow-hidden flex flex-col">
            <IllustratedFrame
              src="/src/assets/images/illus_templates_quill_1796311506045.jpg"
              alt="Ilustración en tinta azul de pluma estilográfica sobre hoja rayada y planos escénicos"
              className="aspect-[4/3] border-0 border-b border-[#152C52]/10"
            />
            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="text-xs text-[#647896]">
                  02 · Plantillas guiadas
                </div>
                <h3 className="font-serif-display text-xl font-semibold text-[#152C52]">
                  Redacción con límites de caracteres reales
                </h3>
                <p className="text-sm text-[#3C5275] leading-relaxed">
                  Desde Resumen Ejecutivo hasta Cartas de Compromiso y Planes de Mediación con
                  consejos de evaluación.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('plantillas')}
                className="min-h-[44px] w-full px-4 py-2 rounded-xl border border-[#152C52]/20 bg-[#FAF7F0] text-[#152C52] text-sm font-medium hover:bg-[#F2ECE0] transition-colors inline-flex items-center justify-between cursor-pointer"
              >
                <span>Redactar en plantillas</span>
                <FileText className="w-4 h-4" />
              </button>
            </div>
          </article>

          {/* Chapter 3: Budgets */}
          <article className="bg-[#FFFDF8] border border-[#152C52]/12 rounded-2xl overflow-hidden flex flex-col">
            <IllustratedFrame
              src="/src/assets/images/illus_budget_abacus_1796311507230.jpg"
              alt="Ilustración en tinta azul de balanza clásica, libro contable, tintero y monedas"
              className="aspect-[4/3] border-0 border-b border-[#152C52]/10"
            />
            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="text-xs text-[#647896]">
                  03 · Presupuestos en CLP
                </div>
                <h3 className="font-serif-display text-xl font-semibold text-[#152C52]">
                  Honorarios SII, cofinanciamiento y topes
                </h3>
                <p className="text-sm text-[#3C5275] leading-relaxed">
                  Calcula retención de boletas (15,25% en 2026), separa aporte valorado y exporta
                  tu planilla en CSV.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('presupuestos')}
                className="min-h-[44px] w-full px-4 py-2 rounded-xl border border-[#152C52]/20 bg-[#FAF7F0] text-[#152C52] text-sm font-medium hover:bg-[#F2ECE0] transition-colors inline-flex items-center justify-between cursor-pointer"
              >
                <span>Abrir libro de presupuesto</span>
                <Calculator className="w-4 h-4" />
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* Bottom Two-Page Spread: Personal Milestones + Subscription Card */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-[#FFFDF8] border border-[#152C52]/12 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4 border-b border-[#152C52]/10 pb-3">
            <div>
              <h2 className="font-serif-display text-xl font-semibold text-[#152C52]">
                Anotaciones y plazos pendientes
              </h2>
              <p className="text-xs text-[#647896] mt-0.5">
                Lista personal de requisitos previos al envío en plataforma
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('calendario')}
              className="min-h-[44px] px-3 py-2 text-xs font-medium text-[#214E8C] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Gestionar todos
            </button>
          </div>

          {upcomingMilestones.length === 0 ? (
            <p className="text-sm text-[#465B7A] py-4">
              Aún no tienes hitos personales anotados. Agrega recordatorios desde el calendario.
            </p>
          ) : (
            <ul className="divide-y divide-[#152C52]/10">
              {upcomingMilestones.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => onToggleMilestone(m.id)}
                    className="w-full min-h-[52px] py-3 flex items-start justify-between gap-4 text-left hover:bg-[#FAF7F0] px-2 rounded-lg transition-colors cursor-pointer"
                  >
                    <div className="flex items-start gap-3">
                      <CheckCircle2
                        className={`w-5 h-5 mt-0.5 shrink-0 ${
                          m.completed ? 'text-[#2A6558]' : 'text-[#152C52]/30'
                        }`}
                      />
                      <div>
                        <p
                          className={`text-sm font-medium ${
                            m.completed ? 'line-through text-[#647896]' : 'text-[#152C52]'
                          }`}
                        >
                          {m.title}
                        </p>
                        {m.note && <p className="text-xs text-[#647896] mt-0.5">{m.note}</p>}
                      </div>
                    </div>
                    <span className="font-mono-ledger text-xs text-[#465B7A] whitespace-nowrap shrink-0">
                      {formatShortDate(m.date)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lg:col-span-5 bg-[#152C52] text-[#FAF7F0] rounded-2xl p-6 sm:p-7 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs text-[#B9CCE6]">
              <Bookmark className="w-3.5 h-3.5" />
              <span>Suscripción Fondo Claro</span>
            </div>
            <h2 className="font-serif-display text-2xl font-semibold leading-snug text-[#FAF7F0]">
              {subscription.tier === 'free'
                ? 'Pasa a la Edición Gestión Cultural'
                : 'Tu Edición Gestión Cultural está activa'}
            </h2>
            <p className="text-sm text-[#D6E1F0] leading-relaxed">
              {subscription.tier === 'free'
                ? 'Desbloquea las 7 plantillas oficiales, presupuestos ilimitados con cálculo automático de boletas de honorarios SII y exportación CSV para tus rendiciones.'
                : 'Tienes acceso completo a todas las plantillas, presupuestos ilimitados en CLP, exportación a Excel y recordatorios ilimitados en iOS y Android.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#FAF7F0]/15">
            <div>
              <p className="font-mono-ledger text-lg font-medium text-[#FAF7F0]">
                {subscription.tier === 'pro-annual'
                  ? '$59.900 CLP / año'
                  : '$6.990 CLP / mes'}
              </p>
              <p className="text-xs text-[#B9CCE6]">7 días de prueba sin compromiso</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('suscripcion')}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FAF7F0] text-[#152C52] text-sm font-semibold hover:bg-[#F2ECE0] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              {subscription.tier === 'free' ? 'Ver planes' : 'Gestionar plan'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
