import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  OPEN_SIDEPANEL_COMMAND,
  SIDEPANEL_PORT_NAME,
  CONTEXT_MENU_SEARCH_ID,
  CONTEXT_MENU_SEARCH_TITLE,
  initSidePanelBehavior,
  handleCommand,
  setupContextMenus,
  handleContextMenuClick,
  registerSidePanelPort,
  clearRegisteredSidePanelPorts,
  type SidePanelPortLike,
} from "./background";
import { PENDING_SEARCH_STORAGE_KEY } from "./storage/pending-search-storage";

function createMockPort(windowId?: number): SidePanelPortLike & {
  triggerMessage: (msg: unknown) => void;
  triggerDisconnect: () => void;
} {
  const messageListeners: Array<(msg: unknown) => void> = [];
  const disconnectListeners: Array<() => void> = [];

  return {
    name: SIDEPANEL_PORT_NAME,
    sender: windowId !== undefined ? { windowId } : undefined,
    postMessage: vi.fn(),
    onMessage: {
      addListener: (cb) => {
        messageListeners.push(cb);
      },
    },
    onDisconnect: {
      addListener: (cb) => {
        disconnectListeners.push(cb);
      },
    },
    triggerMessage: (msg: unknown) => {
      for (const cb of messageListeners) {
        cb(msg);
      }
    },
    triggerDisconnect: () => {
      for (const cb of disconnectListeners) {
        cb();
      }
    },
  };
}

/**
 * テスト仕様: Service Worker (background.ts)
 *
 * - 仕様1: initSidePanelBehavior が setPanelBehavior({ openPanelOnActionClick: true }) を呼び出すこと
 * - 仕様2: sidePanel API が存在しない環境でも例外を投げず安全に終了すること
 * - 仕様3: パネルが閉じている状態で handleCommand が呼ばれた場合、tab.windowId を用いて同期的に sidePanel.open を呼ぶこと
 * - 仕様4: パネルが開いている状態（ポート接続中）で handleCommand が呼ばれた場合、sidePanel.close またはポート経由クローズを実行すること
 * - 仕様5: ポートが切断（手動でパネルを閉じた）後は、次の handleCommand で再び sidePanel.open が呼ばれること
 * - 仕様6: 対象外コマンドでは開閉処理を行わないこと
 * - 仕様7: setupContextMenus が既存メニューをクリアし、テキスト選択時のみ表示する単一メニュー項目（%s付き）を登録すること
 * - 仕様8: handleContextMenuClick が同期的に sidePanel.open を呼び出し、正規化した選択テキストを保留検索ストレージへ保存すること
 * - 仕様9: handleContextMenuClick が対象外メニューIDまたは空白のみの選択テキストではパネル起動・保存を行わないこと
 */
describe("Background Service Worker Tests", () => {
  beforeEach(() => {
    clearRegisteredSidePanelPorts();
  });

  it("initSidePanelBehavior が openPanelOnActionClick: true を設定すること", async () => {
    const setPanelBehavior = vi.fn().mockResolvedValue(undefined);

    await initSidePanelBehavior({ setPanelBehavior });

    expect(setPanelBehavior).toHaveBeenCalledTimes(1);
    expect(setPanelBehavior).toHaveBeenCalledWith({
      openPanelOnActionClick: true,
    });
  });

  it("sidePanel API が未定義の場合でもエラーにならず終了すること", async () => {
    await expect(initSidePanelBehavior(undefined)).resolves.toBeUndefined();
  });

  it("パネルが閉じている状態で handleCommand が呼ばれると同期的に sidePanel.open を呼ぶこと", () => {
    const open = vi.fn().mockResolvedValue(undefined);
    const close = vi.fn().mockResolvedValue(undefined);
    const getLastFocusedWindow = vi.fn().mockResolvedValue({ id: 99 });

    handleCommand(
      OPEN_SIDEPANEL_COMMAND,
      { windowId: 42 },
      {
        sidePanel: { open, close },
        getLastFocusedWindow,
      },
    );

    expect(open).toHaveBeenCalledWith({ windowId: 42 });
    expect(close).not.toHaveBeenCalled();
    expect(getLastFocusedWindow).not.toHaveBeenCalled();
  });

  it("パネルが開いている状態で handleCommand が呼ばれると閉じる処理を実行すること", async () => {
    const open = vi.fn().mockResolvedValue(undefined);
    const close = vi.fn().mockResolvedValue(undefined);
    const port = createMockPort();

    registerSidePanelPort(port);
    port.triggerMessage({ type: "register", windowId: 42 });

    await handleCommand(
      OPEN_SIDEPANEL_COMMAND,
      { windowId: 42 },
      { sidePanel: { open, close } },
    );

    expect(close).toHaveBeenCalledWith({ windowId: 42 });
    expect(open).not.toHaveBeenCalled();

    // sidePanel.close が未提供の環境ではポート経由で close メッセージを送信すること
    await handleCommand(
      OPEN_SIDEPANEL_COMMAND,
      { windowId: 42 },
      { sidePanel: { open } },
    );
    expect(port.postMessage).toHaveBeenCalledWith({ type: "close" });
  });

  it("ポート切断後は閉じた状態として扱われ、次のコマンドで sidePanel.open が呼ばれること", () => {
    const open = vi.fn().mockResolvedValue(undefined);
    const close = vi.fn().mockResolvedValue(undefined);
    const port = createMockPort(42);

    registerSidePanelPort(port);
    port.triggerDisconnect();

    handleCommand(
      OPEN_SIDEPANEL_COMMAND,
      { windowId: 42 },
      { sidePanel: { open, close } },
    );

    expect(open).toHaveBeenCalledWith({ windowId: 42 });
    expect(close).not.toHaveBeenCalled();
  });

  it("対象外コマンドでは開閉処理を行わないこと", async () => {
    const open = vi.fn().mockResolvedValue(undefined);
    const close = vi.fn().mockResolvedValue(undefined);

    await handleCommand(
      "other-command",
      { windowId: 42 },
      { sidePanel: { open, close } },
    );

    expect(open).not.toHaveBeenCalled();
    expect(close).not.toHaveBeenCalled();
  });

  it("setupContextMenus が既存メニュー削除後にテキスト選択専用の単一メニューを登録すること", async () => {
    const removeAll = vi.fn((cb?: () => void) => {
      cb?.();
    });
    const create = vi.fn();

    await setupContextMenus({ removeAll, create });

    expect(removeAll).toHaveBeenCalledTimes(1);
    expect(create).toHaveBeenCalledTimes(1);
    expect(create).toHaveBeenCalledWith({
      id: CONTEXT_MENU_SEARCH_ID,
      title: CONTEXT_MENU_SEARCH_TITLE,
      contexts: ["selection"],
    });
    expect(CONTEXT_MENU_SEARCH_TITLE).toContain("%s");
  });

  it("handleContextMenuClick が同期的に sidePanel.open を呼び、正規化済み選択テキストを保存すること", async () => {
    const open = vi.fn().mockResolvedValue(undefined);
    const set = vi.fn().mockResolvedValue(undefined);

    const promise = handleContextMenuClick(
      {
        menuItemId: CONTEXT_MENU_SEARCH_ID,
        selectionText: "  総務部\n総務課  ",
      },
      { id: 10, windowId: 42 },
      {
        sidePanel: { open },
        sessionStorage: {
          get: vi.fn().mockResolvedValue({}),
          set,
          remove: vi.fn().mockResolvedValue(undefined),
        },
      },
    );

    // ユーザージェスチャー保持のため、await 前に同期的に open が呼ばれること
    expect(open).toHaveBeenCalledTimes(1);
    expect(open).toHaveBeenCalledWith({ windowId: 42 });

    await promise;
    expect(set).toHaveBeenCalledTimes(1);
    const savedArg = set.mock.calls[0]?.[0] as Record<
      string,
      { query: string; requestedAt: number }
    >;
    expect(savedArg[PENDING_SEARCH_STORAGE_KEY]?.query).toBe("総務部 総務課");
  });

  it("handleContextMenuClick で windowId が未定義の場合は tabId を用いて sidePanel.open を呼ぶこと", async () => {
    const open = vi.fn().mockResolvedValue(undefined);
    const set = vi.fn().mockResolvedValue(undefined);

    await handleContextMenuClick(
      {
        menuItemId: CONTEXT_MENU_SEARCH_ID,
        selectionText: "田中",
      },
      { id: 77 },
      {
        sidePanel: { open },
        sessionStorage: {
          get: vi.fn().mockResolvedValue({}),
          set,
          remove: vi.fn().mockResolvedValue(undefined),
        },
      },
    );

    expect(open).toHaveBeenCalledWith({ tabId: 77 });
  });

  it("対象外メニューIDまたは空白のみの選択テキストではパネル起動も保存も行わないこと", async () => {
    const open = vi.fn().mockResolvedValue(undefined);
    const set = vi.fn().mockResolvedValue(undefined);
    const deps = {
      sidePanel: { open },
      sessionStorage: {
        get: vi.fn().mockResolvedValue({}),
        set,
        remove: vi.fn().mockResolvedValue(undefined),
      },
    };

    await handleContextMenuClick(
      { menuItemId: "other-menu", selectionText: "田中" },
      { windowId: 42 },
      deps,
    );
    await handleContextMenuClick(
      { menuItemId: CONTEXT_MENU_SEARCH_ID, selectionText: " \n\t " },
      { windowId: 42 },
      deps,
    );

    expect(open).not.toHaveBeenCalled();
    expect(set).not.toHaveBeenCalled();
  });
});
