import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it, expect } from "vitest";
import { AnchorNotePopupApp } from "./anchornote-popup-app";
import { AnchorNoteSidePanelApp } from "./anchornote-sidepanel-app";

/**
 * テスト仕様一覧:
 * - AnchorNotePopupApp / AnchorNoteSidePanelApp がカスタム要素クラスとして定義されていること
 * - コンポーネントおよびテンプレート内で使用する <wa-tooltip> にすべて trigger="hover" が明示指定されていること
 * - SCSS スタイル内にカラー直値 (Hex/RGB/RGBA)、!important、@extend が含まれないこと
 */

describe("AnchorNote UI コンポーネント・規約検証", () => {
  it("PopupApp と SidePanelApp がクラスとして定義されていること", () => {
    expect(AnchorNotePopupApp).toBeDefined();
    expect(AnchorNoteSidePanelApp).toBeDefined();
  });

  it("UI テンプレート内の wa-tooltip 要素に trigger='hover' が設定されていること", () => {
    const uiFiles = [
      resolve(__dirname, "anchornote-popup-app.ts"),
      resolve(__dirname, "anchornote-sidepanel-app.ts"),
      resolve(__dirname, "anchornote-sidepanel-app.templates.ts"),
    ];

    for (const file of uiFiles) {
      const source = readFileSync(file, "utf-8");
      const tooltips = source.match(/<wa-tooltip\b[^>]*>/g) ?? [];
      for (const tag of tooltips) {
        expect(tag).toContain('trigger="hover"');
      }
    }
  });

  it("UI 向け SCSS ファイルに禁止構文（!important, @extend, カラー直値）が含まれないこと", () => {
    const scssFiles = [
      resolve(__dirname, "anchornote-popup-app.scss"),
      resolve(__dirname, "anchornote-sidepanel-app.scss"),
    ];

    for (const file of scssFiles) {
      const source = readFileSync(file, "utf-8");
      expect(source).not.toMatch(/!important/);
      expect(source).not.toMatch(/@extend\b/);
      expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(source).not.toMatch(/\brgba?\(/);
    }
  });
});
