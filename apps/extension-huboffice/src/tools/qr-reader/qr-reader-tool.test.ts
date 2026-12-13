import * as fs from "node:fs";
import * as path from "node:path";
import { describe, it, expect, vi } from "vitest";
import { flattenTemplate } from "@shared/utils";
import type { StorageAreaLike } from "../../storage/theme-storage";
import {
  QR_READ_LOGS_STORAGE_KEY,
  QR_READER_SETTINGS_STORAGE_KEY,
} from "../../storage/qr-reader-storage";
import { QrReaderTool } from "./qr-reader-tool";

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

/**
 * テスト仕様: QrReaderTool コンポーネント・ログ・UI規約仕様 (qr-reader-tool.test.ts)
 *
 * - 仕様1: ドロップゾーンクリックでファイル選択でき、案内文を「画像をドラッグ＆ドロップ、または Ctrl+V で貼り付け」のみに整理していること
 * - 仕様2: 読み取り成功時に結果を表示し、設定件数に従ってログを追加・永続化すること（リンクを開くボタンを含まないこと）
 * - 仕様3: チェックボックス等で選択したログのみをコピーでき、選択コピー・削除ボタンがアイコンのみで描画され、テーブル内アイコンにサイズクラスがあること
 * - 仕様4: テーブルヘッダー「選択」に全選択チェックボックスを備え、行テキスト省略CSS・コピーアイコンサイズアップ・全選択/削除/0件案内が機能すること
 * - 仕様5: テンプレート内の全 wa-tooltip に trigger="hover" が指定され、非推奨サイズ属性がないこと
 * - 仕様6: qr-reader-tool.scss にカラー直値・!important・@extend・旧セレクタが含まれず、1行省略表示およびアイコンサイズ指定があること
 * - 仕様7: 大画面向けに最大幅1200px統一・フォント/コントロールサイズアップ・読取結果textarea拡張・ログテーブル6列分離とスティッキーヘッダー・レスポンシブフォールバックが実装されていること (#740)
 * - 仕様8: 解析対象のQRコード画像プレビュー（読込前スケルトン・読込後img描画・オブジェクトURL解放）が実装されていること (#740)
 */
describe("QrReaderTool コンポーネント仕様", () => {
  it("ドロップゾーンクリックでファイル選択でき、不要な補足説明とファイル選択ボタンを含まないこと", () => {
    const tool = new QrReaderTool();
    const htmlStr = flattenTemplate(tool.render());

    expect(htmlStr).toContain("<button");
    expect(htmlStr).toContain("class=qr-reader-tool__dropzone");
    expect(htmlStr).toContain('type="file"');
    expect(htmlStr).toContain('accept="image/*"');
    expect(htmlStr).toContain("Ctrl+V");
    expect(htmlStr).not.toContain("folder-solid-full");
    expect(htmlStr).not.toContain("スクリーンショット（余白なし・反転色）");
    expect(htmlStr).not.toContain("クリップボードから読取");
  });

  it("読み取り結果適用時に出力表示とログ追加・永続化が行われ、リンクを開くボタンを含まないこと", async () => {
    const storage = createMemoryStorage({
      [QR_READER_SETTINGS_STORAGE_KEY]: { maxLogCount: 5 },
    });
    const tool = new QrReaderTool(storage);
    await tool.loadLogs();

    await tool.applyDecodeOutcome({
      text: "https://example.com/qr",
      encoding: "ascii",
      source: "clipboard",
      appliedStrategy: "direct",
    });

    expect(tool.decodedText).toBe("https://example.com/qr");
    expect(tool.logs).toHaveLength(1);
    expect(tool.logs[0]?.text).toBe("https://example.com/qr");

    const htmlStr = flattenTemplate(tool.render());
    expect(htmlStr).toContain("https://example.com/qr");
    expect(htmlStr).not.toContain("リンクを開く");
  });

  it("選択したログのみをコピーでき、選択コピー・削除ボタンがアイコンのみで描画され、行コピーアイコンがサイズアップされること", async () => {
    const storage = createMemoryStorage({
      [QR_READ_LOGS_STORAGE_KEY]: [
        {
          id: "log-1",
          text: "1行目テキスト",
          source: "file",
          encoding: "utf-8",
          createdAt: "2026-12-08T10:00:00.000Z",
        },
        {
          id: "log-2",
          text: "2行目テキスト",
          source: "clipboard",
          encoding: "shift_jis",
          createdAt: "2026-12-08T10:01:00.000Z",
        },
      ],
    });

    const tool = new QrReaderTool(storage);
    await tool.loadLogs();

    const htmlStr = flattenTemplate(tool.render());
    expect(htmlStr).toContain('id="qr-reader-copy-selected-btn"');
    expect(htmlStr).toContain('id="qr-reader-delete-selected-btn"');
    expect(htmlStr).toContain('class="qr-reader-tool__action-icon"');
    expect(htmlStr).not.toContain("選択をコピー");
    expect(htmlStr).toContain(
      '<wa-tooltip for="qr-reader-copy-selected-btn" trigger="hover">',
    );

    tool.toggleLogSelection("log-1", true);
    tool.toggleLogSelection("log-2", true);
    tool.toggleLogSelection("log-1", false);

    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", {
      clipboard: { writeText },
    });
    const toastHandler = vi.fn();
    tool.addEventListener("huboffice-toast", toastHandler);

    try {
      await tool.copySelectedLogs();
    } finally {
      vi.unstubAllGlobals();
    }

    expect(writeText).toHaveBeenCalledWith("2行目テキスト");
    expect(toastHandler).toHaveBeenCalledTimes(1);
    expect((toastHandler.mock.calls[0][0] as CustomEvent).detail).toEqual({
      message: "選択した 1 件のログをコピーしました。",
      variant: "success",
    });

    tool.toggleLogSelection("log-2", false);
    await tool.copySelectedLogs();
    expect(toastHandler).toHaveBeenCalledTimes(2);
    expect((toastHandler.mock.calls[1][0] as CustomEvent).detail).toEqual({
      message: "コピーするログを選択してください。",
      variant: "warning",
    });
  });

  it("テーブルヘッダー選択欄に全選択チェックボックスがあり、全選択・選択削除と 0 件時案内が機能すること", async () => {
    const storage = createMemoryStorage({
      [QR_READ_LOGS_STORAGE_KEY]: [
        {
          id: "log-1",
          text: "A",
          source: "file",
          encoding: "ascii",
          createdAt: "2026-12-08T10:00:00.000Z",
        },
        {
          id: "log-2",
          text: "B",
          source: "file",
          encoding: "ascii",
          createdAt: "2026-12-08T10:01:00.000Z",
        },
      ],
    });

    const tool = new QrReaderTool(storage);
    await tool.loadLogs();

    const tableHtml = flattenTemplate(tool.render());
    expect(tableHtml).toContain('<table class="qr-reader-tool__log-table">');
    expect(tableHtml).toContain("<thead>");
    expect(tableHtml).toContain('id="qr-reader-select-all-checkbox"');
    expect(tableHtml).not.toContain("全選択");
    expect(tableHtml).not.toContain("全解除");
    expect(tableHtml).toContain("<tbody>");
    expect(tableHtml).toContain("ファイル");
    expect(tableHtml).toContain("ASCII");
    expect(tableHtml).not.toContain("<ul");
    expect(tableHtml).not.toContain("全クリア");

    tool.toggleSelectAllLogs();
    expect(tool.selectedLogIds.size).toBe(2);

    await tool.deleteSelectedLogs();
    expect(tool.logs).toEqual([]);
    expect(tool.selectedLogIds.size).toBe(0);

    tool.maxLogCount = 0;
    const emptyHtml = flattenTemplate(tool.render());
    expect(emptyHtml).toContain("0件");
  });

  it("テンプレート内の全 wa-tooltip に trigger='hover' が明示指定され、非推奨サイズ属性がないこと", () => {
    const source = fs.readFileSync(
      path.resolve(__dirname, "qr-reader-tool.ts"),
      "utf-8",
    );
    const matches = source.match(/<wa-tooltip\b[^>]*>/g) ?? [];
    expect(matches.length).toBeGreaterThan(0);
    for (const tag of matches) {
      expect(tag).toContain('trigger="hover"');
    }
    expect(source).not.toMatch(/size\s*=\s*["'](?:small|medium|large)["']/);
  });

  it("qr-reader-tool.scss にカラー直値・!important・@extend および旧セレクタが含まれず、1行省略とアイコンサイズ定義があること", () => {
    const scss = fs.readFileSync(
      path.resolve(__dirname, "qr-reader-tool.scss"),
      "utf-8",
    );
    expect(scss).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(scss).not.toMatch(/\brgba?\(/i);
    expect(scss).not.toMatch(/!important/i);
    expect(scss).not.toMatch(/@extend\b/);
    expect(scss).not.toContain("qr-reader-tool__link-action");
    expect(scss).not.toContain("qr-reader-tool__log-list");
    expect(scss).not.toContain("qr-reader-tool__log-item");
    expect(scss).not.toContain("qr-reader-tool__dropzone-sub");
    expect(scss).not.toContain("-webkit-line-clamp");
    expect(scss).toContain("qr-reader-tool__log-table");
    expect(scss).toContain("text-overflow: ellipsis");
    expect(scss).toContain("white-space: nowrap");
    expect(scss).toContain("qr-reader-tool__action-icon");
  });

  it("大画面向けにログテーブルの独立列・スクロール領域・テキストエリアおよび最大幅1200px・サイズアップが定義されていること", async () => {
    const storage = createMemoryStorage({
      [QR_READ_LOGS_STORAGE_KEY]: [
        {
          id: "log-1",
          text: "https://example.com/long-path",
          source: "clipboard",
          encoding: "utf-8",
          createdAt: "2026-12-08T10:00:00.000Z",
        },
      ],
    });
    const tool = new QrReaderTool(storage);
    await tool.loadLogs();

    const htmlStr = flattenTemplate(tool.render());
    expect(htmlStr).toContain("qr-reader-tool__textarea");
    expect(htmlStr).toContain('role="region"');
    expect(htmlStr).toContain('tabindex="0"');
    expect(htmlStr).toContain("qr-reader-tool__log-th--time");
    expect(htmlStr).toContain("qr-reader-tool__log-th--source");
    expect(htmlStr).toContain("qr-reader-tool__log-th--encoding");
    expect(htmlStr).toContain("読取日時");
    expect(htmlStr).toContain("読取元");
    expect(htmlStr).toContain("文字コード");

    const scss = fs.readFileSync(
      path.resolve(__dirname, "qr-reader-tool.scss"),
      "utf-8",
    );
    expect(scss).toContain("max-width: 1200px");
    expect(scss).toContain("position: sticky");
    expect(scss).toContain("qr-reader-tool__log-col--meta");
    expect(scss).toMatch(
      /\.qr-reader-tool__heading\s*\{[^}]*font-size:\s*var\(--wa-font-size-m\)/,
    );
    expect(scss).toMatch(
      /\.qr-reader-tool__textarea::part\(textarea-wrapper\)\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/,
    );
    expect(scss).toMatch(
      /\.qr-reader-tool__textarea::part\(textarea\)\s*\{[^}]*word-break:\s*break-all/,
    );
  });

  it("解析対象画像のプレビュー枠（未読込時wa-skeleton・読込時img描画・オブジェクトURL管理）を備えること", async () => {
    const source = fs.readFileSync(
      path.resolve(__dirname, "qr-reader-tool.ts"),
      "utf-8",
    );
    expect(source).toContain(
      "@awesome.me/webawesome/dist/components/skeleton/skeleton.js",
    );

    const tool = new QrReaderTool();
    const emptyHtml = flattenTemplate(tool.render());
    expect(emptyHtml).toContain("qr-reader-tool__preview");
    expect(emptyHtml).toContain("<wa-skeleton");
    expect(emptyHtml).not.toContain("qr-reader-tool__preview-image");

    const createObjectURL = vi.fn(() => "blob:mock-preview-1");
    const revokeObjectURL = vi.fn();
    vi.stubGlobal("URL", {
      createObjectURL,
      revokeObjectURL,
    });

    try {
      const blob = new Blob(["dummy"], { type: "image/png" });
      await tool.decodeImageBlob(blob, "file");
      expect(createObjectURL).toHaveBeenCalledWith(blob);

      const loadedHtml = flattenTemplate(tool.render());
      expect(loadedHtml).toContain("qr-reader-tool__preview-image");
      expect(loadedHtml).toContain("src=blob:mock-preview-1");

      tool.disconnectedCallback();
      expect(revokeObjectURL).toHaveBeenCalledWith("blob:mock-preview-1");
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
