import { describe, it, expect, vi } from "vitest";
import { PopupController } from "./popup.controller";
import { ANCHORNOTE_MESSAGE_TYPES } from "../messaging/messages";
import type { TabGuideStatusSnapshot } from "../content/content-controller";

/**
 * テスト仕様一覧:
 * - initialize が未許可サイトを検出し、sitePermitted: false で待機すること
 * - enableCurrentSite がサイト権限を要求し、成功後にガイド状態を再読込すること
 * - setDisplayMode / selectScenario / startPicker / openSidePanel が適切に API 呼び出しを行うこと
 */

function makeStatus(
  overrides?: Partial<TabGuideStatusSnapshot>,
): TabGuideStatusSnapshot {
  return {
    url: "https://app.example.com/form",
    blocked: false,
    displayMode: "hover",
    activeScenarioId: "sc-1",
    matchedStepCount: 2,
    totalStepCount: 3,
    pickerActive: false,
    activeStepIndex: 0,
    matchingScenarios: [
      {
        id: "sc-1",
        title: "申請手順",
        defaultDisplayMode: "hover",
        stepCount: 3,
      },
    ],
    ...overrides,
  };
}

describe("PopupController 状態・操作テスト", () => {
  it("未許可サイトでは sitePermitted: false となり、enableCurrentSite で有効化できること", async () => {
    let permitted = false;
    const status = makeStatus();

    const controller = new PopupController({
      getActiveTab: async () => ({
        tabId: 10,
        windowId: 5,
        url: "https://app.example.com/form",
        title: "Form",
      }),
      hasSitePermission: async () => permitted,
      requestSitePermission: async () => {
        permitted = true;
        return true;
      },
      sendToTab: vi.fn().mockResolvedValue(status),
      openSidePanel: vi.fn().mockResolvedValue(undefined),
    });

    await controller.initialize();
    expect(controller.state.sitePermitted).toBe(false);
    expect(controller.state.status).toBeNull();

    const granted = await controller.enableCurrentSite();
    expect(granted).toBe(true);
    expect(controller.state.sitePermitted).toBe(true);
    expect(controller.state.status?.matchedStepCount).toBe(2);
  });

  it("表示モード切替・シナリオ切替・Side Panel 起動が連携すること", async () => {
    const sendToTab = vi
      .fn()
      .mockResolvedValueOnce(makeStatus())
      .mockResolvedValueOnce(makeStatus({ displayMode: "overview" }))
      .mockResolvedValueOnce(makeStatus({ activeScenarioId: "sc-2" }));
    const openSidePanel = vi.fn().mockResolvedValue(undefined);

    const controller = new PopupController({
      getActiveTab: async () => ({
        tabId: 10,
        windowId: 5,
        url: "https://app.example.com/form",
        title: "Form",
      }),
      hasSitePermission: async () => true,
      requestSitePermission: async () => true,
      sendToTab,
      openSidePanel,
    });

    await controller.initialize();
    await controller.setDisplayMode("overview");
    expect(sendToTab).toHaveBeenCalledWith(10, {
      type: ANCHORNOTE_MESSAGE_TYPES.SET_DISPLAY_MODE,
      mode: "overview",
    });
    expect(controller.state.status?.displayMode).toBe("overview");

    await controller.selectScenario("sc-2");
    expect(sendToTab).toHaveBeenCalledWith(10, {
      type: ANCHORNOTE_MESSAGE_TYPES.SET_ACTIVE_SCENARIO,
      scenarioId: "sc-2",
    });

    await controller.openSidePanel();
    expect(openSidePanel).toHaveBeenCalledWith(5);
  });
});
