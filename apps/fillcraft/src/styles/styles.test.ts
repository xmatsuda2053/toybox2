import { describe, it, expect } from "vitest";
import * as fs from "node:fs";
import * as path from "node:path";

/**
 * テスト仕様一覧:
 * 1. tokens.scss:
 *    - ライト／ダーク／OS連動および prefers-reduced-motion が定義されていること
 *    - --wa-font-family-code（日本語等幅フォントスタック）が定義されていること
 *    - --fillcraft-header-height (48px), --fillcraft-footer-height (32px), --fillcraft-pane-menu-width (45px) が定義されていること
 *    - 編集中パラメータ箇所ハイライト用トークン（--fillcraft-highlight-active-*, --fillcraft-highlight-empty-*）およびカードフォーカス用トークン（--fillcraft-card-focus-ring, --fillcraft-transition-card）が定義されていること
 *    - フォーム背景（--fillcraft-form-bg, --wa-form-control-background-color）および危険操作用トークン（--fillcraft-danger-*）がライト／ダーク双方に定義されていること
 * 2. mixins.scss:
 *    - flex-center, flex-between, text-ellipsis, theme-transition, custom-scrollbar, box-sizing-reset, pane-host-layout, pane-header, danger-hover-button, pane-scrollable-body, surface-card, option-item-row が定義されていること
 *    - 3ペイン（category-pane / parameter-pane / template-pane）のヘッダーに @include pane-header が適用されていること
 * 3. コンポーネント SCSS の静的品質・UI調整仕様:
 *    - src/components 配下および app-root.scss に !important、@extend、カラー直値（Hex/RGB/RGBA）が含まれないこと
 *    - category-pane.scss にテンプレート一覧アイテムの境界線・選択強調、余白詰スタイル解除、削除ボタン danger hover が反映されていること
 *    - parameter-pane.scss / settings-view.scss の削除ボタンに @include danger-hover-button が適用されていること
 *    - transfer-dialog.scss のファイル入力に var(--fillcraft-form-bg) が適用されていること
 *    - template-pane.scss の .template-pane__preview に display: block; および font-family: var(--wa-font-family-code); が指定されていること（パラメータトークンの縦積み・横幅伸び防止、等幅フォント適用）
 *    - template-pane.scss の .template-pane__editor-textarea が flex 伸縮（min-height: 160px）と内部パーツ（textarea-wrapper / textarea）への高さ追従スタイル、および等幅フォントを持ち、編集欄・ヒントが縮小抑止されていること
 */

function collectScssFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectScssFiles(fullPath));
    } else if (entry.name.endsWith(".scss")) {
      results.push(fullPath);
    }
  }
  return results;
}

describe("FillCraft SCSS Tokens / Mixins & 品質規約", () => {
  const tokensPath = path.resolve(__dirname, "tokens.scss");
  const mixinsPath = path.resolve(__dirname, "mixins.scss");

  it("tokens.scss にレイアウト・テーマ遷移・ハイライト用トークンが定義されていること", () => {
    const tokens = fs.readFileSync(tokensPath, "utf-8");
    const normalizedTokens = tokens.replace(/\s+/g, " ");
    expect(normalizedTokens).toContain(
      '--wa-font-family-code: "BIZ UDGothic", "BIZ UDゴシック", "MS Gothic", "ＭＳ ゴシック", Consolas, monospace;',
    );
    expect(tokens).toContain("--fillcraft-header-height: 48px;");
    expect(tokens).toContain("--fillcraft-footer-height: 32px;");
    expect(tokens).toContain("--fillcraft-pane-menu-width: 45px;");
    expect(tokens).toContain("--fillcraft-transition-theme:");
    expect(tokens).toContain("--fillcraft-highlight-active-bg:");
    expect(tokens).toContain("--fillcraft-highlight-empty-bg:");
    expect(tokens).toContain("--fillcraft-card-focus-ring:");
    expect(tokens).toContain("--fillcraft-transition-card:");
    expect(tokens).toContain("--fillcraft-transition-card: none;");
    expect(tokens).toContain("@mixin dark-theme-tokens");
    expect(tokens).toContain("prefers-color-scheme: dark");
    expect(tokens).toContain("prefers-reduced-motion: reduce");
    expect(tokens).toContain("--fillcraft-form-bg:");
    expect(tokens).toContain(
      "--wa-form-control-background-color: var(--fillcraft-form-bg);",
    );
    expect(tokens).toContain("--fillcraft-danger-color:");
    expect(tokens).toContain("--fillcraft-danger-hover-bg:");
    expect(tokens).toContain("--fillcraft-brand-icon-color:");
  });

  it("mixins.scss に共通 Mixin 群が定義され、@extend を含まないこと", () => {
    const mixins = fs
      .readFileSync(mixinsPath, "utf-8")
      .replace(/\/\*[\s\S]*?\*\//g, "");
    expect(mixins).toMatch(/@mixin\s+flex-center\s*\{/);
    expect(mixins).toMatch(/@mixin\s+flex-between\s*\{/);
    expect(mixins).toMatch(/@mixin\s+text-ellipsis\s*\{/);
    expect(mixins).toMatch(/@mixin\s+theme-transition\s*\{/);
    expect(mixins).toMatch(/@mixin\s+custom-scrollbar\s*\{/);
    expect(mixins).toMatch(/@mixin\s+box-sizing-reset\s*\{/);
    expect(mixins).toMatch(/@mixin\s+pane-host-layout\s*\{/);
    expect(mixins).toMatch(/@mixin\s+pane-header\s*\{/);
    expect(mixins).toMatch(/@mixin\s+danger-hover-button\s*\{/);
    expect(mixins).toMatch(/@mixin\s+pane-scrollable-body\s*\{/);
    expect(mixins).toMatch(/@mixin\s+surface-card/);
    expect(mixins).toMatch(/@mixin\s+option-item-row/);
    expect(mixins).not.toContain("@extend");

    const srcRoot = path.resolve(__dirname, "..");
    for (const paneScss of [
      "category-pane.scss",
      "parameter-pane.scss",
      "template-pane.scss",
    ]) {
      const content = fs.readFileSync(
        path.join(srcRoot, "components", "panes", paneScss),
        "utf-8",
      );
      expect(content).toContain("@include pane-header;");
    }
  });

  it("コンポーネント SCSS に !important・@extend・カラー直値が含まれないこと", () => {
    const srcRoot = path.resolve(__dirname, "..");
    const componentScssFiles = [
      path.join(srcRoot, "app-root.scss"),
      ...collectScssFiles(path.join(srcRoot, "components")),
    ];
    expect(componentScssFiles.length).toBeGreaterThan(0);

    for (const filePath of componentScssFiles) {
      const content = fs.readFileSync(filePath, "utf-8");
      expect(content, `${filePath} に !important があります`).not.toContain(
        "!important",
      );
      expect(content, `${filePath} に @extend があります`).not.toContain(
        "@extend",
      );
      expect(content, `${filePath} に Hex 直値があります`).not.toMatch(
        /#[0-9a-fA-F]{3,8}\b/,
      );
      expect(content, `${filePath} に rgb/rgba 直値があります`).not.toMatch(
        /\brgba?\s*\(/i,
      );
    }

    const templatePaneScss = fs.readFileSync(
      path.join(srcRoot, "components", "panes", "template-pane.scss"),
      "utf-8",
    );
    expect(templatePaneScss).toContain("box-decoration-break: clone;");
    expect(templatePaneScss).toMatch(
      /\.template-pane__preview\s*\{[^}]*display:\s*block;/,
    );
    expect(templatePaneScss).toMatch(
      /\.template-pane__preview\s*\{[^}]*font-family:\s*var\(--wa-font-family-code\);/,
    );
    expect(templatePaneScss).toMatch(
      /\.template-pane__editor-field\s*\{[^}]*flex-shrink:\s*0;/,
    );
    expect(templatePaneScss).toMatch(
      /\.template-pane__editor-textarea\s*\{[^}]*flex:\s*1\s+1\s+auto;/,
    );
    expect(templatePaneScss).toMatch(
      /\.template-pane__editor-textarea\s*\{[^}]*min-height:\s*160px;/,
    );
    expect(templatePaneScss).toMatch(
      /\.template-pane__editor-textarea::part\(textarea-wrapper\)\s*\{[^}]*flex:\s*1\s+1\s+auto;/,
    );
    expect(templatePaneScss).toMatch(
      /\.template-pane__editor-textarea::part\(textarea-wrapper\)\s*\{[^}]*align-items:\s*stretch;/,
    );
    expect(templatePaneScss).toMatch(
      /\.template-pane__editor-textarea::part\(textarea\)\s*\{[^}]*font-family:\s*var\(--wa-font-family-code\);/,
    );
    expect(templatePaneScss).toMatch(
      /\.template-pane__editor-textarea::part\(textarea\)\s*\{[^}]*height:\s*100%;/,
    );
    expect(templatePaneScss).toMatch(
      /\.template-pane__editor-hint\s*\{[^}]*flex-shrink:\s*0;/,
    );

    const categoryPaneScss = fs.readFileSync(
      path.join(srcRoot, "components", "panes", "category-pane.scss"),
      "utf-8",
    );
    expect(categoryPaneScss).toMatch(
      /\.category-pane__item\s*\{[^}]*border:\s*var\(--wa-border-width-s\)\s+var\(--wa-border-style\)\s+var\(--wa-color-surface-border\);/,
    );
    expect(categoryPaneScss).toMatch(
      /\.category-pane__item--active\s*\{[^}]*border-left:\s*3px\s+var\(--wa-border-style\)\s+var\(--wa-color-brand-60\);/,
    );
    expect(categoryPaneScss).not.toContain("--wa-form-control-height");
    expect(categoryPaneScss).not.toContain("--wa-form-control-padding-inline");
    expect(categoryPaneScss).toMatch(
      /\.category-pane__delete-btn\s*\{[^}]*@include danger-hover-button;/,
    );

    const parameterPaneScss = fs.readFileSync(
      path.join(srcRoot, "components", "panes", "parameter-pane.scss"),
      "utf-8",
    );
    expect(parameterPaneScss).toContain("@include pane-scrollable-body;");
    expect(parameterPaneScss).toContain("@include surface-card(");
    expect(parameterPaneScss).toContain("@include option-item-row(");
    expect(parameterPaneScss).toMatch(
      /\.parameter-pane__delete-btn\s*\{[^}]*@include danger-hover-button;/,
    );

    const settingsViewScss = fs.readFileSync(
      path.join(srcRoot, "components", "settings", "settings-view.scss"),
      "utf-8",
    );
    expect(settingsViewScss).toContain("@include surface-card;");
    expect(settingsViewScss).toContain("@include option-item-row(");
    expect(settingsViewScss).toMatch(
      /\.settings-view__delete-btn\s*\{[^}]*@include danger-hover-button;/,
    );

    const transferDialogScss = fs.readFileSync(
      path.join(srcRoot, "components", "dialogs", "transfer-dialog.scss"),
      "utf-8",
    );
    expect(transferDialogScss).toContain(
      "background-color: var(--fillcraft-form-bg);",
    );
  });
});
