import { describe, it, expect, vi } from "vitest";
import {
  CONTEXT_MENU_WAREKI_ID,
  CONTEXT_MENU_QR_SELECTION_ID,
  CONTEXT_MENU_QR_LINK_ID,
  CONTEXT_MENU_QR_PAGE_ID,
  CONTEXT_MENU_TABLE_MD_TO_TSV_ID,
  HUBOFFICE_TAB_COMMAND,
  HUBOFFICE_TAB_PAGE,
  handleActionClick,
  handleCommand,
  handleContextMenuClick,
  openOrFocusHubOfficeTab,
  setupContextMenus,
  type BackgroundDeps,
} from "./background";
import { PENDING_TOOL_ACTION_STORAGE_KEY } from "./storage/pending-tool-storage";

/**
 * テスト仕様: HubOffice Service Worker (background.ts)
 *
 * - 仕様1: HUBOFFICE_TAB_COMMAND ("open-huboffice-tab") と HUBOFFICE_TAB_PAGE ("huboffice.html") が定義されていること
 * - 仕様2: openOrFocusHubOfficeTab が未開設時に tabs.create で独自タブを新規作成すること
 * - 仕様3: openOrFocusHubOfficeTab が既開タブ存在時に新規作成せず既存タブ・ウィンドウを前面フォーカスすること
 * - 仕様4: handleActionClick および handleCommand (HUBOFFICE_TAB_COMMAND) が独自タブを開閉・フォーカスし、対象外コマンドは無視すること
 * - 仕様5: setupContextMenus が %s を含まない簡潔なラベルで 5 つのメニュー項目を登録すること
 * - 仕様6: handleContextMenuClick が各メニューに応じたツールID・入力テキストを保存した上で独自タブを開く／フォーカスすること
 * - 仕様7: 対象外メニューIDまたは空の入力ではタブ起動・保存を行わないこと
 */
describe("HubOffice Background Service Worker Tests", () => {
  it("HubOffice 独自タブのコマンド名とページ名が定義されていること", () => {
    expect(HUBOFFICE_TAB_COMMAND).toBe("open-huboffice-tab");
    expect(HUBOFFICE_TAB_PAGE).toBe("huboffice.html");
  });

  it("未開設時は openOrFocusHubOfficeTab / handleActionClick で新規タブを作成すること", async () => {
    const tabUrl = `chrome-extension://ext/${HUBOFFICE_TAB_PAGE}`;
    const createTab = vi.fn().mockResolvedValue({ id: 101, windowId: 5 });
    const getContexts = vi.fn().mockResolvedValue([]);
    const deps: BackgroundDeps = {
      tabs: { create: createTab, update: vi.fn() },
      windows: { update: vi.fn() },
      runtime: { getContexts, getURL: () => tabUrl },
    };

    await handleActionClick(deps);

    expect(getContexts).toHaveBeenCalledWith({
      contextTypes: ["TAB"],
      documentUrls: [tabUrl],
    });
    expect(createTab).toHaveBeenCalledTimes(1);
    expect(createTab).toHaveBeenCalledWith({ url: tabUrl });
  });

  it("既開タブが存在する場合は新規作成せず既存タブとウィンドウを前面フォーカスすること", async () => {
    const tabUrl = `chrome-extension://ext/${HUBOFFICE_TAB_PAGE}`;
    const createTab = vi.fn().mockResolvedValue({ id: 101, windowId: 5 });
    const updateTab = vi.fn().mockResolvedValue({ id: 101, windowId: 5 });
    const updateWindow = vi.fn().mockResolvedValue({ id: 5 });
    const getContexts = vi
      .fn()
      .mockResolvedValue([{ tabId: 101, windowId: 5 }]);

    const deps: BackgroundDeps = {
      tabs: { create: createTab, update: updateTab },
      windows: { update: updateWindow },
      runtime: { getContexts, getURL: () => tabUrl },
    };

    await handleCommand(HUBOFFICE_TAB_COMMAND, undefined, deps);
    expect(createTab).not.toHaveBeenCalled();
    expect(updateTab).toHaveBeenCalledWith(101, { active: true });
    expect(updateWindow).toHaveBeenCalledWith(5, { focused: true });

    await openOrFocusHubOfficeTab(deps);
    expect(updateTab).toHaveBeenCalledTimes(2);
  });

  it("対象外コマンドではタブ操作を行わないこと", async () => {
    const createTab = vi.fn();
    const updateTab = vi.fn();

    await handleCommand("other-command", undefined, {
      tabs: { create: createTab, update: updateTab },
    });

    expect(createTab).not.toHaveBeenCalled();
    expect(updateTab).not.toHaveBeenCalled();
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

  it("handleContextMenuClick が西暦・和暦変換クリック時に入力を保存して独自タブを開くこと", async () => {
    const tabUrl = `chrome-extension://ext/${HUBOFFICE_TAB_PAGE}`;
    const createTab = vi.fn().mockResolvedValue({ id: 201, windowId: 9 });
    const getContexts = vi.fn().mockResolvedValue([]);
    const set = vi.fn().mockResolvedValue(undefined);

    await handleContextMenuClick(
      {
        menuItemId: CONTEXT_MENU_WAREKI_ID,
        selectionText: "  2026/11/29 \n",
      },
      { id: 11, windowId: 55 },
      {
        tabs: { create: createTab, update: vi.fn() },
        runtime: { getContexts, getURL: () => tabUrl },
        sessionStorage: {
          get: vi.fn().mockResolvedValue({}),
          set,
          remove: vi.fn().mockResolvedValue(undefined),
        },
      },
    );

    expect(createTab).toHaveBeenCalledWith({ url: tabUrl });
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
    const tabUrl = `chrome-extension://ext/${HUBOFFICE_TAB_PAGE}`;
    const createTab = vi.fn().mockResolvedValue({ id: 202, windowId: 9 });
    const getContexts = vi.fn().mockResolvedValue([]);
    const set = vi.fn().mockResolvedValue(undefined);
    const deps: BackgroundDeps = {
      tabs: { create: createTab, update: vi.fn() },
      runtime: { getContexts, getURL: () => tabUrl },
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

  it("handleContextMenuClick が Markdown表→Excel(TSV) クリック時に table-converter 用入力を保存し既存タブをフォーカスすること", async () => {
    const tabUrl = `chrome-extension://ext/${HUBOFFICE_TAB_PAGE}`;
    const updateTab = vi.fn().mockResolvedValue({ id: 301, windowId: 77 });
    const updateWindow = vi.fn().mockResolvedValue({ id: 77 });
    const getContexts = vi
      .fn()
      .mockResolvedValue([{ tabId: 301, windowId: 77 }]);
    const set = vi.fn().mockResolvedValue(undefined);
    const md = "| A | B |\n| --- | --- |\n| 1 | 2 |";

    await handleContextMenuClick(
      {
        menuItemId: CONTEXT_MENU_TABLE_MD_TO_TSV_ID,
        selectionText: `  \n${md}\n  `,
      },
      { id: 12, windowId: 77 },
      {
        tabs: { create: vi.fn(), update: updateTab },
        windows: { update: updateWindow },
        runtime: { getContexts, getURL: () => tabUrl },
        sessionStorage: {
          get: vi.fn().mockResolvedValue({}),
          set,
          remove: vi.fn().mockResolvedValue(undefined),
        },
      },
    );

    expect(updateTab).toHaveBeenCalledWith(301, { active: true });
    expect(updateWindow).toHaveBeenCalledWith(77, { focused: true });
    const saved = set.mock.calls[0]?.[0] as Record<
      string,
      { toolId: string; inputText: string }
    >;
    expect(saved[PENDING_TOOL_ACTION_STORAGE_KEY]).toMatchObject({
      toolId: "table-converter",
      inputText: md,
    });
  });

  it("対象外メニューIDまたは空入力ではタブ起動も保存も行わないこと", async () => {
    const createTab = vi.fn();
    const set = vi.fn().mockResolvedValue(undefined);
    const deps: BackgroundDeps = {
      tabs: { create: createTab, update: vi.fn() },
      runtime: {
        getContexts: vi.fn().mockResolvedValue([]),
        getURL: () => `chrome-extension://ext/${HUBOFFICE_TAB_PAGE}`,
      },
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

    expect(createTab).not.toHaveBeenCalled();
    expect(set).not.toHaveBeenCalled();
  });
});
