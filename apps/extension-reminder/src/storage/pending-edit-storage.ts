import {
  createPendingSessionStorage,
  type PendingStorageSubscriptionDeps,
  type SessionStorageAreaLike,
} from "@shared/utils";

export const PENDING_EDIT_ID_STORAGE_KEY = "reminder:pendingEditId";

export interface PendingEditRequest {
  readonly id: string;
  readonly requestedAt: number;
}

export type { SessionStorageAreaLike };

export type PendingEditSubscriptionDeps = PendingStorageSubscriptionDeps;

function parsePendingEditRequest(value: unknown): PendingEditRequest | null {
  if (typeof value !== "object" || value === null) return null;
  const record = value as { id?: unknown; requestedAt?: unknown };
  if (typeof record.id !== "string") return null;

  const id = record.id.trim();
  if (!id) return null;

  return {
    id,
    requestedAt:
      typeof record.requestedAt === "number" ? record.requestedAt : Date.now(),
  };
}

const pendingEditStorage = createPendingSessionStorage<PendingEditRequest>({
  storageKey: PENDING_EDIT_ID_STORAGE_KEY,
  parse: parsePendingEditRequest,
});

/**
 * 通知ポップアップから編集対象として選択されたリマインダーIDを一時保存する
 */
export async function savePendingEditId(
  rawId: string,
  storageArea?: SessionStorageAreaLike,
): Promise<boolean> {
  const id = rawId.trim();
  if (!id) {
    return false;
  }
  return pendingEditStorage.save({ id, requestedAt: Date.now() }, storageArea);
}

/**
 * 一時保存された編集対象リマインダーIDを取得し、同時にストレージから削除する
 */
export function consumePendingEditId(
  storageArea?: SessionStorageAreaLike,
): Promise<PendingEditRequest | null> {
  return pendingEditStorage.consume(storageArea);
}

/**
 * 保留中の編集対象ID更新を購読し、購読解除関数を返す
 */
export function subscribePendingEditId(
  onEdit: (request: PendingEditRequest) => void,
  deps?: PendingEditSubscriptionDeps,
): () => void {
  return pendingEditStorage.subscribe(onEdit, deps);
}
