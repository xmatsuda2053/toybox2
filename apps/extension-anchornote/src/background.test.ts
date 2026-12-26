import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  ANCHORNOTE_CONTENT_SCRIPT_ID,
  OPEN_SIDEPANEL_COMMAND,
  TOGGLE_OVERLAY_COMMAND,
  SIDEPANEL_PORT_NAME,
  CONTEXT_MENU_OPEN_SIDEPANEL_ID,
  initSidePanelBehavior,
  handleCommand,
  setupContextMenus,
  syncRegisteredContentScripts,
  clearRegisteredSidePanelPorts,
} from "./background";

/**
 * テスト仕様一覧:
 * - initSidePanelBehavior が Popup 共存のため openPanelOnActionClick: false を設定すること
 * - OPEN_SIDEPANEL_COMMAND 実行時に sidePanel.open を呼び出すこと
 * - TOGGLE_OVERLAY_COMMAND 実行時にアクティブタブへトグルメッセージを送信すること
 * - setupContextMenus が既存メニューをクリアして Side Panel 起動用メニューを登録すること
 * - syncRegisteredContentScripts が許可オリジン一覧に基づいて動的 Content Script を登録・更新すること
 * - syncRegisteredContentScripts が許可オリジン 0 件のとき既存登録を解除すること
 */

describe("AnchorNote Background Service Worker", () => {
  beforeEach(() => {
    clearRegisteredSidePanelPorts();
  });

  it("initSidePanelBehavior が openPanelOnActionClick: false を設定すること", async () => {
    const setPanelBehavior = vi.fn().mockResolvedValue(undefined);

    await initSidePanelBehavior({ setPanelBehavior });

    expect(setPanelBehavior).toHaveBeenCalledTimes(1);
    expect(setPanelBehavior).toHaveBeenCalledWith({
      openPanelOnActionClick: false,
    });
  });

  it("OPEN_SIDEPANEL_COMMAND で sidePanel.open を呼び出すこと", async () => {
    const open = vi.fn().mockResolvedValue(undefined);

    await handleCommand(
      OPEN_SIDEPANEL_COMMAND,
      { id: 10, windowId: 7 },
      { sidePanel: { open } },
    );

    expect(open).toHaveBeenCalledWith({ windowId: 7 });
  });

  it("TOGGLE_OVERLAY_COMMAND で対象タブへトグルメッセージを送信すること", async () => {
    const sendMessage = vi.fn().mockResolvedValue(undefined);

    await handleCommand(
      TOGGLE_OVERLAY_COMMAND,
      { id: 15, windowId: 7 },
      { tabs: { sendMessage } },
    );

    expect(sendMessage).toHaveBeenCalledWith(15, {
      type: "anchornote/toggle-overlay",
    });
  });

  it("setupContextMenus が既存メニューを消去し Side Panel 起動メニューを登録すること", async () => {
    const removeAll = vi.fn((cb?: () => void) => cb?.());
    const create = vi.fn();

    await setupContextMenus({ removeAll, create });

    expect(removeAll).toHaveBeenCalledTimes(1);
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        id: CONTEXT_MENU_OPEN_SIDEPANEL_ID,
      }),
    );
  });

  it("syncRegisteredContentScripts が許可オリジンに対して content.js を登録すること", async () => {
    const getRegisteredScripts = vi.fn().mockResolvedValue([]);
    const registerContentScripts = vi.fn().mockResolvedValue(undefined);
    const updateContentScripts = vi.fn().mockResolvedValue(undefined);
    const unregisterContentScripts = vi.fn().mockResolvedValue(undefined);

    await syncRegisteredContentScripts(["https://example.com/*"], {
      getRegisteredScripts,
      registerContentScripts,
      updateContentScripts,
      unregisterContentScripts,
    });

    expect(registerContentScripts).toHaveBeenCalledWith([
      {
        id: ANCHORNOTE_CONTENT_SCRIPT_ID,
        matches: ["https://example.com/*"],
        js: ["content.js"],
        runAt: "document_idle",
        persistAcrossSessions: true,
      },
    ]);
    expect(unregisterContentScripts).not.toHaveBeenCalled();
  });

  it("syncRegisteredContentScripts が既存登録済みかつオリジン 0 件のとき登録を解除すること", async () => {
    const getRegisteredScripts = vi
      .fn()
      .mockResolvedValue([{ id: ANCHORNOTE_CONTENT_SCRIPT_ID }]);
    const registerContentScripts = vi.fn().mockResolvedValue(undefined);
    const updateContentScripts = vi.fn().mockResolvedValue(undefined);
    const unregisterContentScripts = vi.fn().mockResolvedValue(undefined);

    await syncRegisteredContentScripts([], {
      getRegisteredScripts,
      registerContentScripts,
      updateContentScripts,
      unregisterContentScripts,
    });

    expect(unregisterContentScripts).toHaveBeenCalledWith({
      ids: [ANCHORNOTE_CONTENT_SCRIPT_ID],
    });
    expect(registerContentScripts).not.toHaveBeenCalled();
  });

  it("SIDEPANEL_PORT_NAME が AnchorNote 用に定義されていること", () => {
    expect(SIDEPANEL_PORT_NAME).toBe("anchornote-sidepanel");
  });
});
