/**
 * Signature Sync Service
 *
 * Handles synchronization between local signatures and the cloud backend.
 * Uses individual API calls (no batch sync) for each signature.
 */

import {
  Signature,
  SignatureStatus,
  SyncStatus,
} from '@signature/shared/types';
import { BackendSignature, signaturesApi } from '@signature/shared/api';
import { asyncStorage } from '../storage/async-storage';
import { STORAGE_KEYS } from '@signature/shared/utils';

// ============================================================================
// TYPES
// ============================================================================

export interface SyncResult {
  success: boolean;
  syncedCount: number;
  failedCount: number;
  failedSignatures: string[];
}

// ============================================================================
// MAPPERS
// ============================================================================

/**
 * Convert local Signature to API request format
 */
function signatureToApiRequest(signature: Signature): {
  name: string;
  description?: string;
  image: File | Blob;
} {
  // Create a file-like object for React Native
  const imageFile = {
    uri: signature.signatureImagePath,
    type: 'image/png',
    name: `signature_${signature.id}.png`,
  } as unknown as File;

  return {
    name: signature.celebrityName,
    description: `Captured on ${signature.capturedAt.toISOString()}`,
    image: imageFile,
  };
}

/**
 * Convert BackendSignature to local Signature format
 */
export function mapBackendToLocal(
  backend: BackendSignature
): Partial<Signature> {
  return {
    id: backend.id,
    userId: backend.user_id,
    celebrityName: backend.name,
    signatureImagePath: backend.image_path,
    cloudImageUrl: backend.image_url,
    capturedAt: new Date(backend.created_at),
    syncStatus: SyncStatus.Synced,
    status: SignatureStatus.Active,
  };
}

// ============================================================================
// SYNC SERVICE
// ============================================================================

/**
 * Manual sync service for signatures
 * Implements individual sync with retry logic
 */
class SignatureSyncService {
  /**
   * Get pending signatures that need to be synced
   */
  getPendingSync(signatures: Signature[]): Signature[] {
    return signatures.filter(
      (sig) =>
        sig.syncStatus === SyncStatus.Pending &&
        sig.status === SignatureStatus.Active
    );
  }

  /**
   * Sync all pending signatures to cloud (one by one)
   */
  async syncPending(
    signatures: Signature[],
    userId?: string
  ): Promise<SyncResult> {
    const pendingSignatures = this.getPendingSync(signatures);

    if (pendingSignatures.length === 0) {
      return {
        success: true,
        syncedCount: 0,
        failedCount: 0,
        failedSignatures: [],
      };
    }

    const synced: string[] = [];
    const failed: string[] = [];

    // Sync each signature individually
    for (const signature of pendingSignatures) {
      try {
        const request = signatureToApiRequest(signature);
        const effectiveUserId = userId ?? signature.userId ?? '';

        const response = await signaturesApi.create(request, effectiveUserId);

        if (response.success && response.data) {
          synced.push(signature.id);
        } else {
          console.error(
            `Failed to sync signature ${signature.id}:`,
            response.error
          );
          failed.push(signature.id);
        }
      } catch (error) {
        console.error(`Error syncing signature ${signature.id}:`, error);
        failed.push(signature.id);
      }
    }

    // Save last sync timestamp if any succeeded
    if (synced.length > 0) {
      await this.saveLastSyncTime();
    }

    return {
      success: failed.length === 0,
      syncedCount: synced.length,
      failedCount: failed.length,
      failedSignatures: failed,
    };
  }

  /**
   * Mark signature as synced
   */
  markAsSynced(signature: Signature, cloudImageUrl: string): Signature {
    return {
      ...signature,
      syncStatus: SyncStatus.Synced,
      cloudImageUrl,
    };
  }

  /**
   * Mark signature as sync failed
   */
  markAsFailed(signature: Signature): Signature {
    return {
      ...signature,
      syncStatus: SyncStatus.Failed,
    };
  }

  /**
   * Get last sync timestamp
   */
  async getLastSyncTime(): Promise<Date | null> {
    try {
      const timestamp = await asyncStorage.get<string>(STORAGE_KEYS.LAST_SYNC);
      return timestamp ? new Date(timestamp) : null;
    } catch (error) {
      console.error('Failed to get last sync time:', error);
      return null;
    }
  }

  /**
   * Save last sync timestamp
   */
  private async saveLastSyncTime(): Promise<void> {
    try {
      await asyncStorage.set(STORAGE_KEYS.LAST_SYNC, new Date().toISOString());
    } catch (error) {
      console.error('Failed to save last sync time:', error);
    }
  }

  /**
   * Pull signatures from cloud and merge with local
   */
  async pullFromCloud(localSignatures: Signature[]): Promise<Signature[]> {
    try {
      const response = await signaturesApi.getAll();

      if (!response.success || !response.data) {
        console.error('Failed to pull from cloud:', response.error);
        return localSignatures;
      }

      // Get signatures from paginated response
      const cloudSignatures = response.data.data;

      // Simple merge strategy: cloud wins for conflicts
      const mergedMap = new Map<string, Signature>();

      // Add local signatures first
      localSignatures.forEach((sig) => {
        mergedMap.set(sig.id, sig);
      });

      // Override with cloud signatures (they're the source of truth)
      cloudSignatures.forEach((backendSig) => {
        const localSig = mergedMap.get(backendSig.id);
        const mapped = mapBackendToLocal(backendSig);

        if (localSig) {
          // Merge: keep local fields that don't exist in backend
          mergedMap.set(backendSig.id, {
            ...localSig,
            ...mapped,
            syncStatus: SyncStatus.Synced,
          } as Signature);
        } else {
          // New signature from cloud - need to provide required fields
          mergedMap.set(backendSig.id, {
            id: backendSig.id,
            userId: backendSig.user_id,
            celebrityName: backendSig.name,
            signatureImagePath: backendSig.image_path,
            signatureColor: 'black' as const, // Default, backend doesn't store this
            capturedAt: new Date(backendSig.created_at),
            cloudImageUrl: backendSig.image_url,
            syncStatus: SyncStatus.Synced,
            status: SignatureStatus.Active,
          } as unknown as Signature);
        }
      });

      return Array.from(mergedMap.values());
    } catch (error) {
      console.error('Pull from cloud error:', error);
      return localSignatures;
    }
  }
}

export const signatureSyncService = new SignatureSyncService();
