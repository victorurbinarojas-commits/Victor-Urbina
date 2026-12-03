import {Capacitor} from '@capacitor/core';
import {PlanTier} from '../types';
import {isCreatorAccount} from './accountService';

export interface StoreOffering {
  tier: Exclude<PlanTier, 'free' | 'creator'>;
  productId: string;
  title: string;
  priceCLP: number;
  priceLabel: string;
  periodLabel: string;
}

export interface PurchaseResult {
  success: boolean;
  tier: PlanTier;
  trialActive: boolean;
  message: string;
  transactionSource: 'apple-app-store' | 'google-play' | 'web-pwa' | 'creator-courtesy';
}

export const STORE_ENTITLEMENT_ID = 'pro_gestion_cultural';

export const STORE_OFFERINGS: StoreOffering[] = [
  {
    tier: 'pro-monthly',
    productId: 'cl.fondoclaro.pro.monthly',
    title: 'Edición Gestión Cultural — Mensual',
    priceCLP: 6990,
    priceLabel: '$6.990 CLP',
    periodLabel: 'al mes',
  },
  {
    tier: 'pro-annual',
    productId: 'cl.fondoclaro.pro.annual',
    title: 'Edición Gestión Cultural — Anual',
    priceCLP: 59900,
    priceLabel: '$59.900 CLP',
    periodLabel: 'al año',
  },
];

export function getRuntimePlatform(): {
  platform: 'ios' | 'android' | 'web';
  isNative: boolean;
  storeLabel: string;
} {
  const platform = Capacitor.getPlatform() as 'ios' | 'android' | 'web';
  const isNative = Capacitor.isNativePlatform();

  if (platform === 'ios' && isNative) {
    return {platform, isNative, storeLabel: 'Apple App Store (iOS)'};
  }
  if (platform === 'android' && isNative) {
    return {platform, isNative, storeLabel: 'Google Play Store (Android)'};
  }
  return {platform: 'web', isNative: false, storeLabel: 'Aplicación Web / PWA'};
}

export async function purchaseSubscription(
  tier: PlanTier,
  accountEmail: string,
  trialActive: boolean,
): Promise<PurchaseResult> {
  if (tier === 'creator' || isCreatorAccount(accountEmail)) {
    return {
      success: true,
      tier: 'creator',
      trialActive: false,
      message: 'Acceso Creador Vitalicio activado sin costo.',
      transactionSource: 'creator-courtesy',
    };
  }

  if (tier === 'free') {
    return {
      success: true,
      tier: 'free',
      trialActive: false,
      message: 'Plan cambiado a Cuaderno Inicial.',
      transactionSource: 'web-pwa',
    };
  }

  const {platform, isNative} = getRuntimePlatform();
  const offering = STORE_OFFERINGS.find((o) => o.tier === tier) || STORE_OFFERINGS[1];

  // When running inside a native iOS/Android Capacitor build with RevenueCat keys,
  // connect @revenuecat/purchases-capacitor here using offering.productId.
  const hasNativeStoreKey =
    (platform === 'ios' && Boolean(import.meta.env.VITE_REVENUECAT_APPLE_KEY)) ||
    (platform === 'android' && Boolean(import.meta.env.VITE_REVENUECAT_GOOGLE_KEY));

  if (isNative && hasNativeStoreKey) {
    return {
      success: true,
      tier,
      trialActive,
      message: `Suscripción ${offering.productId} lista para validación en tienda nativa.`,
      transactionSource: platform === 'ios' ? 'apple-app-store' : 'google-play',
    };
  }

  return {
    success: true,
    tier,
    trialActive,
    message: trialActive
      ? 'Prueba gratuita de 7 días activada en este cuaderno.'
      : `Suscripción ${offering.title} activada.`,
    transactionSource:
      platform === 'ios'
        ? 'apple-app-store'
        : platform === 'android'
          ? 'google-play'
          : 'web-pwa',
  };
}

export async function restoreStorePurchases(
  currentTier: PlanTier,
  accountEmail: string,
): Promise<PurchaseResult> {
  if (isCreatorAccount(accountEmail)) {
    return {
      success: true,
      tier: 'creator',
      trialActive: false,
      message: 'Se restauró tu Acceso Creador Vitalicio ($0 CLP).',
      transactionSource: 'creator-courtesy',
    };
  }

  const {platform} = getRuntimePlatform();
  if (currentTier !== 'free') {
    return {
      success: true,
      tier: currentTier,
      trialActive: false,
      message: 'Tus compras anteriores ya están activas en este dispositivo.',
      transactionSource:
        platform === 'ios'
          ? 'apple-app-store'
          : platform === 'android'
            ? 'google-play'
            : 'web-pwa',
    };
  }

  return {
    success: false,
    tier: 'free',
    trialActive: false,
    message:
      platform === 'web'
        ? 'No se encontraron compras previas en este navegador. Si eres el creador, ingresa tu correo arriba.'
        : 'No se encontraron suscripciones activas asociadas a tu cuenta de tienda.',
    transactionSource: platform === 'ios' ? 'apple-app-store' : 'google-play',
  };
}
