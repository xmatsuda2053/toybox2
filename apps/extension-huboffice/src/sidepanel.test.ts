import { describe, it, expect, vi } from "vitest";
import { existsSync, readdirSync, readFileSync, statSync } from "fs";
import { resolve } from "path";
import { flattenTemplate } from "@shared/utils";
import { HubOfficeApp } from "./huboffice-app";
import { renderHomeView } from "./components/home-view";
import { renderSettingsView } from "./components/settings-view";
import { ExtensionSettingsView } from "@shared/components/extension-settings";
import { TOOL_REGISTRY } from "./tools/tool-registry";

/**
 * テスト仕様: HubOffice Side Panel シェル UI・規約・マニフェスト・配布パッケージ検証 (sidepanel.test.ts)
 *
 * - 仕様1: 全 SCSS ファイルにカラー直値（Hex / RGB / RGBA）・!important・@extend が含まれないこと
 * - 仕様2: テンプレート内の全 wa-tooltip に trigger="hover" が明示指定されていること
 * - 仕様3: テンプレート内で Web Awesome 非推奨の size 属性値（small / medium / large）が使われていないこと
 * - 仕様4: sidepanel.ts が huboffice-app より先に bootstrap-webawesome をインポートし、ResizeObserver ガードを登録・解除すること
 * - 仕様5: manifest.json に Side Panel・Alt+Shift+O ショートカット・icons (16/32/48/128) が設定され、PNG 実体が存在すること
 * - 仕様6: ホーム画面にフィルタ入力（with-clear）、ツールアイコン・ツール名・説明、ピン留めボタンが描画されること
 * - 仕様7: 設定画面にカラーテーマ切替（ライト/ダーク/システム）、Alt+Shift+O ショートカット案内、HubOffice バージョン情報が表示されること
 * - 仕様8: 西暦・和暦変換ツールで既存の datepicker-input を使用し、今日ボタンが存在しないこと
 * - 仕様9: QRコード生成ツールで wa-textarea・wa-qr-code（error-correction="M"）・S/M/L ダウンロードおよびクリップボードコピーが実装されていること
 * - 仕様10: Excel表・Markdown相互変換ツールで上段Excel(TSV)・下段Markdownの2つの wa-textarea、オプション切替（wa-switch）、簡易テーブルプレビューが実装されていること
 * - 仕様15: テキスト編集ツール (text-editor-tool) がツールシェルと SCSS 規約に組み込まれていること
 * - 仕様11: 配布用 ZIP 生成スクリプトおよび huboffice-extension.zip（直下に manifest.json）が整備されていること
 * - 仕様12: ダークモードでも QR コードの3隅（--corner-color）・本体・白余白が色反転しないよう不変トークンが定義・適用されていること
 * - 仕様13: .huboffice-shell__body に scrollbar-gutter: stable が指定されておらず、scrollbar-width: thin により右側余白が最小限に保たれていること
 * - 仕様14: HubOffice のブランドカラーが暖色（オレンジ系）に設定され、ライト/ダーク両モードで視認性を保つトークン定義が適用されていること
 * - 仕様16: バレル @shared/components を使用せずサブパス参照のみを用い、未使用の Web Awesome コンポーネントが webawesome.ts から排除されていること
 * - 仕様17: ツール・設定ビュー・qr-code が動的インポートへ分離され、sidepanel.html に初期テーマスクリプトと初期シェルが備わっていること
 * - 仕様18: QRコード読取ツール (qr-reader-tool) が登録・動的インポートされ、設定画面にログ保持件数入力が設けられていること
 */
describe("HubOffice Side Panel Shell & Compliance Tests", () => {
  const srcRoot = resolve(__dirname);
  const scssFiles = [
    resolve(srcRoot, "huboffice-app.scss"),
    resolve(srcRoot, "components/home-view.scss"),
    resolve(srcRoot, "components/settings-view.scss"),
    resolve(srcRoot, "tools/wareki-converter/wareki-converter-tool.scss"),
    resolve(srcRoot, "tools/qr-generator/qr-generator-tool.scss"),
    resolve(srcRoot, "tools/qr-reader/qr-reader-tool.scss"),
    resolve(srcRoot, "tools/table-converter/table-converter-tool.scss"),
    resolve(srcRoot, "tools/text-editor/text-editor-tool.scss"),
  ];
  const templateFiles = [
    resolve(srcRoot, "huboffice-app.ts"),
    resolve(srcRoot, "components/home-view.ts"),
    resolve(srcRoot, "components/settings-view.ts"),
    resolve(srcRoot, "tools/wareki-converter/wareki-converter-tool.ts"),
    resolve(srcRoot, "tools/qr-generator/qr-generator-tool.ts"),
    resolve(srcRoot, "tools/qr-reader/qr-reader-tool.ts"),
    resolve(srcRoot, "tools/table-converter/table-converter-tool.ts"),
    resolve(srcRoot, "tools/text-editor/text-editor-tool.ts"),
  ];

  it("全 SCSS ファイルにカラー直値・!important・@extend が含まれないこと", () => {
    for (const filePath of scssFiles) {
      const scss = readFileSync(filePath, "utf-8");
      expect(scss).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(scss).not.toMatch(/\brgba?\(/i);
      expect(scss).not.toMatch(/!important/i);
      expect(scss).not.toMatch(/@extend\b/);
    }
  });

  it("テンプレート内の全 wa-tooltip に trigger='hover' が明示指定され、非推奨サイズ属性がないこと", () => {
    let tooltipCount = 0;
    for (const filePath of templateFiles) {
      const content = readFileSync(filePath, "utf-8");
      const matches = content.match(/<wa-tooltip\b[^>]*>/g) ?? [];
      for (const tag of matches) {
        tooltipCount++;
        expect(tag).toContain('trigger="hover"');
      }
      expect(content).not.toMatch(/size\s*=\s*["'](?:small|medium|large)["']/);
    }
    expect(tooltipCount).toBeGreaterThan(0);
  });

  it("sidepanel.ts が bootstrap-webawesome を先に読み込み、ResizeObserver ガードを登録・解除すること", () => {
    const sidepanelSource = readFileSync(
      resolve(srcRoot, "sidepanel.ts"),
      "utf-8",
    );
    const bootstrapIdx = sidepanelSource.indexOf(
      'import "./bootstrap-webawesome"',
    );
    const appIdx = sidepanelSource.indexOf('import "./huboffice-app"');
    expect(bootstrapIdx).toBeGreaterThan(-1);
    expect(appIdx).toBeGreaterThan(bootstrapIdx);
    expect(sidepanelSource).toContain("installResizeObserverErrorGuard");
    expect(sidepanelSource).toContain("removeResizeObserverGuard()");
  });

  it("manifest.json に Side Panel・Alt+Shift+O・16/32/48/128 アイコンが定義され PNG が存在すること", () => {
    const publicDir = resolve(srcRoot, "../public");
    const manifest = JSON.parse(
      readFileSync(resolve(publicDir, "manifest.json"), "utf-8"),
    ) as {
      name?: string;
      permissions?: string[];
      side_panel?: { default_path?: string };
      commands?: Record<string, { suggested_key?: { default?: string } }>;
      icons?: Record<string, string>;
      action?: { default_icon?: Record<string, string> };
    };

    expect(manifest.name).toBe("HubOffice");
    expect(manifest.permissions).toContain("sidePanel");
    expect(manifest.permissions).toContain("storage");
    expect(manifest.side_panel?.default_path).toBe("sidepanel.html");
    expect(
      manifest.commands?.["open-huboffice-sidepanel"]?.suggested_key?.default,
    ).toBe("Alt+Shift+O");

    const pngSignature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    for (const size of ["16", "32", "48", "128"]) {
      const iconPath = manifest.icons?.[size];
      expect(iconPath).toBeTruthy();
      expect(manifest.action?.default_icon?.[size]).toBe(iconPath);
      const fullPath = resolve(publicDir, iconPath!);
      expect(existsSync(fullPath)).toBe(true);
      expect(Array.from(readFileSync(fullPath).subarray(0, 8))).toEqual(
        pngSignature,
      );
    }
  });

  it("ホーム画面にフィルタ入力・ツール一覧・ピン留めボタンが描画され、ホームヘッダーアイコンが house-solid-full であること", () => {
    const appSource = readFileSync(
      resolve(srcRoot, "huboffice-app.ts"),
      "utf-8",
    );
    expect(appSource).not.toContain("cubes-stacked-solid-full");
    expect(appSource).toMatch(
      /class="huboffice-shell__brand-icon"[\s\S]*?name="house-solid-full"/,
    );

    const htmlStr = flattenTemplate(
      renderHomeView({
        tools: TOOL_REGISTRY,
        filterQuery: "",
        pinnedToolIds: ["qr-generator"],
        onFilterChange: vi.fn(),
        onFilterClear: vi.fn(),
        onOpenTool: vi.fn(),
        onTogglePin: vi.fn(),
      }),
    );

    expect(htmlStr).toContain("with-clear");
    expect(htmlStr).toContain("西暦・和暦変換");
    expect(htmlStr).toContain("QRコード生成");
    expect(htmlStr).toContain("QRコード読取");
    expect(htmlStr).toContain("Excel表・Markdown相互変換");
    expect(htmlStr).toContain("テキスト編集");
    expect(htmlStr).toContain("ピン留め");
  });

  it("設定画面にカラーテーマ・Alt+Shift+O・HubOffice バージョン情報が表示されること", () => {
    const htmlStr = flattenTemplate(
      renderSettingsView({
        themeMode: "system",
        appVersion: "0.1.0",
        onChangeTheme: vi.fn(),
      }),
    );

    expect(htmlStr).toContain("<extension-settings-view");
    expect(htmlStr).toContain("theme-mode=system");
    expect(htmlStr).toContain('app-name="HubOffice"');
    expect(htmlStr).toContain("app-version=0.1.0");
    expect(htmlStr).toContain('shortcut-key="Alt+Shift+O"');

    const settingsEl = new ExtensionSettingsView();
    settingsEl.themeMode = "system";
    settingsEl.appName = "HubOffice";
    settingsEl.appVersion = "0.1.0";
    settingsEl.shortcutKey = "Alt+Shift+O";
    const innerHtml = flattenTemplate(settingsEl.render());
    expect(innerHtml).toContain("カラーテーマ");
    expect(innerHtml).toContain("Alt+Shift+O");
    expect(innerHtml).toContain("HubOffice");
    expect(innerHtml).toContain("v0.1.0");
  });

  it("西暦・和暦変換ツールが datepicker-input を利用し今日ボタンを持たず、変換結果の値が左揃えで整列すること", () => {
    const warekiSource = readFileSync(
      resolve(srcRoot, "tools/wareki-converter/wareki-converter-tool.ts"),
      "utf-8",
    );
    expect(warekiSource).toContain("<datepicker-input");
    expect(warekiSource).toContain("up-down-solid-full");
    expect(warekiSource).not.toContain("今日");

    const warekiScss = readFileSync(
      resolve(srcRoot, "tools/wareki-converter/wareki-converter-tool.scss"),
      "utf-8",
    );
    expect(warekiScss).toMatch(
      /\.wareki-tool__copy-row\s*\{[^}]*display:\s*grid/s,
    );
    expect(warekiScss).toMatch(
      /\.wareki-tool__copy-row\s*\{[^}]*grid-template-columns:/s,
    );
    expect(warekiScss).toMatch(
      /\.wareki-tool__copy-value\s*\{[^}]*text-align:\s*left/s,
    );
  });

  it("QRコード生成ツールが wa-textarea・wa-qr-code (M固定)・PNG保存と画像コピーを備えること", () => {
    const qrSource = readFileSync(
      resolve(srcRoot, "tools/qr-generator/qr-generator-tool.ts"),
      "utf-8",
    );
    expect(qrSource).toContain("<wa-textarea");
    expect(qrSource).toContain("<wa-qr-code");
    expect(qrSource).toContain("QR_ERROR_CORRECTION_LEVEL");
    expect(qrSource).toContain("ClipboardItem");
    expect(HubOfficeApp).toBeDefined();
  });

  it("Excel表・Markdown相互変換ツールが上段Excel(TSV)・下段Markdownの2つの wa-textarea、オプション切替、簡易テーブルプレビューを備えること", () => {
    const tableSource = readFileSync(
      resolve(srcRoot, "tools/table-converter/table-converter-tool.ts"),
      "utf-8",
    );
    const textareaCount = (tableSource.match(/<wa-textarea\b/g) ?? []).length;
    expect(textareaCount).toBe(2);
    const renderBody = tableSource.slice(
      tableSource.indexOf("override render("),
    );
    expect(renderBody.indexOf("renderTsvField()")).toBeGreaterThan(-1);
    expect(renderBody.indexOf("renderMarkdownField()")).toBeGreaterThan(
      renderBody.indexOf("renderTsvField()"),
    );
    expect(tableSource).toContain("<wa-switch");
    expect(tableSource).toContain("<table");
    expect(tableSource).toContain("up-down-solid-full");
    expect(tableSource).toContain(
      '<span class="table-tool__cell-text">${cell}</span>',
    );
    expect(tableSource).toContain('name="copy-solid-full"');
    expect(tableSource).toContain('name="wand-magic-sparkles-solid-full"');
    expect(tableSource).not.toContain("列幅を整形する");
    const headerMethod = tableSource.slice(
      tableSource.indexOf("renderFieldHeader("),
      tableSource.indexOf("renderClearAction("),
    );
    expect(headerMethod.indexOf("renderFormatAction(")).toBeGreaterThan(-1);
    expect(headerMethod.indexOf("copy-solid-full")).toBeGreaterThan(
      headerMethod.indexOf("renderFormatAction("),
    );
    expect(tableSource).not.toMatch(
      /<wa-icon[^>]*name="copy-solid-full"[^>]*><\/wa-icon>\s*コピー/,
    );
    expect(
      (tableSource.match(/@click=\$\{\(\) => this\.resetAll\(\)\}/g) ?? [])
        .length,
    ).toBe(1);
    expect(tableSource).not.toContain('aria-label="${label}をクリア"');
    const clearMethod = tableSource.slice(
      tableSource.indexOf("renderClearAction("),
      tableSource.indexOf("renderOptionsBar("),
    );
    expect(clearMethod).toContain('variant="danger"');
    expect(clearMethod).toContain('name="trash-solid-full"');
    expect(clearMethod).not.toMatch(
      /<wa-icon[^>]*name="trash-solid-full"[^>]*><\/wa-icon>\s*クリア/,
    );

    const tableScss = readFileSync(
      resolve(srcRoot, "tools/table-converter/table-converter-tool.scss"),
      "utf-8",
    );
    expect(tableScss).not.toMatch(
      /\.table-tool__th,\s*\.table-tool__td\s*\{[^}]*white-space:\s*pre-wrap/s,
    );
    expect(tableScss).toMatch(
      /\.table-tool__cell-text\s*\{[^}]*white-space:\s*pre-wrap/s,
    );

    const appSource = readFileSync(
      resolve(srcRoot, "huboffice-app.ts"),
      "utf-8",
    );
    expect(appSource).toContain("<table-converter-tool");
  });

  it("配布用 ZIP スクリプトが整備され huboffice-extension.zip 直下に manifest.json が格納されていること", () => {
    const extRoot = resolve(srcRoot, "..");
    const repoRoot = resolve(extRoot, "../..");

    const extPkg = JSON.parse(
      readFileSync(resolve(extRoot, "package.json"), "utf-8"),
    ) as { scripts?: Record<string, string> };
    expect(extPkg.scripts?.package).toContain(
      "dist-zip/huboffice-extension.zip",
    );

    const rootPkg = JSON.parse(
      readFileSync(resolve(repoRoot, "package.json"), "utf-8"),
    ) as { scripts?: Record<string, string> };
    expect(rootPkg.scripts?.["package:ext-huboffice"]).toBeTruthy();

    const zipPath = resolve(extRoot, "dist-zip/huboffice-extension.zip");
    expect(existsSync(zipPath)).toBe(true);
    const zipBuf = readFileSync(zipPath);
    expect(Array.from(zipBuf.subarray(0, 4))).toEqual([0x50, 0x4b, 0x03, 0x04]);
    expect(zipBuf.includes(Buffer.from("manifest.json"))).toBe(true);
    expect(zipBuf.includes(Buffer.from("dist/manifest.json"))).toBe(false);
    expect(zipBuf.includes(Buffer.from("dist\\manifest.json"))).toBe(false);
  });

  it("ダークモードでも QR コードの3隅（--corner-color）・本体・白余白が色反転しないよう不変トークンが定義・適用されていること", () => {
    const themeCss = readFileSync(
      resolve(srcRoot, "styles/theme.css"),
      "utf-8",
    );
    expect(themeCss).toMatch(/--huboffice-qr-bg:\s*white\b/);
    expect(themeCss).toMatch(/--huboffice-qr-fg:\s*black\b/);

    const qrScss = readFileSync(
      resolve(srcRoot, "tools/qr-generator/qr-generator-tool.scss"),
      "utf-8",
    );
    expect(qrScss).not.toContain("--wa-color-neutral-100");
    expect(qrScss).toMatch(
      /\.qr-tool__qr-frame\s*\{[^}]*background-color:\s*var\(--huboffice-qr-bg\)/s,
    );
    expect(qrScss).toMatch(
      /\.qr-tool__qr-frame\s*\{[^}]*color:\s*var\(--huboffice-qr-fg\)/s,
    );
    expect(qrScss).toMatch(
      /\.qr-tool__qr-code\s*\{[^}]*--corner-color:\s*var\(--huboffice-qr-fg\)/s,
    );
    expect(qrScss).toMatch(
      /\.qr-tool__qr-code\s*\{[^}]*color:\s*var\(--huboffice-qr-fg\)/s,
    );
    expect(qrScss).toMatch(
      /\.qr-tool__qr-code\s*\{[^}]*background-color:\s*var\(--huboffice-qr-bg\)/s,
    );

    const qrSource = readFileSync(
      resolve(srcRoot, "tools/qr-generator/qr-generator-tool.ts"),
      "utf-8",
    );
    expect(qrSource).toContain('class="qr-tool__qr-code"');
  });

  it(".huboffice-shell__body に scrollbar-gutter: stable がなく scrollbar-width: thin が指定されていること", () => {
    const appScss = readFileSync(
      resolve(srcRoot, "huboffice-app.scss"),
      "utf-8",
    );
    expect(appScss).not.toMatch(/scrollbar-gutter\s*:\s*stable/i);
    expect(appScss).toMatch(
      /\.huboffice-shell__body\s*\{[^}]*scrollbar-width:\s*thin\b/s,
    );
  });

  it("ブランドカラーが暖色（オレンジ系）でライト/ダーク両モードに定義され、旧インディゴ指定が残っていないこと", () => {
    const extRoot = resolve(srcRoot, "..");
    const htmlSource = readFileSync(
      resolve(extRoot, "sidepanel.html"),
      "utf-8",
    );
    expect(htmlSource).toContain('class="wa-brand-orange"');
    expect(htmlSource).not.toContain("wa-brand-indigo");

    const themeCss = readFileSync(
      resolve(srcRoot, "styles/theme.css"),
      "utf-8",
    );
    expect(themeCss).not.toContain("indigo");
    expect(themeCss).toMatch(
      /--wa-color-brand-fill-loud:\s*var\(--wa-color-orange-50\)/,
    );
    expect(themeCss).toMatch(
      /\.wa-dark[\s\S]*--wa-color-brand-on-quiet:\s*var\(--wa-color-orange-70\)/,
    );
    expect(themeCss).toMatch(
      /\.wa-dark[\s\S]*--wa-color-brand-border-loud:\s*var\(--wa-color-orange-60\)/,
    );
  });

  it("テキスト編集ツールが huboffice-app.ts に組み込まれていること", () => {
    const appSource = readFileSync(
      resolve(srcRoot, "huboffice-app.ts"),
      "utf-8",
    );
    expect(appSource).toContain("<text-editor-tool");
  });

  it("バレル @shared/components を使わずサブパスのみを参照し、webawesome.ts に未使用コンポーネントが含まれないこと", () => {
    const collectFiles = (dir: string): string[] => {
      const files: string[] = [];
      for (const entry of readdirSync(dir)) {
        const fullPath = resolve(dir, entry);
        if (statSync(fullPath).isDirectory()) {
          files.push(...collectFiles(fullPath));
        } else if (entry.endsWith(".ts") && !entry.endsWith(".test.ts")) {
          files.push(fullPath);
        }
      }
      return files;
    };

    for (const filePath of collectFiles(srcRoot)) {
      const source = readFileSync(filePath, "utf-8");
      expect(source).not.toMatch(/from\s+["']@shared\/components["']/);
      expect(source).not.toMatch(/import\s+["']@shared\/components["']/);
    }

    const webawesomeSource = readFileSync(
      resolve(srcRoot, "webawesome.ts"),
      "utf-8",
    );
    for (const unused of [
      "badge",
      "button-group",
      "divider",
      "popover",
      "tag",
    ]) {
      expect(webawesomeSource).not.toContain(`"${unused}"`);
      expect(webawesomeSource).not.toContain(`/${unused}.js`);
    }
  });

  it("ツール・設定画面・qr-code が動的インポート化され、sidepanel.html に theme-init.js と初期シェルが備わっていること", () => {
    const appSource = readFileSync(
      resolve(srcRoot, "huboffice-app.ts"),
      "utf-8",
    );
    expect(appSource).not.toMatch(/^\s*import\s+["']\.\/tools\//m);
    expect(appSource).toContain(
      'import("./tools/wareki-converter/wareki-converter-tool")',
    );
    expect(appSource).toContain(
      'import("./tools/qr-generator/qr-generator-tool")',
    );
    expect(appSource).toContain('import("./tools/qr-reader/qr-reader-tool")');
    expect(appSource).toContain(
      'import("./tools/table-converter/table-converter-tool")',
    );
    expect(appSource).toContain(
      'import("./tools/text-editor/text-editor-tool")',
    );

    const webawesomeSource = readFileSync(
      resolve(srcRoot, "webawesome.ts"),
      "utf-8",
    );
    expect(webawesomeSource).not.toContain("/qr-code.js");

    const qrSource = readFileSync(
      resolve(srcRoot, "tools/qr-generator/qr-generator-tool.ts"),
      "utf-8",
    );
    expect(qrSource).toContain(
      "@awesome.me/webawesome/dist/components/qr-code/qr-code.js",
    );

    const settingsSource = readFileSync(
      resolve(srcRoot, "components/settings-view.ts"),
      "utf-8",
    );
    expect(settingsSource).not.toMatch(
      /^\s*import\s+["']@shared\/components\/extension-settings["']/m,
    );
    expect(settingsSource).toContain(
      'import("@shared/components/extension-settings")',
    );

    const extRoot = resolve(srcRoot, "..");
    const htmlSource = readFileSync(
      resolve(extRoot, "sidepanel.html"),
      "utf-8",
    );
    expect(htmlSource).toContain('data-theme-key="huboffice_theme"');
    expect(htmlSource).toContain('<script src="/theme-init.js"></script>');
    expect(htmlSource).toContain("sidepanel-boot");
    expect(existsSync(resolve(extRoot, "public/theme-init.js"))).toBe(true);
  });

  it("QRコード読取ツールが huboffice-app.ts に組み込まれ、設定画面に読取ログ保持件数の設定があること", () => {
    const appSource = readFileSync(
      resolve(srcRoot, "huboffice-app.ts"),
      "utf-8",
    );
    expect(appSource).toContain("<qr-reader-tool");

    const settingsHtml = flattenTemplate(
      renderSettingsView({
        themeMode: "system",
        appVersion: "0.1.0",
        qrLogMaxCount: 25,
        onChangeTheme: vi.fn(),
        onChangeQrLogMaxCount: vi.fn(),
      }),
    );
    expect(settingsHtml).toContain("setting-qr-log-max-count");
    expect(settingsHtml).toContain("QRコード読取ログ");
  });
});
