import JsBarcode from "jsbarcode";

export type CodeGeneratorMode = "qr" | "barcode";

export const BARCODE_FORMAT = "CODE128" as const;

/** CODE128 で1次元バーコードとして実用的に読み取り可能な文字数上限 */
export const BARCODE_MAX_LENGTH = 80;

const BARCODE_BACKGROUND_COLOR = "#ffffff";
const BARCODE_LINE_COLOR = "#000000";
const ASCII_PRINTABLE_PATTERN = /^[\x20-\x7E]+$/;

export interface BarcodeSizePreset {
  readonly id: "s" | "m" | "l";
  readonly label: string;
  readonly barWidth: number;
  readonly barHeight: number;
  readonly fontSize: number;
  readonly margin: number;
  readonly description: string;
}

export const BARCODE_SIZE_PRESETS: readonly BarcodeSizePreset[] = [
  {
    id: "s",
    label: "S",
    barWidth: 1,
    barHeight: 48,
    fontSize: 12,
    margin: 10,
    description: "Web・コンパクト向け",
  },
  {
    id: "m",
    label: "M",
    barWidth: 2,
    barHeight: 80,
    fontSize: 16,
    margin: 16,
    description: "資料貼り付け標準",
  },
  {
    id: "l",
    label: "L",
    barWidth: 3,
    barHeight: 120,
    fontSize: 22,
    margin: 24,
    description: "印刷・配布物向け",
  },
] as const;

export const PREVIEW_BARCODE_PRESET: BarcodeSizePreset = {
  id: "m",
  label: "M",
  barWidth: 2,
  barHeight: 72,
  fontSize: 14,
  margin: 12,
  description: "プレビュー標準",
};

export interface BarcodeInputValidation {
  readonly status: "empty" | "valid" | "invalid-chars" | "too-long";
  readonly length: number;
  readonly errorMessage?: string;
}

export type BarcodeCanvasRenderer = (
  canvas: HTMLCanvasElement,
  value: string,
  options: JsBarcode.Code128Options,
) => void;

const defaultBarcodeRenderer: BarcodeCanvasRenderer = (
  canvas,
  value,
  options,
) => {
  JsBarcode(canvas, value, options);
};

/**
 * 入力文字列が CODE128（印字可能 ASCII 文字・文字数上限内）として有効か判定する
 */
export function validateBarcodeInput(text: string): BarcodeInputValidation {
  if (text.trim().length === 0) {
    return { status: "empty", length: 0 };
  }

  if (!ASCII_PRINTABLE_PATTERN.test(text)) {
    return {
      status: "invalid-chars",
      length: text.length,
      errorMessage:
        "CODE128 は半角英数字・半角記号（改行や日本語を含まない印字可能 ASCII 文字）のみ対応しています。",
    };
  }

  if (text.length > BARCODE_MAX_LENGTH) {
    return {
      status: "too-long",
      length: text.length,
      errorMessage: `文字数が上限（${BARCODE_MAX_LENGTH} 文字）を超えています（現在 ${text.length} 文字）。`,
    };
  }

  return { status: "valid", length: text.length };
}

/**
 * CODE128 バーコード用の PNG ダウンロードファイル名を生成する
 */
export function buildBarcodeFilename(
  presetId: BarcodeSizePreset["id"],
): string {
  return `barcode-code128-${presetId}.png`;
}

/**
 * JsBarcode へ渡す CODE128 描画オプションを構築する
 */
export function buildJsBarcodeOptions(
  preset: Pick<
    BarcodeSizePreset,
    "barWidth" | "barHeight" | "fontSize" | "margin"
  >,
  displayValue: boolean,
  displayText?: string,
): JsBarcode.Code128Options {
  const normalizedText = displayText?.trim();
  return {
    format: BARCODE_FORMAT,
    width: preset.barWidth,
    height: preset.barHeight,
    fontSize: preset.fontSize,
    margin: preset.margin,
    displayValue,
    ...(normalizedText ? { text: normalizedText } : {}),
    background: BARCODE_BACKGROUND_COLOR,
    lineColor: BARCODE_LINE_COLOR,
    font: "monospace",
    textMargin: 4,
  };
}

/**
 * 指定された Canvas 要素へ CODE128 バーコードを描画する
 */
export function renderBarcodeToCanvas(
  canvas: HTMLCanvasElement,
  value: string,
  preset: Pick<
    BarcodeSizePreset,
    "barWidth" | "barHeight" | "fontSize" | "margin"
  >,
  displayValue: boolean,
  displayText?: string,
  renderer: BarcodeCanvasRenderer = defaultBarcodeRenderer,
): void {
  renderer(
    canvas,
    value,
    buildJsBarcodeOptions(preset, displayValue, displayText),
  );
}

/**
 * オフスクリーン Canvas 上に CODE128 バーコードを描画し、PNG Blob として出力する
 */
export async function exportBarcodePngBlob(
  value: string,
  preset: BarcodeSizePreset,
  displayValue: boolean,
  displayText?: string,
  createCanvas: () => HTMLCanvasElement = () =>
    document.createElement("canvas"),
  renderer: BarcodeCanvasRenderer = defaultBarcodeRenderer,
): Promise<Blob> {
  const canvas = createCanvas();
  renderBarcodeToCanvas(
    canvas,
    value,
    preset,
    displayValue,
    displayText,
    renderer,
  );

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error("PNG 画像の生成に失敗しました。"));
      }
    }, "image/png");
  });
}
