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

export interface PendingStorageSubscriptionDeps {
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

export interface PendingSessionStorageConfig<T> {
  readonly storageKey: string;
  readonly parse: (value: unknown) => T | null;
}

export interface PendingSessionStorage<T> {
  save: (payload: T, storageArea?: SessionStorageAreaLike) => Promise<boolean>;
  consume: (storageArea?: SessionStorageAreaLike) => Promise<T | null>;
  subscribe: (
    onPayload: (payload: T) => void,
    deps?: PendingStorageSubscriptionDeps,
  ) => () => void;
}

function getChromeStorage(): ChromeStorageGlobalLike["storage"] | undefined {
  return (globalThis as { chrome?: ChromeStorageGlobalLike }).chrome?.storage;
}

/**
 * デフォルトの session ストレージ領域（未対応時は local へフォールバック）を解決する
 */
export function resolveDefaultSessionStorage(): {
  readonly storage: SessionStorageAreaLike | undefined;
  readonly areaName: "session" | "local";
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

/**
 * chrome.storage.onChanged リスナー API を取得する
 */
export function getChromeStorageOnChanged(): StorageOnChangedLike | undefined {
  return getChromeStorage()?.onChanged;
}

async function savePendingItem<T>(
  config: PendingSessionStorageConfig<T>,
  payload: T,
  storageArea:
    SessionStorageAreaLike | undefined = resolveDefaultSessionStorage().storage,
): Promise<boolean> {
  if (!storageArea) {
    return false;
  }
  await storageArea.set({ [config.storageKey]: payload });
  return true;
}

async function consumePendingItem<T>(
  config: PendingSessionStorageConfig<T>,
  storageArea:
    SessionStorageAreaLike | undefined = resolveDefaultSessionStorage().storage,
): Promise<T | null> {
  if (!storageArea) {
    return null;
  }
  try {
    const result = await storageArea.get(config.storageKey);
    const parsed = config.parse(result[config.storageKey]);
    if (!parsed) {
      return null;
    }
    await storageArea.remove(config.storageKey);
    return parsed;
  } catch {
    return null;
  }
}

function subscribePendingItem<T>(
  config: PendingSessionStorageConfig<T>,
  onPayload: (payload: T) => void,
  deps?: PendingStorageSubscriptionDeps,
): () => void {
  const onChanged = deps?.onChanged ?? getChromeStorageOnChanged();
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
    const change = changes[config.storageKey];
    if (!change) {
      return;
    }
    const parsed = config.parse(change.newValue);
    if (parsed) {
      onPayload(parsed);
    }
  };
  onChanged.addListener(listener);
  return () => {
    onChanged.removeListener(listener);
  };
}

/**
 * 保留リクエストの一時保存・消費・変更購読を行う共通ストレージヘルパーを生成する
 */
export function createPendingSessionStorage<T>(
  config: PendingSessionStorageConfig<T>,
): PendingSessionStorage<T> {
  return {
    save: (payload, storageArea) =>
      savePendingItem(config, payload, storageArea),
    consume: (storageArea) => consumePendingItem(config, storageArea),
    subscribe: (onPayload, deps) =>
      subscribePendingItem(config, onPayload, deps),
  };
}
