export const PENDING_TOOL_ACTION_STORAGE_KEY = "huboffice:pendingToolAction";

export type PendingToolId =
  "wareki-converter" | "qr-generator" | "table-converter";

export interface PendingToolAction {
  readonly toolId: PendingToolId;
  readonly inputText: string;
  readonly requestedAt: number;
}

export interface ExternalToolInputRequest {
  readonly requestId: number;
  readonly inputText: string;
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

export interface PendingToolSubscriptionDeps {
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

function isPendingToolId(value: unknown): value is PendingToolId {
  return (
    value === "wareki-converter" ||
    value === "qr-generator" ||
    value === "table-converter"
  );
}

/**
 * QRコード生成向け前処理: 前後の空白・改行のみトリムし、途中の改行は維持する
 */
export function normalizeQrSelectionText(raw: string): string {
  return raw.trim();
}

/**
 * 西暦・和暦変換向け前処理: 前後の空白・改行をトリムする
 */
export function normalizeWarekiSelectionText(raw: string): string {
  return raw.trim();
}

/**
 * Markdown・Excel表変換向け前処理: 前後の空白・改行のみトリムし、テーブルの複数行構造を維持する
 */
export function normalizeTableSelectionText(raw: string): string {
  return raw.trim();
}

function normalizeToolInput(toolId: PendingToolId, raw: string): string {
  if (toolId === "qr-generator") {
    return normalizeQrSelectionText(raw);
  }
  if (toolId === "table-converter") {
    return normalizeTableSelectionText(raw);
  }
  return normalizeWarekiSelectionText(raw);
}

function parsePendingToolAction(value: unknown): PendingToolAction | null {
  if (typeof value !== "object" || value === null) {
    return null;
  }
  const record = value as {
    toolId?: unknown;
    inputText?: unknown;
    requestedAt?: unknown;
  };
  if (!isPendingToolId(record.toolId) || typeof record.inputText !== "string") {
    return null;
  }
  const normalized = normalizeToolInput(record.toolId, record.inputText);
  if (!normalized) {
    return null;
  }
  const requestedAt =
    typeof record.requestedAt === "number" ? record.requestedAt : Date.now();
  return {
    toolId: record.toolId,
    inputText: normalized,
    requestedAt,
  };
}

/**
 * 右クリックからのツール呼び出しリクエストを一時ストレージへ保存する
 */
export async function savePendingToolAction(
  action: Omit<PendingToolAction, "requestedAt">,
  storageArea:
    SessionStorageAreaLike | undefined = resolveDefaultSessionStorage().storage,
): Promise<boolean> {
  const inputText = normalizeToolInput(action.toolId, action.inputText);
  if (!inputText || !storageArea) {
    return false;
  }

  const payload: PendingToolAction = {
    toolId: action.toolId,
    inputText,
    requestedAt: Date.now(),
  };
  await storageArea.set({ [PENDING_TOOL_ACTION_STORAGE_KEY]: payload });
  return true;
}

/**
 * 保留中のツール呼び出しリクエストを取得し、同時にストレージから削除する
 */
export async function consumePendingToolAction(
  storageArea:
    SessionStorageAreaLike | undefined = resolveDefaultSessionStorage().storage,
): Promise<PendingToolAction | null> {
  if (!storageArea) {
    return null;
  }

  try {
    const result = await storageArea.get(PENDING_TOOL_ACTION_STORAGE_KEY);
    const parsed = parsePendingToolAction(
      result[PENDING_TOOL_ACTION_STORAGE_KEY],
    );
    if (!parsed) {
      return null;
    }
    await storageArea.remove(PENDING_TOOL_ACTION_STORAGE_KEY);
    return parsed;
  } catch {
    return null;
  }
}

/**
 * 保留中のツール呼び出しリクエスト更新を購読し、解除関数を返す
 */
export function subscribePendingToolAction(
  onAction: (action: PendingToolAction) => void,
  deps?: PendingToolSubscriptionDeps,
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
    const change = changes[PENDING_TOOL_ACTION_STORAGE_KEY];
    if (!change) {
      return;
    }
    const parsed = parsePendingToolAction(change.newValue);
    if (parsed) {
      onAction(parsed);
    }
  };

  onChanged.addListener(listener);
  return () => {
    onChanged.removeListener(listener);
  };
}
