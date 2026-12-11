import { describe, it, expect, vi } from "vitest";
import { LayoutUIController } from "./layout-ui.controller";

/**
 * テスト仕様一覧:
 * 1. 初期状態:
 *    - activeView="workspace", templateMode="create", settingsTab="tags", guideTab="text", transferMode=null, 各種ダイアログは閉じていること
 * 2. ビュー・モード切り替え:
 *    - openSettings(tab) で設定画面へ遷移し、タブを指定または維持できること
 *    - openGuide(tab) でパラメータ属性説明画面へ遷移し、タブを指定または維持できること
 *    - openWorkspace() で4ペインメイン画面へ戻ること
 *    - setTemplateMode / toggleTemplateMode で "create" と "edit" を切り替えられること
 * 3. ダイアログ・ドロワー開閉制御:
 *    - 全体検索ダイアログ、ショートカットヘルプの開閉が独立して動作すること
 *    - openExportDialog / openImportDialog で transferMode ("export" | "import") 付きでダイアログが開くこと
 * 4. 購読通知:
 *    - 状態変更時に購読リスナーおよび host.requestUpdate が呼ばれること
 */

function createMockHost() {
  return {
    addController: vi.fn(),
    removeController: vi.fn(),
    requestUpdate: vi.fn(),
    updateComplete: Promise.resolve(true),
  };
}

describe("LayoutUIController", () => {
  it("初期状態で workspace・create モード・全ダイアログ閉じていること", () => {
    const controller = new LayoutUIController(createMockHost());
    expect(controller.state).toEqual({
      activeView: "workspace",
      templateMode: "create",
      settingsTab: "tags",
      guideTab: "text",
      transferMode: null,
      isSearchDialogOpen: false,
      isShortcutHelpOpen: false,
      isTransferDialogOpen: false,
    });
  });

  it("メイン画面と設定画面、および作成モードと編集モードを切り替えられること", () => {
    const host = createMockHost();
    const controller = new LayoutUIController(host);
    const listener = vi.fn();
    controller.subscribe(listener);

    controller.openSettings("listSets");
    expect(controller.state.activeView).toBe("settings");
    expect(controller.state.settingsTab).toBe("listSets");

    controller.openGuide("datetime");
    expect(controller.state.activeView).toBe("guide");
    expect(controller.state.guideTab).toBe("datetime");

    controller.openGuide();
    expect(controller.state.activeView).toBe("guide");
    expect(controller.state.guideTab).toBe("datetime");

    controller.openWorkspace();
    expect(controller.state.activeView).toBe("workspace");

    controller.toggleTemplateMode();
    expect(controller.state.templateMode).toBe("edit");

    controller.setTemplateMode("create");
    expect(controller.state.templateMode).toBe("create");
    expect(listener).toHaveBeenCalledTimes(6);
  });

  it("各種ダイアログ（全体検索・ショートカットヘルプ・エクスポート/インポート）の開閉を制御できること", () => {
    const controller = new LayoutUIController(createMockHost());

    controller.openSearchDialog();
    expect(controller.state.isSearchDialogOpen).toBe(true);
    controller.closeSearchDialog();
    expect(controller.state.isSearchDialogOpen).toBe(false);

    controller.openShortcutHelp();
    expect(controller.state.isShortcutHelpOpen).toBe(true);
    controller.closeShortcutHelp();
    expect(controller.state.isShortcutHelpOpen).toBe(false);

    controller.openExportDialog();
    expect(controller.state.isTransferDialogOpen).toBe(true);
    expect(controller.state.transferMode).toBe("export");

    controller.openImportDialog();
    expect(controller.state.isTransferDialogOpen).toBe(true);
    expect(controller.state.transferMode).toBe("import");

    controller.closeTransferDialog();
    expect(controller.state.isTransferDialogOpen).toBe(false);
    expect(controller.state.transferMode).toBeNull();
  });
});
