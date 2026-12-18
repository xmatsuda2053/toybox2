import { REMINDER_BOARD_PAGE } from "../models/reminder.model";

export interface BoardTabsApiLike {
  create?: (options: {
    url: string;
  }) => Promise<{ id?: number; windowId?: number } | undefined>;
  update?: (
    tabId: number,
    updateProperties: { active?: boolean },
  ) => Promise<{ id?: number; windowId?: number } | undefined>;
}

export interface BoardRuntimeContextLike {
  readonly tabId?: number;
  readonly windowId?: number;
}

export interface BoardRuntimeApiLike {
  getURL?: (path: string) => string;
  getContexts?: (filter: {
    contextTypes?: readonly string[];
    documentUrls?: readonly string[];
  }) => Promise<BoardRuntimeContextLike[]>;
}

export interface BoardWindowsApiLike {
  update?: (
    windowId: number,
    updateInfo: { focused?: boolean },
  ) => Promise<{ id?: number } | undefined>;
}

export interface BoardNavigationDeps {
  readonly tabs?: BoardTabsApiLike;
  readonly windows?: BoardWindowsApiLike;
  readonly runtime?: BoardRuntimeApiLike;
}

interface ChromeBoardNavigationGlobalLike {
  tabs?: BoardTabsApiLike;
  windows?: BoardWindowsApiLike;
  runtime?: BoardRuntimeApiLike;
}

function getChromeBoardNavigationApi():
  ChromeBoardNavigationGlobalLike | undefined {
  return (globalThis as { chrome?: ChromeBoardNavigationGlobalLike }).chrome;
}

function resolveBoardUrl(deps?: BoardNavigationDeps): string {
  const chromeApi = getChromeBoardNavigationApi();
  return (
    deps?.runtime?.getURL?.(REMINDER_BOARD_PAGE) ??
    chromeApi?.runtime?.getURL?.(REMINDER_BOARD_PAGE) ??
    REMINDER_BOARD_PAGE
  );
}

async function findExistingBoardContext(
  boardUrl: string,
  runtime: BoardRuntimeApiLike | undefined,
): Promise<BoardRuntimeContextLike | undefined> {
  if (!runtime?.getContexts) {
    return undefined;
  }
  const contexts = await runtime.getContexts({
    contextTypes: ["TAB"],
    documentUrls: [boardUrl],
  });
  return contexts.find(
    (ctx) => typeof ctx.tabId === "number" && ctx.tabId >= 0,
  );
}

/**
 * 独自タブ管理画面を開くか、既に開いている場合はそのタブ・ウィンドウを前面フォーカスする
 */
export async function openOrFocusBoardTab(
  deps?: BoardNavigationDeps,
): Promise<void> {
  const chromeApi = getChromeBoardNavigationApi();
  const tabsApi = deps?.tabs ?? chromeApi?.tabs;
  const windowsApi = deps?.windows ?? chromeApi?.windows;
  const runtimeApi = deps?.runtime ?? chromeApi?.runtime;
  const boardUrl = resolveBoardUrl(deps);

  const existing = await findExistingBoardContext(boardUrl, runtimeApi);
  if (existing && typeof existing.tabId === "number") {
    await tabsApi?.update?.(existing.tabId, { active: true });
    if (typeof existing.windowId === "number" && existing.windowId >= 0) {
      await windowsApi?.update?.(existing.windowId, { focused: true });
    }
    return;
  }

  await tabsApi?.create?.({ url: boardUrl });
}
