/**
 * 配布用 JSON パッケージ内の単一ファイルエントリ
 */
export interface ExtensionPackageFileEntry {
  /** dist/ 直下を基準とした相対パス（常に `/` 区切り） */
  path: string;
  /** ペイロードの表現形式 */
  encoding: "utf8" | "base64";
  /** ファイル本体（UTF-8 文字列または Base64 文字列） */
  content: string;
  /** 元のバイト長 */
  byteLength: number;
  /** SHA-256 ダイジェスト（64桁小文字16進数） */
  sha256: string;
}

/**
 * ブラウザ拡張機能の配布用 JSON パッケージ構造
 */
export interface ExtensionPackageManifest {
  /** パッケージスキーマバージョン */
  schemaVersion: 1;
  /** 表示用アプリケーション名 */
  appName: string;
  /** セマンティックバージョン */
  version: string;
  /** 収録ファイル数 */
  totalFiles: number;
  /** 収録ファイルの合計バイト数 */
  totalBytes: number;
  /** 相対パス昇順で整列されたファイル一覧 */
  files: ExtensionPackageFileEntry[];
}

/**
 * パッケージ構築時の入力ファイル情報
 */
export interface ExtensionPackageInputFile {
  /** dist/ 直下を基準とした相対パス */
  path: string;
  /** ファイルのバイト列 */
  bytes: Uint8Array;
  /** SHA-256 ダイジェスト（64桁16進数） */
  sha256: string;
}

/**
 * 配布用 JSON パッケージ構築オプション
 */
export interface BuildExtensionPackageOptions {
  /** アプリケーション名 */
  appName: string;
  /** バージョン文字列 */
  version: string;
  /** 収録対象ファイル一覧 */
  files: ExtensionPackageInputFile[];
}

const TEXT_EXTENSIONS = new Set([
  ".json",
  ".html",
  ".htm",
  ".js",
  ".mjs",
  ".cjs",
  ".css",
  ".svg",
  ".txt",
  ".md",
  ".map",
]);

const WINDOWS_RESERVED_NAMES = new Set([
  "CON",
  "PRN",
  "AUX",
  "NUL",
  "COM1",
  "COM2",
  "COM3",
  "COM4",
  "COM5",
  "COM6",
  "COM7",
  "COM8",
  "COM9",
  "LPT1",
  "LPT2",
  "LPT3",
  "LPT4",
  "LPT5",
  "LPT6",
  "LPT7",
  "LPT8",
  "LPT9",
]);

const SHA256_HEX_REGEX = /^[0-9a-f]{64}$/;
const BASE64_REGEX = /^[A-Za-z0-9+/]*={0,2}$/;

function assertValidSegment(segment: string, originalPath: string): void {
  if (!segment || segment === "." || segment === "..") {
    throw new Error(`不正な相対パスセグメントです: ${originalPath}`);
  }
  if (/[:*?"<>|]/.test(segment)) {
    throw new Error(
      `ファイル名に使用できない文字が含まれています: ${originalPath}`,
    );
  }
  const stem = segment.split(".")[0]?.toUpperCase() ?? "";
  if (WINDOWS_RESERVED_NAMES.has(stem)) {
    throw new Error(`OS予約名が含まれています: ${originalPath}`);
  }
}

function hasControlCharacters(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code < 0x20 || code === 0x7f) {
      return true;
    }
  }
  return false;
}

/**
 * 拡張機能パッケージ内の相対パスを検証し、`/` 区切りへ正規化する。
 */
export function normalizePackageRelativePath(relativePath: string): string {
  const trimmed = relativePath.trim();
  if (!trimmed) {
    throw new Error("ファイルパスが空です。");
  }
  if (hasControlCharacters(trimmed)) {
    throw new Error(`制御文字を含むパスは許可されていません: ${relativePath}`);
  }
  const slashNormalized = trimmed.replace(/\\/g, "/");
  if (slashNormalized.startsWith("/") || slashNormalized.endsWith("/")) {
    throw new Error(
      `先頭または末尾にスラッシュは使用できません: ${relativePath}`,
    );
  }
  if (/^[A-Za-z]:/.test(slashNormalized)) {
    throw new Error(
      `ドライブレターを含む絶対パスは使用できません: ${relativePath}`,
    );
  }
  const segments = slashNormalized.split("/");
  for (const segment of segments) {
    assertValidSegment(segment, relativePath);
  }
  return segments.join("/");
}

/**
 * 拡張子をもとに UTF-8 テキストとして格納すべきファイルか判定する。
 */
export function isTextPackageFile(relativePath: string): boolean {
  const normalized = relativePath.trim().toLowerCase();
  const lastDot = normalized.lastIndexOf(".");
  if (lastDot < 0) {
    return false;
  }
  return TEXT_EXTENSIONS.has(normalized.slice(lastDot));
}

function encodeBytesToBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(bytes).toString("base64");
  }
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

function decodeBase64ToBytes(base64: string): Uint8Array {
  const normalized = base64.replace(/\s+/g, "");
  if (!BASE64_REGEX.test(normalized) || normalized.length % 4 !== 0) {
    throw new Error("Base64 コンテンツの形式が不正です。");
  }
  if (typeof Buffer !== "undefined") {
    return new Uint8Array(Buffer.from(normalized, "base64"));
  }
  const binary = atob(normalized);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function tryDecodeUtf8(bytes: Uint8Array): string | null {
  try {
    const decoder = new TextDecoder("utf-8", { fatal: true });
    return decoder.decode(bytes);
  } catch {
    return null;
  }
}

function buildFileEntry(
  file: ExtensionPackageInputFile,
): ExtensionPackageFileEntry {
  const normalizedPath = normalizePackageRelativePath(file.path);
  const sha256 = file.sha256.trim().toLowerCase();
  if (!SHA256_HEX_REGEX.test(sha256)) {
    throw new Error(`SHA-256 形式が不正です: ${normalizedPath}`);
  }

  const utf8Text = isTextPackageFile(normalizedPath)
    ? tryDecodeUtf8(file.bytes)
    : null;
  const encoding = utf8Text !== null ? "utf8" : "base64";
  const content =
    utf8Text !== null ? utf8Text : encodeBytesToBase64(file.bytes);

  return {
    path: normalizedPath,
    encoding,
    content,
    byteLength: file.bytes.byteLength,
    sha256,
  };
}

/**
 * 拡張機能ビルド成果物群から配布用 JSON パッケージオブジェクトを構築する。
 */
export function buildExtensionPackagePayload(
  options: BuildExtensionPackageOptions,
): ExtensionPackageManifest {
  const appName = options.appName.trim();
  const version = options.version.trim();
  if (!appName || !version) {
    throw new Error("appName と version は必須です。");
  }
  if (options.files.length === 0) {
    throw new Error("パッケージに含めるファイルが存在しません。");
  }

  const seenPaths = new Set<string>();
  const entries: ExtensionPackageFileEntry[] = [];
  let totalBytes = 0;

  for (const file of options.files) {
    const entry = buildFileEntry(file);
    if (seenPaths.has(entry.path)) {
      throw new Error(`重複したファイルパスが含まれています: ${entry.path}`);
    }
    seenPaths.add(entry.path);
    totalBytes += entry.byteLength;
    entries.push(entry);
  }

  entries.sort((a, b) => a.path.localeCompare(b.path));

  return {
    schemaVersion: 1,
    appName,
    version,
    totalFiles: entries.length,
    totalBytes,
    files: entries,
  };
}

/**
 * 配布用 JSON パッケージを整形済み JSON 文字列へ直列化する。
 */
export function serializeExtensionPackage(
  manifest: ExtensionPackageManifest,
): string {
  return `${JSON.stringify(manifest, null, 2)}\n`;
}

function validateFileEntryObject(
  raw: unknown,
  seenPaths: Set<string>,
): ExtensionPackageFileEntry {
  if (typeof raw !== "object" || raw === null) {
    throw new Error("ファイルエントリの形式が不正です。");
  }
  const obj = raw as Record<string, unknown>;
  if (typeof obj.path !== "string") {
    throw new Error("ファイルパスが文字列ではありません。");
  }
  const path = normalizePackageRelativePath(obj.path);
  if (seenPaths.has(path)) {
    throw new Error(`重複したファイルパスが含まれています: ${path}`);
  }
  seenPaths.add(path);

  if (obj.encoding !== "utf8" && obj.encoding !== "base64") {
    throw new Error(
      `未対応の encoding です (${path}): ${String(obj.encoding)}`,
    );
  }
  if (typeof obj.content !== "string") {
    throw new Error(`content が文字列ではありません (${path})。`);
  }
  if (
    typeof obj.byteLength !== "number" ||
    !Number.isInteger(obj.byteLength) ||
    obj.byteLength < 0
  ) {
    throw new Error(`byteLength が不正です (${path})。`);
  }
  if (typeof obj.sha256 !== "string" || !SHA256_HEX_REGEX.test(obj.sha256)) {
    throw new Error(`sha256 が不正です (${path})。`);
  }

  return {
    path,
    encoding: obj.encoding,
    content: obj.content,
    byteLength: obj.byteLength,
    sha256: obj.sha256,
  };
}

/**
 * 配布用 JSON 文字列を解析・検証し、正規化されたパッケージマニフェストを返す。
 */
export function parseAndValidateExtensionPackage(
  rawJson: string,
): ExtensionPackageManifest {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch (err) {
    throw new Error(`JSON の解析に失敗しました: ${String(err)}`, {
      cause: err,
    });
  }

  if (typeof parsed !== "object" || parsed === null) {
    throw new Error("パッケージ JSON のルートがオブジェクトではありません。");
  }
  const root = parsed as Record<string, unknown>;
  if (root.schemaVersion !== 1) {
    throw new Error(
      `未対応の schemaVersion です: ${String(root.schemaVersion)}`,
    );
  }
  if (typeof root.appName !== "string" || !root.appName.trim()) {
    throw new Error("appName が不正です。");
  }
  if (typeof root.version !== "string" || !root.version.trim()) {
    throw new Error("version が不正です。");
  }
  if (!Array.isArray(root.files) || root.files.length === 0) {
    throw new Error("files 配列が空または不正です。");
  }

  const seenPaths = new Set<string>();
  const files = root.files.map((item) =>
    validateFileEntryObject(item, seenPaths),
  );
  const totalBytes = files.reduce((sum, item) => sum + item.byteLength, 0);

  return {
    schemaVersion: 1,
    appName: root.appName.trim(),
    version: root.version.trim(),
    totalFiles: files.length,
    totalBytes,
    files,
  };
}

/**
 * ファイルエントリを元の Uint8Array バイト列へ復元し、バイト長一致を検証する。
 */
export function decodePackageFileBytes(
  entry: ExtensionPackageFileEntry,
): Uint8Array {
  const bytes =
    entry.encoding === "utf8"
      ? new TextEncoder().encode(entry.content)
      : decodeBase64ToBytes(entry.content);

  if (bytes.byteLength !== entry.byteLength) {
    throw new Error(
      `バイト長が一致しません (${entry.path}): expected=${entry.byteLength}, actual=${bytes.byteLength}`,
    );
  }
  return bytes;
}
