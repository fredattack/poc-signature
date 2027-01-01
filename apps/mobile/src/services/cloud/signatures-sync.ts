// Keeps the signatures of this phone and those of the account in step

import { File } from 'expo-file-system';
import * as FileSystem from 'expo-file-system/legacy';
import {
  Signature,
  SignatureColor,
  SignatureStatus,
  SyncStatus,
} from '@signature/shared/types';
import { fileSystem } from '@/services/storage/file-system';
import { useSignaturesStore } from '@/store/signatures-store';
import { api, ApiError } from './api';

type Drawing = Pick<
  Signature,
  | 'paths'
  | 'canvasSize'
  | 'signatureColor'
  | 'backgroundColor'
  | 'edit'
  | 'location'
  | 'placeType'
  | 'memory'
>;

interface CloudSignature {
  client_id: string | null;
  name: string | null;
  drawing: Drawing | null;
  has_photo: boolean;
  mime_type: string | null;
  capture_date: string;
  updated_at: string;
}

interface CloudPage {
  data: CloudSignature[];
  meta: { last_page: number };
  deleted_client_ids: string[];
}

const PAGE_SIZE = 100;

const store = () => useSignaturesStore.getState();

const appendFile = (form: FormData, field: string, path: string) =>
  form.append(field, new File(path) as unknown as Blob);

const upload = async (id: string, accountId: string): Promise<void> => {
  // Read now: it may have changed while the others were leaving
  const signature = store().getById(id);
  if (signature?.status !== SignatureStatus.Active) {
    return;
  }
  const form = new FormData();
  const drawing: Drawing = {
    paths: signature.paths,
    canvasSize: signature.canvasSize,
    signatureColor: signature.signatureColor,
    backgroundColor: signature.backgroundColor,
    edit: signature.edit,
    location: signature.location,
    placeType: signature.placeType,
    memory: signature.memory,
  };
  form.append('client_id', signature.id);
  form.append('name', signature.celebrityName);
  form.append('drawing', JSON.stringify(drawing));
  form.append('capture_date', signature.capturedAt.toISOString());
  appendFile(form, 'image', signature.signatureImagePath);
  if (signature.photoPath) {
    appendFile(form, 'photo', signature.photoPath);
  }

  const { data } = await api.request<{ data: CloudSignature }>('/signatures', {
    method: 'POST',
    body: form,
  });

  const current = store().getById(id);
  if (!current) {
    // Deleted during the upload
    await deleteFromCloud(id);
    return;
  }
  await store().markAsSent(
    signature.id,
    accountId,
    data.updated_at,
    // Changed during the upload: the new version still has to leave
    current === signature
  );
};

const deleteFromCloud = async (id: string): Promise<void> => {
  try {
    await api.request(`/signatures/${id}`, { method: 'DELETE' });
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 404)) {
      throw error;
    }
  }
};

const download = async (
  id: string,
  kind: 'image' | 'photo',
  extension: string
): Promise<string> => {
  const temporary = `${FileSystem.cacheDirectory}${id}-${kind}.${extension}`;
  const { status } = await api.withSession((token) =>
    FileSystem.downloadAsync(
      api.urlOf(`/signatures/${id}/${kind}`),
      temporary,
      { headers: { Authorization: `Bearer ${token}` } }
    )
  );
  if (status !== 200) {
    throw new ApiError(status);
  }
  const path = await fileSystem.saveSignatureFile(
    temporary,
    kind === 'photo' ? `${id}-photo` : id
  );
  await fileSystem.deleteFile(temporary);
  return path;
};

const receive = async (
  cloud: CloudSignature & { client_id: string },
  accountId: string
): Promise<void> => {
  const id = cloud.client_id;
  const signature: Signature = {
    paths: cloud.drawing?.paths,
    canvasSize: cloud.drawing?.canvasSize,
    backgroundColor: cloud.drawing?.backgroundColor,
    edit: cloud.drawing?.edit,
    location: cloud.drawing?.location,
    placeType: cloud.drawing?.placeType,
    memory: cloud.drawing?.memory,
    signatureColor: cloud.drawing?.signatureColor ?? SignatureColor.Black,
    id,
    userId: accountId,
    celebrityName: cloud.name ?? '',
    signatureImagePath: await download(
      id,
      'image',
      cloud.mime_type === 'image/png' ? 'png' : 'jpg'
    ),
    photoPath: cloud.has_photo ? await download(id, 'photo', 'jpg') : undefined,
    capturedAt: new Date(cloud.capture_date),
    cloudVersion: cloud.updated_at,
    syncStatus: SyncStatus.Synced,
    status: SignatureStatus.Active,
  };
  await store().receiveSignature(signature);
};

/** Run each step; a problem with one signature must not hold back the others. */
const forEach = async <T>(
  items: T[],
  run: (item: T) => Promise<void>
): Promise<number> => {
  let failures = 0;
  for (const item of items) {
    try {
      await run(item);
    } catch (error) {
      if (error instanceof ApiError && [0, 401, 429].includes(error.status)) {
        throw error;
      }
      console.error('Signature sync error:', error);
      failures += 1;
    }
  }
  return failures;
};

const fetchAll = async () => {
  const signatures: CloudSignature[] = [];
  const deletedIds = new Set<string>();
  for (let page = 1, lastPage = 1; page <= lastPage; page += 1) {
    const result = await api.request<CloudPage>(
      `/signatures?per_page=${PAGE_SIZE}&page=${page}`
    );
    signatures.push(...result.data);
    result.deleted_client_ids.forEach((id) => deletedIds.add(id));
    lastPage = result.meta.last_page;
  }
  return { signatures, deletedIds };
};

/** Send what changed here, then take what changed elsewhere. */
export const syncSignatures = async (accountId: string): Promise<void> => {
  const isMine = ({ userId }: Signature) => !userId || userId === accountId;
  let failures = 0;

  // First, so that a deleted signature is not sent again
  const { signatures: remote, deletedIds } = await fetchAll();
  await store().forgetSignatures(
    store()
      .signatures.filter(
        ({ id, userId }) => userId === accountId && deletedIds.has(id)
      )
      .map(({ id }) => id)
  );

  failures += await forEach(
    store().signatures.filter(
      (item) =>
        item.status === SignatureStatus.SoftDeleted && item.userId === accountId
    ),
    async ({ id }) => {
      await deleteFromCloud(id);
      deletedIds.add(id);
      await store().forgetSignatures([id]);
    }
  );

  failures += await forEach(
    store().signatures.filter(
      (item) =>
        item.status === SignatureStatus.Active &&
        item.syncStatus !== SyncStatus.Synced &&
        isMine(item)
    ),
    ({ id }) => upload(id, accountId)
  );

  failures += await forEach(
    remote.filter((item): item is CloudSignature & { client_id: string } => {
      if (!item.client_id || deletedIds.has(item.client_id)) {
        return false;
      }
      const local = store().getById(item.client_id);
      return (
        !local ||
        (local.status === SignatureStatus.Active &&
          local.syncStatus === SyncStatus.Synced &&
          (local.cloudVersion ?? '') < item.updated_at)
      );
    }),
    (item) => receive(item, accountId)
  );

  if (failures > 0) {
    throw new Error(`${failures} signatures could not be synced`);
  }
};

/**
 * The signatures of this phone that the account really has, in the version
 * shown here: the only ones that can leave the phone without being lost.
 */
export const findSavedIds = async (accountId: string): Promise<string[]> => {
  const { signatures: remote } = await fetchAll();
  const versions = new Map(
    remote.map(({ client_id, updated_at }) => [client_id, updated_at])
  );
  return store()
    .signatures.filter(
      ({ id, userId, syncStatus, cloudVersion }) =>
        userId === accountId &&
        syncStatus === SyncStatus.Synced &&
        cloudVersion !== undefined &&
        versions.get(id) === cloudVersion
    )
    .map(({ id }) => id);
};
