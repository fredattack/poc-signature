/**
 * Signatures Store
 *
 * The signatures of this phone. `services/cloud/signatures-sync` keeps them in
 * step with the account, if there is one.
 */

import { useMemo } from 'react';
import { create } from 'zustand';
import {
  Signature,
  SignatureStatus,
  SyncStatus,
} from '@signature/shared/types';
import * as FileSystem from 'expo-file-system/legacy';
import { fileSystem } from '../services/storage/file-system';
import { asyncStorage } from '../services/storage/async-storage';
import { isExpired } from '../lib/guest';
import { fromStored, toStored } from '../lib/stored-signature';
import { STORAGE_KEYS } from '@signature/shared/utils';

// ============================================================================
// TYPES
// ============================================================================

interface SignaturesState {
  signatures: Signature[];
  isLoading: boolean;
  /** Read once from the phone, whatever came out of it. */
  isLoaded: boolean;
  error: string | null;

  // Actions
  loadSignatures: () => Promise<void>;
  addSignature: (signature: Signature) => Promise<void>;
  updateSignature: (id: string, updates: Partial<Signature>) => Promise<void>;
  removeSignature: (id: string) => Promise<void>;
  getById: (id: string) => Signature | undefined;
  getAll: () => Signature[];
  getActiveSignatures: () => Signature[];

  // Used by the sync
  markAsSent: (
    id: string,
    accountId: string,
    cloudVersion: string,
    isUpToDate: boolean
  ) => Promise<void>;
  receiveSignature: (signature: Signature) => Promise<void>;
  forgetSignatures: (ids: string[]) => Promise<void>;

  // Used when the account opens or closes
  keepForGood: () => Promise<void>;
  removeExpired: (now: Date) => Promise<void>;
}

const persist = async (signatures: Signature[]): Promise<void> => {
  const saved = await asyncStorage.set(
    STORAGE_KEYS.SIGNATURES,
    signatures.map(toStored)
  );
  if (!saved) {
    throw new Error('The signatures could not be saved');
  }
};

/**
 * Show the change at once, so that two quick changes never start from the same
 * old list, and take it back if it cannot be saved.
 */
const commit = async (signatures: Signature[]): Promise<void> => {
  const previous = useSignaturesStore.getState().signatures;
  useSignaturesStore.setState({ signatures });
  try {
    await persist(signatures);
  } catch (error) {
    useSignaturesStore.setState({ signatures: previous });
    throw error;
  }
};

const deleteFiles = async (signature: Signature): Promise<void> => {
  await fileSystem.deleteFile(signature.signatureImagePath);
  if (signature.photoPath) {
    await fileSystem.deleteFile(signature.photoPath);
  }
};

// ============================================================================
// STORE
// ============================================================================

export const useSignaturesStore = create<SignaturesState>((set, get) => ({
  signatures: [],
  isLoading: false,
  isLoaded: false,
  error: null,

  loadSignatures: async () => {
    set({ isLoading: true, error: null });
    try {
      const stored = await asyncStorage.get<Signature[]>(
        STORAGE_KEYS.SIGNATURES
      );
      const signatures = (stored ?? []).map((signature) =>
        fromStored(signature, FileSystem.documentDirectory ?? '')
      );

      // Filter out permanently deleted signatures
      const activeSignatures = signatures.filter(
        (sig) => sig.status !== SignatureStatus.PermanentlyDeleted
      );

      set({ signatures: activeSignatures, isLoading: false, isLoaded: true });
    } catch (error) {
      set({
        error: 'Failed to load signatures',
        isLoading: false,
        isLoaded: true,
      });
      console.error('Load signatures error:', error);
    }
  },

  addSignature: async (signature: Signature) => {
    try {
      // Ensure new signatures have pending sync status
      const signatureWithStatus: Signature = {
        ...signature,
        syncStatus: signature.syncStatus ?? SyncStatus.Pending,
        status: signature.status ?? SignatureStatus.Active,
      };

      const currentSignatures = get().signatures;
      const updatedSignatures = [...currentSignatures, signatureWithStatus];

      await commit(updatedSignatures);
    } catch (error) {
      set({ error: 'Failed to add signature' });
      console.error('Add signature error:', error);
      throw error;
    }
  },

  /** Change a signature, which then has to reach the cloud again. */
  updateSignature: async (id: string, updates: Partial<Signature>) => {
    try {
      const currentSignatures = get().signatures;
      const updatedSignatures = currentSignatures.map((sig) =>
        sig.id === id
          ? { ...sig, syncStatus: SyncStatus.Pending, ...updates }
          : sig
      );

      await commit(updatedSignatures);
    } catch (error) {
      set({ error: 'Failed to update signature' });
      console.error('Update signature error:', error);
      throw error;
    }
  },

  /**
   * Delete the signature and its images. One that is in the cloud leaves a
   * trace until the cloud has deleted it too.
   */
  removeSignature: async (id: string) => {
    const signature = get().signatures.find((sig) => sig.id === id);
    if (!signature) {
      return;
    }

    if (signature.userId) {
      await get().updateSignature(id, {
        status: SignatureStatus.SoftDeleted,
        deletedAt: new Date(),
      });
    } else {
      await commit(get().signatures.filter((sig) => sig.id !== id));
    }

    await deleteFiles(signature);
  },

  getById: (id: string) => {
    return get().signatures.find((sig) => sig.id === id);
  },

  getAll: () => {
    return get().signatures;
  },

  getActiveSignatures: () => {
    return get().signatures.filter(
      (sig) => sig.status === SignatureStatus.Active
    );
  },

  markAsSent: async (id, accountId, cloudVersion, isUpToDate) =>
    commit(
      get().signatures.map((sig) =>
        sig.id === id
          ? {
              ...sig,
              userId: accountId,
              cloudVersion,
              ...(isUpToDate && { syncStatus: SyncStatus.Synced }),
            }
          : sig
      )
    ),

  /** Add a signature of the cloud, or replace the copy of this phone. */
  receiveSignature: async (signature) => {
    const previous = get().getById(signature.id);
    if (previous && previous.syncStatus !== SyncStatus.Synced) {
      // Changed here during the download: this version wins
      await deleteFiles(signature);
      return;
    }
    await commit([
      ...get().signatures.filter(({ id }) => id !== signature.id),
      signature,
    ]);
    if (previous) {
      await deleteFiles(previous);
    }
  },

  /** Remove signatures from this phone only. */
  forgetSignatures: async (ids) => {
    const isForgotten = ({ id }: Signature) => ids.includes(id);
    const forgotten = get().signatures.filter(isForgotten);
    if (forgotten.length === 0) {
      return;
    }
    await commit(get().signatures.filter((sig) => !isForgotten(sig)));
    await Promise.all(forgotten.map(deleteFiles));
  },

  /** An account is open: what was made without one has no end date left. */
  keepForGood: async () => {
    if (get().signatures.some(({ keepUntil }) => keepUntil)) {
      await commit(
        get().signatures.map((sig) => ({ ...sig, keepUntil: undefined }))
      );
    }
  },

  /** Without an account, erase what was only kept for a few days. */
  removeExpired: async (now) =>
    get().forgetSignatures(
      get()
        .signatures.filter((sig) => isExpired(sig, now))
        .map(({ id }) => id)
    ),
}));

/** What the person sees: deleted ones left out, the latest first. */
export const useActiveSignatures = (): Signature[] => {
  const signatures = useSignaturesStore((state) => state.signatures);
  return useMemo(
    () =>
      signatures
        .filter(({ status }) => status === SignatureStatus.Active)
        .sort((a, b) => b.capturedAt.getTime() - a.capturedAt.getTime()),
    [signatures]
  );
};
