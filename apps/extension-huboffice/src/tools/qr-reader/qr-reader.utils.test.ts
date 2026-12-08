import { describe, it, expect, vi } from "vitest";
import {
  decodeQrPayloadBytes,
  decodeQrWithScreenshotFallback,
  extractQrTextFromCode,
  formatQrLogTimestamp,
  type QrCanvasFactory,
  type QrImageSurface,
  type QrPixelDecoder,
} from "./qr-reader.utils";

function createFakeImageData(
  width: number,
  height: number,
  tag = 0,
): { data: Uint8ClampedArray; width: number; height: number } {
  const data = new Uint8ClampedArray(width * height * 4);
  data[0] = tag;
  return { data, width, height };
}

function createFakeCanvasFactory(): {
  factory: QrCanvasFactory;
  fillRectCalls: Array<{
    fillStyle: string;
    args: [number, number, number, number];
  }>;
  drawImageCalls: Array<{ args: number[]; smoothing: boolean }>;
} {
  const fillRectCalls: Array<{
    fillStyle: string;
    args: [number, number, number, number];
  }> = [];
  const drawImageCalls: Array<{ args: number[]; smoothing: boolean }> = [];

  const factory: QrCanvasFactory = (width: number, height: number) => {
    const ctx = {
      fillStyle: "",
      imageSmoothingEnabled: true,
      fillRect: (x: number, y: number, w: number, h: number) => {
        fillRectCalls.push({
          fillStyle: String(ctx.fillStyle),
          args: [x, y, w, h],
        });
      },
      drawImage: (...args: unknown[]) => {
        drawImageCalls.push({
          args: args.slice(1).map((v) => Number(v)),
          smoothing: ctx.imageSmoothingEnabled,
        });
      },
      getImageData: (_x: number, _y: number, w: number, h: number) =>
        createFakeImageData(w, h, width),
    };
    return {
      width,
      height,
      getContext: () => ctx,
    };
  };

  return { factory, fillRectCalls, drawImageCalls };
}

/**
 * テスト仕様: QRコード読取・スクリーンショット対策・日本語対策ユーティリティ (qr-reader.utils.ts)
 *
 * - 仕様1: decodeQrPayloadBytes が ASCII / UTF-8 / Shift_JIS バイト列を文字化けせずデコードすること
 * - 仕様2: extractQrTextFromCode が Shift_JIS Byte チャンクや ECI チャンク、Kanji+Alphanumeric 混在チャンクを正しく結合すること
 * - 仕様3: decodeQrWithScreenshotFallback が直接デコード失敗時に白余白補完・リサイズ再描画へ段階的にフォールバックすること
 * - 仕様4: デコーダ呼び出し時に inversionAttempts: "attemptBoth" を指定し、黒背景の反転 QR も読めるようにすること
 * - 仕様5: formatQrLogTimestamp が期待通り整形すること
 */
describe("QR Reader Utils Tests", () => {
  it("decodeQrPayloadBytes が ASCII・UTF-8・Shift_JIS のバイト列を正しくデコードすること", () => {
    expect(decodeQrPayloadBytes([0x61, 0x62, 0x63])).toEqual({
      text: "abc",
      encoding: "ascii",
    });

    const utf8Bytes = new TextEncoder().encode("日本語テストQR");
    expect(decodeQrPayloadBytes(utf8Bytes)).toEqual({
      text: "日本語テストQR",
      encoding: "utf-8",
    });

    // Shift_JIS: "日本語" = 93 FA 96 7B 8C EA
    expect(decodeQrPayloadBytes([0x93, 0xfa, 0x96, 0x7b, 0x8c, 0xea])).toEqual({
      text: "日本語",
      encoding: "shift_jis",
    });
  });

  it("extractQrTextFromCode が Shift_JIS Byte チャンク・ECI・混在チャンクを文字化けなく復元すること", () => {
    // Byte チャンクが Shift_JIS で jsQR の data が空になるケース
    const sjisByteChunk = extractQrTextFromCode({
      data: "",
      binaryData: [0x93, 0xfa, 0x96, 0x7b, 0x8c, 0xea],
      chunks: [
        {
          type: "byte",
          bytes: [0x93, 0xfa, 0x96, 0x7b, 0x8c, 0xea],
          text: "",
        },
      ],
    });
    expect(sjisByteChunk).toEqual({
      text: "日本語",
      encoding: "shift_jis",
    });

    // ECI 20 (Shift_JIS) が先行するケース
    const eciSjis = extractQrTextFromCode({
      data: "",
      binaryData: [0x82, 0xa0],
      chunks: [
        { type: "eci", assignmentNumber: 20 },
        { type: "byte", bytes: [0x82, 0xa0], text: "" },
      ],
    });
    expect(eciSjis).toEqual({
      text: "あ",
      encoding: "shift_jis",
    });

    // Alphanumeric + Kanji + UTF-8 Byte 混在ケース
    const mixed = extractQrTextFromCode({
      data: "ID:漢字-詳細",
      binaryData: [],
      chunks: [
        { type: "alphanumeric", text: "ID:" },
        { type: "kanji", bytes: [0x8a, 0xbf, 0x8e, 0x9a], text: "漢字" },
        {
          type: "byte",
          bytes: Array.from(new TextEncoder().encode("-詳細")),
          text: "-詳細",
        },
      ],
    });
    expect(mixed).toEqual({
      text: "ID:漢字-詳細",
      encoding: "utf-8",
    });
  });

  it("decodeQrWithScreenshotFallback が余白なし・極小スクショに対して余白補完およびリサイズ補完でリトライすること", () => {
    const surface: QrImageSurface = {
      width: 100,
      height: 100,
      source: {} as CanvasImageSource,
      readImageData: () => createFakeImageData(100, 100, 1),
    };

    // ケース1: 直接成功（inversionAttempts: "attemptBoth" 指定）
    const directDecoder = vi.fn<QrPixelDecoder>().mockReturnValueOnce({
      data: "https://example.com",
      binaryData: [],
      chunks: [{ type: "alphanumeric", text: "https://example.com" }],
    });
    const directRes = decodeQrWithScreenshotFallback(surface, directDecoder);
    expect(directRes?.text).toBe("https://example.com");
    expect(directRes?.appliedStrategy).toBe("direct");
    expect(directDecoder.mock.calls[0]?.[3]).toEqual({
      inversionAttempts: "attemptBoth",
    });

    // ケース2: 1回目失敗 -> 2回目（白余白補完）で成功
    const paddedEnv = createFakeCanvasFactory();
    const paddedDecoder = vi
      .fn<QrPixelDecoder>()
      .mockReturnValueOnce(null)
      .mockReturnValueOnce({
        data: "余白補完OK",
        binaryData: Array.from(new TextEncoder().encode("余白補完OK")),
        chunks: [
          {
            type: "byte",
            bytes: Array.from(new TextEncoder().encode("余白補完OK")),
            text: "余白補完OK",
          },
        ],
      });
    const paddedRes = decodeQrWithScreenshotFallback(
      surface,
      paddedDecoder,
      paddedEnv.factory,
    );
    expect(paddedRes?.text).toBe("余白補完OK");
    expect(paddedRes?.appliedStrategy).toBe("padded");
    expect(paddedEnv.fillRectCalls[0]?.fillStyle).toBe("#ffffff");

    // ケース3: 1・2回目失敗 -> 3回目（拡大スケーリング＋余白補完）で成功
    const scaledEnv = createFakeCanvasFactory();
    const scaledDecoder = vi
      .fn<QrPixelDecoder>()
      .mockReturnValueOnce(null)
      .mockReturnValueOnce(null)
      .mockReturnValueOnce({
        data: "拡大OK",
        binaryData: Array.from(new TextEncoder().encode("拡大OK")),
        chunks: [
          {
            type: "byte",
            bytes: Array.from(new TextEncoder().encode("拡大OK")),
            text: "拡大OK",
          },
        ],
      });
    const scaledRes = decodeQrWithScreenshotFallback(
      surface,
      scaledDecoder,
      scaledEnv.factory,
    );
    expect(scaledRes?.text).toBe("拡大OK");
    expect(scaledRes?.appliedStrategy).toBe("scaled-padded");
    expect(scaledEnv.drawImageCalls.some((c) => c.smoothing === false)).toBe(
      true,
    );

    // ケース4: 全て失敗で null
    const failEnv = createFakeCanvasFactory();
    const failDecoder = vi.fn<QrPixelDecoder>().mockReturnValue(null);
    expect(
      decodeQrWithScreenshotFallback(surface, failDecoder, failEnv.factory),
    ).toBeNull();
  });

  it("formatQrLogTimestamp が期待通り動作すること", () => {
    const formatted = formatQrLogTimestamp("2026-12-08T10:15:30.000Z");
    expect(formatted).toMatch(/\d{2}:\d{2}/);
  });
});
