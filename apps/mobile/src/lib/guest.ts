// Without an account: one autograph only, and for a few days

import { Signature } from '@signature/shared/types';
import { GUEST_KEEP_DAYS } from '@/constants/app';

const DAY = 24 * 60 * 60 * 1000;

export const keepUntilFrom = (now: Date): Date =>
  new Date(now.getTime() + GUEST_KEEP_DAYS * DAY);

/**
 * Only what was made under this rule has an end date. An older autograph, or
 * one that belongs to an account, is never erased.
 */
export const isExpired = (
  { keepUntil, userId }: Signature,
  now: Date
): boolean => !userId && keepUntil !== undefined && keepUntil <= now;

export const daysLeft = (keepUntil: Date, now: Date): number =>
  Math.max(1, Math.ceil((keepUntil.getTime() - now.getTime()) / DAY));
