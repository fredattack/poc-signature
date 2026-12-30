import { t } from '@/i18n';
import type { ExportVariant } from '@/services/export/signature-image';

/** What can be shown and exported of a signed selfie. */
export const variantOptions = (): { value: ExportVariant; label: string }[] => [
  { value: 'signed', label: t('souvenir.signed') },
  { value: 'photo', label: t('souvenir.photo') },
  { value: 'signature', label: t('souvenir.signature') },
];
