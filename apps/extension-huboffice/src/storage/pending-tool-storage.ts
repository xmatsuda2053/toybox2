import {
  createPendingSessionStorage,
  type PendingStorageSubscriptionDeps,
  type SessionStorageAreaLike,
  type StorageChangeRecord,
  type StorageOnChangedLike,
} from "@shared/utils";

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

export type {
  SessionStorageAreaLike,
  StorageChangeRecord,
  StorageOnChangedLike,
};

export type PendingToolSubscriptionDeps = PendingStorageSubscriptionDeps;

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

const pendingToolStorage = createPendingSessionStorage<PendingToolAction>({
  storageKey: PENDING_TOOL_ACTION_STORAGE_KEY,
  parse: parsePendingToolAction,
});

/**
 * 右クリックからのツール呼び出しリクエストを一時ストレージへ保存する
 */
export async function savePendingToolAction(
  action: Omit<PendingToolAction, "requestedAt">,
  storageArea?: SessionStorageAreaLike,
): Promise<boolean> {
  const inputText = normalizeToolInput(action.toolId, action.inputText);
  if (!inputText) {
    return false;
  }
  return pendingToolStorage.save(
    {
      toolId: action.toolId,
      inputText,
      requestedAt: Date.now(),
    },
    storageArea,
  );
}

/**
 * 保留中のツール呼び出しリクエストを取得し、同時にストレージから削除する
 */
export function consumePendingToolAction(
  storageArea?: SessionStorageAreaLike,
): Promise<PendingToolAction | null> {
  return pendingToolStorage.consume(storageArea);
}

/**
 * 保留中のツール呼び出しリクエスト更新を購読し、解除関数を返す
 */
export function subscribePendingToolAction(
  onAction: (action: PendingToolAction) => void,
  deps?: PendingToolSubscriptionDeps,
): () => void {
  return pendingToolStorage.subscribe(onAction, deps);
}
