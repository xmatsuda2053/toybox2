import {
  createPendingSessionStorage,
  type PendingStorageSubscriptionDeps,
  type SessionStorageAreaLike,
  type StorageChangeRecord,
  type StorageOnChangedLike,
} from "@shared/utils";

export const PENDING_SEARCH_STORAGE_KEY = "hubaddress:pendingSearch";

export interface PendingSearchRequest {
  readonly query: string;
  readonly requestedAt: number;
}

export type {
  SessionStorageAreaLike,
  StorageChangeRecord,
  StorageOnChangedLike,
};

export type PendingSearchSubscriptionDeps = PendingStorageSubscriptionDeps;

/**
 * 右クリックで選択されたテキストの前後空白・改行をトリムし、
 * 途中の改行や連続空白を単一スペースへ整理する
 */
export function normalizeSelectionSearchQuery(raw: string): string {
  return raw
    .replace(/[\r\n]+/g, " ")
    .replace(/[\s\u3000]+/g, " ")
    .trim();
}

function parsePendingSearchRequest(
  value: unknown,
): PendingSearchRequest | null {
  if (typeof value !== "object" || value === null) {
    return null;
  }
  const record = value as { query?: unknown; requestedAt?: unknown };
  if (typeof record.query !== "string") {
    return null;
  }
  const normalized = normalizeSelectionSearchQuery(record.query);
  if (!normalized) {
    return null;
  }
  const requestedAt =
    typeof record.requestedAt === "number" ? record.requestedAt : Date.now();
  return { query: normalized, requestedAt };
}

const pendingSearchStorage = createPendingSessionStorage<PendingSearchRequest>({
  storageKey: PENDING_SEARCH_STORAGE_KEY,
  parse: parsePendingSearchRequest,
});

/**
 * 右クリック検索リクエストを一時ストレージへ保存する
 */
export async function savePendingSearch(
  rawQuery: string,
  storageArea?: SessionStorageAreaLike,
): Promise<boolean> {
  const query = normalizeSelectionSearchQuery(rawQuery);
  if (!query) {
    return false;
  }
  return pendingSearchStorage.save(
    { query, requestedAt: Date.now() },
    storageArea,
  );
}

/**
 * 保留中の右クリック検索リクエストを取得し、同時にストレージから削除する
 */
export function consumePendingSearch(
  storageArea?: SessionStorageAreaLike,
): Promise<PendingSearchRequest | null> {
  return pendingSearchStorage.consume(storageArea);
}

/**
 * 保留中の右クリック検索リクエスト更新を購読し、購読解除関数を返す
 */
export function subscribePendingSearch(
  onRequest: (request: PendingSearchRequest) => void,
  deps?: PendingSearchSubscriptionDeps,
): () => void {
  return pendingSearchStorage.subscribe(onRequest, deps);
}
