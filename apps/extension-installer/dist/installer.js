/* global TextEncoder, atob */
const RESERVED_SEGMENTS = new Set([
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

function hasUnsafeChars(value) {
  if (/[:*?"<>|]/.test(value)) {
    return true;
  }
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code < 0x20 || code === 0x7f) {
      return true;
    }
  }
  return false;
}

function normalizeRelativeFilePath(rawPath) {
  if (typeof rawPath !== "string") {
    throw new Error("ファイルパスが文字列ではありません。");
  }
  const normalized = rawPath.trim().replace(/\\/g, "/");
  if (!normalized || normalized.startsWith("/") || normalized.endsWith("/")) {
    throw new Error(`不正なファイルパスです: ${rawPath}`);
  }
  if (/^[A-Za-z]:/.test(normalized) || hasUnsafeChars(normalized)) {
    throw new Error(`許可されていない文字またはドライブ指定です: ${rawPath}`);
  }
  const parts = normalized.split("/");
  for (const part of parts) {
    if (!part || part === "." || part === "..") {
      throw new Error(`相対パスの境界違反です: ${rawPath}`);
    }
    const base = part.split(".")[0]?.toUpperCase() ?? "";
    if (RESERVED_SEGMENTS.has(base)) {
      throw new Error(`予約ファイル名は使用できません: ${rawPath}`);
    }
  }
  return parts.join("/");
}

function validateFileEntry(item, seen) {
  if (!item || typeof item !== "object") {
    throw new Error("ファイル情報の形式が不正です。");
  }
  const path = normalizeRelativeFilePath(item.path);
  if (seen.has(path)) {
    throw new Error(`パスが重複しています: ${path}`);
  }
  seen.add(path);
  if (item.encoding !== "utf8" && item.encoding !== "base64") {
    throw new Error(`未対応のエンコーディングです (${path})`);
  }
  if (typeof item.content !== "string") {
    throw new Error(`ファイル内容が文字列ではありません (${path})`);
  }
  if (!Number.isInteger(item.byteLength) || item.byteLength < 0) {
    throw new Error(`バイト長が不正です (${path})`);
  }
  if (typeof item.sha256 !== "string" || !/^[0-9a-f]{64}$/.test(item.sha256)) {
    throw new Error(`SHA-256 ハッシュ形式が不正です (${path})`);
  }
  return {
    path,
    encoding: item.encoding,
    content: item.content,
    byteLength: item.byteLength,
    sha256: item.sha256,
  };
}

export function parseInstallerPackageJson(rawJson) {
  let data;
  try {
    data = JSON.parse(rawJson);
  } catch (err) {
    throw new Error(`JSON 構文エラー: ${String(err)}`, { cause: err });
  }
  if (!data || typeof data !== "object" || data.schemaVersion !== 1) {
    throw new Error("対応していないパッケージ形式または schemaVersion です。");
  }
  if (typeof data.appName !== "string" || !data.appName.trim()) {
    throw new Error("appName が不足しています。");
  }
  if (typeof data.version !== "string" || !data.version.trim()) {
    throw new Error("version が不足しています。");
  }
  if (!Array.isArray(data.files) || data.files.length === 0) {
    throw new Error("展開対象ファイルが含まれていません。");
  }
  const seen = new Set();
  const files = data.files.map((item) => validateFileEntry(item, seen));
  const totalBytes = files.reduce((acc, item) => acc + item.byteLength, 0);
  return {
    schemaVersion: 1,
    appName: data.appName.trim(),
    version: data.version.trim(),
    totalFiles: files.length,
    totalBytes,
    files,
  };
}

function decodeEntryToUint8Array(entry) {
  let bytes;
  if (entry.encoding === "utf8") {
    bytes = new TextEncoder().encode(entry.content);
  } else {
    const clean = entry.content.replace(/\s+/g, "");
    const bin = atob(clean);
    bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) {
      bytes[i] = bin.charCodeAt(i);
    }
  }
  if (bytes.byteLength !== entry.byteLength) {
    throw new Error(
      `サイズ不一致 (${entry.path}): ${bytes.byteLength} != ${entry.byteLength}`,
    );
  }
  return bytes;
}

async function computeSha256Hex(bytes) {
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function writeFileToDirectory(rootDirHandle, entry, bytes) {
  const parts = entry.path.split("/");
  const fileName = parts.pop();
  let currentDir = rootDirHandle;
  for (const dirName of parts) {
    currentDir = await currentDir.getDirectoryHandle(dirName, { create: true });
  }
  const fileHandle = await currentDir.getFileHandle(fileName, { create: true });
  const writable = await fileHandle.createWritable();
  await writable.write(bytes);
  await writable.close();
}

export async function deployExtensionPackageToDirectory(
  pkg,
  rootDirHandle,
  onProgress,
) {
  if (!pkg || !Array.isArray(pkg.files) || pkg.files.length === 0) {
    throw new Error("有効なパッケージが読み込まれていません。");
  }
  if (!rootDirHandle) {
    throw new Error("展開先フォルダが選択されていません。");
  }
  let writtenCount = 0;
  for (const entry of pkg.files) {
    const bytes = decodeEntryToUint8Array(entry);
    const actualHash = await computeSha256Hex(bytes);
    if (actualHash !== entry.sha256) {
      throw new Error(
        `SHA-256 検証エラー (${entry.path}): データが破損しています。`,
      );
    }
    await writeFileToDirectory(rootDirHandle, entry, bytes);
    writtenCount += 1;
    if (typeof onProgress === "function") {
      onProgress(writtenCount, pkg.files.length, entry.path);
    }
  }
  return { writtenCount, totalBytes: pkg.totalBytes };
}

function setStatus(el, message, kind) {
  if (!el) return;
  el.textContent = message;
  el.className = kind ? kind : "";
}

function renderPackagePreview(pkg, els) {
  els.metaApp.textContent = pkg.appName;
  els.metaVer.textContent = `v${pkg.version}`;
  els.metaStats.textContent = `${pkg.totalFiles} ファイル (${pkg.totalBytes.toLocaleString("en-US")} bytes)`;
  els.fileList.textContent = "";
  for (const file of pkg.files) {
    const li = globalThis.document.createElement("li");
    li.textContent = `${file.path} (${file.byteLength} bytes)`;
    els.fileList.appendChild(li);
  }
  els.preview.hidden = false;
  els.deployBtn.disabled = false;
}

function bindUiEvents() {
  const doc = globalThis.document;
  const els = {
    fileInput: doc.getElementById("file-input"),
    dropZone: doc.getElementById("drop-zone"),
    jsonInput: doc.getElementById("json-input"),
    parseBtn: doc.getElementById("parse-btn"),
    clearBtn: doc.getElementById("clear-btn"),
    preview: doc.getElementById("preview"),
    metaApp: doc.getElementById("meta-app"),
    metaVer: doc.getElementById("meta-ver"),
    metaStats: doc.getElementById("meta-stats"),
    fileList: doc.getElementById("file-list"),
    deployBtn: doc.getElementById("deploy-btn"),
    status: doc.getElementById("status"),
  };
  let currentPackage = null;

  const loadRawJson = (rawText) => {
    try {
      currentPackage = parseInstallerPackageJson(rawText);
      renderPackagePreview(currentPackage, els);
      setStatus(
        els.status,
        `${currentPackage.appName} v${currentPackage.version} を読み込みました。`,
        "ok",
      );
    } catch (err) {
      currentPackage = null;
      els.preview.hidden = true;
      els.deployBtn.disabled = true;
      setStatus(
        els.status,
        `読み込みエラー: ${err instanceof Error ? err.message : String(err)}`,
        "err",
      );
    }
  };

  const readFileObject = async (file) => {
    if (!file) return;
    const text = await file.text();
    els.jsonInput.value = text;
    loadRawJson(text);
  };

  els.fileInput.addEventListener(
    "change",
    () => void readFileObject(els.fileInput.files?.[0]),
  );
  els.parseBtn.addEventListener("click", () =>
    loadRawJson(els.jsonInput.value),
  );
  els.clearBtn.addEventListener("click", () => {
    currentPackage = null;
    els.fileInput.value = "";
    els.jsonInput.value = "";
    els.preview.hidden = true;
    els.deployBtn.disabled = true;
    setStatus(els.status, "配布用 JSON を選択または貼り付けてください。", "");
  });
  els.dropZone.addEventListener("dragover", (e) => {
    e.preventDefault();
    els.dropZone.classList.add("active");
  });
  els.dropZone.addEventListener("dragleave", () =>
    els.dropZone.classList.remove("active"),
  );
  els.dropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    els.dropZone.classList.remove("active");
    void readFileObject(e.dataTransfer?.files?.[0]);
  });
  els.deployBtn.addEventListener(
    "click",
    () => void handleDeployClick(() => currentPackage, els),
  );
}

async function handleDeployClick(getPackage, els) {
  const targetPackage = getPackage();
  if (!targetPackage) return;
  if (typeof globalThis.window?.showDirectoryPicker !== "function") {
    setStatus(
      els.status,
      "このブラウザ環境ではフォルダ選択 API (showDirectoryPicker) を利用できません。",
      "err",
    );
    return;
  }
  try {
    const dirHandle = await globalThis.window.showDirectoryPicker({
      mode: "readwrite",
    });
    els.deployBtn.disabled = true;
    const result = await deployExtensionPackageToDirectory(
      targetPackage,
      dirHandle,
      (done, total, path) => {
        setStatus(els.status, `生成中 (${done}/${total}): ${path}`, "");
      },
    );
    setStatus(
      els.status,
      `完了: 「${dirHandle.name}」へ ${result.writtenCount} ファイルを生成しました。拡張機能画面で読み込んでください。`,
      "ok",
    );
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      setStatus(els.status, "フォルダ選択がキャンセルされました。", "");
    } else {
      setStatus(
        els.status,
        `生成失敗: ${err instanceof Error ? err.message : String(err)}`,
        "err",
      );
    }
  } finally {
    els.deployBtn.disabled = !getPackage();
  }
}

if (typeof globalThis.document !== "undefined") {
  bindUiEvents();
}
