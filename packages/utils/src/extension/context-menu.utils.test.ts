import { describe, it, expect, vi } from "vitest";
import {
  openSidePanelForTab,
  setupContextMenus,
  type ContextMenusApiLike,
} from "./context-menu.utils";

/**
 * 【context-menu.utils 仕様 (Chrome拡張 右クリックメニュー・SidePanel 起動共通ヘルパー)】
 *
 * 1. setupContextMenus
 *    - 1-1. contextMenusApi が未指定の場合は何もせず解決すること
 *    - 1-2. removeAll の完了コールバック内で指定した全メニュー項目を順次 create し解決すること
 *    - 1-3. removeAll が Promise を返して reject された場合でもフォールバックでメニュー項目を作成すること
 *
 * 2. openSidePanelForTab
 *    - 2-1. tab.windowId が数値の場合、windowId 指定で sidePanel.open を呼び出すこと
 *    - 2-2. tab.windowId がなく tab.id が数値の場合、tabId 指定で sidePanel.open を呼び出すこと
 *    - 2-3. tab に有効な ID がない場合、getLastFocusedWindow が提供されていればフォールバック起動すること
 */
describe("context-menu.utils", () => {
  it("1-1. contextMenusApi が未指定の場合は何もせず解決すること", async () => {
    await expect(
      setupContextMenus([{ id: "m1", title: "Menu", contexts: ["selection"] }]),
    ).resolves.toBeUndefined();
  });

  it("1-2. removeAll の完了コールバック内で指定した全メニュー項目を順次 create し解決すること", async () => {
    const create = vi.fn();
    const removeAll = vi.fn((cb?: () => void) => {
      cb?.();
    });
    const api: ContextMenusApiLike = { removeAll, create };

    const items = [
      { id: "m1", title: "Menu 1", contexts: ["selection"] },
      { id: "m2", title: "Menu 2", contexts: ["link"] },
    ] as const;

    await setupContextMenus(items, api);

    expect(removeAll).toHaveBeenCalledTimes(1);
    expect(create).toHaveBeenCalledTimes(2);
    expect(create).toHaveBeenNthCalledWith(1, items[0]);
    expect(create).toHaveBeenNthCalledWith(2, items[1]);
  });

  it("1-3. removeAll が Promise を返して reject された場合でもフォールバックでメニュー項目を作成すること", async () => {
    const create = vi.fn();
    const removeAll = vi.fn(() => Promise.reject(new Error("remove failed")));
    const api: ContextMenusApiLike = { removeAll, create };

    await setupContextMenus(
      [{ id: "m1", title: "Menu 1", contexts: ["selection"] }],
      api,
    );

    expect(create).toHaveBeenCalledTimes(1);
  });

  it("2-1. tab.windowId が数値の場合、windowId 指定で sidePanel.open を呼び出すこと", async () => {
    const open = vi.fn(async () => {});
    await openSidePanelForTab({ open }, { id: 10, windowId: 20 });
    expect(open).toHaveBeenCalledWith({ windowId: 20 });
  });

  it("2-2. tab.windowId がなく tab.id が数値の場合、tabId 指定で sidePanel.open を呼び出すこと", async () => {
    const open = vi.fn(async () => {});
    await openSidePanelForTab({ open }, { id: 10 });
    expect(open).toHaveBeenCalledWith({ tabId: 10 });
  });

  it("2-3. tab に有効な ID がない場合、getLastFocusedWindow が提供されていればフォールバック起動すること", async () => {
    const open = vi.fn(async () => {});
    await openSidePanelForTab({ open }, undefined, {
      getLastFocusedWindow: async () => ({ id: 99 }),
    });
    expect(open).toHaveBeenCalledWith({ windowId: 99 });
  });
});
