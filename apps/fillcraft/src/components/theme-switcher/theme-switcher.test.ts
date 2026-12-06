import { describe, it, expect, vi, beforeEach } from "vitest";
import { flattenTemplate } from "@shared/utils";
import type {
  ThemeController,
  ThemeMode,
} from "../../controllers/theme.controller";
import { ThemeSwitcher } from "./theme-switcher";

/**
 * テスト仕様一覧:
 * 1. wa-button-group 内にライト・ダーク・システムの3ボタン（size="s", variant="neutral"）が描画されること
 * 2. 各 wa-tooltip に trigger="hover" が明示指定されていること
 * 3. themeController.theme に応じて aria-pressed と appearance ("filled" / "plain") が切り替わること
 * 4. handleThemeChange で themeController.setTheme が呼ばれること
 */

describe("ThemeSwitcher Component", () => {
  let switcher: ThemeSwitcher;
  let mockController: {
    theme: ThemeMode;
    setTheme: ReturnType<typeof vi.fn>;
    subscribe: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    mockController = {
      theme: "system",
      setTheme: vi.fn(),
      subscribe: vi.fn(() => () => {}),
    };
    switcher = new ThemeSwitcher();
    switcher.themeController = mockController as unknown as ThemeController;
  });

  it("ライト・ダーク・システムの各ボタンと hover トリガー指定ツールチップを描画すること", () => {
    const htmlStr = flattenTemplate(switcher.render());
    expect(htmlStr).toContain("<wa-button-group");
    expect(htmlStr).toContain('id="btn-theme-light"');
    expect(htmlStr).toContain('id="btn-theme-dark"');
    expect(htmlStr).toContain('id="btn-theme-system"');
    expect(htmlStr).toContain('size="s"');
    expect(htmlStr).toContain('for="btn-theme-light" trigger="hover"');
    expect(htmlStr).toContain('for="btn-theme-dark" trigger="hover"');
    expect(htmlStr).toContain('for="btn-theme-system" trigger="hover"');
  });

  it(
    "現在のテーマに応じて aria-pressed と appearance=" +
      '"filled" を制御し、クリック時に setTheme を呼ぶこと',
    () => {
      mockController.theme = "dark";
      const htmlStr = flattenTemplate(switcher.render());
      expect(htmlStr).toContain('id="btn-theme-dark"');
      expect(htmlStr).toContain('appearance="filled"');
      expect(htmlStr).toContain('aria-pressed="true"');

      switcher.handleThemeChange("light");
      expect(mockController.setTheme).toHaveBeenCalledWith("light");
    },
  );
});
