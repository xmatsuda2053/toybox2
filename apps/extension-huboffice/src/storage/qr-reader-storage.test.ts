import { describe, it, expect, vi } from "vitest";
import type { QrReadLogEntry } from "../models/huboffice.model";
import type { StorageAreaLike } from "./theme-storage";
import {
  DEFAULT_QR_LOG_MAX_COUNT,
  MAX_QR_LOG_MAX_COUNT,
  MIN_QR_LOG_MAX_COUNT,
  QR_READ_LOGS_STORAGE_KEY,
  QR_READER_SETTINGS_STORAGE_KEY,
  appendQrReadLog,
  formatQrLogsForCopy,
  loadQrReadLogs,
  loadQrReaderSettings,
  normalizeQrLogMaxCount,
  recordQrReadLog,
  saveQrReaderSettings,
  trimQrReadLogs,
} from "./qr-reader-storage";

function createMemoryStorage(
  initial: Record<string, unknown> = {},
): StorageAreaLike {
  const store = { ...initial };
  return {
    get: vi.fn(async (key: string) =>
      key in store ? { [key]: store[key] } : {},
    ),
    set: vi.fn(async (items: Record<string, unknown>) => {
      Object.assign(store, items);
    }),
  };
}

function createEntry(id: string, text: string): QrReadLogEntry {
  return {
    id,
    text,
    source: "file",
    encoding: "utf-8",
    createdAt: "2026-12-08T10:00:00.000Z",
  };
}

/**
 * テスト仕様: QRコード読取ログ・設定永続化 (qr-reader-storage.ts)
 *
 * - 仕様1: 保持件数の規定値（20）および許容範囲（0〜100）に正規化すること
 * - 仕様2: trimQrReadLogs / appendQrReadLog が上限件数に従って古いログを切り詰めること
 * - 仕様3: formatQrLogsForCopy が選択 ID に一致するログだけを改行区切りテキストとして結合すること
 * - 仕様4: loadQrReaderSettings / saveQrReaderSettings が設定を読み書きし、件数縮小時に既存ログをトリミングすること
 * - 仕様5: recordQrReadLog が最新ログを先頭に追加し、保持件数 0 の場合はログを残さないこと
 */
describe("QR Reader Storage Tests", () => {
  it("定数と normalizeQrLogMaxCount が不正値・範囲外を正しく正規化すること", () => {
    expect(DEFAULT_QR_LOG_MAX_COUNT).toBe(20);
    expect(MIN_QR_LOG_MAX_COUNT).toBe(0);
    expect(MAX_QR_LOG_MAX_COUNT).toBe(100);

    expect(normalizeQrLogMaxCount(undefined)).toBe(20);
    expect(normalizeQrLogMaxCount("abc")).toBe(20);
    expect(normalizeQrLogMaxCount(Number.NaN)).toBe(20);
    expect(normalizeQrLogMaxCount(-5)).toBe(0);
    expect(normalizeQrLogMaxCount(0)).toBe(0);
    expect(normalizeQrLogMaxCount(150)).toBe(100);
    expect(normalizeQrLogMaxCount(15.7)).toBe(15);
  });

  it("trimQrReadLogs と appendQrReadLog が保持上限に応じて古いログを切り詰めること", () => {
    const entries = [
      createEntry("1", "one"),
      createEntry("2", "two"),
      createEntry("3", "three"),
    ];

    expect(trimQrReadLogs(entries, 2).map((e) => e.id)).toEqual(["1", "2"]);
    expect(trimQrReadLogs(entries, 0)).toEqual([]);

    const appended = appendQrReadLog(entries, createEntry("4", "four"), 3);
    expect(appended.map((e) => e.id)).toEqual(["4", "1", "2"]);
    expect(appendQrReadLog(entries, createEntry("4", "four"), 0)).toEqual([]);
  });

  it("formatQrLogsForCopy が選択されたログのみを改行区切りテキストとして結合すること", () => {
    const entries = [
      createEntry("a", "https://example.com/1"),
      createEntry("b", "日本語テキスト"),
      createEntry("c", "https://example.com/3"),
    ];

    expect(formatQrLogsForCopy(entries, new Set(["a", "c"]))).toBe(
      "https://example.com/1\nhttps://example.com/3",
    );
    expect(formatQrLogsForCopy(entries, ["b"])).toBe("日本語テキスト");
    expect(formatQrLogsForCopy(entries, new Set())).toBe("");
  });

  it("saveQrReaderSettings で保持件数を縮小すると既存ログも即座にトリミングされること", async () => {
    const storage = createMemoryStorage({
      [QR_READ_LOGS_STORAGE_KEY]: [
        createEntry("1", "first"),
        createEntry("2", "second"),
        createEntry("3", "third"),
      ],
    });

    const initialSettings = await loadQrReaderSettings(storage);
    expect(initialSettings.maxLogCount).toBe(20);

    const saved = await saveQrReaderSettings({ maxLogCount: 2 }, storage);
    expect(saved.maxLogCount).toBe(2);

    const reloadedSettings = await loadQrReaderSettings(storage);
    expect(reloadedSettings.maxLogCount).toBe(2);

    const logs = await loadQrReadLogs(storage);
    expect(logs.map((e) => e.id)).toEqual(["1", "2"]);

    await saveQrReaderSettings({ maxLogCount: 0 }, storage);
    expect(await loadQrReadLogs(storage)).toEqual([]);
    expect(storage.set).toHaveBeenCalledWith({
      [QR_READER_SETTINGS_STORAGE_KEY]: { maxLogCount: 0 },
    });
  });

  it("recordQrReadLog が保持上限に応じて新規ログを先頭に追加し、0件設定時は保存しないこと", async () => {
    const storage = createMemoryStorage({
      [QR_READER_SETTINGS_STORAGE_KEY]: { maxLogCount: 2 },
    });

    const first = await recordQrReadLog(
      {
        text: "first",
        source: "clipboard",
        encoding: "ascii",
        now: new Date("2026-12-08T10:00:00.000Z"),
      },
      storage,
    );
    expect(first).toHaveLength(1);
    expect(first[0]?.text).toBe("first");
    expect(first[0]?.source).toBe("clipboard");

    await recordQrReadLog(
      {
        text: "second",
        source: "file",
        encoding: "utf-8",
        now: new Date("2026-12-08T10:01:00.000Z"),
      },
      storage,
    );
    const third = await recordQrReadLog(
      {
        text: "third",
        source: "drop",
        encoding: "shift_jis",
        now: new Date("2026-12-08T10:02:00.000Z"),
      },
      storage,
    );
    expect(third.map((e) => e.text)).toEqual(["third", "second"]);

    await saveQrReaderSettings({ maxLogCount: 0 }, storage);
    const disabled = await recordQrReadLog(
      { text: "ignored", source: "file", encoding: "utf-8" },
      storage,
    );
    expect(disabled).toEqual([]);
  });
});
