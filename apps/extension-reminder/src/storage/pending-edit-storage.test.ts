import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  PENDING_EDIT_ID_STORAGE_KEY,
  consumePendingEditId,
  savePendingEditId,
  subscribePendingEditId,
  type SessionStorageAreaLike,
} from "./pending-edit-storage";
import type {
  StorageChangeRecord,
  StorageOnChangedLike,
} from "./reminder-storage";

/**
 * 【pending-edit-storage 仕様 (通知ポップアップからの編集対象ID一時受け渡し)】
 *
 * 1. 保存・消費・購読（savePendingEditId / consumePendingEditId / subscribePendingEditId）
 *    - 1-1. 対象リマインダーIDを保存し、consumePendingEditId で取得と同時にストレージから削除すること
 *    - 1-2. 空文字・空白のみのIDは保存せず false を返すこと
 *    - 1-3. subscribePendingEditId が対象エリアのキー変更を検知してコールバックを呼び出し、解除後は通知しないこと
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

describe("pending-edit-storage", () => {
  let storage: SessionStorageAreaLike;

  beforeEach(() => {
    storage = createSessionMemoryStorage();
  });

  it("1-1. 対象IDを保存し、consumePendingEditId で取得と同時にストレージから削除すること", async () => {
    const ok = await savePendingEditId("  rem-123  ", storage);
    expect(ok).toBe(true);

    const first = await consumePendingEditId(storage);
    expect(first?.id).toBe("rem-123");

    const second = await consumePendingEditId(storage);
    expect(second).toBeNull();
  });

  it("1-2. 空文字・空白のみのIDは保存せず false を返すこと", async () => {
    expect(await savePendingEditId("   ", storage)).toBe(false);
    expect(await consumePendingEditId(storage)).toBeNull();
  });

  it("1-3. subscribePendingEditId が対象エリアのキー変更を検知し、解除後は通知しないこと", () => {
    const listeners = new Set<
      (changes: Record<string, StorageChangeRecord>, areaName: string) => void
    >();
    const onChanged: StorageOnChangedLike = {
      addListener: (cb) => listeners.add(cb),
      removeListener: (cb) => listeners.delete(cb),
    };
    const handler = vi.fn();

    const unsubscribe = subscribePendingEditId(handler, {
      onChanged,
      areaName: "session",
    });

    for (const listener of listeners) {
      listener(
        {
          [PENDING_EDIT_ID_STORAGE_KEY]: {
            newValue: { id: "rem-999", requestedAt: 123 },
          },
        },
        "local",
      );
    }
    expect(handler).not.toHaveBeenCalled();

    for (const listener of listeners) {
      listener(
        {
          [PENDING_EDIT_ID_STORAGE_KEY]: {
            newValue: { id: "  rem-999  ", requestedAt: 123 },
          },
        },
        "session",
      );
    }
    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler).toHaveBeenCalledWith({
      id: "rem-999",
      requestedAt: 123,
    });

    unsubscribe();
    for (const listener of listeners) {
      listener(
        {
          [PENDING_EDIT_ID_STORAGE_KEY]: {
            newValue: { id: "rem-888", requestedAt: 456 },
          },
        },
        "session",
      );
    }
    expect(handler).toHaveBeenCalledTimes(1);
  });
});
