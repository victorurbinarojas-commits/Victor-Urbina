import React, {useEffect, useState} from 'react';
import {
  BookOpen,
  Calculator,
  Calendar,
  FileText,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CHILEAN_GRANTS,
  GRANT_TEMPLATES,
  INITIAL_BUDGETS,
} from './data/chileanGrants';
import {
  AppTab,
  BudgetLineItem,
  CustomMilestone,
  PlanTier,
  ProjectBudget,
  SubscriptionState,
} from './types';
import {NotebookOverview} from './components/NotebookOverview';
import {CalendarView} from './components/CalendarView';
import {TemplatesView} from './components/TemplatesView';
import {BudgetView} from './components/BudgetView';
import {SubscriptionView} from './components/SubscriptionView';
import {OfflineIndicator, PWAInstallButton} from './components/PWAInstallButton';
import {
  AccountProfile,
  isCreatorAccount,
  loadAccountProfile,
  saveAccountProfile,
} from './services/accountService';
import {purchaseSubscription} from './services/billingService';

const STORAGE_KEYS = {
  bookmarks: 'fondoclaro_bookmarks_v1',
  milestones: 'fondoclaro_milestones_v1',
  drafts: 'fondoclaro_drafts_v1',
  budgets: 'fondoclaro_budgets_v1',
  activeBudgetId: 'fondoclaro_active_budget_v1',
  subscription: 'fondoclaro_subscription_v1',
};

const DEFAULT_MILESTONES: CustomMilestone[] = [
  {
    id: 'ms-1',
    grantId: 'musica-produccion-2027',
    title: 'Reunir 3 demos WAV y carta de estudio de grabación',
    date: '2026-12-15',
    note: 'Para Fondo de la Música Nacional',
    completed: false,
  },
  {
    id: 'ms-2',
    grantId: 'audiovisual-corto-doc-2027',
    title: 'Cerrar planilla de cofinanciamiento 15% CAIA',
    date: '2027-01-05',
    note: 'Revisar aportes valorados de locaciones',
    completed: false,
  },
  {
    id: 'ms-3',
    grantId: 'libro-creacion-2027',
    title: 'Solicitar cotización actualizada de imprenta nacional',
    date: '2027-01-14',
    note: 'Tiraje 800 ejemplares papel algodón',
    completed: true,
  },
];

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('cuaderno');
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const [bookmarkedGrantIds, setBookmarkedGrantIds] = useState<string[]>(() =>
    loadJSON(STORAGE_KEYS.bookmarks, ['musica-produccion-2027', 'libro-creacion-2027']),
  );

  const [milestones, setMilestones] = useState<CustomMilestone[]>(() =>
    loadJSON(STORAGE_KEYS.milestones, DEFAULT_MILESTONES),
  );

  const [templateDrafts, setTemplateDrafts] = useState<
    Record<string, Record<string, string>>
  >(() => loadJSON(STORAGE_KEYS.drafts, {}));

  const [budgets, setBudgets] = useState<ProjectBudget[]>(() =>
    loadJSON(STORAGE_KEYS.budgets, INITIAL_BUDGETS),
  );

  const [activeBudgetId, setActiveBudgetId] = useState<string>(() =>
    loadJSON(STORAGE_KEYS.activeBudgetId, INITIAL_BUDGETS[0].id),
  );

  const [subscription, setSubscription] = useState<SubscriptionState>(() =>
    loadJSON(STORAGE_KEYS.subscription, {
      tier: 'free',
      trialActive: false,
      startedAt: '2026-12-03',
      renewalDate: '2027-01-03',
    }),
  );

  const [account, setAccount] = useState<AccountProfile>(() => loadAccountProfile());

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(bookmarkedGrantIds));
  }, [bookmarkedGrantIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.milestones, JSON.stringify(milestones));
  }, [milestones]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.drafts, JSON.stringify(templateDrafts));
  }, [templateDrafts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.budgets, JSON.stringify(budgets));
  }, [budgets]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.activeBudgetId, JSON.stringify(activeBudgetId));
  }, [activeBudgetId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.subscription, JSON.stringify(subscription));
  }, [subscription]);

  const activeBudget = budgets.find((b) => b.id === activeBudgetId) || budgets[0];

  const handleToggleBookmark = (grantId: string) => {
    setBookmarkedGrantIds((prev) =>
      prev.includes(grantId) ? prev.filter((id) => id !== grantId) : [...prev, grantId],
    );
  };

  const handleAddMilestone = (m: Omit<CustomMilestone, 'id'>) => {
    setMilestones((prev) => [...prev, {...m, id: `ms-${Date.now()}`}]);
  };

  const handleToggleMilestone = (id: string) => {
    setMilestones((prev) =>
      prev.map((m) => (m.id === id ? {...m, completed: !m.completed} : m)),
    );
  };

  const handleDeleteMilestone = (id: string) => {
    setMilestones((prev) => prev.filter((m) => m.id !== id));
  };

  const handleUpdateTemplateField = (
    templateId: string,
    fieldId: string,
    value: string,
  ) => {
    setTemplateDrafts((prev) => ({
      ...prev,
      [templateId]: {
        ...(prev[templateId] || {}),
        [fieldId]: value,
      },
    }));
  };

  const handleResetTemplate = (templateId: string) => {
    setTemplateDrafts((prev) => {
      const next = {...prev};
      delete next[templateId];
      return next;
    });
  };

  const handleCreateBudget = (name: string, targetGrant: string, maxCeilingCLP: number) => {
    const newBudget: ProjectBudget = {
      id: `budget-${Date.now()}`,
      name,
      targetGrant,
      maxCeilingCLP,
      retentionRate: 0.1525,
      updatedAt: new Date().toISOString().slice(0, 10),
      items: [],
    };
    setBudgets((prev) => [...prev, newBudget]);
    setActiveBudgetId(newBudget.id);
  };

  const handleUpdateRetention = (budgetId: string, rate: number) => {
    setBudgets((prev) =>
      prev.map((b) => (b.id === budgetId ? {...b, retentionRate: rate} : b)),
    );
  };

  const handleAddBudgetItem = (budgetId: string, item: Omit<BudgetLineItem, 'id'>) => {
    setBudgets((prev) =>
      prev.map((b) =>
        b.id === budgetId
          ? {...b, items: [...b.items, {...item, id: `item-${Date.now()}`}]}
          : b,
      ),
    );
  };

  const handleDeleteBudgetItem = (budgetId: string, itemId: string) => {
    setBudgets((prev) =>
      prev.map((b) =>
        b.id === budgetId
          ? {...b, items: b.items.filter((it) => it.id !== itemId)}
          : b,
      ),
    );
  };

  const handleSaveAccount = (profile: AccountProfile) => {
    const saved = saveAccountProfile(profile);
    setAccount(saved);
    if (isCreatorAccount(saved.email)) {
      setSubscription((prev) => ({
        ...prev,
        tier: 'creator',
        trialActive: false,
      }));
    }
  };

  const handleSelectPlan = async (tier: PlanTier, trialActive: boolean) => {
    const result = await purchaseSubscription(tier, account.email, trialActive);
    if (!result.success) return;
    const now = new Date();
    const renewal = new Date(now);
    renewal.setDate(renewal.getDate() + (result.tier === 'pro-annual' ? 365 : 30));
    setSubscription({
      tier: result.tier,
      trialActive: result.trialActive,
      startedAt: now.toISOString().slice(0, 10),
      renewalDate: renewal.toISOString().slice(0, 10),
    });
    setShowUpgradeModal(false);
  };

  const navigateTab = (tab: AppTab) => {
    setActiveTab(tab);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  return (
    <div className="min-h-dvh flex flex-col notebook-dots text-[#152C52]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 h-[54px] md:h-16 bg-[#FAF7F0]/95 backdrop-blur-md border-b border-[#152C52]/12 no-print">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Title */}
          <button
            type="button"
            onClick={() => navigateTab('cuaderno')}
            className="font-serif-display text-xl font-semibold tracking-tight text-[#152C52] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Fondo Claro
          </button>

          {/* Zone 2: 4 Single-line Nav Links */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#3C5275]"
          >
            <button
              type="button"
              onClick={() => navigateTab('cuaderno')}
              className={`min-h-[40px] px-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'cuaderno'
                  ? 'border-[#152C52] text-[#152C52] font-semibold'
                  : 'border-transparent hover:text-[#152C52]'
              }`}
            >
              Cuaderno
            </button>
            <button
              type="button"
              onClick={() => navigateTab('calendario')}
              className={`min-h-[40px] px-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'calendario'
                  ? 'border-[#152C52] text-[#152C52] font-semibold'
                  : 'border-transparent hover:text-[#152C52]'
              }`}
            >
              Calendario
            </button>
            <button
              type="button"
              onClick={() => navigateTab('plantillas')}
              className={`min-h-[40px] px-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'plantillas'
                  ? 'border-[#152C52] text-[#152C52] font-semibold'
                  : 'border-transparent hover:text-[#152C52]'
              }`}
            >
              Plantillas
            </button>
            <button
              type="button"
              onClick={() => navigateTab('presupuestos')}
              className={`min-h-[40px] px-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'presupuestos'
                  ? 'border-[#152C52] text-[#152C52] font-semibold'
                  : 'border-transparent hover:text-[#152C52]'
              }`}
            >
              Presupuestos
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => navigateTab('suscripcion')}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#152C52] text-[#FAF7F0] text-xs font-semibold hover:bg-[#1E3D70] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {subscription.tier === 'creator'
                ? 'Creador'
                : subscription.tier === 'free'
                  ? 'Suscripción'
                  : 'Plan Pro'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Notebook Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9 pb-24 md:pb-12">
        {activeTab === 'cuaderno' && (
          <NotebookOverview
            grants={CHILEAN_GRANTS}
            bookmarkedGrantIds={bookmarkedGrantIds}
            milestones={milestones}
            templates={GRANT_TEMPLATES}
            templateDrafts={templateDrafts}
            activeBudget={activeBudget}
            subscription={subscription}
            onNavigate={navigateTab}
            onToggleMilestone={handleToggleMilestone}
          />
        )}

        {activeTab === 'calendario' && (
          <CalendarView
            grants={CHILEAN_GRANTS}
            bookmarkedGrantIds={bookmarkedGrantIds}
            milestones={milestones}
            subscription={subscription}
            onToggleBookmark={handleToggleBookmark}
            onAddMilestone={handleAddMilestone}
            onToggleMilestone={handleToggleMilestone}
            onDeleteMilestone={handleDeleteMilestone}
            onRequestUpgrade={() => setShowUpgradeModal(true)}
          />
        )}

        {activeTab === 'plantillas' && (
          <TemplatesView
            templates={GRANT_TEMPLATES}
            drafts={templateDrafts}
            subscription={subscription}
            onUpdateField={handleUpdateTemplateField}
            onResetTemplate={handleResetTemplate}
            onRequestUpgrade={() => setShowUpgradeModal(true)}
          />
        )}

        {activeTab === 'presupuestos' && (
          <BudgetView
            budgets={budgets}
            activeBudgetId={activeBudget.id}
            subscription={subscription}
            onSelectBudget={setActiveBudgetId}
            onCreateBudget={handleCreateBudget}
            onUpdateRetention={handleUpdateRetention}
            onAddItem={handleAddBudgetItem}
            onDeleteItem={handleDeleteBudgetItem}
            onRequestUpgrade={() => setShowUpgradeModal(true)}
          />
        )}

        {activeTab === 'suscripcion' && (
          <SubscriptionView
            subscription={subscription}
            account={account}
            onSaveAccount={handleSaveAccount}
            onSelectPlan={handleSelectPlan}
          />
        )}
      </main>

      {/* Quiet Editorial Footer (Desktop) */}
      <footer className="hidden md:block border-t border-[#152C52]/10 bg-[#FAF7F0] no-print">
        <div className="max-w-7xl mx-auto px-8 py-5 flex items-center justify-between gap-4 text-xs text-[#647896]">
          <p>
            Fondo Claro · Guía de referencia para Fondart, Libro, Música, Audiovisual y
            Escénicas en Chile.
          </p>
          <div className="flex items-center gap-4">
            <PWAInstallButton />
            <button
              type="button"
              onClick={() => navigateTab('suscripcion')}
              className="text-[#214E8C] font-medium hover:underline cursor-pointer"
            >
              Administrar suscripción
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Tab Bar (Thumb Zone) */}
      <nav
        aria-label="Menú inferior móvil"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FAF7F0]/95 backdrop-blur-md border-t border-[#152C52]/12 pb-safe no-print"
      >
        <div className="grid grid-cols-5 items-center h-[58px]">
          {(
            [
              {id: 'cuaderno', label: 'Cuaderno', Icon: BookOpen},
              {id: 'calendario', label: 'Calendario', Icon: Calendar},
              {id: 'plantillas', label: 'Plantillas', Icon: FileText},
              {id: 'presupuestos', label: 'Presup.', Icon: Calculator},
              {id: 'suscripcion', label: 'Plan', Icon: Sparkles},
            ] as const
          ).map(({id, label, Icon}) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => navigateTab(id)}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                  active ? 'text-[#152C52] font-semibold' : 'text-[#647896]'
                }`}
              >
                <Icon className="w-[20px] h-[20px]" strokeWidth={active ? 2.2 : 1.75} />
                <span className="text-[10px] tracking-tight">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Quick Upgrade Modal */}
      {showUpgradeModal && (
        <div
          className="fixed inset-0 z-50 bg-[#152C52]/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="upgrade-modal-title"
        >
          <div className="w-full max-w-md bg-[#FFFDF8] border border-[#152C52]/15 rounded-t-3xl sm:rounded-2xl p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#647896]">Edición Gestión Cultural</p>
                <h2
                  id="upgrade-modal-title"
                  className="font-serif-display text-2xl font-semibold text-[#152C52] mt-0.5"
                >
                  Desbloquea todo tu cuaderno
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowUpgradeModal(false)}
                className="min-h-[44px] min-w-[44px] rounded-xl border border-[#152C52]/15 flex items-center justify-center text-[#152C52] cursor-pointer"
                aria-label="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-[#3C5275] leading-relaxed">
              Activa 7 días de prueba sin costo para usar las 7 plantillas editables, presupuestos
              ilimitados con cálculo líquido SII, exportación CSV y recordatorios ilimitados.
            </p>

            <div className="bg-[#FAF7F0] border border-[#152C52]/12 rounded-xl p-4 space-y-1">
              <p className="font-mono-ledger text-lg font-semibold text-[#152C52]">
                $59.900 CLP / año{' '}
                <span className="text-xs font-normal text-[#647896]">o $6.990 / mes</span>
              </p>
              <p className="text-xs text-[#465B7A]">Cancela en cualquier momento desde Plan.</p>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => handleSelectPlan('pro-annual', true)}
                className="min-h-[44px] w-full rounded-xl bg-[#152C52] text-[#FAF7F0] text-sm font-semibold hover:bg-[#1E3D70] transition-colors cursor-pointer"
              >
                Activar prueba gratuita (7 días)
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowUpgradeModal(false);
                  navigateTab('suscripcion');
                }}
                className="min-h-[44px] w-full rounded-xl border border-[#152C52]/20 bg-[#FAF7F0] text-[#152C52] text-sm font-medium hover:bg-[#F2ECE0] transition-colors cursor-pointer"
              >
                Comparar planes y detalles
              </button>
            </div>
          </div>
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
}
