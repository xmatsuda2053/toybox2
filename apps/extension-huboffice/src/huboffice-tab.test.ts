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
 * テスト仕様: HubOffice 独自タブ シェル UI・大画面レイアウト・マニフェスト検証 (huboffice-tab.test.ts)
 *
 * - 仕様1: 全 SCSS ファイルにカラー直値（Hex / RGB / RGBA）・!important・@extend が含まれないこと
 * - 仕様2: テンプレート内の全 wa-tooltip に trigger="hover" が明示指定され、非推奨サイズ属性がないこと
 * - 仕様3: huboffice.html と src/huboffice.ts が存在し、bootstrap-webawesome 先行読み込みと ResizeObserver ガード登録・解除を行い、sidepanel 接続を使わないこと
 * - 仕様4: manifest.json から sidePanel 権限・side_panel 宣言が除去され、open-huboffice-tab (Alt+Shift+O)・storage・contextMenus・PNG アイコンが設定されていること
 * - 仕様5: 設定は画面切り替えではなく wa-drawer として開閉され、未開時は描画せず FOUC ガードと遅延インポートが備わっていること
 * - 仕様6: シェル（huboffice-app.scss）・ホーム画面（home-view.scss）が大画面向けにレスポンシブ拡張（中央コンテナ幅制限・ツール一覧マルチカラムグリッド）されていること
 * - 仕様7: 既存 5 ツールすべてに :host の container-type: inline-size と @container による大画面向けレスポンシブレイアウトが適用されていること
 * - 仕様8: バレル @shared/components を使用せず、webawesome.ts に未使用コンポーネントが含まれず、ツール・設定画面・qr-code の動的インポートが維持されていること
 * - 仕様9: ダークモードでも QR コードの色反転しない不変トークン、設定画面のログ保持件数設定、配布用 ZIP 構造が維持されていること
 * - 仕様10: ヘッダタイトルの text-box: trim-both cap alphabetic 適用と、左右アイコンボタン（戻る・設定）の他拡張機能統一サイズ（size="s"）が維持されていること (#790)
 * - 仕様11: 処理結果通知が独自実装・wa-callout ではなく Web Awesome の wa-toast（placement="bottom-end"・種別/アイコン/2200ms指定）に統一されていること (#748)
 */
describe("HubOffice Standalone Tab Shell & Responsive Layout Tests", () => {
  const srcRoot = resolve(__dirname);
  const extRoot = resolve(srcRoot, "..");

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

  it("huboffice.html と src/huboffice.ts が整備され、ResizeObserver ガードのみ利用して sidepanel 接続を持たないこと", () => {
    const htmlPath = resolve(extRoot, "huboffice.html");
    const entryPath = resolve(srcRoot, "huboffice.ts");
    expect(existsSync(htmlPath)).toBe(true);
    expect(existsSync(entryPath)).toBe(true);

    const htmlSource = readFileSync(htmlPath, "utf-8");
    expect(htmlSource).toContain('class="wa-brand-orange"');
    expect(htmlSource).toContain('data-theme-key="huboffice_theme"');
    expect(htmlSource).toContain('<script src="/theme-init.js"></script>');
    expect(htmlSource).toContain('src="/src/huboffice.ts"');
    expect(htmlSource).not.toContain("sidepanel-boot");

    const entrySource = readFileSync(entryPath, "utf-8");
    const bootstrapIdx = entrySource.indexOf('import "./bootstrap-webawesome"');
    const appIdx = entrySource.indexOf('import "./huboffice-app"');
    expect(bootstrapIdx).toBeGreaterThan(-1);
    expect(appIdx).toBeGreaterThan(bootstrapIdx);
    expect(entrySource).toContain("installResizeObserverErrorGuard");
    expect(entrySource).toContain("removeResizeObserverGuard()");
    expect(entrySource).not.toContain("sidepanel-connection");
  });

  it("manifest.json が独自タブ仕様（sidePanel 廃止・open-huboffice-tab・Alt+Shift+O・icons）であること", () => {
    const publicDir = resolve(extRoot, "public");
    const manifest = JSON.parse(
      readFileSync(resolve(publicDir, "manifest.json"), "utf-8"),
    ) as {
      name?: string;
      description?: string;
      permissions?: string[];
      side_panel?: unknown;
      commands?: Record<string, { suggested_key?: { default?: string } }>;
      icons?: Record<string, string>;
      action?: { default_icon?: Record<string, string> };
    };

    expect(manifest.name).toBe("HubOffice");
    expect(manifest.description).not.toContain("サイドパネル");
    expect(manifest.permissions).not.toContain("sidePanel");
    expect(manifest.permissions).toContain("storage");
    expect(manifest.permissions).toContain("contextMenus");
    expect(manifest.side_panel).toBeUndefined();
    expect(
      manifest.commands?.["open-huboffice-tab"]?.suggested_key?.default,
    ).toBe("Alt+Shift+O");
    expect(manifest.commands?.["open-huboffice-sidepanel"]).toBeUndefined();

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

  it("設定は wa-drawer で開閉し、サイドパネル案内を非表示にしつつ遅延ロードと FOUC ガードを備えること", () => {
    const htmlStr = flattenTemplate(
      renderSettingsView({
        themeMode: "system",
        appVersion: "1.2.0",
        onChangeTheme: vi.fn(),
      }),
    );

    expect(htmlStr).toContain("<extension-settings-view");
    expect(htmlStr).not.toContain("shortcut-key=");
    expect(htmlStr).not.toContain("shortcut-mode=");

    const settingsEl = new ExtensionSettingsView();
    settingsEl.themeMode = "system";
    settingsEl.appName = "HubOffice";
    settingsEl.appVersion = "1.2.0";
    const innerHtml = flattenTemplate(settingsEl.render());
    expect(innerHtml).toContain("カラーテーマ");
    expect(innerHtml).toContain("HubOffice");
    expect(innerHtml).toContain("v1.2.0");
    expect(innerHtml).not.toContain("サイドパネル");

    const settingsSource = readFileSync(
      resolve(srcRoot, "components/settings-view.ts"),
      "utf-8",
    );
    expect(settingsSource).toContain(
      "@awesome.me/webawesome/dist/components/drawer/drawer.js",
    );
    expect(settingsSource).toContain("@shared/components/extension-settings");

    const app = new HubOfficeApp();
    const closedHtml = flattenTemplate(app.render());
    expect(closedHtml).not.toContain("<wa-drawer");

    app.controller.openSettings();
    const openedHtml = flattenTemplate(app.render());
    expect(openedHtml).toContain("<wa-drawer");
    expect(openedHtml).toContain('placement="end"');
    expect(openedHtml).toContain("light-dismiss");
    expect(openedHtml).toContain("<extension-settings-view");
    expect(openedHtml).toContain("home-view");
  });

  it("シェルとホーム画面が大画面向けにレスポンシブ拡張（中央コンテナ・マルチカラムグリッド）されていること", () => {
    const appSource = readFileSync(
      resolve(srcRoot, "huboffice-app.ts"),
      "utf-8",
    );
    expect(appSource).toContain("huboffice-shell__content");
    expect(appSource).toContain("huboffice-shell__settings-drawer");
    expect(appSource).toContain("huboffice-shell__bar--with-search");
    expect(appSource).toContain("huboffice-shell__search");

    const appScss = readFileSync(
      resolve(srcRoot, "huboffice-app.scss"),
      "utf-8",
    );
    expect(appScss).not.toMatch(/scrollbar-gutter\s*:\s*stable/i);
    expect(appScss).toMatch(
      /\.huboffice-shell__body\s*\{[^}]*scrollbar-width:\s*thin\b/s,
    );
    expect(appScss).toMatch(/\.huboffice-shell__content\s*\{[^}]*max-width:/s);
    expect(appScss).toContain("wa-drawer:not(:defined)");
    expect(appScss).toContain("extension-settings-view:not(:defined)");
    expect(appScss).toMatch(
      /\.huboffice-shell__settings-drawer\s*\{[^}]*--size:/s,
    );
    expect(appScss).toMatch(
      /\.huboffice-shell__bar-btn:hover::part\(button\)\s*\{[^}]*border-color:\s*var\(--wa-color-brand-border-normal\)/s,
    );
    expect(appScss).toMatch(
      /\.huboffice-shell__bar--with-search\s*\{[^}]*display:\s*grid/s,
    );

    const homeScss = readFileSync(
      resolve(srcRoot, "components/home-view.scss"),
      "utf-8",
    );
    expect(homeScss).toMatch(/\.home-view__list\s*\{[^}]*display:\s*grid/s);
    expect(homeScss).toMatch(
      /\.home-view__list\s*\{[^}]*grid-template-columns:\s*repeat\(auto-fill,\s*minmax\(/s,
    );
    expect(homeScss).toMatch(
      /\.home-view__tool-name\s*\{[^}]*text-overflow:\s*ellipsis[^}]*white-space:\s*nowrap/s,
    );
    expect(homeScss).not.toContain("home-view__filter");

    const homeHtml = flattenTemplate(
      renderHomeView({
        tools: TOOL_REGISTRY,
        pinnedToolIds: ["qr-generator"],
        onOpenTool: vi.fn(),
        onTogglePin: vi.fn(),
      }),
    );
    expect(homeHtml).toContain("<wa-card");
    expect(homeHtml).toContain("with-header");
    expect(homeHtml).toContain("with-footer");
    expect(homeHtml).toContain("id=home-open-btn-wareki-converter");
    expect(homeHtml).toContain("aria-label=西暦・和暦変換を開く");
    expect(homeHtml).toContain("西暦・和暦変換");
    expect(homeHtml).toContain("テキスト編集");
    expect(homeHtml).not.toContain("home-view__filter");

    const app = new HubOfficeApp();
    const appHtml = flattenTemplate(app.render());
    expect(appHtml).toContain('class="huboffice-shell__leading"');
    expect(appHtml).toContain('class="huboffice-shell__app-icon"');
    expect(appHtml).toContain('src="icons/icon-48.png"');
    expect(appHtml).toContain(">HubOffice<");
    expect(appHtml).toContain('class="huboffice-shell__search"');
    expect(appHtml).toContain('placeholder="ツール名・説明で絞り込み..."');

    app.controller.activeView = "wareki-converter";
    const toolHtml = flattenTemplate(app.render());
    expect(toolHtml).toContain('class="huboffice-shell__leading"');
    expect(toolHtml).toContain('name="arrow-left-solid-full"');
    expect(toolHtml).not.toContain('name="house-solid-full"');
    expect(toolHtml).toContain(">西暦・和暦変換<");

    const webawesomeSource = readFileSync(
      resolve(srcRoot, "webawesome.ts"),
      "utf-8",
    );
    expect(webawesomeSource).toContain("arrow-left-solid-full");
    expect(webawesomeSource).toContain("components/card/card.js");
  });

  it("既存 5 ツールすべてに container-type: inline-size と @container 大画面レイアウトが定義されていること", () => {
    const toolScssPaths = [
      resolve(srcRoot, "tools/wareki-converter/wareki-converter-tool.scss"),
      resolve(srcRoot, "tools/qr-generator/qr-generator-tool.scss"),
      resolve(srcRoot, "tools/qr-reader/qr-reader-tool.scss"),
      resolve(srcRoot, "tools/table-converter/table-converter-tool.scss"),
      resolve(srcRoot, "tools/text-editor/text-editor-tool.scss"),
    ];

    for (const scssPath of toolScssPaths) {
      const scss = readFileSync(scssPath, "utf-8");
      expect(
        scss,
        `${scssPath} should set container-type: inline-size`,
      ).toMatch(/:host\s*\{[^}]*container-type:\s*inline-size/s);
      expect(scss, `${scssPath} should define @container rule`).toMatch(
        /@container\s*\(/,
      );
      expect(scss, `${scssPath} should define grid-template-columns`).toContain(
        "grid-template-columns",
      );
    }

    const qrGenSource = readFileSync(
      resolve(srcRoot, "tools/qr-generator/qr-generator-tool.ts"),
      "utf-8",
    );
    expect(qrGenSource).toContain("qr-tool__output-column");

    const tableScss = readFileSync(
      resolve(srcRoot, "tools/table-converter/table-converter-tool.scss"),
      "utf-8",
    );
    expect(tableScss).toMatch(/\.table-tool__options\s*\{[^}]*grid-column:/s);

    const qrReaderScss = readFileSync(
      resolve(srcRoot, "tools/qr-reader/qr-reader-tool.scss"),
      "utf-8",
    );
    expect(qrReaderScss).toContain("grid-column: 1 / -1");

    expect(HubOfficeApp).toBeDefined();
  });

  it("バレル @shared/components 不使用とツール・設定・qr-code の動的インポートが維持されていること", () => {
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
    for (const unused of [
      "badge",
      "button-group",
      "divider",
      "popover",
      "tag",
      "/qr-code.js",
    ]) {
      expect(webawesomeSource).not.toContain(`"${unused}"`);
      expect(webawesomeSource).not.toContain(unused);
    }
  });

  it("QRコード色反転防止トークン・ログ保持件数設定・配布用 ZIP 構造が維持されていること", () => {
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
    expect(qrScss).toMatch(
      /\.qr-tool__qr-code\s*\{[^}]*--corner-color:\s*var\(--huboffice-qr-fg\)/s,
    );

    const settingsHtml = flattenTemplate(
      renderSettingsView({
        themeMode: "system",
        appVersion: "1.2.0",
        qrLogMaxCount: 25,
        onChangeTheme: vi.fn(),
        onChangeQrLogMaxCount: vi.fn(),
      }),
    );
    expect(settingsHtml).toContain("setting-qr-log-max-count");
    expect(settingsHtml).toContain("QRコード読取ログ");

    const zipPath = resolve(extRoot, "dist-zip/huboffice-extension.zip");
    expect(existsSync(zipPath)).toBe(true);
    const zipBuf = readFileSync(zipPath);
    expect(Array.from(zipBuf.subarray(0, 4))).toEqual([0x50, 0x4b, 0x03, 0x04]);
    expect(zipBuf.includes(Buffer.from("manifest.json"))).toBe(true);
    expect(zipBuf.includes(Buffer.from("dist/manifest.json"))).toBe(false);
    expect(zipBuf.includes(Buffer.from("dist\\manifest.json"))).toBe(false);
  });

  it("ヘッダタイトルの縦位置トリミングと左右ボタンの他拡張機能統一サイズ（size='s'）が適用されていること", () => {
    const appScss = readFileSync(
      resolve(srcRoot, "huboffice-app.scss"),
      "utf-8",
    );
    expect(appScss).toMatch(
      /\.huboffice-shell__title\s*\{[^}]*text-box:\s*trim-both\s+cap\s+alphabetic\b/s,
    );
    expect(appScss).not.toMatch(
      /\.huboffice-shell__leading\s*\{[^}]*(?:width|height):\s*(?:28|32)px/s,
    );
    expect(appScss).not.toMatch(
      /\.huboffice-shell__bar-btn\s*\{[^}]*(?:width|height):\s*(?:28|32)px/s,
    );
    expect(appScss).not.toMatch(/\.huboffice-shell__bar-btn::part\(button\)/);

    const app = new HubOfficeApp();
    const homeHtml = flattenTemplate(app.render());
    const settingsBtnTag =
      homeHtml.match(/<wa-button[^>]*id="huboffice-settings-btn"[^>]*>/)?.[0] ??
      "";
    expect(settingsBtnTag).toContain('size="s"');
    expect(settingsBtnTag).toContain("huboffice-shell__bar-btn");

    app.controller.activeView = "wareki-converter";
    const toolHtml = flattenTemplate(app.render());
    const homeBtnTag =
      toolHtml.match(/<wa-button[^>]*id="huboffice-home-btn"[^>]*>/)?.[0] ?? "";
    expect(homeBtnTag).toContain('size="s"');
    expect(homeBtnTag).toContain("huboffice-shell__bar-btn");
  });

  it("処理結果通知が wa-toast（placement='bottom-end'・種別/アイコン/2200ms）に統一され独自実装が廃止されていること", () => {
    const app = new HubOfficeApp();
    const htmlStr = flattenTemplate(app.render());
    expect(htmlStr).toContain('<wa-toast placement="bottom-end"></wa-toast>');
    expect(htmlStr).not.toContain("huboffice-shell__toast");
    expect(htmlStr).not.toContain("<wa-callout");

    const create = vi.fn();
    Object.defineProperty(app, "renderRoot", {
      value: {
        querySelector: vi.fn((selector: string) =>
          selector === "wa-toast" ? { create } : null,
        ),
      },
      configurable: true,
    });

    app.controller.showToast("変換しました", "success");
    expect(create).toHaveBeenCalledWith("変換しました", {
      variant: "success",
      duration: 2200,
      size: "m",
      icon: "circle-check-solid-full",
    });

    const webawesomeSource = readFileSync(
      resolve(srcRoot, "webawesome.ts"),
      "utf-8",
    );
    expect(webawesomeSource).toContain(
      "@awesome.me/webawesome/dist/components/toast/toast.js",
    );
    expect(webawesomeSource).toContain('"toast"');

    const appSource = readFileSync(
      resolve(srcRoot, "huboffice-app.ts"),
      "utf-8",
    );
    expect(appSource).toContain("e.detail.variant");
    expect(appSource).not.toContain("huboffice-shell__toast");

    const appScss = readFileSync(
      resolve(srcRoot, "huboffice-app.scss"),
      "utf-8",
    );
    expect(appScss).not.toContain("extension-shell-toast");
    expect(appScss).not.toContain("huboffice-shell__toast");
  });

  it("text-editor 表示時のみシェルコンテナが画面高さいっぱいに伸長するクラス(.huboffice-shell__content--fill)が付与されること", () => {
    const app = new HubOfficeApp();
    expect(flattenTemplate(app.render())).not.toContain(
      "huboffice-shell__content--fill",
    );

    app.controller.activeView = "wareki-converter";
    expect(flattenTemplate(app.render())).not.toContain(
      "huboffice-shell__content--fill",
    );

    app.controller.activeView = "text-editor";
    expect(flattenTemplate(app.render())).toContain(
      "huboffice-shell__content--fill",
    );

    const appScss = readFileSync(
      resolve(srcRoot, "huboffice-app.scss"),
      "utf-8",
    );
    expect(appScss).toMatch(
      /\.huboffice-shell__content--fill\s*\{[^}]*display:\s*flex[^}]*flex:\s*1/s,
    );
  });
});
