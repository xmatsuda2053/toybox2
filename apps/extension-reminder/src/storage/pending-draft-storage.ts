import type {
  StorageChangeRecord,
  StorageOnChangedLike,
} from "./reminder-storage";

export const PENDING_DRAFT_TEXT_STORAGE_KEY = "reminder:pendingDraftText";

export interface PendingDraftText {
  readonly text: string;
  readonly requestedAt: number;
}

export interface SessionStorageAreaLike {
  get: (key: string) => Promise<Record<string, unknown>>;
  set: (items: Record<string, unknown>) => Promise<void>;
  remove: (key: string) => Promise<void>;
}

interface ChromeStorageGlobalLike {
  storage?: {
    session?: SessionStorageAreaLike;
    local?: SessionStorageAreaLike;
    onChanged?: StorageOnChangedLike;
  };
}

export interface PendingDraftSubscriptionDeps {
  readonly onChanged?: StorageOnChangedLike;
  readonly areaName?: "session" | "local";
}

function resolveDefaultSessionStorage(): {
  readonly storage: SessionStorageAreaLike | undefined;
  readonly areaName: "session" | "local";
} {
  const storage = (globalThis as { chrome?: ChromeStorageGlobalLike }).chrome
    ?.storage;
  if (storage?.session) {
    return { storage: storage.session, areaName: "session" };
  }
  return { storage: storage?.local, areaName: "local" };
}

function getChromeStorageOnChanged(): StorageOnChangedLike | undefined {
  return (globalThis as { chrome?: ChromeStorageGlobalLike }).chrome?.storage
    ?.onChanged;
}

/**
 * 選択テキストから前後の不要な空白のみを除去し、複数行構造を維持する
 */
export function normalizePendingDraftText(raw: string): string {
  return raw.trim();
}

function parsePendingDraftText(value: unknown): PendingDraftText | null {
  if (typeof value !== "object" || value === null) return null;
  const record = value as { text?: unknown; requestedAt?: unknown };
  if (typeof record.text !== "string") return null;

  const text = normalizePendingDraftText(record.text);
  if (!text) return null;

  return {
    text,
    requestedAt:
      typeof record.requestedAt === "number" ? record.requestedAt : Date.now(),
  };
}

/**
 * 右クリックメニューから送られた選択文字列を一時ストレージへ保存する
 */
export async function savePendingDraftText(
  rawText: string,
  storageArea:
    SessionStorageAreaLike | undefined = resolveDefaultSessionStorage().storage,
): Promise<boolean> {
  const text = normalizePendingDraftText(rawText);
  if (!text || !storageArea) {
    return false;
  }

  const payload: PendingDraftText = {
    text,
    requestedAt: Date.now(),
  };
  await storageArea.set({ [PENDING_DRAFT_TEXT_STORAGE_KEY]: payload });
  return true;
}

/**
 * 一時保存された選択文字列を取得し、同時にストレージから削除する
 */
export async function consumePendingDraftText(
  storageArea:
    SessionStorageAreaLike | undefined = resolveDefaultSessionStorage().storage,
): Promise<PendingDraftText | null> {
  if (!storageArea) {
    return null;
  }

  try {
    const result = await storageArea.get(PENDING_DRAFT_TEXT_STORAGE_KEY);
    const parsed = parsePendingDraftText(
      result[PENDING_DRAFT_TEXT_STORAGE_KEY],
    );
    if (!parsed) {
      return null;
    }
    await storageArea.remove(PENDING_DRAFT_TEXT_STORAGE_KEY);
    return parsed;
  } catch {
    return null;
  }
}

/**
 * 保留中の選択文字列ドラフト更新を購読し、購読解除関数を返す
 */
export function subscribePendingDraftText(
  onDraft: (draft: PendingDraftText) => void,
  deps?: PendingDraftSubscriptionDeps,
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
    const change = changes[PENDING_DRAFT_TEXT_STORAGE_KEY];
    if (!change) {
      return;
    }
    const parsed = parsePendingDraftText(change.newValue);
    if (parsed) {
      onDraft(parsed);
    }
  };

  onChanged.addListener(listener);
  return () => {
    onChanged.removeListener(listener);
  };
}
