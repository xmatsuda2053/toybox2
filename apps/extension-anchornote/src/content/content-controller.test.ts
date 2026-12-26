import { describe, it, expect } from "vitest";
import { ContentGuideController } from "./content-controller";
import { ANCHORNOTE_MESSAGE_TYPES } from "../messaging/messages";
import type { AnchorNoteSettings, GuideScenario } from "../models/guide.model";

/**
 * テスト仕様一覧:
 * - ブロック対象オリジンでは該当シナリオがあってもガイドを有効化せず hidden のままとなること
 * - ロード時に URL 一致シナリオを解決し、autoShowOnLoad に応じて初期表示モードを設定すること
 * - TOGGLE_OVERLAY / SET_DISPLAY_MODE / SET_ACTIVE_SCENARIO / GET_TAB_STATUS メッセージに正しく応答すること
 * - START_PICKER / CANCEL_PICKER でピッカー状態の ON/OFF が切り替わること
 */

function makeScenario(id: string, pattern: string): GuideScenario {
  return {
    id,
    title: `Scenario ${id}`,
    description: "",
    enabled: true,
    urlRule: { type: "prefix", pattern },
    defaultDisplayMode: "overview",
    autoShowOnLoad: true,
    steps: [
      {
        id: `${id}-st-1`,
        order: 1,
        title: "Step 1",
        memoMarkdown: "メモ",
        anchor: { primary: "#ok", fallbacks: [] },
        tone: "info",
        highlightBorder: true,
        showArrowFromPrev: false,
        attachments: [],
      },
      {
        id: `${id}-st-2`,
        order: 2,
        title: "Step 2",
        memoMarkdown: "メモ2",
        anchor: { primary: "#missing", fallbacks: [] },
        tone: "info",
        highlightBorder: true,
        showArrowFromPrev: true,
        attachments: [],
      },
    ],
    createdAt: "2026-12-26T00:00:00.000Z",
    updatedAt: "2026-12-26T00:00:00.000Z",
  };
}

function makeController(settings?: Partial<AnchorNoteSettings>) {
  const s1 = makeScenario("s1", "https://app.example.com/");
  const s2 = makeScenario("s2", "https://app.example.com/orders");

  return new ContentGuideController({
    loadScenarios: async () => [s1, s2],
    loadSettings: async () => ({
      autoShowOnLoad: true,
      defaultDisplayMode: "hover",
      blockedOrigins: [],
      ...settings,
    }),
    resolveStepCount: (scenario) => ({
      matchedCount: scenario.steps.filter((s) => s.anchor.primary === "#ok")
        .length,
      totalCount: scenario.steps.length,
    }),
  });
}

describe("ContentGuideController 統合状態テスト", () => {
  it("ブロック対象オリジンでは自動表示せず hidden になること", async () => {
    const controller = makeController({
      blockedOrigins: ["https://app.example.com/*"],
    });

    await controller.refreshForUrl("https://app.example.com/orders");
    const status = controller.getTabStatus();

    expect(status.blocked).toBe(true);
    expect(status.displayMode).toBe("hidden");
  });

  it("URL 一致シナリオをロードし、検出件数を含むタブステータスを返すこと", async () => {
    const controller = makeController();

    await controller.refreshForUrl("https://app.example.com/orders");
    const status = controller.getTabStatus();

    expect(status.blocked).toBe(false);
    expect(status.activeScenarioId).toBe("s1");
    expect(status.displayMode).toBe("overview");
    expect(status.matchedStepCount).toBe(1);
    expect(status.totalStepCount).toBe(2);
    expect(status.matchingScenarios).toHaveLength(2);
  });

  it("メッセージ操作で表示モード切替・シナリオ切替・トグル・ピッカー切替が行えること", async () => {
    const controller = makeController();
    await controller.refreshForUrl("https://app.example.com/orders");

    await controller.handleMessage({
      type: ANCHORNOTE_MESSAGE_TYPES.SET_ACTIVE_SCENARIO,
      scenarioId: "s2",
    });
    expect(controller.getTabStatus().activeScenarioId).toBe("s2");

    await controller.handleMessage({
      type: ANCHORNOTE_MESSAGE_TYPES.TOGGLE_OVERLAY,
    });
    expect(controller.getTabStatus().displayMode).toBe("hidden");

    await controller.handleMessage({
      type: ANCHORNOTE_MESSAGE_TYPES.SET_DISPLAY_MODE,
      mode: "step",
    });
    expect(controller.getTabStatus().displayMode).toBe("step");

    await controller.handleMessage({
      type: ANCHORNOTE_MESSAGE_TYPES.START_PICKER,
    });
    expect(controller.getTabStatus().pickerActive).toBe(true);

    await controller.handleMessage({
      type: ANCHORNOTE_MESSAGE_TYPES.CANCEL_PICKER,
    });
    expect(controller.getTabStatus().pickerActive).toBe(false);
  });
});
