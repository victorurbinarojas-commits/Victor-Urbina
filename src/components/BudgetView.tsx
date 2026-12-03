import React, {useMemo, useState} from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Lock,
  Plus,
  Printer,
  Trash2,
} from 'lucide-react';
import {
  BudgetCategory,
  BudgetLineItem,
  FundingSource,
  ProjectBudget,
  SubscriptionState,
} from '../types';
import {
  computeBudgetItemTotal,
  formatCLP,
  RETENTION_RATES_CHILE,
} from '../data/chileanGrants';
import {IllustratedFrame} from './IllustratedFrame';

interface BudgetViewProps {
  budgets: ProjectBudget[];
  activeBudgetId: string;
  subscription: SubscriptionState;
  onSelectBudget: (id: string) => void;
  onCreateBudget: (name: string, targetGrant: string, ceilingCLP: number) => void;
  onUpdateRetention: (budgetId: string, rate: number) => void;
  onAddItem: (budgetId: string, item: Omit<BudgetLineItem, 'id'>) => void;
  onDeleteItem: (budgetId: string, itemId: string) => void;
  onRequestUpgrade: () => void;
}

const CATEGORIES: BudgetCategory[] = [
  'Honorarios y RRHH',
  'Operación y Producción',
  'Difusión y Mediación',
  'Equipamiento e Inversión',
  'Administración e Imprevistos',
];

const SOURCES: FundingSource[] = [
  'Fondo Solicitado',
  'Aporte Propio Pecuniario',
  'Aporte Valorado',
];

const CATEGORY_COLORS: Record<BudgetCategory, string> = {
  'Honorarios y RRHH': 'bg-[#152C52]',
  'Operación y Producción': 'bg-[#2B5B9E]',
  'Difusión y Mediación': 'bg-[#2A6558]',
  'Equipamiento e Inversión': 'bg-[#8A6D3B]',
  'Administración e Imprevistos': 'bg-[#647896]',
};

export const BudgetView: React.FC<BudgetViewProps> = ({
  budgets,
  activeBudgetId,
  subscription,
  onSelectBudget,
  onCreateBudget,
  onUpdateRetention,
  onAddItem,
  onDeleteItem,
  onRequestUpgrade,
}) => {
  const isPro = subscription.tier !== 'free';
  const activeBudget = budgets.find((b) => b.id === activeBudgetId) || budgets[0];

  // Add line item state
  const [category, setCategory] = useState<BudgetCategory>('Honorarios y RRHH');
  const [description, setDescription] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [unitLabel, setUnitLabel] = useState('mes');
  const [unitAmount, setUnitAmount] = useState(650000);
  const [source, setSource] = useState<FundingSource>('Fondo Solicitado');
  const [honorarioMode, setHonorarioMode] = useState<'bruto' | 'liquido'>('liquido');

  // New budget project modal state
  const [showNewBudget, setShowNewBudget] = useState(false);
  const [newProjName, setNewProjName] = useState('');
  const [newProjGrant, setNewProjGrant] = useState('Fondart Nacional 2027');
  const [newProjCeiling, setNewProjCeiling] = useState(20000000);

  const summary = useMemo(() => {
    let requested = 0;
    let pecuniary = 0;
    let valued = 0;
    let retentionTotal = 0;
    const byCategory: Record<BudgetCategory, number> = {
      'Honorarios y RRHH': 0,
      'Operación y Producción': 0,
      'Difusión y Mediación': 0,
      'Equipamiento e Inversión': 0,
      'Administración e Imprevistos': 0,
    };

    for (const item of activeBudget.items) {
      const calc = computeBudgetItemTotal(item, activeBudget.retentionRate);
      if (item.source === 'Fondo Solicitado') {
        requested += calc.grossTotal;
        byCategory[item.category] += calc.grossTotal;
      } else if (item.source === 'Aporte Propio Pecuniario') {
        pecuniary += calc.grossTotal;
      } else {
        valued += calc.grossTotal;
      }
      retentionTotal += calc.retentionAmount;
    }

    const grandTotal = requested + pecuniary + valued;
    const equipPct = requested > 0 ? (byCategory['Equipamiento e Inversión'] / requested) * 100 : 0;
    const adminPct =
      requested > 0 ? (byCategory['Administración e Imprevistos'] / requested) * 100 : 0;

    return {
      requested,
      pecuniary,
      valued,
      grandTotal,
      retentionTotal,
      byCategory,
      equipPct,
      adminPct,
    };
  }, [activeBudget]);

  const advisories: string[] = [];
  if (summary.requested > activeBudget.maxCeilingCLP) {
    advisories.push(
      `El monto solicitado (${formatCLP(summary.requested)}) supera el tope configurado del fondo (${formatCLP(activeBudget.maxCeilingCLP)}).`,
    );
  }
  if (summary.equipPct > 25) {
    advisories.push(
      `Equipamiento representa el ${summary.equipPct.toFixed(1)}% de lo solicitado; varias líneas MINCAP fijan un tope de 25% a 30%.`,
    );
  }
  if (summary.adminPct > 10) {
    advisories.push(
      `Administración e imprevistos alcanza ${summary.adminPct.toFixed(1)}%; se recomienda mantenerlo bajo el 10%.`,
    );
  }

  const handleAddLine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || quantity <= 0 || unitAmount <= 0) return;
    if (!isPro && activeBudget.items.length >= 6) {
      onRequestUpgrade();
      return;
    }
    const isHon = category === 'Honorarios y RRHH';
    onAddItem(activeBudget.id, {
      category,
      description: description.trim(),
      quantity,
      unitLabel: unitLabel.trim() || 'unidad',
      unitAmount,
      source,
      isHonorario: isHon,
      honorarioMode: isHon ? (isPro ? honorarioMode : 'bruto') : undefined,
    });
    setDescription('');
  };

  const handleCreateBudget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPro) {
      onRequestUpgrade();
      return;
    }
    if (!newProjName.trim()) return;
    onCreateBudget(newProjName.trim(), newProjGrant.trim(), newProjCeiling);
    setNewProjName('');
    setShowNewBudget(false);
  };

  const handleExportCSV = () => {
    if (!isPro) {
      onRequestUpgrade();
      return;
    }
    const headers = [
      'Categoría',
      'Descripción',
      'Fuente',
      'Cantidad',
      'Unidad',
      'Monto Unitario (CLP)',
      'Modo Honorario',
      'Retención SII (CLP)',
      'Total Bruto (CLP)',
    ];
    const rows = activeBudget.items.map((item) => {
      const calc = computeBudgetItemTotal(item, activeBudget.retentionRate);
      return [
        `"${item.category}"`,
        `"${item.description.replace(/"/g, '""')}"`,
        `"${item.source}"`,
        item.quantity,
        `"${item.unitLabel}"`,
        item.unitAmount,
        item.isHonorario ? item.honorarioMode || 'bruto' : '-',
        calc.retentionAmount,
        calc.grossTotal,
      ].join(';');
    });
    rows.push(`"TOTAL SOLICITADO AL FONDO";"";"";"";"";"";"";"";${summary.requested}`);
    rows.push(`"TOTAL APORTE PROPIO / VALORADO";"";"";"";"";"";"";"";${summary.pecuniary + summary.valued}`);
    rows.push(`"TOTAL GENERAL PROYECTO";"";"";"";"";"";"";"";${summary.grandTotal}`);

    const csvContent = '\uFEFF' + [headers.join(';'), ...rows].join('\n');
    const blob = new Blob([csvContent], {type: 'text/csv;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `presupuesto-${activeBudget.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Chapter Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 bg-[#FFFDF8] border border-[#152C52]/12 rounded-2xl p-6 sm:p-7 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <p className="text-xs text-[#647896] font-medium">
              Capítulo 03 · Libro contable en pesos chilenos
            </p>
            <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#152C52]">
              Presupuestos y retención de honorarios
            </h1>
            <p className="text-sm text-[#3C5275] max-w-2xl leading-relaxed">
              Calcula tus partidas por ítem oficial, distingue entre monto solicitado y
              cofinanciamiento (pecuniario o valorado) y convierte automáticamente honorarios
              líquidos a monto bruto según la tasa SII vigente.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              {budgets.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => onSelectBudget(b.id)}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    b.id === activeBudget.id
                      ? 'bg-[#152C52] text-[#FAF7F0]'
                      : 'bg-[#F2ECE0] text-[#3C5275] hover:text-[#152C52]'
                  }`}
                >
                  {b.name}
                </button>
              ))}
              <button
                type="button"
                onClick={() => (isPro ? setShowNewBudget((v) => !v) : onRequestUpgrade())}
                className="min-h-[40px] px-3.5 py-1.5 rounded-lg border border-dashed border-[#152C52]/30 text-xs font-medium text-[#214E8C] hover:bg-[#F2ECE0] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                {!isPro && <Lock className="w-3.5 h-3.5" />}
                <Plus className="w-3.5 h-3.5" />
                Nuevo presupuesto
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4">
          <IllustratedFrame
            src="/src/assets/images/illus_budget_abacus_1796311507230.jpg"
            alt="Ilustración en tinta azul de balanza de precisión, libro mayor, tintero y monedas"
            className="h-full min-h-[180px] rounded-2xl"
          />
        </div>
      </div>

      {/* Create New Project Budget Form */}
      {showNewBudget && (
        <form
          onSubmit={handleCreateBudget}
          className="bg-[#FFFDF8] border border-[#152C52]/20 rounded-2xl p-5 sm:p-6 space-y-4"
        >
          <h2 className="font-serif-display text-lg font-semibold text-[#152C52]">
            Abrir nuevo libro de presupuesto
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#3C5275] mb-1">
                Nombre del proyecto
              </label>
              <input
                type="text"
                required
                value={newProjName}
                onChange={(e) => setNewProjName(e.target.value)}
                placeholder="Ej. Festival de Cine Austral"
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#152C52]/20 bg-[#FAF7F0] text-sm text-[#152C52]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#3C5275] mb-1">
                Fondo objetivo
              </label>
              <input
                type="text"
                value={newProjGrant}
                onChange={(e) => setNewProjGrant(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#152C52]/20 bg-[#FAF7F0] text-sm text-[#152C52]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#3C5275] mb-1">
                Tope máximo (CLP)
              </label>
              <input
                type="number"
                min={500000}
                step={100000}
                value={newProjCeiling}
                onChange={(e) => setNewProjCeiling(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#152C52]/20 bg-[#FAF7F0] font-mono-ledger text-sm text-[#152C52]"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewBudget(false)}
              className="min-h-[44px] px-4 py-2 rounded-xl text-sm text-[#647896] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#152C52] text-[#FAF7F0] text-sm font-semibold cursor-pointer"
            >
              Crear presupuesto
            </button>
          </div>
        </form>
      )}

      {/* 4-Column Ledger Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#FFFDF8] border border-[#152C52]/12 rounded-2xl p-4 sm:p-5">
          <p className="text-xs text-[#647896]">Solicitado al Fondo</p>
          <p className="mt-1.5 font-mono-ledger text-lg sm:text-2xl font-medium text-[#152C52]">
            {formatCLP(summary.requested)}
          </p>
          <p className="mt-1 text-xs text-[#465B7A] font-mono-ledger">
            Tope: {formatCLP(activeBudget.maxCeilingCLP)}
          </p>
        </div>

        <div className="bg-[#FFFDF8] border border-[#152C52]/12 rounded-2xl p-4 sm:p-5">
          <p className="text-xs text-[#647896]">Cofinanciamiento</p>
          <p className="mt-1.5 font-mono-ledger text-lg sm:text-2xl font-medium text-[#152C52]">
            {formatCLP(summary.pecuniary + summary.valued)}
          </p>
          <p className="mt-1 text-xs text-[#465B7A]">Pecuniario y valorado</p>
        </div>

        <div className="bg-[#FFFDF8] border border-[#152C52]/12 rounded-2xl p-4 sm:p-5">
          <p className="text-xs text-[#647896]">Total del Proyecto</p>
          <p className="mt-1.5 font-mono-ledger text-lg sm:text-2xl font-medium text-[#152C52]">
            {formatCLP(summary.grandTotal)}
          </p>
          <p className="mt-1 text-xs text-[#465B7A]">
            {activeBudget.items.length} partidas ingresadas
          </p>
        </div>

        <div className="bg-[#FFFDF8] border border-[#152C52]/12 rounded-2xl p-4 sm:p-5">
          <p className="text-xs text-[#647896]">Retención SII estimada</p>
          <p className="mt-1.5 font-mono-ledger text-lg sm:text-2xl font-medium text-[#152C52]">
            {formatCLP(summary.retentionTotal)}
          </p>
          <p className="mt-1 text-xs text-[#465B7A] font-mono-ledger">
            Tasa {(activeBudget.retentionRate * 100).toFixed(2)}%
          </p>
        </div>
      </section>

      {/* Distribution & Rule Advisory Bar */}
      <section className="bg-[#FFFDF8] border border-[#152C52]/12 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-serif-display text-lg font-semibold text-[#152C52]">
              Distribución por ítem y control de topes ({activeBudget.targetGrant})
            </h2>
            <p className="text-xs text-[#647896]">
              Proporciones calculadas sobre el monto solicitado al fondo
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print">
            <select
              aria-label="Año tributario retención boleta de honorarios"
              value={activeBudget.retentionRate}
              onChange={(e) => onUpdateRetention(activeBudget.id, Number(e.target.value))}
              className="min-h-[44px] px-3 py-2 rounded-xl border border-[#152C52]/18 bg-[#FAF7F0] text-xs font-medium text-[#152C52]"
            >
              {RETENTION_RATES_CHILE.map((r) => (
                <option key={r.year} value={r.rate}>
                  Boleta {r.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleExportCSV}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#152C52]/20 bg-[#FAF7F0] text-[#152C52] text-xs font-semibold hover:bg-[#F2ECE0] inline-flex items-center gap-1.5 cursor-pointer"
            >
              {!isPro && <Lock className="w-3.5 h-3.5" />}
              <Download className="w-4 h-4" />
              Exportar CSV
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#152C52]/20 bg-[#FAF7F0] text-[#152C52] text-xs font-semibold hover:bg-[#F2ECE0] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Imprimir
            </button>
          </div>
        </div>

        {/* Stacked Distribution Bar */}
        <div className="h-3 w-full rounded-full overflow-hidden bg-[#F2ECE0] flex">
          {CATEGORIES.map((cat) => {
            const pct = summary.requested > 0 ? (summary.byCategory[cat] / summary.requested) * 100 : 0;
            if (pct <= 0) return null;
            return (
              <div
                key={cat}
                style={{width: `${pct}%`}}
                className={`${CATEGORY_COLORS[cat]} h-full`}
                title={`${cat}: ${pct.toFixed(1)}%`}
              />
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#3C5275]">
          {CATEGORIES.map((cat) => {
            const pct = summary.requested > 0 ? (summary.byCategory[cat] / summary.requested) * 100 : 0;
            return (
              <div key={cat} className="inline-flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-xs ${CATEGORY_COLORS[cat]}`} />
                <span>
                  {cat}:{' '}
                  <strong className="font-mono-ledger text-[#152C52]">{pct.toFixed(0)}%</strong>
                </span>
              </div>
            );
          })}
        </div>

        {/* Explicit Text Advisories */}
        {advisories.length > 0 ? (
          <div className="space-y-1.5 pt-2 border-t border-[#152C52]/10">
            {advisories.map((msg, i) => (
              <p key={i} className="text-xs text-[#9E3B33] font-medium flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{msg}</span>
              </p>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#2A6558] font-medium flex items-center gap-2 pt-2 border-t border-[#152C52]/10">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>
              Cuadratura equilibrada: dentro del tope del fondo y proporciones habituales MINCAP.
            </span>
          </p>
        )}
      </section>

      {/* Ledger Table & Add Item Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Ledger Rows */}
        <div className="lg:col-span-8 bg-[#FFFDF8] border border-[#152C52]/12 rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-[#152C52]/10 flex items-center justify-between">
            <h2 className="font-serif-display text-lg font-semibold text-[#152C52]">
              Detalle de partidas ({activeBudget.name})
            </h2>
            {!isPro && (
              <span className="text-xs text-[#647896] font-mono-ledger">
                {activeBudget.items.length}/6 partidas plan inicial
              </span>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#152C52]/12 bg-[#FAF7F0] text-xs text-[#647896]">
                  <th className="py-3 px-4 font-medium">Partida e ítem</th>
                  <th className="py-3 px-3 font-medium">Cant.</th>
                  <th className="py-3 px-3 font-medium text-right">Unitario</th>
                  <th className="py-3 px-3 font-medium text-right">Total Bruto</th>
                  <th className="py-3 px-3 font-medium text-right no-print">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#152C52]/10 text-sm">
                {activeBudget.items.map((item) => {
                  const calc = computeBudgetItemTotal(item, activeBudget.retentionRate);
                  return (
                    <tr key={item.id} className="hover:bg-[#FAF7F0]/60">
                      <td className="py-3.5 px-4 align-top">
                        <div className="font-medium text-[#152C52]">{item.description}</div>
                        <div className="text-xs text-[#647896] mt-0.5">
                          {item.category} · {item.source}
                          {item.isHonorario && (
                            <>
                              {' '}
                              ·{' '}
                              {item.honorarioMode === 'liquido'
                                ? `Líquido ${formatCLP(calc.netTotal)} + Ret. ${formatCLP(calc.retentionAmount)}`
                                : `Bruto (Líquido ${formatCLP(calc.netTotal)})`}
                            </>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 font-mono-ledger text-xs text-[#3C5275] whitespace-nowrap align-top">
                        {item.quantity} {item.unitLabel}
                      </td>
                      <td className="py-3.5 px-3 font-mono-ledger text-xs text-[#3C5275] text-right whitespace-nowrap align-top">
                        {formatCLP(item.unitAmount)}
                      </td>
                      <td className="py-3.5 px-3 font-mono-ledger font-medium text-[#152C52] text-right whitespace-nowrap align-top">
                        {formatCLP(calc.grossTotal)}
                      </td>
                      <td className="py-3.5 px-3 text-right align-top no-print">
                        <button
                          type="button"
                          onClick={() => onDeleteItem(activeBudget.id, item.id)}
                          aria-label={`Eliminar ${item.description}`}
                          className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center text-[#647896] hover:text-[#9E3B33] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add Budget Item Form */}
        <form
          onSubmit={handleAddLine}
          className="lg:col-span-4 bg-[#FFFDF8] border border-[#152C52]/12 rounded-2xl p-5 space-y-4 no-print"
        >
          <h3 className="font-serif-display text-lg font-semibold text-[#152C52] border-b border-[#152C52]/10 pb-2.5">
            Agregar partida
          </h3>

          <div>
            <label className="block text-xs font-medium text-[#3C5275] mb-1">Ítem oficial</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as BudgetCategory)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#152C52]/18 bg-[#FAF7F0] text-sm text-[#152C52]"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#3C5275] mb-1">
              Descripción del gasto
            </label>
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ej. Sonidista para 4 funciones"
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#152C52]/18 bg-[#FAF7F0] text-sm text-[#152C52]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#3C5275] mb-1">Cantidad</label>
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#152C52]/18 bg-[#FAF7F0] font-mono-ledger text-sm text-[#152C52]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#3C5275] mb-1">Unidad</label>
              <input
                type="text"
                value={unitLabel}
                onChange={(e) => setUnitLabel(e.target.value)}
                placeholder="mes / jornada"
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#152C52]/18 bg-[#FAF7F0] text-sm text-[#152C52]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#3C5275] mb-1">
              Valor unitario (CLP)
            </label>
            <input
              type="number"
              min={1000}
              step={1000}
              value={unitAmount}
              onChange={(e) => setUnitAmount(Math.max(0, Number(e.target.value)))}
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#152C52]/18 bg-[#FAF7F0] font-mono-ledger text-sm text-[#152C52]"
            />
          </div>

          {category === 'Honorarios y RRHH' && (
            <div className="bg-[#FAF7F0] border border-[#152C52]/12 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-[#152C52]">
                <span>Cálculo de Boleta SII</span>
                {!isPro && <span className="text-[#647896]">Modo líquido Pro</span>}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setHonorarioMode('bruto')}
                  className={`min-h-[38px] px-2 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                    honorarioMode === 'bruto'
                      ? 'bg-[#152C52] text-[#FAF7F0]'
                      : 'bg-[#FFFDF8] text-[#3C5275] border border-[#152C52]/15'
                  }`}
                >
                  Valor Bruto
                </button>
                <button
                  type="button"
                  onClick={() => (isPro ? setHonorarioMode('liquido') : onRequestUpgrade())}
                  className={`min-h-[38px] px-2 py-1 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1 cursor-pointer ${
                    honorarioMode === 'liquido' && isPro
                      ? 'bg-[#152C52] text-[#FAF7F0]'
                      : 'bg-[#FFFDF8] text-[#3C5275] border border-[#152C52]/15'
                  }`}
                >
                  {!isPro && <Lock className="w-3 h-3" />}
                  Líquido a pago
                </button>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#3C5275] mb-1">
              Origen del financiamiento
            </label>
            <select
              value={source}
              onChange={(e) => setSource(e.target.value as FundingSource)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#152C52]/18 bg-[#FAF7F0] text-sm text-[#152C52]"
            >
              {SOURCES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#152C52] text-[#FAF7F0] text-sm font-semibold hover:bg-[#1E3D70] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Añadir al presupuesto
          </button>
        </form>
      </div>
    </div>
  );
};
