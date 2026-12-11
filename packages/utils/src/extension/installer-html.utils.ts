/**
 * ブラウザ拡張機能 ZIP を内蔵した自己復元単一 HTML の生成入力
 */
export interface ExtensionInstallerOptions {
  /** 表示用アプリケーション名 */
  appName: string;
  /** セマンティックバージョン（例: "1.3.1"） */
  version: string;
  /** ダウンロード時に保存される ZIP ファイル名 */
  zipFileName: string;
  /** ZIP バイナリの Base64 エンコード文字列 */
  zipBase64: string;
  /** 元の ZIP ファイルのバイトサイズ */
  byteLength: number;
  /** 任意の SHA-256 ダイジェスト文字列 */
  sha256?: string;
}

const HTML_ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/**
 * HTML コンテキスト向けに特殊文字を実体参照へエスケープする。
 */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch] ?? ch);
}

/**
 * バイト数を人間が読みやすい表記（bytes / KB）へ整形する。
 */
export function formatByteSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) {
    return "0 bytes";
  }
  const rounded = Math.floor(bytes);
  const formattedBytes = rounded.toLocaleString("en-US");
  if (rounded < 1024) {
    return `${formattedBytes} bytes`;
  }
  const kb = (rounded / 1024).toFixed(1);
  return `${formattedBytes} bytes (${kb} KB)`;
}

/**
 * Base64 ペイロードから空白を除去し、不正文字を含まないことを検証する。
 */
export function validateBase64Payload(base64: string): string {
  const normalized = base64.replace(/\s+/g, "");
  if (!normalized) {
    throw new Error("Base64 ペイロードが空です。");
  }
  if (
    !/^[A-Za-z0-9+/]+={0,2}$/.test(normalized) ||
    normalized.length % 4 !== 0
  ) {
    throw new Error("Base64 ペイロードの形式が不正です。");
  }
  return normalized;
}

function serializeForScript(value: string): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

function renderStyles(): string {
  return [
    "<style>",
    ":root { color-scheme: light; font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; }",
    "body { margin: 0; padding: 24px; background: #f5f7fa; color: #1f2328; line-height: 1.6; }",
    ".card { max-width: 720px; margin: 0 auto; padding: 24px; background: #ffffff; border: 1px solid #d0d7de; border-radius: 12px; }",
    "h1 { margin: 0 0 8px; font-size: 1.4rem; }",
    ".badge { display: inline-block; padding: 2px 10px; border-radius: 999px; background: #0969da; color: #ffffff; font-size: 0.85rem; font-weight: 600; }",
    ".meta { margin: 16px 0; padding: 12px 16px; background: #f6f8fa; border: 1px solid #d0d7de; border-radius: 8px; font-size: 0.9rem; }",
    ".meta div { margin: 4px 0; word-break: break-all; }",
    ".actions { margin: 20px 0; display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }",
    "#download-btn { padding: 12px 20px; border: 0; border-radius: 8px; background: #0969da; color: #ffffff; font-size: 1rem; font-weight: 600; cursor: pointer; }",
    "#download-btn:hover { background: #0757b5; }",
    "#status { font-size: 0.9rem; }",
    ".guide { margin-top: 20px; padding-top: 16px; border-top: 1px solid #d0d7de; }",
    ".guide h2 { margin: 0 0 8px; font-size: 1.05rem; }",
    ".guide ol { margin: 0; padding-left: 20px; }",
    ".note { margin-top: 12px; font-size: 0.85rem; color: #57606a; }",
    "code { font-family: ui-monospace, SFMono-Regular, Consolas, monospace; }",
    "</style>",
  ].join("\n");
}

function renderMetadataSection(options: ExtensionInstallerOptions): string {
  const safeZipName = escapeHtml(options.zipFileName);
  const safeSize = escapeHtml(formatByteSize(options.byteLength));
  const shaRow = options.sha256
    ? `<div><strong>SHA-256:</strong> <code>${escapeHtml(options.sha256)}</code></div>`
    : "";

  return [
    '<div class="meta">',
    `  <div><strong>ファイル名:</strong> <code>${safeZipName}</code></div>`,
    `  <div><strong>サイズ:</strong> ${safeSize}</div>`,
    shaRow ? `  ${shaRow}` : "",
    "</div>",
  ]
    .filter(Boolean)
    .join("\n");
}

function renderGuideSection(): string {
  return [
    '<section class="guide">',
    "  <h2>導入・更新手順</h2>",
    "  <ol>",
    "    <li>上の「ZIP をダウンロード」ボタンをクリックして ZIP ファイルを保存します。</li>",
    "    <li>保存した ZIP ファイルを右クリック →「すべて展開」で任意のフォルダへ展開します（上書き更新も可）。</li>",
    "    <li>Chrome（<code>chrome://extensions</code>）または Edge（<code>edge://extensions</code>）を開き、デベロッパーモードを有効にします。</li>",
    "    <li>初回は「パッケージ化されていない拡張機能を読み込む」で展開先フォルダを選択し、更新時は拡張機能カードの更新ボタン（再読み込み）を押します。</li>",
    "  </ol>",
    '  <p class="note">このファイルは外部通信を行わず、ブラウザ単体でオフライン動作します。</p>',
    "</section>",
  ].join("\n");
}

function renderClientScript(zipFileName: string): string {
  const serializedName = serializeForScript(zipFileName);
  return [
    "<script>",
    "(function () {",
    `  const ZIP_FILE_NAME = ${serializedName};`,
    '  const btn = document.getElementById("download-btn");',
    '  const statusEl = document.getElementById("status");',
    '  const payloadEl = document.getElementById("zip-payload");',
    "  if (!btn || !payloadEl) { return; }",
    '  btn.addEventListener("click", function () {',
    "    try {",
    '      const base64 = (payloadEl.textContent || "").replace(/\\s+/g, "");',
    "      const binary = atob(base64);",
    "      const bytes = new Uint8Array(binary.length);",
    "      for (let i = 0; i < binary.length; i += 1) {",
    "        bytes[i] = binary.charCodeAt(i);",
    "      }",
    '      const blob = new Blob([bytes], { type: "application/zip" });',
    "      const url = URL.createObjectURL(blob);",
    '      const link = document.createElement("a");',
    "      link.href = url;",
    "      link.download = ZIP_FILE_NAME;",
    "      document.body.appendChild(link);",
    "      link.click();",
    "      document.body.removeChild(link);",
    "      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);",
    "      if (statusEl) {",
    '        statusEl.textContent = ZIP_FILE_NAME + " のダウンロードを開始しました。";',
    "      }",
    "    } catch (err) {",
    "      if (statusEl) {",
    '        statusEl.textContent = "復元に失敗しました: " + String(err);',
    "      }",
    "    }",
    "  });",
    "})();",
    "</script>",
  ].join("\n");
}

/**
 * ブラウザ拡張機能 ZIP を Base64 内蔵した自己復元単一 HTML を構築する。
 */
export function buildExtensionInstallerHtml(
  options: ExtensionInstallerOptions,
): string {
  const safeBase64 = validateBase64Payload(options.zipBase64);
  const safeAppName = escapeHtml(options.appName);
  const safeVersion = escapeHtml(options.version);
  const safeZipName = escapeHtml(options.zipFileName);

  return [
    "<!DOCTYPE html>",
    '<html lang="ja">',
    "<head>",
    '<meta charset="UTF-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
    `<title>${safeAppName} v${safeVersion} 拡張機能インストーラ</title>`,
    renderStyles(),
    "</head>",
    "<body>",
    '<main class="card">',
    `  <h1>${safeAppName} <span class="badge">v${safeVersion}</span></h1>`,
    "  <p>閉域環境向けの自己復元インストーラです。下のボタンから拡張機能 ZIP を保存できます。</p>",
    renderMetadataSection(options),
    '  <div class="actions">',
    `    <button id="download-btn" type="button">ZIP をダウンロード (${safeZipName})</button>`,
    '    <span id="status" role="status" aria-live="polite"></span>',
    "  </div>",
    renderGuideSection(),
    "</main>",
    `<script id="zip-payload" type="text/plain">${safeBase64}</script>`,
    renderClientScript(options.zipFileName),
    "</body>",
    "</html>",
    "",
  ].join("\n");
}
