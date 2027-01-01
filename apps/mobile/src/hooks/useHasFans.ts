import { useAccountStore } from '@/store/account-store';
import { useFansStore } from '@/store/fans-store';
import { usePlusStore } from '@/store/plus-store';

/**
 * The fans, and all that goes with them, belong to signIdol+: nothing of them
 * shows to the others. The server refuses them too.
 */
export const useHasFans = (): boolean => {
  const isOpen = useFansStore((state) => state.isOpen);
  const isPlus = usePlusStore((state) => state.isPlus);
  const hasAccount = useAccountStore(({ account }) => account !== null);
  return isOpen && isPlus && hasAccount;
};
