import React, {useMemo, useState} from 'react';
import {
  Bookmark,
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  CulturalGrant,
  CustomMilestone,
  GrantDiscipline,
  GrantStatus,
  SubscriptionState,
} from '../types';
import {IllustratedFrame} from './IllustratedFrame';

interface CalendarViewProps {
  grants: CulturalGrant[];
  bookmarkedGrantIds: string[];
  milestones: CustomMilestone[];
  subscription: SubscriptionState;
  onToggleBookmark: (grantId: string) => void;
  onAddMilestone: (milestone: Omit<CustomMilestone, 'id'>) => void;
  onToggleMilestone: (id: string) => void;
  onDeleteMilestone: (id: string) => void;
  onRequestUpgrade: () => void;
}

const DISCIPLINES: ('Todas' | GrantDiscipline)[] = [
  'Todas',
  'Fondart Nacional',
  'Fondart Regional',
  'Libro y Lectura',
  'Música Nacional',
  'Audiovisual',
  'Artes Escénicas',
  'Patrimonio',
  'Internacional y Leyes',
];

const MONTHS_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

const formatDateLong = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} de ${MONTHS_ES[(m || 1) - 1].toLowerCase()} de ${y}`;
};

const statusColorClass = (status: GrantStatus) => {
  if (status === 'Cierre próximo') return 'text-[#9E3B33] font-semibold';
  if (status === 'Abierta') return 'text-[#2A6558] font-semibold';
  if (status === 'Próxima apertura') return 'text-[#214E8C] font-medium';
  return 'text-[#647896]';
};

export const CalendarView: React.FC<CalendarViewProps> = ({
  grants,
  bookmarkedGrantIds,
  milestones,
  subscription,
  onToggleBookmark,
  onAddMilestone,
  onToggleMilestone,
  onDeleteMilestone,
  onRequestUpgrade,
}) => {
  const [viewMode, setViewMode] = useState<'lista' | 'mensual'>('lista');
  const [selectedDiscipline, setSelectedDiscipline] = useState<'Todas' | GrantDiscipline>('Todas');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGrant, setSelectedGrant] = useState<CulturalGrant | null>(null);

  // Monthly calendar state starting Dec 2026
  const [currentMonth, setCurrentMonth] = useState({year: 2026, month: 11}); // 0-indexed month (11 = Dic 2026)

  // New milestone form state
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('2026-12-18');
  const [newNote, setNewNote] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const filteredGrants = useMemo(() => {
    return grants
      .filter((g) => {
        if (selectedDiscipline !== 'Todas' && g.discipline !== selectedDiscipline) return false;
        if (onlyBookmarked && !bookmarkedGrantIds.includes(g.id)) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          return (
            g.title.toLowerCase().includes(q) ||
            g.institution.toLowerCase().includes(q) ||
            g.line.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => a.closeDate.localeCompare(b.closeDate));
  }, [grants, selectedDiscipline, onlyBookmarked, searchQuery, bookmarkedGrantIds]);

  const handleMilestoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDate) return;
    if (subscription.tier === 'free' && milestones.length >= 4) {
      onRequestUpgrade();
      return;
    }
    onAddMilestone({
      title: newTitle.trim(),
      date: newDate,
      note: newNote.trim(),
      completed: false,
    });
    setNewTitle('');
    setNewNote('');
    setShowAddForm(false);
  };

  const changeMonth = (delta: number) => {
    setCurrentMonth((prev) => {
      const d = new Date(prev.year, prev.month + delta, 1);
      return {year: d.getFullYear(), month: d.getMonth()};
    });
  };

  // Build calendar cells for currentMonth
  const calendarDays = useMemo(() => {
    const firstDay = new Date(currentMonth.year, currentMonth.month, 1);
    const daysInMonth = new Date(currentMonth.year, currentMonth.month + 1, 0).getDate();
    // Monday-first index (0 = Mon ... 6 = Sun)
    const startOffset = (firstDay.getDay() + 6) % 7;
    const cells: Array<{day: number | null; iso: string | null}> = [];
    for (let i = 0; i < startOffset; i++) cells.push({day: null, iso: null});
    for (let day = 1; day <= daysInMonth; day++) {
      const m = String(currentMonth.month + 1).padStart(2, '0');
      const dd = String(day).padStart(2, '0');
      cells.push({day, iso: `${currentMonth.year}-${m}-${dd}`});
    }
    return cells;
  }, [currentMonth]);

  return (
    <div className="space-y-8">
      {/* Chapter Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 bg-[#FFFDF8] border border-[#152C52]/12 rounded-2xl p-6 sm:p-7 flex flex-col justify-between space-y-5">
          <div className="space-y-2">
            <p className="text-xs text-[#647896] font-medium">Capítulo 01 · Agenda cultural chilena</p>
            <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#152C52]">
              Calendario de convocatorias 2026–2027
            </h1>
            <p className="text-sm text-[#3C5275] max-w-2xl leading-relaxed">
              Consulta fechas de apertura y cierre de Fondart, Libro, Música, Audiovisual, Artes
              Escénicas, Patrimonio, Ley de Donaciones e Iberescena. Guarda recordatorios y anota tus
              propios plazos de cotizaciones y cartas.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            {/* Segmented Mode Switcher */}
            <div className="inline-flex items-center p-1 bg-[#F2ECE0] rounded-xl border border-[#152C52]/10">
              <button
                type="button"
                onClick={() => setViewMode('lista')}
                className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  viewMode === 'lista'
                    ? 'bg-[#152C52] text-[#FAF7F0]'
                    : 'text-[#3C5275] hover:text-[#152C52]'
                }`}
              >
                Lista cronológica
              </button>
              <button
                type="button"
                onClick={() => setViewMode('mensual')}
                className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  viewMode === 'mensual'
                    ? 'bg-[#152C52] text-[#FAF7F0]'
                    : 'text-[#3C5275] hover:text-[#152C52]'
                }`}
              >
                Vista mensual
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#214E8C] text-[#FAF7F0] text-xs font-semibold hover:bg-[#152C52] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Anotar hito personal
            </button>
          </div>
        </div>

        <div className="lg:col-span-4">
          <IllustratedFrame
            src="/src/assets/images/illus_calendar_compass_1796311505736.jpg"
            alt="Ilustración de agenda abierta, brújula y flora chilena en tinta azul"
            className="h-full min-h-[180px] rounded-2xl"
          />
        </div>
      </div>

      {/* Add Personal Milestone Sheet */}
      {showAddForm && (
        <form
          onSubmit={handleMilestoneSubmit}
          className="bg-[#FFFDF8] border border-[#152C52]/20 rounded-2xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-serif-display text-lg font-semibold text-[#152C52]">
              Nueva anotación en el calendario
            </h2>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#647896] hover:text-[#152C52] cursor-pointer"
              aria-label="Cerrar formulario"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-5">
              <label className="block text-xs font-medium text-[#3C5275] mb-1.5">
                Tarea o hito de postulación
              </label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Ej. Pedir 2 cotizaciones de imprenta"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#152C52]/20 bg-[#FAF7F0] text-sm text-[#152C52] focus:outline-none focus:border-[#214E8C]"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block text-xs font-medium text-[#3C5275] mb-1.5">
                Fecha límite
              </label>
              <input
                type="date"
                required
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#152C52]/20 bg-[#FAF7F0] text-sm font-mono-ledger text-[#152C52] focus:outline-none focus:border-[#214E8C]"
              />
            </div>
            <div className="md:col-span-4">
              <label className="block text-xs font-medium text-[#3C5275] mb-1.5">
                Nota breve (opcional)
              </label>
              <input
                type="text"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Ej. Adjuntar RUT proveedor"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#152C52]/20 bg-[#FAF7F0] text-sm text-[#152C52] focus:outline-none focus:border-[#214E8C]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-xs text-[#647896]">
              {subscription.tier === 'free'
                ? `Plan Inicial: ${milestones.length}/4 recordatorios personales`
                : 'Recordatorios ilimitados en Edición Gestión Cultural'}
            </span>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#152C52] text-[#FAF7F0] text-sm font-semibold hover:bg-[#1E3D70] transition-colors cursor-pointer"
            >
              Guardar en cuaderno
            </button>
          </div>
        </form>
      )}

      {/* Search and Discipline Filters */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#647896] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar fondo, línea o institución..."
              className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl border border-[#152C52]/18 bg-[#FFFDF8] text-sm text-[#152C52] placeholder:text-[#647896] focus:outline-none focus:border-[#214E8C]"
            />
          </div>

          <button
            type="button"
            onClick={() => setOnlyBookmarked((v) => !v)}
            className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              onlyBookmarked
                ? 'bg-[#152C52] text-[#FAF7F0] border-[#152C52]'
                : 'bg-[#FFFDF8] text-[#152C52] border-[#152C52]/18 hover:bg-[#F2ECE0]'
            }`}
          >
            <Bookmark className="w-4 h-4" />
            Solo guardados ({bookmarkedGrantIds.length})
          </button>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {DISCIPLINES.map((disc) => (
            <button
              key={disc}
              type="button"
              onClick={() => setSelectedDiscipline(disc)}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedDiscipline === disc
                  ? 'bg-[#152C52] text-[#FAF7F0]'
                  : 'bg-[#F2ECE0]/80 text-[#3C5275] hover:bg-[#EAE2D3] hover:text-[#152C52]'
              }`}
            >
              {disc}
            </button>
          ))}
        </div>
      </div>

      {/* Main Calendar View: List vs Monthly Grid */}
      {viewMode === 'lista' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 8 cols: Grants list */}
          <div className="lg:col-span-8 space-y-4">
            {filteredGrants.length === 0 ? (
              <div className="bg-[#FFFDF8] border border-[#152C52]/12 rounded-2xl p-8 text-center space-y-2">
                <p className="font-serif-display text-lg text-[#152C52]">
                  No hay convocatorias para ese filtro
                </p>
                <p className="text-sm text-[#647896]">
                  Prueba cambiando la disciplina o desactivando el filtro de guardados.
                </p>
              </div>
            ) : (
              filteredGrants.map((grant) => {
                const isSaved = bookmarkedGrantIds.includes(grant.id);
                return (
                  <article
                    key={grant.id}
                    className="bg-[#FFFDF8] border border-[#152C52]/12 rounded-2xl p-5 sm:p-6 space-y-3 hover:border-[#152C52]/28 transition-colors"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#647896]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-[#3C5275]">{grant.discipline}</span>
                        <span aria-hidden="true">·</span>
                        <span>{grant.institution}</span>
                      </div>
                      <span className={statusColorClass(grant.status)}>{grant.status}</span>
                    </div>

                    <div className="flex items-start justify-between gap-4">
                      <h3 className="font-serif-display text-lg sm:text-xl font-semibold text-[#152C52] leading-snug">
                        {grant.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(grant.id)}
                        aria-label={isSaved ? 'Quitar de guardados' : 'Guardar convocatoria'}
                        className={`min-h-[44px] min-w-[44px] rounded-xl border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                          isSaved
                            ? 'bg-[#152C52] text-[#FAF7F0] border-[#152C52]'
                            : 'bg-[#FAF7F0] text-[#152C52] border-[#152C52]/18 hover:bg-[#F2ECE0]'
                        }`}
                      >
                        <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                      </button>
                    </div>

                    <p className="text-sm text-[#3C5275] leading-relaxed">{grant.summary}</p>

                    <div className="pt-3 border-t border-[#152C52]/10 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs">
                        <div>
                          <span className="text-[#647896]">Cierre: </span>
                          <span className="font-mono-ledger font-medium text-[#152C52]">
                            {formatDateLong(grant.closeDate)}
                          </span>
                        </div>
                        <div>
                          <span className="text-[#647896]">Tope: </span>
                          <span className="font-mono-ledger font-medium text-[#152C52]">
                            {grant.maxAmountLabel}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedGrant(grant)}
                        className="min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[#214E8C] hover:bg-[#F2ECE0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Ver bases y requisitos
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </div>

          {/* Right 4 cols: Personal Notebook Milestones */}
          <aside className="lg:col-span-4 bg-[#FFFDF8] border border-[#152C52]/12 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="border-b border-[#152C52]/10 pb-3">
              <h2 className="font-serif-display text-lg font-semibold text-[#152C52]">
                Tus hitos anotados
              </h2>
              <p className="text-xs text-[#647896] mt-0.5">
                Tareas previas al cierre en plataforma
              </p>
            </div>

            {milestones.length === 0 ? (
              <p className="text-sm text-[#465B7A] py-3">
                Sin anotaciones aún. Usa «Anotar hito personal» para registrar fechas clave.
              </p>
            ) : (
              <ul className="divide-y divide-[#152C52]/10">
                {milestones
                  .slice()
                  .sort((a, b) => a.date.localeCompare(b.date))
                  .map((m) => (
                    <li key={m.id} className="py-3 flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleMilestone(m.id)}
                        className="flex items-start gap-2.5 text-left flex-1 min-h-[40px] cursor-pointer"
                      >
                        <CheckCircle2
                          className={`w-4 h-4 mt-0.5 shrink-0 ${
                            m.completed ? 'text-[#2A6558]' : 'text-[#152C52]/35'
                          }`}
                        />
                        <div>
                          <p
                            className={`text-sm font-medium leading-snug ${
                              m.completed ? 'line-through text-[#647896]' : 'text-[#152C52]'
                            }`}
                          >
                            {m.title}
                          </p>
                          <p className="font-mono-ledger text-xs text-[#647896] mt-0.5">
                            {m.date}
                          </p>
                          {m.note && <p className="text-xs text-[#465B7A] mt-0.5">{m.note}</p>}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteMilestone(m.id)}
                        aria-label="Eliminar anotación"
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#647896] hover:text-[#9E3B33] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
              </ul>
            )}
          </aside>
        </div>
      ) : (
        /* Monthly Calendar Grid */
        <div className="bg-[#FFFDF8] border border-[#152C52]/12 rounded-2xl p-4 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-4 border-b border-[#152C52]/10 pb-4">
            <h2 className="font-serif-display text-xl sm:text-2xl font-semibold text-[#152C52]">
              {MONTHS_ES[currentMonth.month]} {currentMonth.year}
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => changeMonth(-1)}
                aria-label="Mes anterior"
                className="min-h-[44px] min-w-[44px] rounded-xl border border-[#152C52]/18 flex items-center justify-center text-[#152C52] hover:bg-[#F2ECE0] cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => changeMonth(1)}
                aria-label="Mes siguiente"
                className="min-h-[44px] min-w-[44px] rounded-xl border border-[#152C52]/18 flex items-center justify-center text-[#152C52] hover:bg-[#F2ECE0] cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center text-xs font-medium text-[#647896]">
            {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {calendarDays.map((cell, idx) => {
              if (!cell.day || !cell.iso) {
                return <div key={`empty-${idx}`} className="min-h-[68px] sm:min-h-[96px] bg-[#FAF7F0]/50 rounded-xl" />;
              }
              const closingHere = filteredGrants.filter((g) => g.closeDate === cell.iso);
              const openingHere = filteredGrants.filter((g) => g.openDate === cell.iso);
              const milestonesHere = milestones.filter((m) => m.date === cell.iso);

              return (
                <div
                  key={cell.iso}
                  className="min-h-[68px] sm:min-h-[96px] p-1.5 sm:p-2 rounded-xl border border-[#152C52]/10 bg-[#FAF7F0]/70 flex flex-col justify-between"
                >
                  <span className="font-mono-ledger text-xs font-medium text-[#152C52]">
                    {cell.day}
                  </span>
                  <div className="space-y-1 mt-1">
                    {closingHere.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setSelectedGrant(g)}
                        className="w-full text-left px-1.5 py-0.5 rounded bg-[#9E3B33]/12 text-[#9E3B33] text-[10px] sm:text-[11px] font-medium truncate hover:bg-[#9E3B33]/20 cursor-pointer"
                        title={`Cierre: ${g.title}`}
                      >
                        Cierra: {g.discipline}
                      </button>
                    ))}
                    {openingHere.map((g) => (
                      <button
                        key={`open-${g.id}`}
                        type="button"
                        onClick={() => setSelectedGrant(g)}
                        className="w-full text-left px-1.5 py-0.5 rounded bg-[#2A6558]/12 text-[#2A6558] text-[10px] sm:text-[11px] font-medium truncate hover:bg-[#2A6558]/20 cursor-pointer"
                        title={`Abre: ${g.title}`}
                      >
                        Abre: {g.discipline}
                      </button>
                    ))}
                    {milestonesHere.map((m) => (
                      <div
                        key={m.id}
                        className="px-1.5 py-0.5 rounded bg-[#152C52]/10 text-[#152C52] text-[10px] sm:text-[11px] truncate"
                        title={m.title}
                      >
                        {m.title}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Grant Detail Sheet Modal */}
      {selectedGrant && (
        <div
          className="fixed inset-0 z-50 bg-[#152C52]/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="grant-modal-title"
        >
          <div className="w-full max-w-2xl bg-[#FFFDF8] border border-[#152C52]/15 rounded-t-3xl sm:rounded-2xl p-6 sm:p-8 max-h-[90dvh] overflow-y-auto space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs text-[#647896]">
                  {selectedGrant.discipline} · {selectedGrant.institution}
                </div>
                <h2
                  id="grant-modal-title"
                  className="font-serif-display text-2xl font-semibold text-[#152C52]"
                >
                  {selectedGrant.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedGrant(null)}
                className="min-h-[44px] min-w-[44px] rounded-xl border border-[#152C52]/15 flex items-center justify-center text-[#152C52] hover:bg-[#F2ECE0] cursor-pointer"
                aria-label="Cerrar detalle"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-[#3C5275] leading-relaxed">{selectedGrant.summary}</p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#FAF7F0] border border-[#152C52]/10 rounded-xl p-4 text-xs">
              <div>
                <p className="text-[#647896]">Apertura</p>
                <p className="font-mono-ledger font-medium text-[#152C52] mt-1">
                  {formatDateLong(selectedGrant.openDate)}
                </p>
              </div>
              <div>
                <p className="text-[#647896]">Cierre postulación</p>
                <p className="font-mono-ledger font-semibold text-[#9E3B33] mt-1">
                  {formatDateLong(selectedGrant.closeDate)}
                </p>
              </div>
              <div>
                <p className="text-[#647896]">Monto máximo</p>
                <p className="font-mono-ledger font-medium text-[#152C52] mt-1">
                  {selectedGrant.maxAmountLabel}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-[#152C52]">
                Documentos y requisitos clave
              </h3>
              <ul className="space-y-2 text-sm text-[#3C5275]">
                {selectedGrant.requirements.map((req, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <CalendarIcon className="w-4 h-4 text-[#214E8C] mt-0.5 shrink-0" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-[#F2ECE0]/70 rounded-xl p-4 text-xs text-[#3C5275]">
              <strong className="text-[#152C52]">Nota de cofinanciamiento: </strong>
              {selectedGrant.cofinancingNote}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#152C52]/10">
              <button
                type="button"
                onClick={() => onToggleBookmark(selectedGrant.id)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#152C52]/20 bg-[#FAF7F0] text-[#152C52] text-sm font-medium hover:bg-[#F2ECE0] inline-flex items-center gap-2 cursor-pointer"
              >
                <Bookmark
                  className="w-4 h-4"
                  fill={bookmarkedGrantIds.includes(selectedGrant.id) ? 'currentColor' : 'none'}
                />
                {bookmarkedGrantIds.includes(selectedGrant.id)
                  ? 'Guardado en cuaderno'
                  : 'Guardar recordatorio'}
              </button>

              <a
                href={selectedGrant.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-5 py-2 rounded-xl bg-[#152C52] text-[#FAF7F0] text-sm font-semibold hover:bg-[#1E3D70] inline-flex items-center gap-2"
              >
                Ir a portal oficial
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
