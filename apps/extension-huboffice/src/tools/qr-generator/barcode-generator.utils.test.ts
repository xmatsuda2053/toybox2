import { describe, it, expect, vi } from "vitest";
import {
  BARCODE_FORMAT,
  BARCODE_MAX_LENGTH,
  BARCODE_SIZE_PRESETS,
  buildBarcodeFilename,
  buildJsBarcodeOptions,
  exportBarcodePngBlob,
  renderBarcodeToCanvas,
  validateBarcodeInput,
  type BarcodeCanvasRenderer,
} from "./barcode-generator.utils";

/**
 * テスト仕様: CODE128 バーコード生成純粋ユーティリティ (barcode-generator.utils.ts)
 *
 * - 仕様1: BARCODE_FORMAT が "CODE128" 固定であり、サイズプリセットが S / M / L の3種定義されていること
 * - 仕様2: validateBarcodeInput が空入力・印字可能ASCII入力・非対応文字（日本語や改行等）・上限文字数超過を正しく判定すること
 * - 仕様3: buildBarcodeFilename がプリセットIDを含む PNG ファイル名を返すこと
 * - 仕様4: buildJsBarcodeOptions が displayValue・任意表示テキスト（text）・白背景・黒線色を含む CODE128 用オプションを生成すること
 * - 仕様5: renderBarcodeToCanvas と exportBarcodePngBlob が指定レンダラを呼び出して任意表示テキスト付き PNG Blob を生成すること
 */
describe("Barcode Generator Utils Tests", () => {
  it("CODE128 フォーマット定数と S / M / L サイズプリセットが定義されていること", () => {
    expect(BARCODE_FORMAT).toBe("CODE128");
    expect(BARCODE_MAX_LENGTH).toBe(80);
    expect(BARCODE_SIZE_PRESETS.map((p) => p.id)).toEqual(["s", "m", "l"]);
    expect(BARCODE_SIZE_PRESETS[0].barWidth).toBeLessThan(
      BARCODE_SIZE_PRESETS[1].barWidth,
    );
    expect(BARCODE_SIZE_PRESETS[1].barWidth).toBeLessThan(
      BARCODE_SIZE_PRESETS[2].barWidth,
    );
  });

  it("validateBarcodeInput が空文字・有効ASCII・非対応文字・上限超過を正しく判定すること", () => {
    expect(validateBarcodeInput("   ")).toEqual({
      status: "empty",
      length: 0,
    });

    expect(validateBarcodeInput("ABC-123_xyz")).toEqual({
      status: "valid",
      length: 11,
    });

    const nonAscii = validateBarcodeInput("あいう123");
    expect(nonAscii.status).toBe("invalid-chars");
    expect(nonAscii.errorMessage).toBeTruthy();

    const withNewline = validateBarcodeInput("ABC\n123");
    expect(withNewline.status).toBe("invalid-chars");
    expect(withNewline.errorMessage).toBeTruthy();

    const tooLong = validateBarcodeInput("A".repeat(BARCODE_MAX_LENGTH + 1));
    expect(tooLong.status).toBe("too-long");
    expect(tooLong.length).toBe(BARCODE_MAX_LENGTH + 1);
    expect(tooLong.errorMessage).toBeTruthy();
  });

  it("buildBarcodeFilename がプリセットIDを含んだ PNG ファイル名を返すこと", () => {
    expect(buildBarcodeFilename("s")).toBe("barcode-code128-s.png");
    expect(buildBarcodeFilename("m")).toBe("barcode-code128-m.png");
    expect(buildBarcodeFilename("l")).toBe("barcode-code128-l.png");
  });

  it("buildJsBarcodeOptions が displayValue と任意表示テキストを反映した CODE128 オプションを返すこと", () => {
    const preset = BARCODE_SIZE_PRESETS[1];
    const withDefaultText = buildJsBarcodeOptions(preset, true, "   ");
    expect(withDefaultText.format).toBe("CODE128");
    expect(withDefaultText.width).toBe(preset.barWidth);
    expect(withDefaultText.height).toBe(preset.barHeight);
    expect(withDefaultText.displayValue).toBe(true);
    expect(withDefaultText.text).toBeUndefined();
    expect(withDefaultText.background).toBe("#ffffff");
    expect(withDefaultText.lineColor).toBe("#000000");

    const withCustomText = buildJsBarcodeOptions(
      preset,
      true,
      "  備品番号: 001  ",
    );
    expect(withCustomText.displayValue).toBe(true);
    expect(withCustomText.text).toBe("備品番号: 001");

    const withoutText = buildJsBarcodeOptions(preset, false, "備品番号: 001");
    expect(withoutText.displayValue).toBe(false);
  });

  it("renderBarcodeToCanvas と exportBarcodePngBlob がレンダラ経由で任意テキスト付き PNG Blob を生成すること", async () => {
    const fakeBlob = new Blob(["png"], { type: "image/png" });
    const fakeCanvas = {
      toBlob: (cb: (blob: Blob | null) => void) => cb(fakeBlob),
    } as unknown as HTMLCanvasElement;
    const renderer: BarcodeCanvasRenderer = vi.fn();

    renderBarcodeToCanvas(
      fakeCanvas,
      "TEST-001",
      BARCODE_SIZE_PRESETS[0],
      false,
      "",
      renderer,
    );
    expect(renderer).toHaveBeenCalledWith(
      fakeCanvas,
      "TEST-001",
      expect.objectContaining({
        format: "CODE128",
        displayValue: false,
      }),
    );

    const blob = await exportBarcodePngBlob(
      "TEST-001",
      BARCODE_SIZE_PRESETS[1],
      true,
      "資産ラベル: TEST-001",
      () => fakeCanvas,
      renderer,
    );
    expect(blob).toBe(fakeBlob);
    expect(renderer).toHaveBeenLastCalledWith(
      fakeCanvas,
      "TEST-001",
      expect.objectContaining({
        format: "CODE128",
        displayValue: true,
        text: "資産ラベル: TEST-001",
        width: BARCODE_SIZE_PRESETS[1].barWidth,
      }),
    );
  });
});
