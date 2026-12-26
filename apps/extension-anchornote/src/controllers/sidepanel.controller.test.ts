import { describe, it, expect, vi } from "vitest";
import { SidePanelController } from "./sidepanel.controller";
import type { AnchorNoteSettings, GuideScenario } from "../models/guide.model";
import { createExportEnvelope } from "../utils/portability.utils";

/**
 * テスト仕様一覧:
 * - createScenarioForCurrentUrl が現在の URL プレフィックスで新規シナリオを作成・永続化すること
 * - addStep / moveStepOrder / deleteStep でステップ追加・操作順再採番・削除が行えること
 * - previewImportJson が未許可オリジンを検出し、commitImport が既存シナリオへマージ保存できること
 */

function createDeps(initialScenarios: GuideScenario[] = []) {
  let scenarios = [...initialScenarios];
  let settings: AnchorNoteSettings = {
    autoShowOnLoad: true,
    defaultDisplayMode: "hover",
    blockedOrigins: [],
  };

  const notifyTabRefresh = vi.fn().mockResolvedValue(undefined);

  const controller = new SidePanelController({
    loadScenarios: async () => [...scenarios],
    saveScenarios: async (next) => {
      scenarios = [...next];
    },
    loadSettings: async () => settings,
    saveSettings: async (next) => {
      settings = next;
    },
    loadTheme: async () => "system",
    saveTheme: async () => undefined,
    getActiveTab: async () => ({
      tabId: 10,
      windowId: 5,
      url: "https://app.example.com/orders/new",
      title: "新規注文",
    }),
    hasSitePermission: async (url) => url.startsWith("https://app.example.com"),
    requestSitePermission: async () => true,
    sendToTab: vi.fn().mockResolvedValue(undefined),
    notifyTabRefresh,
    consumePendingPick: async () => null,
  });

  return { controller, getScenarios: () => scenarios, notifyTabRefresh };
}

describe("SidePanelController オーサリング・入出力テスト", () => {
  it("現在 URL 向けの新規シナリオ作成、ステップ追加・順序入れ替え・削除ができること", async () => {
    const { controller, getScenarios, notifyTabRefresh } = createDeps();
    await controller.initialize();

    const created = await controller.createScenario("注文入力メモ");
    expect(created.urlRule.pattern).toBe("https://app.example.com/orders/new");
    expect(getScenarios()).toHaveLength(1);

    await controller.addStep(created.id, {
      title: "ステップA",
      memoMarkdown: "メモA",
      anchor: { primary: "#a", fallbacks: [] },
      tone: "info",
      highlightBorder: true,
      showArrowFromPrev: false,
    });
    await controller.addStep(created.id, {
      title: "ステップB",
      memoMarkdown: "メモB",
      anchor: { primary: "#b", fallbacks: [] },
      tone: "warning",
      highlightBorder: true,
      showArrowFromPrev: true,
    });

    const beforeMove = getScenarios()[0]!;
    expect(beforeMove.steps.map((s) => s.title)).toEqual([
      "ステップA",
      "ステップB",
    ]);

    const secondId = beforeMove.steps[1]!.id;
    await controller.moveStepOrder(created.id, secondId, "up");
    const afterMove = getScenarios()[0]!;
    expect(afterMove.steps.map((s) => [s.order, s.title])).toEqual([
      [1, "ステップB"],
      [2, "ステップA"],
    ]);

    await controller.deleteStep(created.id, secondId);
    expect(getScenarios()[0]!.steps).toHaveLength(1);
    expect(notifyTabRefresh).toHaveBeenCalled();
  });

  it("インポート事前検証で未許可オリジンを検出し、マージインポートを実行できること", async () => {
    const { controller, getScenarios } = createDeps();
    await controller.initialize();

    const envelope = createExportEnvelope([
      {
        id: "sc-imported",
        title: "外部システム手順",
        description: "",
        enabled: true,
        urlRule: { type: "prefix", pattern: "https://erp.other.com/form" },
        defaultDisplayMode: "overview",
        autoShowOnLoad: true,
        steps: [],
        createdAt: "2026-12-26T00:00:00.000Z",
        updatedAt: "2026-12-26T00:00:00.000Z",
      },
    ]);

    const preview = await controller.previewImportJson(
      JSON.stringify(envelope),
    );
    expect(preview.ok).toBe(true);
    if (!preview.ok) return;
    expect(preview.unpermittedOrigins).toEqual(["https://erp.other.com/*"]);

    const result = await controller.commitImport(preview.envelope, "overwrite");
    expect(result.addedCount).toBe(1);
    expect(getScenarios().map((s) => s.id)).toEqual(["sc-imported"]);
  });
});
