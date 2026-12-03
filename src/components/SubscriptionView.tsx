import React, {useState} from 'react';
import {
  Check,
  KeyRound,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  UserCheck,
} from 'lucide-react';
import {PlanTier, SubscriptionState} from '../types';
import {
  AccountProfile,
  CHILEAN_REGIONS,
  CREATOR_EMAIL,
  isCreatorAccount,
} from '../services/accountService';
import {
  getRuntimePlatform,
  restoreStorePurchases,
  STORE_OFFERINGS,
} from '../services/billingService';
import {IllustratedFrame} from './IllustratedFrame';
import {PWAInstallButton} from './PWAInstallButton';

interface SubscriptionViewProps {
  subscription: SubscriptionState;
  account: AccountProfile;
  onSaveAccount: (profile: AccountProfile) => void;
  onSelectPlan: (tier: PlanTier, trialActive: boolean) => void;
}

export const SubscriptionView: React.FC<SubscriptionViewProps> = ({
  subscription,
  account,
  onSaveAccount,
  onSelectPlan,
}) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>(
    subscription.tier === 'pro-monthly' ? 'monthly' : 'annual',
  );
  const [formState, setFormState] = useState<AccountProfile>(account);
  const [accountSavedMsg, setAccountSavedMsg] = useState('');
  const [restoreMsg, setRestoreMsg] = useState('');

  const [creatorEmail, setCreatorEmail] = useState('');
  const [creatorError, setCreatorError] = useState('');

  const isPro = subscription.tier !== 'free';
  const isCreator = subscription.tier === 'creator';
  const runtime = getRuntimePlatform();

  const monthlyOffering = STORE_OFFERINGS[0];
  const annualOffering = STORE_OFFERINGS[1];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveAccount(formState);
    if (isCreatorAccount(formState.email)) {
      onSelectPlan('creator', false);
      setAccountSavedMsg('Perfil guardado y Acceso Creador Vitalicio activado.');
    } else {
      setAccountSavedMsg('Perfil de postulante guardado en tu cuaderno.');
    }
    setTimeout(() => setAccountSavedMsg(''), 4000);
  };

  const handleActivateCreator = (e: React.FormEvent) => {
    e.preventDefault();
    if (isCreatorAccount(creatorEmail)) {
      setCreatorError('');
      const updated = {...formState, email: creatorEmail.trim()};
      setFormState(updated);
      onSaveAccount(updated);
      onSelectPlan('creator', false);
      setCreatorEmail('');
    } else {
      setCreatorError('Ese correo no coincide con el creador registrado de Fondo Claro.');
    }
  };

  const handleRestore = async () => {
    const res = await restoreStorePurchases(subscription.tier, formState.email || account.email);
    if (res.success && res.tier !== subscription.tier) {
      onSelectPlan(res.tier, res.trialActive);
    }
    setRestoreMsg(res.message);
  };

  return (
    <div className="space-y-8">
      {/* Header & Billing Switcher */}
      <div className="bg-[#FFFDF8] border border-[#152C52]/12 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs text-[#647896] font-medium">
            Cuenta y Suscripción · {runtime.storeLabel}
          </p>
          <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#152C52]">
            Elige el cuaderno para tus postulaciones
          </h1>
          <p className="text-sm text-[#3C5275] leading-relaxed">
            Comienza sin costo con el calendario completo de fondos chilenos o activa la Edición
            Gestión Cultural con 7 días de prueba para desbloquear plantillas completas, cálculo
            líquido de boletas SII y presupuestos ilimitados.
          </p>
        </div>

        <div className="inline-flex items-center p-1 bg-[#F2ECE0] rounded-xl border border-[#152C52]/10 shrink-0 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setBillingCycle('monthly')}
            className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              billingCycle === 'monthly'
                ? 'bg-[#152C52] text-[#FAF7F0]'
                : 'text-[#3C5275] hover:text-[#152C52]'
            }`}
          >
            Mensual
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle('annual')}
            className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              billingCycle === 'annual'
                ? 'bg-[#152C52] text-[#FAF7F0]'
                : 'text-[#3C5275] hover:text-[#152C52]'
            }`}
          >
            Anual (ahorra 28%)
          </button>
        </div>
      </div>

      {/* Plan Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {/* Free Plan */}
        <article className="bg-[#FFFDF8] border border-[#152C52]/14 rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-serif-display text-2xl font-semibold text-[#152C52]">
                Cuaderno Inicial
              </h2>
              <span className="text-xs text-[#647896]">
                {subscription.tier === 'free' ? 'Plan actual' : 'Sin costo'}
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="font-mono-ledger text-3xl font-semibold text-[#152C52]">
                $0 CLP
              </span>
              <span className="text-xs text-[#647896]">para siempre</span>
            </div>

            <p className="text-sm text-[#3C5275]">
              Ideal para revisar fechas clave del ciclo cultural y preparar el borrador base de una
              postulación.
            </p>

            <ul className="space-y-2.5 pt-3 border-t border-[#152C52]/10 text-sm text-[#152C52]">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#2A6558] mt-0.5 shrink-0" />
                <span>Calendario completo de fondos culturales chilenos</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#2A6558] mt-0.5 shrink-0" />
                <span>2 plantillas esenciales (Resumen Ejecutivo y Objetivos)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#2A6558] mt-0.5 shrink-0" />
                <span>1 libro de presupuesto activo (hasta 6 partidas)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#2A6558] mt-0.5 shrink-0" />
                <span>Hasta 4 hitos personales en calendario</span>
              </li>
            </ul>
          </div>

          <button
            type="button"
            disabled={subscription.tier === 'free'}
            onClick={() => onSelectPlan('free', false)}
            className={`min-h-[44px] w-full px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
              subscription.tier === 'free'
                ? 'bg-[#F2ECE0] text-[#647896] cursor-default'
                : 'border border-[#152C52]/20 bg-[#FAF7F0] text-[#152C52] hover:bg-[#F2ECE0] cursor-pointer'
            }`}
          >
            {subscription.tier === 'free' ? 'Plan activo actualmente' : 'Cambiar a Plan Inicial'}
          </button>
        </article>

        {/* Pro Plan */}
        <article className="bg-[#152C52] text-[#FAF7F0] rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-serif-display text-2xl font-semibold text-[#FAF7F0]">
                Edición Gestión Cultural
              </h2>
              <span className="text-xs text-[#B9CCE6]">
                {isCreator
                  ? 'Acceso Creador activo ($0)'
                  : isPro
                    ? subscription.trialActive
                      ? 'Prueba de 7 días activa'
                      : 'Suscripción activa'
                    : 'Recomendado'}
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="font-mono-ledger text-3xl font-semibold text-[#FAF7F0]">
                {isCreator
                  ? '$0 CLP'
                  : billingCycle === 'annual'
                    ? annualOffering.priceLabel
                    : monthlyOffering.priceLabel}
              </span>
              <span className="text-xs text-[#B9CCE6]">
                {isCreator
                  ? 'vitalicio por creación'
                  : billingCycle === 'annual'
                    ? '/ año ($4.992 al mes)'
                    : '/ mes'}
              </span>
            </div>

            <p className="text-sm text-[#D6E1F0]">
              Diseñada para artistas, compañías, editoriales independientes y gestores culturales
              que postulan a múltiples fondos durante el año.
            </p>

            <ul className="space-y-2.5 pt-3 border-t border-[#FAF7F0]/15 text-sm text-[#FAF7F0]">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#B9CCE6] mt-0.5 shrink-0" />
                <span>Las 7 plantillas guiadas (incluye Carta de Compromiso y Mediación)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#B9CCE6] mt-0.5 shrink-0" />
                <span>Presupuestos y proyectos ilimitados con exportación CSV / Excel</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#B9CCE6] mt-0.5 shrink-0" />
                <span>Conversor automático de honorarios Líquido ↔ Bruto (tasas SII 2026–2028)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#B9CCE6] mt-0.5 shrink-0" />
                <span>Recordatorios ilimitados y acceso sin conexión en iOS y Android</span>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              disabled={isCreator}
              onClick={() =>
                onSelectPlan(
                  billingCycle === 'annual' ? 'pro-annual' : 'pro-monthly',
                  !isPro,
                )
              }
              className={`min-h-[44px] w-full px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                isCreator
                  ? 'bg-[#FAF7F0]/90 text-[#152C52] cursor-default'
                  : 'bg-[#FAF7F0] text-[#152C52] hover:bg-[#F2ECE0] cursor-pointer'
              }`}
            >
              {isCreator
                ? 'Acceso Creador Vitalicio Activo'
                : isPro
                  ? subscription.tier ===
                    (billingCycle === 'annual' ? 'pro-annual' : 'pro-monthly')
                    ? 'Suscripción activa en este plan'
                    : `Cambiar a facturación ${billingCycle === 'annual' ? 'anual' : 'mensual'}`
                  : 'Comenzar prueba gratuita de 7 días'}
            </button>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#B9CCE6]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                {isCreator
                  ? 'Cortesía permanente para creador'
                  : `ID tienda: ${billingCycle === 'annual' ? annualOffering.productId : monthlyOffering.productId}`}
              </span>
              <button
                type="button"
                onClick={handleRestore}
                className="inline-flex items-center gap-1 underline hover:text-[#FAF7F0] min-h-[36px] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restaurar compras
              </button>
            </div>
            {restoreMsg && (
              <p className="text-xs text-[#FAF7F0] bg-[#FAF7F0]/10 rounded-lg px-3 py-2">
                {restoreMsg}
              </p>
            )}
          </div>
        </article>
      </div>

      {/* Account Profile + Creator Courtesy Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Account Profile Card */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-7 bg-[#FFFDF8] border border-[#152C52]/14 rounded-2xl p-6 sm:p-7 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#152C52]/10 pb-3">
            <div className="flex items-center gap-2 text-xs font-medium text-[#214E8C]">
              <UserCheck className="w-4 h-4" />
              <span>Ficha de cuenta y postulante</span>
            </div>
            <span className="font-mono-ledger text-xs text-[#647896]">cl.fondoclaro.app</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#3C5275] mb-1">
                Nombre o responsable
              </label>
              <input
                type="text"
                value={formState.fullName}
                onChange={(e) => setFormState({...formState, fullName: e.target.value})}
                placeholder="Ej. Víctor Urbina"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#152C52]/20 bg-[#FAF7F0] text-sm text-[#152C52] focus:outline-none focus:border-[#214E8C]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3C5275] mb-1">
                Correo electrónico
              </label>
              <input
                type="email"
                value={formState.email}
                onChange={(e) => setFormState({...formState, email: e.target.value})}
                placeholder="correo@ejemplo.cl"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#152C52]/20 bg-[#FAF7F0] text-sm text-[#152C52] focus:outline-none focus:border-[#214E8C]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3C5275] mb-1">
                Compañía, editorial o colectivo
              </label>
              <input
                type="text"
                value={formState.organization}
                onChange={(e) => setFormState({...formState, organization: e.target.value})}
                placeholder="Opcional"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#152C52]/20 bg-[#FAF7F0] text-sm text-[#152C52] focus:outline-none focus:border-[#214E8C]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3C5275] mb-1">
                Región de postulación
              </label>
              <select
                value={formState.region}
                onChange={(e) => setFormState({...formState, region: e.target.value})}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#152C52]/20 bg-[#FAF7F0] text-sm text-[#152C52]"
              >
                {CHILEAN_REGIONS.map((reg) => (
                  <option key={reg} value={reg}>
                    {reg}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <span className="text-xs text-[#2A6558] font-medium">{accountSavedMsg}</span>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#152C52] text-[#FAF7F0] text-xs font-semibold hover:bg-[#1E3D70] transition-colors cursor-pointer"
            >
              Guardar ficha de cuenta
            </button>
          </div>
        </form>

        {/* Creator Lifetime Access Section */}
        <section className="lg:col-span-5 bg-[#FFFDF8] border border-[#152C52]/14 rounded-2xl p-6 sm:p-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-medium text-[#214E8C]">
              <KeyRound className="w-4 h-4" />
              <span>Acceso gratuito de creador</span>
            </div>
            {isCreator && (
              <span className="text-xs font-semibold text-[#2A6558]">
                Activo · {CREATOR_EMAIL}
              </span>
            )}
          </div>

          <h2 className="font-serif-display text-xl font-semibold text-[#152C52]">
            ¿Eres el creador de Fondo Claro?
          </h2>
          <p className="text-sm text-[#3C5275]">
            Ingresa tu correo registrado para desbloquear todas las funciones Pro sin pagar
            suscripción en iOS, Android o Web.
          </p>

          <form onSubmit={handleActivateCreator} className="space-y-3">
            <input
              type="email"
              required
              value={creatorEmail}
              onChange={(e) => {
                setCreatorEmail(e.target.value);
                setCreatorError('');
              }}
              placeholder="Correo del creador"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#152C52]/20 bg-[#FAF7F0] text-sm text-[#152C52] focus:outline-none focus:border-[#214E8C]"
            />
            <button
              type="submit"
              className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-[#152C52] text-[#FAF7F0] text-xs font-semibold hover:bg-[#1E3D70] transition-colors cursor-pointer"
            >
              Activar acceso gratuito
            </button>
          </form>

          {creatorError && <p className="text-xs font-medium text-[#9E3B33]">{creatorError}</p>}
        </section>
      </div>

      {/* Apple & Android App Installation Card */}
      <section className="bg-[#FFFDF8] border border-[#152C52]/12 rounded-2xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-3 flex justify-center md:justify-start">
          <IllustratedFrame
            src="/src/assets/images/app_icon_emblem_1796311505658.jpg"
            alt="Emblema de la aplicación Fondo Claro para iPhone y Android"
            className="w-32 h-32 sm:w-36 sm:h-36 rounded-3xl"
          />
        </div>
        <div className="md:col-span-9 space-y-3">
          <div className="flex items-center gap-2 text-xs font-medium text-[#647896]">
            <Smartphone className="w-4 h-4 text-[#214E8C]" />
            <span>Empaquetado Capacitor para Apple App Store y Google Play</span>
          </div>
          <h2 className="font-serif-display text-xl sm:text-2xl font-semibold text-[#152C52]">
            Lleva Fondo Claro en tu pantalla de inicio o compílalo para tiendas
          </h2>
          <p className="text-sm text-[#3C5275] leading-relaxed max-w-2xl">
            Instala Fondo Claro directamente como PWA en tu iPhone, iPad o Android, o exporta el
            proyecto con Capacitor (<span className="font-mono-ledger">cl.fondoclaro.app</span>)
            para generar los paquetes nativos de App Store y Google Play.
          </p>
          <div className="pt-1">
            <PWAInstallButton variant="card" />
          </div>
        </div>
      </section>
    </div>
  );
};
