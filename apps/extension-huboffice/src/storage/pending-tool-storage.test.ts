import { describe, it, expect, vi } from "vitest";
import {
  PENDING_TOOL_ACTION_STORAGE_KEY,
  normalizeQrSelectionText,
  normalizeTableSelectionText,
  normalizeWarekiSelectionText,
  savePendingToolAction,
  consumePendingToolAction,
  subscribePendingToolAction,
  type SessionStorageAreaLike,
  type StorageChangeRecord,
  type StorageOnChangedLike,
} from "./pending-tool-storage";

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
 * テスト仕様: HubOffice 保留ツールアクションストレージ (pending-tool-storage.ts)
 *
 * - 仕様1: normalizeQrSelectionText が前後の空白・改行のみトリムし、途中の改行は維持すること
 * - 仕様2: normalizeWarekiSelectionText が前後空白・改行をトリムすること
 * - 仕様3: normalizeTableSelectionText が前後空白・改行のみトリムし、Markdown テーブルの複数行構造を維持すること
 * - 仕様4: savePendingToolAction で保存し、consumePendingToolAction で取得と同時に削除すること（table-converter 含む）
 * - 仕様5: 空白のみの入力では savePendingToolAction が保存せず false を返すこと
 * - 仕様6: subscribePendingToolAction が対象エリア・キーの変更を検知し、解除関数で購読停止できること
 */
describe("HubOffice Pending Tool Storage Tests", () => {
  it("QR 向け前処理が前後空白・改行のみトリムし、途中の改行は維持すること", () => {
    expect(normalizeQrSelectionText("  \nhttps://example.com\n  ")).toBe(
      "https://example.com",
    );
    expect(normalizeQrSelectionText("\n1行目\n2行目\r\n3行目  \n")).toBe(
      "1行目\n2行目\r\n3行目",
    );
    expect(normalizeQrSelectionText("  \n\t  ")).toBe("");
  });

  it("和暦変換向け前処理が前後空白・改行をトリムすること", () => {
    expect(normalizeWarekiSelectionText("  2026/11/29 \n")).toBe("2026/11/29");
    expect(normalizeWarekiSelectionText(" \t\n ")).toBe("");
  });

  it("表変換向け前処理が前後空白・改行のみトリムしテーブル複数行を維持すること", async () => {
    const raw = "\n  | A | B |\n| --- | --- |\n| 1 | 2 |  \n";
    expect(normalizeTableSelectionText(raw)).toBe(
      "| A | B |\n| --- | --- |\n| 1 | 2 |",
    );
    expect(normalizeTableSelectionText("  \n\t ")).toBe("");

    const storage = createMemorySessionStorage();
    const saved = await savePendingToolAction(
      { toolId: "table-converter", inputText: raw },
      storage,
    );
    expect(saved).toBe(true);

    const consumed = await consumePendingToolAction(storage);
    expect(consumed?.toolId).toBe("table-converter");
    expect(consumed?.inputText).toBe("| A | B |\n| --- | --- |\n| 1 | 2 |");
  });

  it("保留ツールアクションを保存し、消費時に取得・削除すること", async () => {
    const storage = createMemorySessionStorage();

    const saved = await savePendingToolAction(
      { toolId: "qr-generator", inputText: "  1行目\n2行目  " },
      storage,
    );
    expect(saved).toBe(true);

    const consumed = await consumePendingToolAction(storage);
    expect(consumed?.toolId).toBe("qr-generator");
    expect(consumed?.inputText).toBe("1行目\n2行目");
    expect(typeof consumed?.requestedAt).toBe("number");
    expect(storage.remove).toHaveBeenCalledWith(
      PENDING_TOOL_ACTION_STORAGE_KEY,
    );

    expect(await consumePendingToolAction(storage)).toBeNull();
  });

  it("空白のみの入力は保存せず false を返すこと", async () => {
    const storage = createMemorySessionStorage();

    const saved = await savePendingToolAction(
      { toolId: "wareki-converter", inputText: " \n\t " },
      storage,
    );
    expect(saved).toBe(false);
    expect(storage.set).not.toHaveBeenCalled();
  });

  it("対象エリア・キーの変更のみ購読し、解除関数で停止できること", () => {
    const events = createMockStorageEvents();
    const onAction = vi.fn();

    const unsubscribe = subscribePendingToolAction(onAction, {
      onChanged: events,
      areaName: "session",
    });

    events.emit(
      {
        [PENDING_TOOL_ACTION_STORAGE_KEY]: {
          newValue: {
            toolId: "wareki-converter",
            inputText: "2026/11/29",
            requestedAt: 1,
          },
        },
      },
      "local",
    );
    expect(onAction).not.toHaveBeenCalled();

    events.emit(
      {
        [PENDING_TOOL_ACTION_STORAGE_KEY]: {
          newValue: {
            toolId: "wareki-converter",
            inputText: "2026/11/29",
            requestedAt: 2,
          },
        },
      },
      "session",
    );
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onAction).toHaveBeenCalledWith({
      toolId: "wareki-converter",
      inputText: "2026/11/29",
      requestedAt: 2,
    });

    unsubscribe();
    expect(events.listenerCount()).toBe(0);
  });
});
