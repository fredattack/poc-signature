import { useCallback, useMemo, useState } from 'react';
import {
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { t } from '@/i18n';
import { ApiError } from '@/services/cloud/api';
import {
  fansApi,
  type MyFan,
  type Page,
  type Post,
} from '@/services/cloud/fans';
import { useAccountStore } from '@/store/account-store';
import { useFansStore } from '@/store/fans-store';
import { useHasFans } from './useHasFans';

/** Others publish at any time: older than this, a page is read again. */
const FRESH = 30 * 1000;

/** The answers of one account never show in another one. */
const useKey = (path: string) => {
  const accountId = useAccountStore(({ account }) => account?.id);
  const isAllowed = useHasFans();
  return {
    key: ['fans', accountId, path],
    isAllowed,
  };
};

/** A refusal will not change by asking again. */
const retry = (count: number, error: Error) =>
  count < 2 && !(error instanceof ApiError && error.status >= 400);

/** Reads one address of the Fans tab. */
export const useFanData = <T>(path: string, isEnabled = true) => {
  const { key, isAllowed } = useKey(path);
  return useQuery({
    queryKey: key,
    queryFn: () => fansApi.get<T>(path),
    enabled: isAllowed && isEnabled,
    staleTime: FRESH,
    retry,
  });
};

/** The profile of this fan; `hasNone` when it is still to be made. */
export const useMe = () => {
  const { data, error, isPending, refetch } = useFanData<MyFan>('/profile');
  return {
    me: data,
    hasNone: error instanceof ApiError && error.code === 'profile_required',
    error,
    isPending,
    refetch,
  };
};

/**
 * Whether there is a fan profile to erase. Read without signIdol+ too: a fan
 * may always take back what they gave.
 */
export const useCanErase = (): boolean => {
  const { key } = useKey('/profile');
  const isOpen = useFansStore((state) => state.isOpen);
  const hasAccount = useAccountStore(({ account }) => account !== null);
  const { data } = useQuery({
    queryKey: key,
    queryFn: () => fansApi.me(),
    enabled: isOpen && hasAccount,
    staleTime: FRESH,
    retry,
  });
  // Suspended, the selfies are withdrawn one by one
  return data?.is_suspended === false;
};

/** A list of selfies, read page after page. */
export const useFanPosts = (path: string, isEnabled = true) => {
  const { key, isAllowed } = useKey(path);
  const query = useInfiniteQuery({
    queryKey: key,
    queryFn: ({ pageParam }) => fansApi.page<Post>(path, pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (last: Page<Post>) => last.meta?.next_cursor ?? null,
    enabled: isAllowed && isEnabled,
    staleTime: FRESH,
    retry,
  });
  const { data, hasNextPage, isFetchingNextPage, fetchNextPage } = query;
  const posts = useMemo(
    () => data?.pages.flatMap((page) => page.data) ?? [],
    [data]
  );
  const more = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);
  return { ...query, posts, more };
};

export const errorText = (error: unknown): string => {
  if (error instanceof ApiError) {
    if (error.status === 0) {
      return t('account.offline');
    }
    if (error.status === 429) {
      return t('account.tooMany');
    }
  }
  return t('account.failed');
};

/**
 * Runs what the fan asks, then reads again what is on screen. Resolves to
 * whether it worked; a failure is shown.
 */
export const useFanAction = (show: (text: string) => void) => {
  const queryClient = useQueryClient();
  const [isRunning, setIsRunning] = useState(false);
  const act = useCallback(
    async (
      action: () => Promise<unknown>,
      textOf: (error: unknown) => string = errorText
    ): Promise<boolean> => {
      setIsRunning(true);
      try {
        await action();
        await queryClient.invalidateQueries({ queryKey: ['fans'] });
        return true;
      } catch (error) {
        show(textOf(error));
        return false;
      } finally {
        setIsRunning(false);
      }
    },
    [queryClient, show]
  );
  return { act, isRunning };
};
