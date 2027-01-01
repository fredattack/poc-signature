import type { Signature } from '@signature/shared/types';
import { useQueryClient } from '@tanstack/react-query';
import { useHasFans } from '@/hooks/useHasFans';
import { t } from '@/i18n';
import { ApiError } from '@/services/cloud/api';
import { fansApi, type Post } from '@/services/cloud/fans';
import { useAccountStore } from '@/store/account-store';

/**
 * Makes an autograph visible to the other fans. Resolves to null when the
 * fan first has to choose a name and accept the rules.
 */
export type Publish = (
  signature: Signature,
  groupIds?: string[]
) => Promise<Post | null>;

const myProfile = () =>
  fansApi.me().catch((error: unknown) => {
    if (error instanceof ApiError && error.code === 'profile_required') {
      return null;
    }
    throw error;
  });

export const publish: Publish = async (signature, groupIds = []) => {
  const me = await myProfile();
  if (!me?.has_accepted_rules) {
    return null;
  }
  // The server publishes the copy it has: it must be the last one
  await useAccountStore.getState().sync();
  return fansApi.publish({
    signature_id: signature.id,
    star_name: signature.celebrityName,
    city: signature.location?.city,
    phrase: signature.memory,
    group_ids: groupIds,
  });
};

/** What to tell the fan: a server may have each picture checked first. */
export const sentText = ({ status }: Post): string =>
  t(status === 'visible' ? 'fans.published' : 'fans.sent');

/** Null without the fans, which signIdol+ opens: no screen speaks of publishing then. */
export const usePublish = (): Publish | null => {
  const queryClient = useQueryClient();
  const hasFans = useHasFans();
  if (!hasFans) {
    return null;
  }
  return async (signature, groupIds) => {
    const post = await publish(signature, groupIds);
    void queryClient.invalidateQueries({ queryKey: ['fans'] });
    return post;
  };
};
