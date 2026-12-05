import * as fs from "node:fs";
import { describe, it, expect, vi } from "vitest";
import { flattenTemplate } from "@shared/utils";
import {
  ExtensionSettingsView,
  type ExtensionThemeChangeEventDetail,
} from "./extension-settings-view";

/**
 * 【ExtensionSettingsView 仕様 (Chrome拡張機能共通設定コンポーネント)】
 *
 * 1. テーマ切替セクション
 *    - 1-1. ライト・ダーク・システムの3ボタンが描画され、現在の themeMode に応じた aria-pressed / appearance が適用されること
 *    - 1-2. すべての wa-tooltip に trigger="hover" が指定されていること
 *    - 1-3. テーマボタン押下時に extension-theme-change カスタムイベント（bubbles: true, composed: true）が発火すること
 *
 * 2. スロット・ショートカット・アプリ情報セクション
 *    - 2-1. before-theme スロットおよびデフォルトスロットが描画されること
 *    - 2-2. shortcutMode="full" のときショートカット一覧（chrome/edge）とアプリ情報セクションが別カードで描画されること
 *    - 2-3. shortcutMode="compact" のときショートカット・アプリ情報が統合カードで描画されること
 *
 * 3. SCSS 品質規約
 *    - 3-1. !important / @extend / カラー直値が存在せず、ネスト深さが最大2階層以下であること
 */
describe("ExtensionSettingsView", () => {
  it("1-1 / 1-2. テーマ切替ボタンと trigger='hover' ツールチップが描画されること", () => {
    const view = new ExtensionSettingsView();
    view.themeMode = "dark";
    view.appName = "HubAddress";
    view.appVersion = "1.2.0";
    view.shortcutKey = "Alt+Shift+H";

    const htmlStr = flattenTemplate(view.render());

    expect(htmlStr).toContain("カラーテーマ");
    expect(htmlStr).toMatch(
      /id=["']?theme-btn-dark["']?[^>]*appearance=["']?filled["']?[^>]*aria-pressed=["']?true["']?/,
    );
    expect(htmlStr).toMatch(
      /id=["']?theme-btn-light["']?[^>]*appearance=["']?plain["']?[^>]*aria-pressed=["']?false["']?/,
    );

    const tooltips = htmlStr.match(/<wa-tooltip[^>]*>/g) ?? [];
    expect(tooltips).toHaveLength(3);
    for (const tag of tooltips) {
      expect(tag).toMatch(/trigger=["']hover["']/);
    }
  });

  it("1-3. テーマ切替操作で extension-theme-change カスタムイベントが発火すること", () => {
    const view = new ExtensionSettingsView();
    const events: CustomEvent<ExtensionThemeChangeEventDetail>[] = [];
    view.dispatchEvent = vi.fn((ev: Event) => {
      events.push(ev as CustomEvent<ExtensionThemeChangeEventDetail>);
      return true;
    });

    view.selectTheme("light");

    expect(events).toHaveLength(1);
    expect(events[0].type).toBe("extension-theme-change");
    expect(events[0].bubbles).toBe(true);
    expect(events[0].composed).toBe(true);
    expect(events[0].detail).toEqual({ mode: "light" });
  });

  it("2-1 / 2-2. full モード時にスロット、ショートカット案内（Chrome/Edge）、アプリ情報が表示されること", () => {
    const view = new ExtensionSettingsView();
    view.appName = "HubOffice";
    view.appVersion = "1.0.1";
    view.shortcutKey = "Alt+Shift+O";
    view.shortcutMode = "full";

    const htmlStr = flattenTemplate(view.render());

    expect(htmlStr).toContain('<slot name="before-theme"></slot>');
    expect(htmlStr).toContain("<slot></slot>");
    expect(htmlStr).toContain("Alt+Shift+O");
    expect(htmlStr).toContain("HubOffice");
    expect(htmlStr).toContain("v1.0.1");
    expect(htmlStr).toContain("chrome://extensions/shortcuts");
    expect(htmlStr).toContain("edge://extensions/shortcuts");
  });

  it("2-3. compact モード時にショートカット・アプリ情報セクションが統合描画されること", () => {
    const view = new ExtensionSettingsView();
    view.appName = "Reminder";
    view.appVersion = "0.1.0";
    view.shortcutKey = "Alt+Shift+R";
    view.shortcutMode = "compact";

    const htmlStr = flattenTemplate(view.render());

    expect(htmlStr).toContain("ショートカット・アプリ情報");
    expect(htmlStr).toContain("Alt+Shift+R");
    expect(htmlStr).toContain("Reminder");
    expect(htmlStr).toContain("v0.1.0");
  });

  it("3-1. SCSS ファイルに !important / @extend / カラー直値・3階層以上のネストが存在しないこと", () => {
    const scssPath = new URL("./extension-settings-view.scss", import.meta.url);
    expect(fs.existsSync(scssPath)).toBe(true);
    const content = fs.readFileSync(scssPath, "utf-8");

    expect(content).not.toMatch(/!important/);
    expect(content).not.toMatch(/@extend\b/);
    expect(content).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(content).not.toMatch(/rgba?\(/);

    let currentNesting = 0;
    let maxNesting = 0;
    for (const line of content.split("\n")) {
      const t = line.trim();
      if (t.startsWith("//") || t.startsWith("/*") || t.startsWith("*")) {
        continue;
      }
      const open = (line.match(/\{/g) ?? []).length;
      const close = (line.match(/\}/g) ?? []).length;
      currentNesting += open - close;
      if (open > 0 && currentNesting > maxNesting) {
        maxNesting = currentNesting;
      }
    }
    expect(maxNesting).toBeLessThanOrEqual(2);
  });
});
