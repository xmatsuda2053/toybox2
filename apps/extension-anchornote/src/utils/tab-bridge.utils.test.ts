import { describe, it, expect, vi } from "vitest";
import {
  hasSitePermission,
  requestSitePermission,
  getActiveTabInfo,
  ensureContentScriptAndSend,
} from "./tab-bridge.utils";
import { ANCHORNOTE_MESSAGE_TYPES } from "../messaging/messages";

/**
 * テスト仕様一覧:
 * - hasSitePermission / requestSitePermission が http/https URL のオリジンで権限確認・要求を行い、chrome:// 等を拒否すること
 * - getActiveTabInfo がアクティブタブの tabId, windowId, url, title を返すこと
 * - ensureContentScriptAndSend が未注入エラー時に content.js を executeScript した上でメッセージを再送すること
 */

describe("タブ・権限ブリッジユーティリティ (tab-bridge.utils)", () => {
  it("hasSitePermission と requestSitePermission が対象 URL のオリジン権限を確認・要求できること", async () => {
    const contains = vi.fn().mockResolvedValue(true);
    const request = vi.fn().mockResolvedValue(true);

    expect(
      await hasSitePermission("https://app.example.com/orders", {
        contains,
        request,
      }),
    ).toBe(true);
    expect(contains).toHaveBeenCalledWith({
      origins: ["https://app.example.com/*"],
    });

    expect(
      await requestSitePermission("https://app.example.com/orders", {
        contains,
        request,
      }),
    ).toBe(true);
    expect(request).toHaveBeenCalledWith({
      origins: ["https://app.example.com/*"],
    });

    expect(
      await requestSitePermission("chrome://extensions", {
        contains,
        request,
      }),
    ).toBe(false);
  });

  it("getActiveTabInfo がアクティブタブの情報を返すこと", async () => {
    const query = vi.fn().mockResolvedValue([
      {
        id: 42,
        windowId: 7,
        url: "https://app.example.com/home",
        title: "Home",
      },
    ]);

    const info = await getActiveTabInfo({ query });
    expect(info).toEqual({
      tabId: 42,
      windowId: 7,
      url: "https://app.example.com/home",
      title: "Home",
    });
  });

  it("ensureContentScriptAndSend が未注入タブへ content.js を注入してからメッセージ再送すること", async () => {
    const sendMessage = vi
      .fn()
      .mockRejectedValueOnce(new Error("Receiving end does not exist"))
      .mockResolvedValueOnce({ ok: true });
    const executeScript = vi.fn().mockResolvedValue([]);

    const res = await ensureContentScriptAndSend(
      42,
      { type: ANCHORNOTE_MESSAGE_TYPES.GET_TAB_STATUS },
      {
        tabs: { sendMessage },
        scripting: { executeScript },
      },
    );

    expect(executeScript).toHaveBeenCalledWith({
      target: { tabId: 42 },
      files: ["content.js"],
    });
    expect(sendMessage).toHaveBeenCalledTimes(2);
    expect(res).toEqual({ ok: true });
  });
});
