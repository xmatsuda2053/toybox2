import type {
  QrReadLogEntry,
  QrReadSource,
  QrReaderSettings,
  QrTextEncoding,
} from "../models/huboffice.model";
import { resolveStorageArea, type StorageAreaLike } from "./theme-storage";

export const QR_READ_LOGS_STORAGE_KEY = "huboffice_qr_read_logs";
export const QR_READER_SETTINGS_STORAGE_KEY = "huboffice_qr_reader_settings";
export const DEFAULT_QR_LOG_MAX_COUNT = 20;
export const MIN_QR_LOG_MAX_COUNT = 0;
export const MAX_QR_LOG_MAX_COUNT = 100;

/**
 * ログ保持件数を許容範囲（0〜100 の整数）へ正規化する
 */
export function normalizeQrLogMaxCount(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return DEFAULT_QR_LOG_MAX_COUNT;
  }
  const intVal = Math.trunc(value);
  if (intVal < MIN_QR_LOG_MAX_COUNT) {
    return MIN_QR_LOG_MAX_COUNT;
  }
  if (intVal > MAX_QR_LOG_MAX_COUNT) {
    return MAX_QR_LOG_MAX_COUNT;
  }
  return intVal;
}

/**
 * ログ配列を指定上限件数に切り詰める
 */
export function trimQrReadLogs(
  logs: readonly QrReadLogEntry[],
  maxCount: number,
): QrReadLogEntry[] {
  const limit = normalizeQrLogMaxCount(maxCount);
  if (limit <= 0) {
    return [];
  }
  return logs.slice(0, limit);
}

/**
 * 新規ログを先頭へ追加し、上限件数に合わせて切り詰める
 */
export function appendQrReadLog(
  logs: readonly QrReadLogEntry[],
  entry: QrReadLogEntry,
  maxCount: number,
): QrReadLogEntry[] {
  const limit = normalizeQrLogMaxCount(maxCount);
  if (limit <= 0) {
    return [];
  }
  return [entry, ...logs].slice(0, limit);
}

/**
 * 選択されたログ ID に一致するテキストデータを改行区切りで結合する
 */
export function formatQrLogsForCopy(
  logs: readonly QrReadLogEntry[],
  selectedIds: ReadonlySet<string> | readonly string[],
): string {
  const idSet =
    selectedIds instanceof Set ? selectedIds : new Set<string>(selectedIds);
  if (idSet.size === 0) {
    return "";
  }
  return logs
    .filter((entry) => idSet.has(entry.id))
    .map((entry) => entry.text)
    .join("\n");
}

function isValidSource(value: unknown): value is QrReadSource {
  return value === "file" || value === "drop" || value === "clipboard";
}

function isValidEncoding(value: unknown): value is QrTextEncoding {
  return value === "utf-8" || value === "shift_jis" || value === "ascii";
}

function sanitizeLogEntry(raw: unknown): QrReadLogEntry | null {
  if (!raw || typeof raw !== "object") {
    return null;
  }
  const candidate = raw as Record<string, unknown>;
  if (
    typeof candidate.id !== "string" ||
    typeof candidate.text !== "string" ||
    typeof candidate.createdAt !== "string" ||
    !isValidSource(candidate.source) ||
    !isValidEncoding(candidate.encoding)
  ) {
    return null;
  }
  return {
    id: candidate.id,
    text: candidate.text,
    source: candidate.source,
    encoding: candidate.encoding,
    createdAt: candidate.createdAt,
  };
}

function sanitizeLogList(raw: unknown): QrReadLogEntry[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const result: QrReadLogEntry[] = [];
  for (const item of raw) {
    const entry = sanitizeLogEntry(item);
    if (entry) {
      result.push(entry);
    }
  }
  return result;
}

function createLogId(now: Date): string {
  if (
    typeof globalThis.crypto !== "undefined" &&
    typeof globalThis.crypto.randomUUID === "function"
  ) {
    return globalThis.crypto.randomUUID();
  }
  return `qr-${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * QRコード読取設定を読み込む
 */
export async function loadQrReaderSettings(
  storageArea?: StorageAreaLike,
): Promise<QrReaderSettings> {
  const area = resolveStorageArea(storageArea);
  if (!area) {
    return { maxLogCount: DEFAULT_QR_LOG_MAX_COUNT };
  }

  try {
    const result = await area.get(QR_READER_SETTINGS_STORAGE_KEY);
    const raw = result[QR_READER_SETTINGS_STORAGE_KEY];
    if (!raw || typeof raw !== "object") {
      return { maxLogCount: DEFAULT_QR_LOG_MAX_COUNT };
    }
    const maxLogCount = normalizeQrLogMaxCount(
      (raw as { maxLogCount?: unknown }).maxLogCount,
    );
    return { maxLogCount };
  } catch {
    return { maxLogCount: DEFAULT_QR_LOG_MAX_COUNT };
  }
}

/**
 * QRコード読取設定を保存し、既存ログを新上限に合わせてトリミングする
 */
export async function saveQrReaderSettings(
  settings: QrReaderSettings,
  storageArea?: StorageAreaLike,
): Promise<QrReaderSettings> {
  const normalized: QrReaderSettings = {
    maxLogCount: normalizeQrLogMaxCount(settings.maxLogCount),
  };
  const area = resolveStorageArea(storageArea);
  if (!area) {
    return normalized;
  }

  await area.set({ [QR_READER_SETTINGS_STORAGE_KEY]: normalized });
  const existing = await loadQrReadLogs(area);
  const trimmed = trimQrReadLogs(existing, normalized.maxLogCount);
  if (trimmed.length !== existing.length) {
    await saveQrReadLogs(trimmed, area);
  }
  return normalized;
}

/**
 * QRコード読取ログ一覧を読み込む
 */
export async function loadQrReadLogs(
  storageArea?: StorageAreaLike,
): Promise<QrReadLogEntry[]> {
  const area = resolveStorageArea(storageArea);
  if (!area) {
    return [];
  }

  try {
    const result = await area.get(QR_READ_LOGS_STORAGE_KEY);
    return sanitizeLogList(result[QR_READ_LOGS_STORAGE_KEY]);
  } catch {
    return [];
  }
}

/**
 * QRコード読取ログ一覧を保存する
 */
export async function saveQrReadLogs(
  logs: readonly QrReadLogEntry[],
  storageArea?: StorageAreaLike,
): Promise<void> {
  const area = resolveStorageArea(storageArea);
  if (!area) {
    return;
  }
  await area.set({ [QR_READ_LOGS_STORAGE_KEY]: [...logs] });
}

export interface RecordQrReadLogInput {
  readonly text: string;
  readonly source: QrReadSource;
  readonly encoding: QrTextEncoding;
  readonly now?: Date;
}

/**
 * 設定された保持件数に従って新規読取ログを永続化する
 */
export async function recordQrReadLog(
  input: RecordQrReadLogInput,
  storageArea?: StorageAreaLike,
): Promise<QrReadLogEntry[]> {
  const settings = await loadQrReaderSettings(storageArea);
  const existing = await loadQrReadLogs(storageArea);
  if (settings.maxLogCount <= 0) {
    if (existing.length > 0) {
      await saveQrReadLogs([], storageArea);
    }
    return [];
  }

  const now = input.now ?? new Date();
  const entry: QrReadLogEntry = {
    id: createLogId(now),
    text: input.text,
    source: input.source,
    encoding: input.encoding,
    createdAt: now.toISOString(),
  };
  const next = appendQrReadLog(existing, entry, settings.maxLogCount);
  await saveQrReadLogs(next, storageArea);
  return next;
}
