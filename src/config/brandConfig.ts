import { BrandConfig } from '../types/restaurant';

/**
 * Centralized brand and restaurant configuration.
 * All temporary branding, Lahore branch placeholders, hours, and payment settings
 * live here and are synchronized with database `site_settings` when configured in Admin.
 */
export const DEFAULT_BRAND_CONFIG: BrandConfig = {
  isTemporaryBrand: true,
  name: 'Zaafran & Ember',
  shortMark: 'Z&E',
  urduTitle: 'زعفران اینڈ ایمبر',
  tagline: 'Saffron Rice & Charcoal Craft',
  city: 'Lahore',
  country: 'Pakistan',
  address: 'Commercial Zone, Gulberg III (Branch Address Configurable in Admin), Lahore',
  mapEmbedNote: 'Exact Lahore storefront pin and Google Maps coordinates can be updated from Admin Settings.',
  phoneDisplay: '+92 300 000 0000 (Placeholder)',
  phoneRaw: '+923000000000',
  whatsappRaw: '923000000000',
  email: 'orders@zaafranandember.example',
  openingHours: {
    days: 'Monday – Sunday',
    hours: '12:00 PM – 12:30 AM (PKT)',
    fridayNote: 'Friday Jummah Break: 1:00 PM – 2:30 PM',
  },
  social: {
    instagram: 'https://instagram.com',
    facebook: 'https://facebook.com',
  },
  currency: 'PKR',
  timezone: 'Asia/Karachi',
  taxRatePercent: 0,
  paymentMethods: [
    {
      id: 'cod',
      label: 'Cash on Delivery / Pickup',
      description: 'Pay in cash when your order arrives at your doorstep or upon restaurant pickup.',
      enabled: true,
      requiresVerification: false,
    },
    {
      id: 'bank_transfer',
      label: 'Bank Transfer (IBFT)',
      description: 'Direct bank transfer. Order enters verification until transfer receipt is confirmed.',
      enabled: true,
      requiresVerification: true,
      instructions: 'Bank IBAN details can be configured in Admin Settings before going live.',
    },
    {
      id: 'easypaisa',
      label: 'Easypaisa',
      description: 'Available once Easypaisa merchant credentials are connected by the restaurant.',
      enabled: false,
      requiresVerification: true,
    },
    {
      id: 'jazzcash',
      label: 'JazzCash',
      description: 'Available once JazzCash merchant credentials are connected by the restaurant.',
      enabled: false,
      requiresVerification: true,
    },
  ],
  legalEntityPlaceholder: 'Zaafran & Ember Hospitality (Working Placeholder Name — Pending Registration)',
};

export function formatPkr(amount: number): string {
  return `PKR ${Math.round(amount).toLocaleString('en-PK')}`;
}

export function validatePakistaniPhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s\-()]/g, '');
  return /^(\+92|0092|0)?3[0-9]{9}$/.test(cleaned);
}

export function normalizePakistaniPhone(phone: string): string {
  const cleaned = phone.replace(/[\s\-()]/g, '');
  if (cleaned.startsWith('+92')) return cleaned;
  if (cleaned.startsWith('0092')) return `+${cleaned.slice(2)}`;
  if (cleaned.startsWith('03')) return `+92${cleaned.slice(1)}`;
  if (cleaned.startsWith('3') && cleaned.length === 10) return `+92${cleaned}`;
  return cleaned;
}
