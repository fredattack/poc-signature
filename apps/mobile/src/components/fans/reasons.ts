import type { TranslationKey } from '@/i18n';
import type { ReportReason } from '@/services/cloud/fans';

export const REASON_KEYS: Record<ReportReason | 'appeal', TranslationKey> = {
  its_me: 'fans.itsMe',
  fake: 'fans.fake',
  insult: 'fans.insult',
  sexual: 'fans.sexual',
  danger: 'fans.danger',
  impersonation: 'fans.impersonation',
  other: 'fans.other',
  appeal: 'fans.appeal',
};
