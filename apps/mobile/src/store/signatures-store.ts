/**
 * Signatures Store
 *
 * Zustand store for signature management with local-first architecture.
 * Signatures are stored locally first, then synced to the cloud backend.
 */

import { useMemo } from 'react';
import { create } from 'zustand';
import {
  Signature,
  SignatureColor,
  SignatureStatus,
  SyncStatus,
} from '@signature/shared/types';
import { BackendSignature, signaturesApi } from '@signature/shared/api';
import * as FileSystem from 'expo-file-system/legacy';
import { fileSystem } from '../services/storage/file-system';
import { asyncStorage } from '../services/storage/async-storage';
import { fromStored, toStored } from '../lib/stored-signature';
import { STORAGE_KEYS } from '@signature/shared/utils';

// ============================================================================
// TYPES
// ============================================================================

interface SignaturesState {
  signatures: Signature[];
  isLoading: boolean;
  isSyncing: boolean;
  error: string | null;
  lastSyncTime: Date | null;

  // Actions
  loadSignatures: () => Promise<void>;
  addSignature: (signature: Signature) => Promise<void>;
  updateSignature: (id: string, updates: Partial<Signature>) => Promise<void>;
  removeSignature: (id: string) => Promise<void>;
  getById: (id: string) => Signature | undefined;
  getAll: () => Signature[];
  getActiveSignatures: () => Signature[];
  clearAll: () => Promise<void>;
  getSortedSignatures: (
    sortBy: 'recent' | 'oldest' | 'a-z' | 'z-a'
  ) => Signature[];

  // Sync methods
  syncWithCloud: (userId: string) => Promise<void>;
  fetchFromCloud: () => Promise<void>;
  markAsSynced: (id: string, cloudImageUrl: string) => Promise<void>;
  markAsSyncFailed: (id: string) => Promise<void>;
  getPendingSyncSignatures: () => Signature[];
}

// ============================================================================
// MAPPERS
// ============================================================================

/**
 * Convert BackendSignature to local Signature format
 */
function mapBackendToLocal(backend: BackendSignature): Signature {
  return {
    id: backend.id,
    userId: backend.user_id,
    celebrityName: backend.name,
    signatureImagePath: backend.image_path,
    signatureColor: SignatureColor.Black, // Default, not stored in backend
    capturedAt: new Date(backend.created_at),
    cloudImageUrl: backend.image_url,
    syncStatus: SyncStatus.Synced,
    status: SignatureStatus.Active,
  };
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

// ============================================================================
// STORE
// ============================================================================

export const useSignaturesStore = create<SignaturesState>((set, get) => ({
  signatures: [],
  isLoading: false,
  isSyncing: false,
  error: null,
  lastSyncTime: null,

  /**
   * Load signatures from local storage
   * Call fetchFromCloud() separately to sync with backend
   */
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

      set({ signatures: activeSignatures, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to load signatures', isLoading: false });
      console.error('Load signatures error:', error);
    }
  },

  /**
   * Add signature locally with pending sync status
   * The signature will be synced to cloud when syncWithCloud() is called
   */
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

  /**
   * Update signature locally
   */
  updateSignature: async (id: string, updates: Partial<Signature>) => {
    try {
      const currentSignatures = get().signatures;
      const updatedSignatures = currentSignatures.map((sig) =>
        sig.id === id ? { ...sig, ...updates } : sig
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

    if (signature.syncStatus === SyncStatus.Synced) {
      await get().updateSignature(id, {
        status: SignatureStatus.SoftDeleted,
        deletedAt: new Date(),
      });
    } else {
      await commit(get().signatures.filter((sig) => sig.id !== id));
    }

    await fileSystem.deleteFile(signature.signatureImagePath);
    if (signature.photoPath) {
      await fileSystem.deleteFile(signature.photoPath);
    }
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

  clearAll: async () => {
    try {
      await asyncStorage.remove(STORAGE_KEYS.SIGNATURES);
      set({ signatures: [] });
    } catch (error) {
      set({ error: 'Failed to clear signatures' });
      console.error('Clear signatures error:', error);
      throw error;
    }
  },

  /**
   * Sync pending signatures to cloud
   */
  syncWithCloud: async (userId: string) => {
    set({ isSyncing: true, error: null });

    try {
      const pendingSignatures = get().getPendingSyncSignatures();

      for (const signature of pendingSignatures) {
        try {
          // Create file-like object for React Native
          const imageFile = {
            uri: signature.signatureImagePath,
            type: 'image/png',
            name: `signature_${signature.id}.png`,
          } as unknown as File;

          const response = await signaturesApi.create(
            {
              name: signature.celebrityName,
              description: `Captured on ${signature.capturedAt.toISOString()}`,
              image: imageFile,
            },
            userId
          );

          if (response.success && response.data) {
            // Update local signature with cloud data
            await get().updateSignature(signature.id, {
              syncStatus: SyncStatus.Synced,
              cloudImageUrl: response.data.image_url,
            });
          } else {
            console.error(
              `Failed to sync signature ${signature.id}:`,
              response.error
            );
            await get().markAsSyncFailed(signature.id);
          }
        } catch (error) {
          console.error(`Error syncing signature ${signature.id}:`, error);
          await get().markAsSyncFailed(signature.id);
        }
      }

      set({ isSyncing: false, lastSyncTime: new Date() });
    } catch (error) {
      set({ isSyncing: false, error: 'Sync failed' });
      console.error('Sync error:', error);
    }
  },

  /**
   * Fetch signatures from cloud and merge with local
   * Cloud data takes precedence for conflicts
   */
  fetchFromCloud: async () => {
    set({ isSyncing: true });

    try {
      const response = await signaturesApi.getAll();

      if (!response.success || !response.data) {
        console.error('Failed to fetch from cloud:', response.error);
        set({ isSyncing: false });
        return;
      }

      const cloudSignatures = response.data.data;
      const localSignatures = get().signatures;

      // Merge strategy: cloud wins for conflicts, keep local-only signatures
      const mergedMap = new Map<string, Signature>();

      // Add local signatures first
      localSignatures.forEach((sig) => {
        mergedMap.set(sig.id, sig);
      });

      // Override with cloud signatures
      cloudSignatures.forEach((backendSig) => {
        const localSig = mergedMap.get(backendSig.id);
        const cloudSig = mapBackendToLocal(backendSig);

        if (localSig) {
          // Merge: keep local-only fields, update cloud fields
          mergedMap.set(backendSig.id, {
            ...localSig,
            ...cloudSig,
            // Keep local color preference
            signatureColor: localSig.signatureColor,
          });
        } else {
          // New from cloud
          mergedMap.set(backendSig.id, cloudSig);
        }
      });

      const mergedSignatures = Array.from(mergedMap.values());

      await persist(mergedSignatures);
      set({
        signatures: mergedSignatures,
        isSyncing: false,
        lastSyncTime: new Date(),
      });
    } catch (error) {
      console.error('Fetch from cloud error:', error);
      set({ isSyncing: false });
    }
  },

  markAsSynced: async (id: string, cloudImageUrl: string) => {
    await get().updateSignature(id, {
      syncStatus: SyncStatus.Synced,
      cloudImageUrl,
    });
  },

  markAsSyncFailed: async (id: string) => {
    await get().updateSignature(id, {
      syncStatus: SyncStatus.Failed,
    });
  },

  getPendingSyncSignatures: () => {
    return get().signatures.filter(
      (sig) =>
        sig.syncStatus === SyncStatus.Pending &&
        sig.status === SignatureStatus.Active
    );
  },

  getSortedSignatures: (sortBy: 'recent' | 'oldest' | 'a-z' | 'z-a') => {
    const activeSignatures = get().getActiveSignatures();

    switch (sortBy) {
      case 'recent':
        return [...activeSignatures].sort(
          (a, b) =>
            new Date(b.capturedAt).getTime() - new Date(a.capturedAt).getTime()
        );
      case 'oldest':
        return [...activeSignatures].sort(
          (a, b) =>
            new Date(a.capturedAt).getTime() - new Date(b.capturedAt).getTime()
        );
      case 'a-z':
        return [...activeSignatures].sort((a, b) =>
          a.celebrityName.localeCompare(b.celebrityName)
        );
      case 'z-a':
        return [...activeSignatures].sort((a, b) =>
          b.celebrityName.localeCompare(a.celebrityName)
        );
      default:
        return activeSignatures;
    }
  },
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
