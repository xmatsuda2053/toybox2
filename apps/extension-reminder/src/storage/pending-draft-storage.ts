import {
  createPendingSessionStorage,
  type PendingStorageSubscriptionDeps,
  type SessionStorageAreaLike,
} from "@shared/utils";

export const PENDING_DRAFT_TEXT_STORAGE_KEY = "reminder:pendingDraftText";

export interface PendingDraftText {
  readonly text: string;
  readonly requestedAt: number;
}

export type { SessionStorageAreaLike };

export interface PendingDraftSubscriptionDeps extends PendingStorageSubscriptionDeps {
  readonly areaName?: "session" | "local";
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

const pendingDraftStorage = createPendingSessionStorage<PendingDraftText>({
  storageKey: PENDING_DRAFT_TEXT_STORAGE_KEY,
  parse: parsePendingDraftText,
});

/**
 * 右クリックメニューから送られた選択文字列を一時ストレージへ保存する
 */
export async function savePendingDraftText(
  rawText: string,
  storageArea?: SessionStorageAreaLike,
): Promise<boolean> {
  const text = normalizePendingDraftText(rawText);
  if (!text) {
    return false;
  }
  return pendingDraftStorage.save(
    { text, requestedAt: Date.now() },
    storageArea,
  );
}

/**
 * 一時保存された選択文字列を取得し、同時にストレージから削除する
 */
export function consumePendingDraftText(
  storageArea?: SessionStorageAreaLike,
): Promise<PendingDraftText | null> {
  return pendingDraftStorage.consume(storageArea);
}

/**
 * 保留中の選択文字列ドラフト更新を購読し、購読解除関数を返す
 */
export function subscribePendingDraftText(
  onDraft: (draft: PendingDraftText) => void,
  deps?: PendingDraftSubscriptionDeps,
): () => void {
  return pendingDraftStorage.subscribe(onDraft, deps);
}
