import { describe, it, expect, vi, beforeEach } from "vitest";
import * as fs from "node:fs";
import * as path from "node:path";
import { flattenTemplate } from "@shared/utils";
import type { FillCraftController } from "../../controllers/fillcraft.controller";
import type { LayoutUIController } from "../../controllers/layout-ui.controller";
import { AppFooter } from "./app-footer";

/**
 * テスト仕様一覧:
 * 1. 定型文出力の文字数・行数がフッターに表示されること
 * 2. アプリバージョン番号が表示されること
 * 3. ショートカットヘルプボタン（app-footer__btn, size="s"）と trigger="hover" 指定ツールチップが描画され、クリック時にヘルプが開くこと
 * 4. app-footer.scss に @include box-sizing-reset および .app-footer__btn::part(base) のコンパクト高さ調整が含まれること（右端見切れ防止）
 */

describe("AppFooter Component", () => {
  let footer: AppFooter;
  let mockFillCraft: {
    state: { outputMetrics: { charCount: number; lineCount: number } };
    subscribe: ReturnType<typeof vi.fn>;
  };
  let mockLayout: {
    openShortcutHelp: ReturnType<typeof vi.fn>;
    subscribe: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    mockFillCraft = {
      state: { outputMetrics: { charCount: 42, lineCount: 3 } },
      subscribe: vi.fn(() => () => {}),
    };
    mockLayout = {
      openShortcutHelp: vi.fn(),
      subscribe: vi.fn(() => () => {}),
    };
    footer = new AppFooter();
    footer.fillCraftController =
      mockFillCraft as unknown as FillCraftController;
    footer.layoutUiController = mockLayout as unknown as LayoutUIController;
  });

  it("定型文の文字数・行数とバージョン番号を描画すること", () => {
    const htmlStr = flattenTemplate(footer.render());
    expect(htmlStr).toContain("42 文字");
    expect(htmlStr).toContain("3 行");
    expect(htmlStr).toContain("v0.");
  });

  it("ショートカットヘルプボタン（hover ツールチップ・app-footer__btn付き）押下でヘルプを開くこと", () => {
    const htmlStr = flattenTemplate(footer.render());
    expect(htmlStr).toContain('id="btn-shortcut-help"');
    expect(htmlStr).toContain('class="app-footer__btn"');
    expect(htmlStr).toContain('size="s"');
    expect(htmlStr).toContain('for="btn-shortcut-help" trigger="hover"');

    footer.handleOpenShortcutHelp();
    expect(mockLayout.openShortcutHelp).toHaveBeenCalledTimes(1);
  });

  it("app-footer.scss に box-sizing-reset とボタンパーツ調整が含まれていること", () => {
    const scss = fs.readFileSync(
      path.resolve(__dirname, "app-footer.scss"),
      "utf-8",
    );
    expect(scss).toContain("@include box-sizing-reset;");
    expect(scss).toContain("&::part(base)");
  });
});
