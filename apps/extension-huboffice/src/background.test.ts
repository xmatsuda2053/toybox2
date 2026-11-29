import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  OPEN_SIDEPANEL_COMMAND,
  SIDEPANEL_PORT_NAME,
  CONTEXT_MENU_WAREKI_ID,
  CONTEXT_MENU_QR_SELECTION_ID,
  CONTEXT_MENU_QR_LINK_ID,
  CONTEXT_MENU_QR_PAGE_ID,
  CONTEXT_MENU_TABLE_MD_TO_TSV_ID,
  initSidePanelBehavior,
  handleCommand,
  setupContextMenus,
  handleContextMenuClick,
  registerSidePanelPort,
  clearRegisteredSidePanelPorts,
  type SidePanelPortLike,
} from "./background";
import { PENDING_TOOL_ACTION_STORAGE_KEY } from "./storage/pending-tool-storage";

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
 * テスト仕様: HubOffice Service Worker (background.ts)
 *
 * - 仕様1: OPEN_SIDEPANEL_COMMAND と SIDEPANEL_PORT_NAME が HubOffice 固有の識別子であること
 * - 仕様2: initSidePanelBehavior が setPanelBehavior({ openPanelOnActionClick: true }) を呼び出すこと
 * - 仕様3: sidePanel API 未定義環境でも例外を投げず安全に終了すること
 * - 仕様4: パネルが閉じている状態で handleCommand が呼ばれた場合、tab.windowId で同期的に sidePanel.open を呼ぶこと
 * - 仕様5: パネルが開いている状態（ポート接続中）で handleCommand が呼ばれた場合、sidePanel.close またはポート経由で閉じること
 * - 仕様6: ポート切断後は再び sidePanel.open が呼ばれること
 * - 仕様7: 対象外コマンドでは開閉処理を行わないこと
 * - 仕様8: setupContextMenus が %s を含まない簡潔なラベルで 5 つのメニュー項目（selection 3項目 / link 1項目 / page 1項目）を登録すること
 * - 仕様9: handleContextMenuClick が同期的に sidePanel.open を呼び出し、各メニューに応じたツールID・入力テキストを保存すること（表変換は Markdown → TSV のみ受付）
 * - 仕様10: 対象外メニューIDまたは空の入力ではパネル起動・保存を行わないこと
 */
describe("HubOffice Background Service Worker Tests", () => {
  beforeEach(() => {
    clearRegisteredSidePanelPorts();
  });

  it("HubOffice 固有のコマンド名とポート名が定義されていること", () => {
    expect(OPEN_SIDEPANEL_COMMAND).toBe("open-huboffice-sidepanel");
    expect(SIDEPANEL_PORT_NAME).toBe("huboffice-sidepanel");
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

  it("setupContextMenus が %s を含まない簡潔なラベルで 5 つのメニュー項目を登録すること", async () => {
    const removeAll = vi.fn((cb?: () => void) => {
      cb?.();
    });
    const create = vi.fn();

    await setupContextMenus({ removeAll, create });

    expect(removeAll).toHaveBeenCalledTimes(1);
    expect(create).toHaveBeenCalledTimes(5);
    expect(create).toHaveBeenNthCalledWith(1, {
      id: CONTEXT_MENU_WAREKI_ID,
      title: "西暦・和暦変換",
      contexts: ["selection"],
    });
    expect(create).toHaveBeenNthCalledWith(2, {
      id: CONTEXT_MENU_QR_SELECTION_ID,
      title: "選択テキストからQRコード生成",
      contexts: ["selection"],
    });
    expect(create).toHaveBeenNthCalledWith(3, {
      id: CONTEXT_MENU_QR_LINK_ID,
      title: "リンクURLからQRコード生成",
      contexts: ["link"],
    });
    expect(create).toHaveBeenNthCalledWith(4, {
      id: CONTEXT_MENU_QR_PAGE_ID,
      title: "このページのURLからQRコード生成",
      contexts: ["page"],
    });
    expect(create).toHaveBeenNthCalledWith(5, {
      id: CONTEXT_MENU_TABLE_MD_TO_TSV_ID,
      title: "Markdown表をExcel(TSV)へ変換",
      contexts: ["selection"],
    });

    for (const call of create.mock.calls) {
      const item = call[0] as { title: string };
      expect(item.title).not.toContain("%s");
    }
  });

  it("handleContextMenuClick が西暦・和暦変換クリック時に同期的にパネルを開き選択テキストを保存すること", async () => {
    const open = vi.fn().mockResolvedValue(undefined);
    const set = vi.fn().mockResolvedValue(undefined);

    const promise = handleContextMenuClick(
      {
        menuItemId: CONTEXT_MENU_WAREKI_ID,
        selectionText: "  2026/11/29 \n",
      },
      { id: 11, windowId: 55 },
      {
        sidePanel: { open },
        sessionStorage: {
          get: vi.fn().mockResolvedValue({}),
          set,
          remove: vi.fn().mockResolvedValue(undefined),
        },
      },
    );

    expect(open).toHaveBeenCalledTimes(1);
    expect(open).toHaveBeenCalledWith({ windowId: 55 });

    await promise;
    const saved = set.mock.calls[0]?.[0] as Record<
      string,
      { toolId: string; inputText: string }
    >;
    expect(saved[PENDING_TOOL_ACTION_STORAGE_KEY]).toMatchObject({
      toolId: "wareki-converter",
      inputText: "2026/11/29",
    });
  });

  it("handleContextMenuClick が QRコード生成の各コンテキスト（selection / link / page）に応じた値を保存すること", async () => {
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
      {
        menuItemId: CONTEXT_MENU_QR_SELECTION_ID,
        selectionText: "  1行目\n2行目  ",
      },
      { windowId: 1 },
      deps,
    );
    await handleContextMenuClick(
      {
        menuItemId: CONTEXT_MENU_QR_LINK_ID,
        linkUrl: "https://example.com/link",
      },
      { windowId: 1 },
      deps,
    );
    await handleContextMenuClick(
      {
        menuItemId: CONTEXT_MENU_QR_PAGE_ID,
        pageUrl: "https://example.com/page",
      },
      { windowId: 1, url: "https://example.com/fallback" },
      deps,
    );

    const savedList = set.mock.calls.map(
      (call) =>
        (call[0] as Record<string, { toolId: string; inputText: string }>)[
          PENDING_TOOL_ACTION_STORAGE_KEY
        ],
    );
    expect(savedList).toEqual([
      expect.objectContaining({
        toolId: "qr-generator",
        inputText: "1行目\n2行目",
      }),
      expect.objectContaining({
        toolId: "qr-generator",
        inputText: "https://example.com/link",
      }),
      expect.objectContaining({
        toolId: "qr-generator",
        inputText: "https://example.com/page",
      }),
    ]);
  });

  it("handleContextMenuClick が Markdown表→Excel(TSV) クリック時に同期的にパネルを開き table-converter 用入力を保存すること", async () => {
    const open = vi.fn().mockResolvedValue(undefined);
    const set = vi.fn().mockResolvedValue(undefined);
    const md = "| A | B |\n| --- | --- |\n| 1 | 2 |";

    const promise = handleContextMenuClick(
      {
        menuItemId: CONTEXT_MENU_TABLE_MD_TO_TSV_ID,
        selectionText: `  \n${md}\n  `,
      },
      { id: 12, windowId: 77 },
      {
        sidePanel: { open },
        sessionStorage: {
          get: vi.fn().mockResolvedValue({}),
          set,
          remove: vi.fn().mockResolvedValue(undefined),
        },
      },
    );

    expect(open).toHaveBeenCalledTimes(1);
    expect(open).toHaveBeenCalledWith({ windowId: 77 });

    await promise;
    const saved = set.mock.calls[0]?.[0] as Record<
      string,
      { toolId: string; inputText: string }
    >;
    expect(saved[PENDING_TOOL_ACTION_STORAGE_KEY]).toMatchObject({
      toolId: "table-converter",
      inputText: md,
    });
  });

  it("対象外メニューIDまたは空入力ではパネル起動も保存も行わないこと", async () => {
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
      { menuItemId: "unknown-menu", selectionText: "2026/11/29" },
      { windowId: 1 },
      deps,
    );
    await handleContextMenuClick(
      { menuItemId: CONTEXT_MENU_WAREKI_ID, selectionText: "   \n " },
      { windowId: 1 },
      deps,
    );

    expect(open).not.toHaveBeenCalled();
    expect(set).not.toHaveBeenCalled();
  });
});
