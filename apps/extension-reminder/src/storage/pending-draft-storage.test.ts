import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  PENDING_DRAFT_TEXT_STORAGE_KEY,
  consumePendingDraftText,
  normalizePendingDraftText,
  savePendingDraftText,
  subscribePendingDraftText,
  type SessionStorageAreaLike,
} from "./pending-draft-storage";
import type {
  StorageChangeRecord,
  StorageOnChangedLike,
} from "./reminder-storage";

/**
 * 【pending-draft-storage 仕様 (右クリック選択テキストの一時受け渡し)】
 *
 * 1. 保存・消費・購読（savePendingDraftText / consumePendingDraftText / subscribePendingDraftText）
 *    - 1-1. normalizePendingDraftText が前後の空白のみをトリムし、複数行構造を保持すること
 *    - 1-2. 選択テキストを保存し、consumePendingDraftText で取得と同時にストレージから削除すること
 *    - 1-3. 空文字・空白のみのテキストは保存せず false を返すこと
 *    - 1-4. subscribePendingDraftText が対象エリアのキー変更を検知してコールバックを呼び出し、解除可能であること
 */

function createSessionMemoryStorage(): SessionStorageAreaLike {
  const store = new Map<string, unknown>();
  return {
    get: async (key: string) => ({ [key]: store.get(key) }),
    set: async (items: Record<string, unknown>) => {
      for (const [k, v] of Object.entries(items)) {
        store.set(k, v);
      }
    },
    remove: async (key: string) => {
      store.delete(key);
    },
  };
}

describe("pending-draft-storage", () => {
  let storage: SessionStorageAreaLike;

  beforeEach(() => {
    storage = createSessionMemoryStorage();
  });

  it("1-1. normalizePendingDraftText が前後の空白のみをトリムし、複数行構造を保持すること", () => {
    expect(normalizePendingDraftText("  1行目\n2行目  \n")).toBe(
      "1行目\n2行目",
    );
  });

  it("1-2. 選択テキストを保存し、consumePendingDraftText で取得と同時にストレージから削除すること", async () => {
    const ok = await savePendingDraftText("  重要タスク\n詳細メモ  ", storage);
    expect(ok).toBe(true);

    const first = await consumePendingDraftText(storage);
    expect(first?.text).toBe("重要タスク\n詳細メモ");

    const second = await consumePendingDraftText(storage);
    expect(second).toBeNull();
  });

  it("1-3. 空文字・空白のみのテキストは保存せず false を返すこと", async () => {
    expect(await savePendingDraftText("   \n ", storage)).toBe(false);
    expect(await consumePendingDraftText(storage)).toBeNull();
  });

  it("1-4. subscribePendingDraftText が対象エリアのキー変更を検知し、解除後は通知しないこと", () => {
    const listeners = new Set<
      (changes: Record<string, StorageChangeRecord>, areaName: string) => void
    >();
    const onChanged: StorageOnChangedLike = {
      addListener: (cb) => listeners.add(cb),
      removeListener: (cb) => listeners.delete(cb),
    };
    const handler = vi.fn();

    const unsubscribe = subscribePendingDraftText(handler, {
      onChanged,
      areaName: "session",
    });

    for (const listener of listeners) {
      listener(
        {
          [PENDING_DRAFT_TEXT_STORAGE_KEY]: {
            newValue: { text: "  確認タスク  ", requestedAt: 123 },
          },
        },
        "local",
      );
    }
    expect(handler).not.toHaveBeenCalled();

    for (const listener of listeners) {
      listener(
        {
          [PENDING_DRAFT_TEXT_STORAGE_KEY]: {
            newValue: { text: "  確認タスク  ", requestedAt: 123 },
          },
        },
        "session",
      );
    }
    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler).toHaveBeenCalledWith({
      text: "確認タスク",
      requestedAt: 123,
    });

    unsubscribe();
    for (const listener of listeners) {
      listener(
        {
          [PENDING_DRAFT_TEXT_STORAGE_KEY]: {
            newValue: { text: "再送", requestedAt: 456 },
          },
        },
        "session",
      );
    }
    expect(handler).toHaveBeenCalledTimes(1);
  });
});
