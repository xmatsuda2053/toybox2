import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { ReactiveControllerHost } from "lit";
import { HubOfficeController } from "./huboffice.controller";
import { LAST_VIEW_STORAGE_KEY } from "../storage/office-storage";
import type { StorageAreaLike } from "../storage/theme-storage";
import {
  PENDING_TOOL_ACTION_STORAGE_KEY,
  type SessionStorageAreaLike,
  type StorageChangeRecord,
  type StorageOnChangedLike,
} from "../storage/pending-tool-storage";
import { QrGeneratorTool } from "../tools/qr-generator/qr-generator-tool";
import {
  QR_MAX_UTF8_BYTES,
  validateQrInput,
} from "../tools/qr-generator/qr-generator.utils";
import { TableConverterTool } from "../tools/table-converter/table-converter-tool";
import type { TableData } from "../tools/table-converter/table-converter.utils";

function createMockHost(): ReactiveControllerHost & {
  requestUpdate: ReturnType<typeof vi.fn<() => void>>;
} {
  return {
    addController: vi.fn(),
    removeController: vi.fn(),
    requestUpdate: vi.fn<() => void>(),
    updateComplete: Promise.resolve(true),
  };
}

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

function createMemorySessionStorage(
  initial: Record<string, unknown> = {},
): SessionStorageAreaLike & { store: Record<string, unknown> } {
  const store: Record<string, unknown> = { ...initial };
  return {
    store,
    get: vi.fn(async (key: string) => ({ [key]: store[key] })),
    set: vi.fn(async (items: Record<string, unknown>) => {
      Object.assign(store, items);
    }),
    remove: vi.fn(async (key: string) => {
      delete store[key];
    }),
  };
}

function createMockStorageEvents(): StorageOnChangedLike & {
  emit: (
    changes: Record<string, StorageChangeRecord>,
    areaName: string,
  ) => void;
  listenerCount: () => number;
} {
  const listeners = new Set<
    (changes: Record<string, StorageChangeRecord>, areaName: string) => void
  >();

  return {
    addListener: (cb) => {
      listeners.add(cb);
    },
    removeListener: (cb) => {
      listeners.delete(cb);
    },
    emit: (changes, areaName) => {
      for (const cb of listeners) {
        cb(changes, areaName);
      }
    },
    listenerCount: () => listeners.size,
  };
}

/**
 * テスト仕様: HubOffice 右クリックツール連携 (HubOfficeController + QrGeneratorTool + manifest.json)
 *
 * - 仕様1: initialize() 完了時に保留ツールアクションがあれば前回画面より優先して対象ツールへ遷移し、消費すること
 * - 仕様2: hostConnected() 中にストレージ変更イベントを受信すると即座に対象ツールへ遷移し、同内容再送でも新しい requestId が発行されること
 * - 仕様3: hostDisconnected() でストレージ変更購読が解除されること
 * - 仕様4: QrGeneratorTool.applyExternalInput が前後空白・改行のみトリムして途中改行を維持し、上限超過でも値を保持してエラー判定できること
 * - 仕様5: TableConverterTool.applyExternalInput が Markdown テーブルを TSV・プレビューへ変換し、非 Markdown テーブル入力ではエラー表示・結果クリアを行うこと（Markdown → TSV のみ受付）
 * - 仕様6: public/manifest.json に contextMenus 権限が宣言されていること
 */
describe("HubOffice Controller Context Menu Integration Tests", () => {
  it("initialize 時に保留ツールアクションがあれば lastView より優先して対象ツールを開き消費すること", async () => {
    const host = createMockHost();
    const storage = createMemoryStorage({
      [LAST_VIEW_STORAGE_KEY]: "home",
    });
    const sessionStorage = createMemorySessionStorage({
      [PENDING_TOOL_ACTION_STORAGE_KEY]: {
        toolId: "wareki-converter",
        inputText: "2026/11/29",
        requestedAt: 1000,
      },
    });

    const controller = new HubOfficeController(host, {
      storageArea: storage,
      sessionStorage,
    });
    await controller.initialize();

    expect(controller.activeView).toBe("wareki-converter");
    const req = controller.getToolExternalRequest("wareki-converter");
    expect(req?.inputText).toBe("2026/11/29");
    expect(controller.getToolExternalRequest("qr-generator")).toBeNull();
    expect(sessionStorage.remove).toHaveBeenCalledWith(
      PENDING_TOOL_ACTION_STORAGE_KEY,
    );
  });

  it("パネル接続中にストレージ変更イベントを受信すると即時反映し、切断時に購読解除すること", async () => {
    const host = createMockHost();
    const storage = createMemoryStorage();
    const sessionStorage = createMemorySessionStorage();
    const storageEvents = createMockStorageEvents();

    const controller = new HubOfficeController(host, {
      storageArea: storage,
      sessionStorage,
      storageOnChanged: storageEvents,
    });

    controller.hostConnected();
    await controller.initialize();
    expect(storageEvents.listenerCount()).toBe(1);

    storageEvents.emit(
      {
        [PENDING_TOOL_ACTION_STORAGE_KEY]: {
          newValue: {
            toolId: "qr-generator",
            inputText: "https://example.com",
            requestedAt: 2000,
          },
        },
      },
      "session",
    );

    expect(controller.activeView).toBe("qr-generator");
    const firstReq = controller.getToolExternalRequest("qr-generator");
    expect(firstReq?.inputText).toBe("https://example.com");

    // 同じ文字列で再度呼び出されても新しい requestId が割り当てられること
    storageEvents.emit(
      {
        [PENDING_TOOL_ACTION_STORAGE_KEY]: {
          newValue: {
            toolId: "qr-generator",
            inputText: "https://example.com",
            requestedAt: 3000,
          },
        },
      },
      "session",
    );
    const secondReq = controller.getToolExternalRequest("qr-generator");
    expect(secondReq?.requestId).toBeGreaterThan(firstReq?.requestId ?? 0);

    controller.hostDisconnected();
    expect(storageEvents.listenerCount()).toBe(0);
  });

  it("QrGeneratorTool.applyExternalInput が途中改行を維持して前後空白をトリムし、上限超過でも値を保持すること", () => {
    interface QrToolTestView {
      applyExternalInput: (rawText: string) => void;
      inputText: string;
    }

    const tool = Object.assign(
      Object.create(QrGeneratorTool.prototype) as Record<string, unknown>,
      { requestUpdate: () => {} },
    ) as unknown as QrToolTestView;

    tool.applyExternalInput("  \n1行目\n2行目  \n");
    expect(tool.inputText).toBe("1行目\n2行目");

    const tooLong = "a".repeat(QR_MAX_UTF8_BYTES + 10);
    tool.applyExternalInput(`  ${tooLong}  `);
    expect(tool.inputText).toBe(tooLong);
    expect(validateQrInput(tool.inputText).status).toBe("too-long");
  });

  it("TableConverterTool.applyExternalInput が Markdown テーブルを TSV・プレビューへ変換し、不正入力ではエラーとすること", () => {
    interface TableToolTestView {
      applyExternalInput: (rawText: string) => void;
      formatMarkdown: () => void;
      markdownText: string;
      tsvText: string;
      previewTable: TableData | null;
      errorMessage: string;
    }

    const tool = Object.assign(
      Object.create(TableConverterTool.prototype) as Record<string, unknown>,
      { requestUpdate: () => {}, dispatchEvent: () => true },
    ) as unknown as TableToolTestView;

    const md = "| 項目 | 値 |\n| --- | --- |\n| りんご | 120 |";
    tool.applyExternalInput(`  \n${md}\n  `);
    expect(tool.markdownText).toBe(md);
    expect(tool.tsvText).toBe("項目\t値\nりんご\t120");
    expect(tool.previewTable?.headers).toEqual(["項目", "値"]);
    expect(tool.previewTable?.rows).toEqual([["りんご", "120"]]);
    expect(tool.errorMessage).toBe("");

    // 任意のタイミングで整形メソッドを呼ぶと列幅がパディング整形されること
    tool.formatMarkdown();
    expect(tool.markdownText).toBe(
      "| 項目   | 値  |\n| ------ | --- |\n| りんご | 120 |",
    );

    // Chrome 右クリック選択（info.selectionText）のように改行がスペースへ潰れた入力でも改行復元して変換すること
    const flattened =
      "| 項目 | 値 | | --- | --- | | りんご | 120 | | みかん | 80 |";
    tool.applyExternalInput(flattened);
    expect(tool.markdownText).toBe(
      "| 項目 | 値 |\n| --- | --- |\n| りんご | 120 |\n| みかん | 80 |",
    );
    expect(tool.tsvText).toBe("項目\t値\nりんご\t120\nみかん\t80");
    expect(tool.previewTable?.rows).toEqual([
      ["りんご", "120"],
      ["みかん", "80"],
    ]);
    expect(tool.errorMessage).toBe("");

    // 右クリックは Markdown → TSV のみ受付のため、TSV や通常テキストはエラーにする
    tool.applyExternalInput("りんご\t120\nみかん\t80");
    expect(tool.tsvText).toBe("");
    expect(tool.previewTable).toBeNull();
    expect(tool.errorMessage).not.toBe("");
  });

  it("public/manifest.json に contextMenus 権限が宣言されていること", () => {
    const manifestPath = resolve(
      process.cwd(),
      "apps/extension-huboffice/public/manifest.json",
    );
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as {
      permissions?: string[];
    };
    expect(manifest.permissions).toContain("contextMenus");
  });
});
