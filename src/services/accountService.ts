export interface AccountProfile {
  id: string;
  fullName: string;
  email: string;
  organization: string;
  region: string;
  updatedAt: string;
}

export const CREATOR_EMAIL = 'victorurbinarojas@gmail.com';
const ACCOUNT_STORAGE_KEY = 'fondoclaro_account_v1';

export const CHILEAN_REGIONS = [
  'Región de Arica y Parinacota',
  'Región de Tarapacá',
  'Región de Antofagasta',
  'Región de Atacama',
  'Región de Coquimbo',
  'Región de Valparaíso',
  'Región Metropolitana de Santiago',
  'Región del Libertador General Bernardo O’Higgins',
  'Región del Maule',
  'Región de Ñuble',
  'Región del Biobío',
  'Región de La Araucanía',
  'Región de Los Ríos',
  'Región de Los Lagos',
  'Región de Aysén',
  'Región de Magallanes y de la Antártica Chilena',
];

export const DEFAULT_ACCOUNT: AccountProfile = {
  id: 'local-notebook-user',
  fullName: '',
  email: '',
  organization: '',
  region: 'Región Metropolitana de Santiago',
  updatedAt: new Date().toISOString().slice(0, 10),
};

export function loadAccountProfile(): AccountProfile {
  try {
    const raw = localStorage.getItem(ACCOUNT_STORAGE_KEY);
    if (!raw) return DEFAULT_ACCOUNT;
    return {...DEFAULT_ACCOUNT, ...(JSON.parse(raw) as Partial<AccountProfile>)};
  } catch {
    return DEFAULT_ACCOUNT;
  }
}

export function saveAccountProfile(profile: AccountProfile): AccountProfile {
  const updated: AccountProfile = {
    ...profile,
    updatedAt: new Date().toISOString().slice(0, 10),
  };
  localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

export function isCreatorAccount(email: string): boolean {
  return email.trim().toLowerCase() === CREATOR_EMAIL;
}
