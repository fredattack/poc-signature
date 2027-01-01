import {
  Signature,
  SignatureColor,
  SignatureStatus,
  SyncStatus,
} from '@signature/shared/types';
import { useSignaturesStore } from '@/store/signatures-store';
import { api, ApiError } from '../api';
import { findSavedIds, syncSignatures } from '../signatures-sync';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual<object>(
    '@react-native-async-storage/async-storage/jest/async-storage-mock'
  )
);
jest.mock('expo-secure-store', () => ({}));
jest.mock('expo-file-system', () => ({
  File: class extends Blob {
    constructor() {
      super([]);
    }
  },
}));
jest.mock('expo-file-system/legacy', () => ({
  documentDirectory: 'file:///documents/',
  cacheDirectory: 'file:///cache/',
  getInfoAsync: jest.fn().mockResolvedValue({ exists: true }),
  deleteAsync: jest.fn().mockResolvedValue(undefined),
  copyAsync: jest.fn().mockResolvedValue(undefined),
  downloadAsync: jest.fn().mockResolvedValue({ status: 200 }),
}));

const ME = 'me';
const VERSION = '2026-01-02T00:00:00.000000Z';

const local = (changes: Partial<Signature> = {}): Signature => ({
  id: 'sig_1',
  celebrityName: 'Test',
  signatureImagePath: 'file:///documents/signatures/sig_1.jpg',
  signatureColor: SignatureColor.Black,
  capturedAt: new Date('2026-01-01'),
  syncStatus: SyncStatus.Pending,
  status: SignatureStatus.Active,
  ...changes,
});

const sent: Partial<Signature> = {
  userId: ME,
  cloudVersion: VERSION,
  syncStatus: SyncStatus.Synced,
};

const remote = (id: string, updatedAt = VERSION) => ({
  client_id: id,
  name: 'Cloud',
  drawing: null,
  has_photo: true,
  mime_type: 'image/jpeg',
  capture_date: '2026-01-01T00:00:00.000000Z',
  updated_at: updatedAt,
});

/** A server holding `signatures`; returns the calls that change something. */
const serve = (
  signatures: ReturnType<typeof remote>[],
  deletedIds: string[] = [],
  onChange: (path: string, method: string) => void = () => undefined
) => {
  const changes: string[] = [];
  jest.spyOn(api, 'request').mockImplementation((path, options) => {
    const method = options?.method ?? 'GET';
    if (method === 'GET') {
      return Promise.resolve({
        data: signatures,
        meta: { last_page: 1 },
        deleted_client_ids: deletedIds,
      } as never);
    }
    changes.push(`${method} ${path}`);
    try {
      onChange(path, method);
    } catch (error) {
      return Promise.reject(error as Error);
    }
    return Promise.resolve({ data: remote('sig_1') } as never);
  });
  return changes;
};

const all = () => useSignaturesStore.getState().signatures;
const start = (signatures: Signature[]) =>
  useSignaturesStore.setState({ signatures });

describe('syncSignatures', () => {
  beforeEach(() => {
    jest
      .spyOn(api, 'withSession')
      .mockImplementation((run) => run('access-token'));
  });

  it('sends a new signature once', async () => {
    start([local()]);
    const changes = serve([]);
    await syncSignatures(ME);
    await syncSignatures(ME);

    expect(changes).toEqual(['POST /signatures']);
    expect(all()[0]).toMatchObject(sent);
  });

  it('receives a signature made on another phone', async () => {
    start([]);
    serve([remote('sig_2')]);
    await syncSignatures(ME);

    expect(all()[0]).toMatchObject({
      id: 'sig_2',
      celebrityName: 'Cloud',
      photoPath: expect.stringContaining('sig_2-photo') as string,
      ...sent,
    });
  });

  it('replaces a copy that was changed on another phone', async () => {
    start([local(sent)]);
    serve([remote('sig_1', '2026-01-03T00:00:00.000000Z')]);
    await syncSignatures(ME);

    expect(all()).toHaveLength(1);
    expect(all()[0]?.celebrityName).toBe('Cloud');
  });

  it('removes what was deleted on another phone', async () => {
    start([local(sent)]);
    serve([], ['sig_1']);
    await syncSignatures(ME);

    expect(all()).toEqual([]);
  });

  it('deletes from the cloud, and does not take the signature back', async () => {
    start([local({ ...sent, status: SignatureStatus.SoftDeleted })]);
    const changes = serve([remote('sig_1')]);
    await syncSignatures(ME);

    expect(changes).toEqual(['DELETE /signatures/sig_1']);
    expect(all()).toEqual([]);
  });

  it('keeps a change made during the upload for the next sync', async () => {
    start([local()]);
    serve([], [], () => {
      void useSignaturesStore
        .getState()
        .updateSignature('sig_1', { celebrityName: 'New name' });
    });
    await syncSignatures(ME);

    expect(all()[0]).toMatchObject({
      celebrityName: 'New name',
      syncStatus: SyncStatus.Pending,
      userId: ME,
    });
  });

  it('never sends the signatures of another account', async () => {
    start([local({ userId: 'someone-else' })]);
    const changes = serve([]);
    await syncSignatures(ME);

    expect(changes).toEqual([]);
  });

  it('keeps the signature when the network fails', async () => {
    start([local()]);
    serve([], [], () => {
      throw new ApiError(0);
    });

    await expect(syncSignatures(ME)).rejects.toThrow();
    expect(all()[0]?.syncStatus).toBe(SyncStatus.Pending);
  });

  it('counts as saved only what the account has in the same version', async () => {
    start([
      local(sent),
      local({ ...sent, id: 'changed_here', syncStatus: SyncStatus.Pending }),
      local({ ...sent, id: 'older' }),
      local({ ...sent, id: 'missing' }),
      local({ id: 'never_sent' }),
    ]);
    serve([
      remote('sig_1'),
      remote('changed_here'),
      remote('older', '2026-01-03T00:00:00.000000Z'),
    ]);

    expect(await findSavedIds(ME)).toEqual(['sig_1']);
  });
});
