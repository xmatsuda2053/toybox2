import * as fs from "node:fs";
import * as path from "node:path";
import { describe, it, expect } from "vitest";
import { flattenTemplate } from "@shared/utils";
import { HubAddressApp } from "./hubaddress-app";

/**
 * テスト仕様: HubAddressApp コンポーネント・テンプレート分割仕様 (hubaddress-app.test.ts)
 *
 * 1. シェルUI基本描画（HubAddressApp）
 *    - 1-1. 初期描画で職員タブ・組織タブ・設定ボタン・全体検索バーが描画されること
 *    - 1-2. 設定表示切替（settingsActive）時に設定画面（extension-settings-view）が描画されること
 *
 * 2. 肥大モジュール分割規約（REF-233）
 *    - 2-1. hubaddress-app.ts の描画テンプレートが分離され、500 行以内に収まっていること
 *    - 2-2. directory-cards.ts のカード描画が職員/組織別モジュールへ分割され、350 行以内に収まっていること
 */

describe("HubAddressApp コンポーネントおよび分割仕様", () => {
  it("1-1. 初期描画で職員/組織タブ・設定ボタン・検索バーが描画されること", () => {
    const app = new HubAddressApp();
    const htmlStr = flattenTemplate(app.render());

    expect(htmlStr).toContain("職員");
    expect(htmlStr).toContain("組織");
    expect(htmlStr).toContain("設定");
    expect(htmlStr).toContain("hubaddress-shell__body");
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
});
