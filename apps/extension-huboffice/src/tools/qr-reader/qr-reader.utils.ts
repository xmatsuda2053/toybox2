import jsQR, { type Options as JsQrOptions } from "jsqr";
import type { QrTextEncoding } from "../../models/huboffice.model";

export interface QrChunkLike {
  readonly type: string;
  readonly text?: string;
  readonly bytes?: readonly number[];
  readonly assignmentNumber?: number;
}

export interface QrRawCodeLike {
  readonly data: string;
  readonly binaryData: readonly number[];
  readonly chunks?: readonly QrChunkLike[];
}

export type QrPixelDecoder = (
  data: Uint8ClampedArray,
  width: number,
  height: number,
  options?: JsQrOptions,
) => QrRawCodeLike | null;

export interface QrImageDataLike {
  readonly data: Uint8ClampedArray;
  readonly width: number;
  readonly height: number;
}

export interface QrCanvasContextLike {
  fillStyle: string | CanvasGradient | CanvasPattern;
  imageSmoothingEnabled: boolean;
  fillRect: (x: number, y: number, w: number, h: number) => void;
  drawImage: (
    image: CanvasImageSource,
    dx: number,
    dy: number,
    dw: number,
    dh: number,
  ) => void;
  getImageData: (x: number, y: number, w: number, h: number) => QrImageDataLike;
}

export interface QrCanvasLike {
  readonly width: number;
  readonly height: number;
  getContext: (contextId: "2d") => QrCanvasContextLike | null;
}

export type QrCanvasFactory = (width: number, height: number) => QrCanvasLike;

export interface QrImageSurface {
  readonly width: number;
  readonly height: number;
  readonly source: CanvasImageSource;
  readonly readImageData: () => QrImageDataLike;
}

export type QrDecodeStrategy = "direct" | "padded" | "scaled-padded";

export interface QrDecodeResult {
  readonly text: string;
  readonly encoding: QrTextEncoding;
  readonly appliedStrategy: QrDecodeStrategy;
}

export interface DecodedPayloadText {
  readonly text: string;
  readonly encoding: QrTextEncoding;
}

const ECI_SHIFT_JIS = 20;
const ECI_UTF8 = 26;
const MIN_QUIET_ZONE_PX = 16;
const QUIET_ZONE_RATIO = 0.12;
const SMALL_IMAGE_THRESHOLD_PX = 240;
const LARGE_IMAGE_LIMIT_PX = 960;

const defaultCanvasFactory: QrCanvasFactory = (
  width: number,
  height: number,
) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas as unknown as QrCanvasLike;
};

function isAsciiOnly(bytes: Uint8Array): boolean {
  for (const byte of bytes) {
    if (byte > 0x7f) {
      return false;
    }
  }
  return true;
}

function decodeAsShiftJis(bytes: Uint8Array): string {
  return new TextDecoder("shift_jis", { fatal: false }).decode(bytes);
}

/**
 * 生バイト列から ASCII / UTF-8 / Shift_JIS を自動判定して文字列へデコードする
 */
export function decodeQrPayloadBytes(
  bytes: readonly number[] | Uint8Array,
): DecodedPayloadText {
  const uint8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  if (uint8.length === 0) {
    return { text: "", encoding: "ascii" };
  }
  if (isAsciiOnly(uint8)) {
    return {
      text: new TextDecoder("utf-8").decode(uint8),
      encoding: "ascii",
    };
  }

  try {
    return {
      text: new TextDecoder("utf-8", { fatal: true }).decode(uint8),
      encoding: "utf-8",
    };
  } catch {
    return {
      text: decodeAsShiftJis(uint8),
      encoding: "shift_jis",
    };
  }
}

function decodeByteChunkWithHint(
  bytes: readonly number[],
  eciEncodingHint: "utf-8" | "shift_jis" | null,
): DecodedPayloadText {
  if (eciEncodingHint === "shift_jis") {
    return {
      text: decodeAsShiftJis(new Uint8Array(bytes)),
      encoding: "shift_jis",
    };
  }
  if (eciEncodingHint === "utf-8") {
    return {
      text: new TextDecoder("utf-8", { fatal: false }).decode(
        new Uint8Array(bytes),
      ),
      encoding: "utf-8",
    };
  }
  return decodeQrPayloadBytes(bytes);
}

function resolveEncodingPriority(
  current: QrTextEncoding,
  incoming: QrTextEncoding,
): QrTextEncoding {
  if (current === "shift_jis" || incoming === "shift_jis") {
    return "shift_jis";
  }
  if (current === "utf-8" || incoming === "utf-8") {
    return "utf-8";
  }
  return "ascii";
}

function resolveEciHint(
  assignmentNumber: number | undefined,
): "utf-8" | "shift_jis" | null {
  if (assignmentNumber === ECI_SHIFT_JIS) {
    return "shift_jis";
  }
  if (assignmentNumber === ECI_UTF8) {
    return "utf-8";
  }
  return null;
}

function hasNonAsciiChar(text: string): boolean {
  for (let i = 0; i < text.length; i += 1) {
    if (text.charCodeAt(i) > 0x7f) {
      return true;
    }
  }
  return false;
}

function extractFromChunks(
  chunks: readonly QrChunkLike[],
): DecodedPayloadText | null {
  let combined = "";
  let overallEncoding: QrTextEncoding = "ascii";
  let eciHint: "utf-8" | "shift_jis" | null = null;

  for (const chunk of chunks) {
    if (chunk.type === "eci") {
      eciHint = resolveEciHint(chunk.assignmentNumber);
      continue;
    }
    if (chunk.type === "byte" && chunk.bytes && chunk.bytes.length > 0) {
      const decoded = decodeByteChunkWithHint(chunk.bytes, eciHint);
      combined += decoded.text;
      overallEncoding = resolveEncodingPriority(
        overallEncoding,
        decoded.encoding,
      );
      continue;
    }
    const segmentText = chunk.text ?? "";
    combined += segmentText;
    if (chunk.type === "kanji" || hasNonAsciiChar(segmentText)) {
      overallEncoding = resolveEncodingPriority(overallEncoding, "utf-8");
    }
  }

  return combined.length > 0
    ? { text: combined, encoding: overallEncoding }
    : null;
}

/**
 * jsQR の解析結果から日本語文字コード（UTF-8 / Shift_JIS / Kanji）を考慮して文字列を抽出する
 */
export function extractQrTextFromCode(code: QrRawCodeLike): DecodedPayloadText {
  if (code.chunks && code.chunks.length > 0) {
    const chunkResult = extractFromChunks(code.chunks);
    if (chunkResult) {
      return chunkResult;
    }
  }

  if (code.binaryData.length > 0) {
    return decodeQrPayloadBytes(code.binaryData);
  }

  const encoding: QrTextEncoding = hasNonAsciiChar(code.data)
    ? "utf-8"
    : "ascii";
  return { text: code.data, encoding };
}

function runDecoder(
  imageData: QrImageDataLike,
  decoder: QrPixelDecoder,
): DecodedPayloadText | null {
  const code = decoder(imageData.data, imageData.width, imageData.height, {
    inversionAttempts: "attemptBoth",
  });
  if (!code) {
    return null;
  }
  const extracted = extractQrTextFromCode(code);
  return extracted.text.length > 0 ? extracted : null;
}

function renderPaddedImageData(
  surface: QrImageSurface,
  targetWidth: number,
  targetHeight: number,
  smoothing: boolean,
  canvasFactory: QrCanvasFactory,
): QrImageDataLike | null {
  const margin = Math.max(
    MIN_QUIET_ZONE_PX,
    Math.round(Math.max(targetWidth, targetHeight) * QUIET_ZONE_RATIO),
  );
  const canvasWidth = targetWidth + margin * 2;
  const canvasHeight = targetHeight + margin * 2;
  const canvas = canvasFactory(canvasWidth, canvasHeight);
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return null;
  }

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  ctx.imageSmoothingEnabled = smoothing;
  ctx.drawImage(surface.source, margin, margin, targetWidth, targetHeight);
  return ctx.getImageData(0, 0, canvasWidth, canvasHeight);
}

function computeScaledDimensions(
  width: number,
  height: number,
): { targetWidth: number; targetHeight: number; smoothing: boolean } {
  const longest = Math.max(width, height);
  if (longest < SMALL_IMAGE_THRESHOLD_PX) {
    return {
      targetWidth: width * 2,
      targetHeight: height * 2,
      smoothing: false,
    };
  }
  if (longest > LARGE_IMAGE_LIMIT_PX) {
    const scale = LARGE_IMAGE_LIMIT_PX / longest;
    return {
      targetWidth: Math.max(1, Math.round(width * scale)),
      targetHeight: Math.max(1, Math.round(height * scale)),
      smoothing: true,
    };
  }
  return {
    targetWidth: Math.round(width * 1.5),
    targetHeight: Math.round(height * 1.5),
    smoothing: false,
  };
}

/**
 * スクリーンショット（余白なし・極小/極大・白黒反転）へのフォールバック付きで QR コードをデコードする
 */
export function decodeQrWithScreenshotFallback(
  surface: QrImageSurface,
  decoder: QrPixelDecoder = jsQR,
  canvasFactory: QrCanvasFactory = defaultCanvasFactory,
): QrDecodeResult | null {
  const direct = runDecoder(surface.readImageData(), decoder);
  if (direct) {
    return { ...direct, appliedStrategy: "direct" };
  }

  const paddedData = renderPaddedImageData(
    surface,
    surface.width,
    surface.height,
    false,
    canvasFactory,
  );
  if (paddedData) {
    const padded = runDecoder(paddedData, decoder);
    if (padded) {
      return { ...padded, appliedStrategy: "padded" };
    }
  }

  const scaled = computeScaledDimensions(surface.width, surface.height);
  const scaledData = renderPaddedImageData(
    surface,
    scaled.targetWidth,
    scaled.targetHeight,
    scaled.smoothing,
    canvasFactory,
  );
  if (scaledData) {
    const resampled = runDecoder(scaledData, decoder);
    if (resampled) {
      return { ...resampled, appliedStrategy: "scaled-padded" };
    }
  }

  return null;
}

async function loadDrawableImage(blob: Blob): Promise<{
  width: number;
  height: number;
  source: CanvasImageSource;
  cleanup: () => void;
}> {
  if (typeof createImageBitmap === "function") {
    const bitmap = await createImageBitmap(blob);
    return {
      width: bitmap.width,
      height: bitmap.height,
      source: bitmap,
      cleanup: () => bitmap.close(),
    };
  }

  const objectUrl = URL.createObjectURL(blob);
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const element = new Image();
    element.onload = () => resolve(element);
    element.onerror = () => reject(new Error("画像の読み込みに失敗しました。"));
    element.src = objectUrl;
  });
  return {
    width: img.naturalWidth || img.width,
    height: img.naturalHeight || img.height,
    source: img,
    cleanup: () => URL.revokeObjectURL(objectUrl),
  };
}

/**
 * 画像 Blob（ファイル・ドラッグ＆ドロップ・クリップボード）から QR コードを解析する
 */
export async function decodeQrFromBlob(
  blob: Blob,
  decoder: QrPixelDecoder = jsQR,
): Promise<QrDecodeResult | null> {
  const loaded = await loadDrawableImage(blob);
  try {
    if (loaded.width <= 0 || loaded.height <= 0) {
      return null;
    }

    const canvas = document.createElement("canvas");
    canvas.width = loaded.width;
    canvas.height = loaded.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas 2D コンテキストを取得できませんでした。");
    }

    ctx.drawImage(loaded.source, 0, 0, loaded.width, loaded.height);
    const surface: QrImageSurface = {
      width: loaded.width,
      height: loaded.height,
      source: loaded.source,
      readImageData: () => ctx.getImageData(0, 0, loaded.width, loaded.height),
    };
    return decodeQrWithScreenshotFallback(surface, decoder);
  } finally {
    loaded.cleanup();
  }
}

/**
 * ISO 8601 日時文字列をログ一覧表示用の短い日時表記へ変換する
 */
export function formatQrLogTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${month}/${day} ${hours}:${minutes}`;
}
