import { useCallback } from 'react';
import { t } from '@/i18n';
import { fansApi, type Post } from '@/services/cloud/fans';
import { useFanAction } from './useFans';

/** Keeps an empty place on the wall for the star of a selfie, or frees it. */
export const useWish = (show: (text: string) => void) => {
  const { act } = useFanAction(show);
  return useCallback(
    async (post: Post) => {
      const star = post.star_name;
      const isDone = await act(async () => {
        if (!post.is_wished) {
          await fansApi.wish(post.id);
          return;
        }
        // The server knows a star by its name, however it was written
        const { id } = await fansApi.wish(post.id);
        await fansApi.forgetWish(id);
      });
      if (isDone) {
        show(t(post.is_wished ? 'fans.notWaiting' : 'fans.waiting', { star }));
      }
    },
    [act, show]
  );
};
