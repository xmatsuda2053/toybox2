import * as fs from "node:fs";
import * as path from "node:path";
import { describe, it, expect } from "vitest";
import { flattenTemplate } from "@shared/utils";
import { HubAddressApp } from "./hubaddress-app";

/**
 * テスト仕様: HubAddressApp コンポーネント・テンプレート分割仕様 (hubaddress-app.test.ts)
 *
 * 1. シェルUI基本描画（HubAddressApp）
 *    - 1-1. 初期描画で職員・組織・その他タブ（データ件数非表示）、設定ボタン・全体検索バーが描画されること
 *    - 1-2. 設定表示切替（settingsActive）時に設定画面（extension-settings-view）が描画されること
 *
 * 2. 肥大モジュール分割規約（REF-233）
 *    - 2-1. hubaddress-app.ts の描画テンプレートが分離され、500 行以内に収まっていること
 *    - 2-2. directory-cards.ts のカード描画が職員/組織別モジュールへ分割され、350 行以内に収まっていること
 *
 * 3. 高速化（遅延ロード・初期テーマ/シェル）
 *    - 3-1. 設定画面および dialog が動的インポート化され、sidepanel.html に theme-init.js と初期シェルが備わっていること
 */

describe("HubAddressApp コンポーネントおよび分割仕様", () => {
  it("1-1. 初期描画で職員/組織/その他タブ（件数非表示）・設定ボタン・検索バーが描画されること", () => {
    const app = new HubAddressApp();
    const htmlStr = flattenTemplate(app.render());

    expect(htmlStr).toContain("職員");
    expect(htmlStr).toContain("組織");
    expect(htmlStr).toContain("その他");
    expect(htmlStr).toContain("設定");
    expect(htmlStr).toContain("hubaddress-shell__body");

    const tabsNavMatch = htmlStr.match(
      /<nav class="hubaddress-shell__tabs"[^>]*>([\s\S]*?)<\/nav>/,
    );
    expect(tabsNavMatch).not.toBeNull();
    expect(tabsNavMatch?.[1]).not.toMatch(/職員\s*\(\d+\)/);
    expect(tabsNavMatch?.[1]).not.toMatch(/組織\s*\(\d+\)/);
    expect(tabsNavMatch?.[1]).not.toMatch(/その他\s*\(\d+\)/);
  });

  it("1-2. toggleSettingsTab で設定表示へ切り替えたとき設定画面（extension-settings-view）が描画されること", () => {
    const app = new HubAddressApp();
    app.controller.toggleSettingsTab();
    const htmlStr = flattenTemplate(app.render());

    expect(htmlStr).toContain("extension-settings-view");
  });

  it("2-1. hubaddress-app.ts のテンプレートが分離され 500 行以内に整理されていること", () => {
    const appPath = path.resolve(__dirname, "hubaddress-app.ts");
    const lineCount = fs.readFileSync(appPath, "utf-8").split("\n").length;
    expect(lineCount).toBeLessThanOrEqual(500);
  });

  it("2-2. directory-cards.ts が分割整理され 350 行以内に収まっていること", () => {
    const cardsPath = path.resolve(__dirname, "components/directory-cards.ts");
    const lineCount = fs.readFileSync(cardsPath, "utf-8").split("\n").length;
    expect(lineCount).toBeLessThanOrEqual(350);
  });

  it("3-1. 設定画面と wa-dialog が動的インポート化され、sidepanel.html に theme-init.js と初期シェルが備わっていること", () => {
    const webawesomeSource = fs.readFileSync(
      path.resolve(__dirname, "webawesome.ts"),
      "utf-8",
    );
    expect(webawesomeSource).not.toContain("/dialog.js");

    const dialogsSource = fs.readFileSync(
      path.resolve(__dirname, "components/editor-dialogs.ts"),
      "utf-8",
    );
    expect(dialogsSource).toContain(
      'import("@awesome.me/webawesome/dist/components/dialog/dialog.js")',
    );

    const settingsSource = fs.readFileSync(
      path.resolve(__dirname, "components/settings-view.ts"),
      "utf-8",
    );
    expect(settingsSource).not.toMatch(
      /^\s*import\s+["']@shared\/components\/extension-settings["']/m,
    );
    expect(settingsSource).toContain(
      'import("@shared/components/extension-settings")',
    );

    const extRoot = path.resolve(__dirname, "..");
    const htmlSource = fs.readFileSync(
      path.resolve(extRoot, "sidepanel.html"),
      "utf-8",
    );
    expect(htmlSource).toContain('data-theme-key="hubaddress_theme"');
    expect(htmlSource).toContain('<script src="/theme-init.js"></script>');
    expect(htmlSource).toContain("sidepanel-boot");
    expect(fs.existsSync(path.resolve(extRoot, "public/theme-init.js"))).toBe(
      true,
    );
  });
});
