export const PENDING_SEARCH_STORAGE_KEY = "hubaddress:pendingSearch";

export interface PendingSearchRequest {
  readonly query: string;
  readonly requestedAt: number;
}

export interface SessionStorageAreaLike {
  get: (key: string) => Promise<Record<string, unknown>>;
  set: (items: Record<string, unknown>) => Promise<void>;
  remove: (key: string) => Promise<void>;
}

export interface StorageChangeRecord {
  readonly oldValue?: unknown;
  readonly newValue?: unknown;
}

export interface StorageOnChangedLike {
  addListener: (
    cb: (
      changes: Record<string, StorageChangeRecord>,
      areaName: string,
    ) => void,
  ) => void;
  removeListener: (
    cb: (
      changes: Record<string, StorageChangeRecord>,
      areaName: string,
    ) => void,
  ) => void;
}

export interface PendingSearchSubscriptionDeps {
  readonly onChanged?: StorageOnChangedLike;
  readonly areaName?: string;
}

interface ChromeStorageGlobalLike {
  storage?: {
    session?: SessionStorageAreaLike;
    local?: SessionStorageAreaLike;
    onChanged?: StorageOnChangedLike;
  };
}

function getChromeStorage(): ChromeStorageGlobalLike["storage"] | undefined {
  return (globalThis as { chrome?: ChromeStorageGlobalLike }).chrome?.storage;
}

function resolveDefaultSessionStorage(): {
  storage?: SessionStorageAreaLike;
  areaName: string;
} {
  const storage = getChromeStorage();
  if (storage?.session) {
    return { storage: storage.session, areaName: "session" };
  }
  if (storage?.local) {
    return { storage: storage.local, areaName: "local" };
  }
  return { storage: undefined, areaName: "session" };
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

/**
 * 右クリック検索リクエストを一時ストレージへ保存する
 */
export async function savePendingSearch(
  rawQuery: string,
  storageArea:
    SessionStorageAreaLike | undefined = resolveDefaultSessionStorage().storage,
): Promise<boolean> {
  const query = normalizeSelectionSearchQuery(rawQuery);
  if (!query || !storageArea) {
    return false;
  }

  const payload: PendingSearchRequest = {
    query,
    requestedAt: Date.now(),
  };
  await storageArea.set({ [PENDING_SEARCH_STORAGE_KEY]: payload });
  return true;
}

/**
 * 保留中の右クリック検索リクエストを取得し、同時にストレージから削除する
 */
export async function consumePendingSearch(
  storageArea:
    SessionStorageAreaLike | undefined = resolveDefaultSessionStorage().storage,
): Promise<PendingSearchRequest | null> {
  if (!storageArea) {
    return null;
  }

  try {
    const result = await storageArea.get(PENDING_SEARCH_STORAGE_KEY);
    const parsed = parsePendingSearchRequest(
      result[PENDING_SEARCH_STORAGE_KEY],
    );
    if (!parsed) {
      return null;
    }
    await storageArea.remove(PENDING_SEARCH_STORAGE_KEY);
    return parsed;
  } catch {
    return null;
  }
}

/**
 * 保留中の右クリック検索リクエスト更新を購読し、購読解除関数を返す
 */
export function subscribePendingSearch(
  onRequest: (request: PendingSearchRequest) => void,
  deps?: PendingSearchSubscriptionDeps,
): () => void {
  const onChanged = deps?.onChanged ?? getChromeStorage()?.onChanged;
  if (!onChanged) {
    return () => {};
  }

  const targetArea = deps?.areaName ?? resolveDefaultSessionStorage().areaName;
  const listener = (
    changes: Record<string, StorageChangeRecord>,
    areaName: string,
  ): void => {
    if (areaName !== targetArea) {
      return;
    }
    const change = changes[PENDING_SEARCH_STORAGE_KEY];
    if (!change) {
      return;
    }
    const parsed = parsePendingSearchRequest(change.newValue);
    if (parsed) {
      onRequest(parsed);
    }
  };

  onChanged.addListener(listener);
  return () => {
    onChanged.removeListener(listener);
  };
}
