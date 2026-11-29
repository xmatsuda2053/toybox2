import { describe, it, expect, vi } from "vitest";
import {
  PENDING_SEARCH_STORAGE_KEY,
  normalizeSelectionSearchQuery,
  savePendingSearch,
  consumePendingSearch,
  subscribePendingSearch,
  type SessionStorageAreaLike,
  type StorageOnChangedLike,
  type StorageChangeRecord,
} from "./pending-search-storage";

function createMemorySessionStorage(): SessionStorageAreaLike & {
  store: Record<string, unknown>;
} {
  const store: Record<string, unknown> = {};
  return {
    store,
    get: vi.fn(async (key: string) => ({ [key]: store[key] })),
    set: vi.fn(async (items: Record<string, unknown>) => {
      Object.assign(store, items);
    }),
    remove: vi.fn(async (key: string) => {
      delete store[key];
    }),
  };
}

function createMockStorageEvents(): StorageOnChangedLike & {
  emit: (
    changes: Record<string, StorageChangeRecord>,
    areaName: string,
  ) => void;
  listenerCount: () => number;
} {
  const listeners = new Set<
    (changes: Record<string, StorageChangeRecord>, areaName: string) => void
  >();

  return {
    addListener: (cb) => {
      listeners.add(cb);
    },
    removeListener: (cb) => {
      listeners.delete(cb);
    },
    emit: (changes, areaName) => {
      for (const cb of listeners) {
        cb(changes, areaName);
      }
    },
    listenerCount: () => listeners.size,
  };
}

/**
 * テスト仕様: 保留検索ストレージ (pending-search-storage.ts)
 *
 * - 仕様1: normalizeSelectionSearchQuery が前後空白・改行をトリムし、連続空白や改行を単一スペースに整理すること
 * - 仕様2: savePendingSearch で正規化済みクエリを保存し、consumePendingSearch で取得と同時にストレージから削除すること
 * - 仕様3: 空白・改行のみの文字列では savePendingSearch が保存せず false を返すこと
 * - 仕様4: subscribePendingSearch が対象エリア・対象キーの変更のみを検知し、解除関数で購読を停止できること
 */
describe("Pending Search Storage Tests", () => {
  it("前後空白・改行をトリムし、連続空白や途中改行を単一スペースに整理すること", () => {
    expect(normalizeSelectionSearchQuery("  田中 太郎 \n")).toBe("田中 太郎");
    expect(normalizeSelectionSearchQuery("総務部\r\n　総務課\t課長")).toBe(
      "総務部 総務課 課長",
    );
    expect(normalizeSelectionSearchQuery(" \n\t　 ")).toBe("");
  });

  it("保存した保留検索を消費時に取得し、同時にストレージから削除すること", async () => {
    const storage = createMemorySessionStorage();

    const saved = await savePendingSearch("  鈴木\n一郎  ", storage);
    expect(saved).toBe(true);
    expect(storage.set).toHaveBeenCalledTimes(1);

    const first = await consumePendingSearch(storage);
    expect(first?.query).toBe("鈴木 一郎");
    expect(typeof first?.requestedAt).toBe("number");
    expect(storage.remove).toHaveBeenCalledWith(PENDING_SEARCH_STORAGE_KEY);

    const second = await consumePendingSearch(storage);
    expect(second).toBeNull();
  });

  it("空白のみの文字列は保存せず false を返すこと", async () => {
    const storage = createMemorySessionStorage();

    const saved = await savePendingSearch(" \n\t ", storage);
    expect(saved).toBe(false);
    expect(storage.set).not.toHaveBeenCalled();
  });

  it("対象エリア・キーの変更を購読し、解除関数で停止できること", () => {
    const events = createMockStorageEvents();
    const onRequest = vi.fn();

    const unsubscribe = subscribePendingSearch(onRequest, {
      onChanged: events,
      areaName: "session",
    });

    // 無関係なエリア・無関係なキーは無視すること
    events.emit(
      {
        [PENDING_SEARCH_STORAGE_KEY]: {
          newValue: { query: "無視対象", requestedAt: 1 },
        },
      },
      "local",
    );
    events.emit(
      {
        otherKey: {
          newValue: { query: "無視対象", requestedAt: 2 },
        },
      },
      "session",
    );
    expect(onRequest).not.toHaveBeenCalled();

    // 対象エリア・対象キーの更新を受信すること
    events.emit(
      {
        [PENDING_SEARCH_STORAGE_KEY]: {
          newValue: { query: "総務課", requestedAt: 3 },
        },
      },
      "session",
    );
    expect(onRequest).toHaveBeenCalledTimes(1);
    expect(onRequest).toHaveBeenCalledWith({
      query: "総務課",
      requestedAt: 3,
    });

    // 解除後は受信しないこと
    unsubscribe();
    expect(events.listenerCount()).toBe(0);
    events.emit(
      {
        [PENDING_SEARCH_STORAGE_KEY]: {
          newValue: { query: "解除後", requestedAt: 4 },
        },
      },
      "session",
    );
    expect(onRequest).toHaveBeenCalledTimes(1);
  });
});
