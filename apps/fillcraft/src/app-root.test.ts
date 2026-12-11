import { describe, it, expect, beforeEach } from "vitest";
import * as fs from "node:fs";
import * as path from "node:path";
import "fake-indexeddb/auto";
import { flattenTemplate } from "@shared/utils";
import { AppRoot } from "./app-root";

/**
 * テスト仕様一覧:
 * 1. Header（FillCraft アプリ名・全体検索トリガー・theme-switcher）が描画されること
 * 2. workspace モード時、4ペイン構成（app-menu / カテゴリ / パラメータ / 定型文）が描画されること
 * 3. settings モード時、app-menu を残して設定領域へ切り替わること
 * 4. guide モード時、app-menu を残してパラメータ属性説明領域へ切り替わること
 * 5. Footer（app-footer）が描画されること
 * 6. .app-shell に現在のテーマクラス（wa-light / wa-dark）と data-theme が付与されること
 * 7. app-root.scss が tokens.scss を重複 @use せず（点滅防止）、index.html で下地背景色が設定されていること
 */

describe("AppRoot Component", () => {
  let root: AppRoot;

  beforeEach(() => {
    root = new AppRoot();
  });

  it("Header・4ペイン（Menu / Category / Parameter / Template）・Footer の基本骨格とテーマ属性を描画すること", () => {
    const htmlStr = flattenTemplate(root.render());
    expect(htmlStr).toContain("app-header");
    expect(htmlStr).toContain("app-header__branding-icon");
    expect(htmlStr).toContain("FillCraft");
    expect(htmlStr).toContain("header-search-trigger");
    expect(htmlStr).toContain("<theme-switcher");
    expect(htmlStr).toContain("<app-menu");
    expect(htmlStr).toContain("<category-pane");
    expect(htmlStr).toContain("<parameter-pane");
    expect(htmlStr).toContain("<template-pane");
    expect(htmlStr).toContain("<app-footer");
    expect(htmlStr).toContain("<global-search-dialog");
    expect(htmlStr).toContain("<shortcut-help-dialog");
    expect(htmlStr).toContain("<transfer-dialog");
    expect(htmlStr).toContain('data-theme="light"');
    expect(htmlStr).toContain("wa-light");
  });

  it("settings モード時は設定ビュー領域を表示し、4ペインの主要作業ペインを非表示にすること", () => {
    root.layoutUiController.openSettings();
    const htmlStr = flattenTemplate(root.render());
    expect(htmlStr).toContain("<app-menu");
    expect(htmlStr).toContain("pane-settings");
    expect(htmlStr).toContain("<settings-view");
    expect(htmlStr).not.toContain("pane-category");
  });

  it("guide モード時はパラメータ属性説明ビュー領域を表示し、4ペインの主要作業ペインを非表示にすること", () => {
    root.layoutUiController.openGuide();
    const htmlStr = flattenTemplate(root.render());
    expect(htmlStr).toContain("<app-menu");
    expect(htmlStr).toContain("pane-guide");
    expect(htmlStr).toContain("<guide-view");
    expect(htmlStr).not.toContain("pane-category");
    expect(htmlStr).not.toContain("pane-settings");
  });

  it("app-root.scss で tokens.scss を重複展開せず、index.html で下地背景とトランジションが定義されていること", () => {
    const appRootScss = fs.readFileSync(
      path.resolve(__dirname, "app-root.scss"),
      "utf-8",
    );
    const indexHtml = fs.readFileSync(
      path.resolve(__dirname, "..", "index.html"),
      "utf-8",
    );
    expect(appRootScss).not.toContain("tokens.scss");
    expect(indexHtml).toContain(
      "background-color: var(--wa-color-surface-default)",
    );
  });
});
