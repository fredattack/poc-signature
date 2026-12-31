import type { Signature } from '@signature/shared/types';

/**
 * Makes an autograph visible to the other fans. There is no public wall yet:
 * until there is a function here, no screen speaks of publishing.
 */
export const publish: ((signature: Signature) => Promise<void>) | null = null;
