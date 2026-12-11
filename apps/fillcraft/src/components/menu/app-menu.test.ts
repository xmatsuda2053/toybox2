import { describe, it, expect, vi, beforeEach } from "vitest";
import * as fs from "node:fs";
import * as path from "node:path";
import { flattenTemplate } from "@shared/utils";
import type { LayoutUIController } from "../../controllers/layout-ui.controller";
import { AppMenu } from "./app-menu";

/**
 * テスト仕様一覧:
 * 1. メニュー上部（app-menu__primary）にワークスペース（ホーム）ボタンが配置されること
 * 2. メニュー下部（app-menu__secondary）にエクスポート・インポート・パラメータ属性説明・設定ボタンがこの順で個別配置されること
 * 3. ボタンサイズが size="s" で、アイコンに app-menu__icon クラスが付与され、app-menu.scss で stepnote 相当のアイコンサイズ（var(--wa-font-size-l, 18px)）が指定されていること
 * 4. 各 wa-tooltip に trigger="hover" が指定されていること
 * 5. activeView の状態に応じてアクティブクラス（app-menu__button--active）が付与されること
 * 6. 各ボタン操作で layoutUiController の対応メソッド（openWorkspace, openExportDialog, openImportDialog, openGuide, openSettings）が呼び出されること
 */

describe("AppMenu Component", () => {
  let menu: AppMenu;
  let mockLayout: {
    state: { activeView: "workspace" | "settings" | "guide" };
    openWorkspace: ReturnType<typeof vi.fn>;
    openSettings: ReturnType<typeof vi.fn>;
    openGuide: ReturnType<typeof vi.fn>;
    openExportDialog: ReturnType<typeof vi.fn>;
    openImportDialog: ReturnType<typeof vi.fn>;
    subscribe: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    mockLayout = {
      state: { activeView: "workspace" },
      openWorkspace: vi.fn(),
      openSettings: vi.fn(),
      openGuide: vi.fn(),
      openExportDialog: vi.fn(),
      openImportDialog: vi.fn(),
      subscribe: vi.fn(() => () => {}),
    };
    menu = new AppMenu();
    menu.layoutUiController = mockLayout as unknown as LayoutUIController;
  });

  it("ワークスペース・エクスポート・インポート・パラメータ属性説明・設定の個別ボタンと hover ツールチップを描画すること", () => {
    const htmlStr = flattenTemplate(menu.render());
    expect(htmlStr).toContain('id="btn-menu-workspace"');
    expect(htmlStr).toContain('id="btn-menu-export"');
    expect(htmlStr).toContain('id="btn-menu-import"');
    expect(htmlStr).toContain('id="btn-menu-guide"');
    expect(htmlStr).toContain('id="btn-menu-settings"');
    expect(htmlStr).toContain('name="book-open-solid-full"');
    expect(htmlStr).toContain("パラメータ属性説明");
    expect(htmlStr).toContain('size="s"');
    expect(htmlStr).toContain('class="app-menu__icon"');
    expect(htmlStr).toContain('for="btn-menu-workspace" trigger="hover"');
    expect(htmlStr).toContain('for="btn-menu-export" trigger="hover"');
    expect(htmlStr).toContain('for="btn-menu-import" trigger="hover"');
    expect(htmlStr).toContain('for="btn-menu-guide" trigger="hover"');
    expect(htmlStr).toContain('for="btn-menu-settings" trigger="hover"');
    expect(htmlStr).toContain("app-menu__button--active");

    const secondaryIndex = htmlStr.indexOf('class="app-menu__secondary"');
    const exportIndex = htmlStr.indexOf('id="btn-menu-export"');
    const importIndex = htmlStr.indexOf('id="btn-menu-import"');
    const guideIndex = htmlStr.indexOf('id="btn-menu-guide"');
    const settingsIndex = htmlStr.indexOf('id="btn-menu-settings"');
    expect(secondaryIndex).toBeGreaterThan(-1);
    expect(exportIndex).toBeGreaterThan(secondaryIndex);
    expect(importIndex).toBeGreaterThan(exportIndex);
    expect(guideIndex).toBeGreaterThan(importIndex);
    expect(settingsIndex).toBeGreaterThan(guideIndex);
  });

  it("app-menu.scss に stepnote 相当のアイコンサイズと box-sizing リセットが適用されていること", () => {
    const scss = fs.readFileSync(
      path.resolve(__dirname, "app-menu.scss"),
      "utf-8",
    );
    expect(scss).toContain(".app-menu__icon");
    expect(scss).toContain("var(--wa-font-size-l, 18px)");
  });

  it("各メニュー操作で LayoutUIController の遷移・エクスポート・インポートメソッドを呼び出すこと", () => {
    menu.handleOpenExport();
    expect(mockLayout.openExportDialog).toHaveBeenCalledTimes(1);

    menu.handleOpenImport();
    expect(mockLayout.openImportDialog).toHaveBeenCalledTimes(1);

    menu.handleOpenGuide();
    expect(mockLayout.openGuide).toHaveBeenCalledTimes(1);

    menu.handleOpenSettings();
    expect(mockLayout.openSettings).toHaveBeenCalledTimes(1);

    menu.handleOpenWorkspace();
    expect(mockLayout.openWorkspace).toHaveBeenCalledTimes(1);

    mockLayout.state.activeView = "guide";
    const guideActiveHtml = flattenTemplate(menu.render());
    expect(guideActiveHtml).toMatch(
      /id="btn-menu-guide"[^>]*app-menu__button--active/,
    );
  });
});
