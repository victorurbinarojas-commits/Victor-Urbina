export type AppTab = 'cuaderno' | 'calendario' | 'plantillas' | 'presupuestos' | 'suscripcion';

export type GrantStatus = 'Abierta' | 'Cierre próximo' | 'Próxima apertura' | 'Cerrada';

export type GrantDiscipline =
  | 'Fondart Nacional'
  | 'Fondart Regional'
  | 'Libro y Lectura'
  | 'Música Nacional'
  | 'Audiovisual'
  | 'Artes Escénicas'
  | 'Patrimonio'
  | 'Internacional y Leyes';

export interface CulturalGrant {
  id: string;
  title: string;
  institution: string;
  discipline: GrantDiscipline;
  line: string;
  openDate: string; // YYYY-MM-DD
  closeDate: string; // YYYY-MM-DD
  resultsDate: string;
  maxAmountCLP: number;
  maxAmountLabel: string;
  status: GrantStatus;
  cofinancingNote: string;
  summary: string;
  requirements: string[];
  officialUrl: string;
}

export interface CustomMilestone {
  id: string;
  grantId?: string;
  title: string;
  date: string; // YYYY-MM-DD
  note: string;
  completed: boolean;
}

export interface TemplateField {
  id: string;
  label: string;
  placeholder: string;
  hint: string;
  maxChars: number;
  rows: number;
  defaultValue: string;
}

export interface GrantTemplate {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  tier: 'free' | 'pro';
  estimatedMinutes: number;
  fields: TemplateField[];
}

export type BudgetCategory =
  | 'Honorarios y RRHH'
  | 'Operación y Producción'
  | 'Difusión y Mediación'
  | 'Equipamiento e Inversión'
  | 'Administración e Imprevistos';

export type FundingSource = 'Fondo Solicitado' | 'Aporte Propio Pecuniario' | 'Aporte Valorado';

export interface BudgetLineItem {
  id: string;
  category: BudgetCategory;
  description: string;
  quantity: number;
  unitLabel: string;
  unitAmount: number;
  source: FundingSource;
  isHonorario?: boolean;
  honorarioMode?: 'bruto' | 'liquido';
}

export interface ProjectBudget {
  id: string;
  name: string;
  targetGrant: string;
  maxCeilingCLP: number;
  retentionRate: number; // e.g., 0.1525 for 15.25% Chilean Boleta de Honorarios
  updatedAt: string;
  items: BudgetLineItem[];
}

export type PlanTier = 'free' | 'pro-monthly' | 'pro-annual' | 'creator';

export interface SubscriptionState {
  tier: PlanTier;
  trialActive: boolean;
  startedAt: string;
  renewalDate: string;
}
