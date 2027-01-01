import type { Signature } from '@signature/shared/types';
import { useQueryClient } from '@tanstack/react-query';
import { ApiError } from '@/services/cloud/api';
import { fansApi } from '@/services/cloud/fans';
import { useAccountStore } from '@/store/account-store';
import { useFansStore } from '@/store/fans-store';

/**
 * Makes an autograph visible to the other fans. Resolves to false when the fan
 * first has to choose a name and accept the rules.
 */
export type Publish = (
  signature: Signature,
  groupIds?: string[]
) => Promise<boolean>;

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
    return false;
  }
  // The server publishes the copy it has: it must be the last one
  await useAccountStore.getState().sync();
  await fansApi.publish({
    signature_id: signature.id,
    star_name: signature.celebrityName,
    city: signature.location?.city,
    phrase: signature.memory,
    group_ids: groupIds,
  });
  return true;
};

/** Null while there is no public wall: no screen speaks of publishing then. */
export const usePublish = (): Publish | null => {
  const queryClient = useQueryClient();
  const isOpen = useFansStore((state) => state.isOpen);
  const hasAccount = useAccountStore((state) => state.account !== null);
  if (!isOpen || !hasAccount) {
    return null;
  }
  return async (signature, groupIds) => {
    const isPublished = await publish(signature, groupIds);
    void queryClient.invalidateQueries({ queryKey: ['fans'] });
    return isPublished;
  };
};
