import { describe, it, expect, vi } from "vitest";
import {
  createPendingSessionStorage,
  type SessionStorageAreaLike,
  type StorageChangeRecord,
} from "./session-storage.utils";

/**
 * 【session-storage.utils 仕様 (Chrome拡張 保留リクエストストレージ共通ファクトリ)】
 *
 * 1. save / consume
 *    - 1-1. save で指定キーにペイロードを保存し true を返すこと（storage 未定義時は false）
 *    - 1-2. consume で保存済みデータをパースして返し、ストレージから削除すること
 *    - 1-3. パース結果が null（不正データ）の場合は null を返し remove を呼ばないこと
 *
 * 2. subscribe
 *    - 2-1. 対象 areaName の指定キー変更時のみコールバックを呼び出し、解除関数でリスナーを解除すること
 */
interface SamplePayload {
  readonly text: string;
}

function parseSample(raw: unknown): SamplePayload | null {
  if (typeof raw !== "object" || raw === null) return null;
  const text = (raw as { text?: unknown }).text;
  return typeof text === "string" && text.trim() ? { text: text.trim() } : null;
}

describe("session-storage.utils", () => {
  it("1-1. save で指定キーにペイロードを保存し true を返すこと", async () => {
    const store = new Map<string, unknown>();
    const storageArea: SessionStorageAreaLike = {
      get: async (key) => ({ [key]: store.get(key) }),
      set: async (items) => {
        for (const [k, v] of Object.entries(items)) store.set(k, v);
      },
      remove: async (key) => {
        store.delete(key);
      },
    };
    const helper = createPendingSessionStorage<SamplePayload>({
      storageKey: "test:pending",
      parse: parseSample,
    });

    const ok = await helper.save({ text: "hello" }, storageArea);
    expect(ok).toBe(true);
    expect(store.get("test:pending")).toEqual({ text: "hello" });
  });

  it("1-2. consume で保存済みデータをパースして返し、ストレージから削除すること", async () => {
    const store = new Map<string, unknown>([
      ["test:pending", { text: "  abc  " }],
    ]);
    const remove = vi.fn(async (key: string) => {
      store.delete(key);
    });
    const storageArea: SessionStorageAreaLike = {
      get: async (key) => ({ [key]: store.get(key) }),
      set: async () => {},
      remove,
    };
    const helper = createPendingSessionStorage<SamplePayload>({
      storageKey: "test:pending",
      parse: parseSample,
    });

    const consumed = await helper.consume(storageArea);
    expect(consumed).toEqual({ text: "abc" });
    expect(remove).toHaveBeenCalledWith("test:pending");
    expect(store.has("test:pending")).toBe(false);
  });

  it("1-3. パース結果が null の場合は null を返し remove を呼ばないこと", async () => {
    const remove = vi.fn(async () => {});
    const storageArea: SessionStorageAreaLike = {
      get: async () => ({ "test:pending": { text: "   " } }),
      set: async () => {},
      remove,
    };
    const helper = createPendingSessionStorage<SamplePayload>({
      storageKey: "test:pending",
      parse: parseSample,
    });

    const consumed = await helper.consume(storageArea);
    expect(consumed).toBeNull();
    expect(remove).not.toHaveBeenCalled();
  });

  it("2-1. 対象 areaName の指定キー変更時のみコールバックを呼び出し、解除関数でリスナーを解除すること", () => {
    let listener:
      | ((changes: Record<string, StorageChangeRecord>, area: string) => void)
      | undefined;
    const onChanged = {
      addListener: vi.fn((cb) => {
        listener = cb;
      }),
      removeListener: vi.fn(),
    };
    const helper = createPendingSessionStorage<SamplePayload>({
      storageKey: "test:pending",
      parse: parseSample,
    });
    const onPayload = vi.fn();

    const unsubscribe = helper.subscribe(onPayload, {
      onChanged,
      areaName: "session",
    });

    listener?.({ "test:pending": { newValue: { text: "ok" } } }, "local");
    expect(onPayload).not.toHaveBeenCalled();

    listener?.({ "test:pending": { newValue: { text: "ok" } } }, "session");
    expect(onPayload).toHaveBeenCalledWith({ text: "ok" });

    unsubscribe();
    expect(onChanged.removeListener).toHaveBeenCalledTimes(1);
  });
});
