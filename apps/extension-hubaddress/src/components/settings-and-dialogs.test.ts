import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { resolve } from "path";
import { flattenTemplate } from "@shared/utils";
import { renderSettingsView } from "./settings-view";
import { ExtensionSettingsView } from "@shared/components/extension-settings";
import {
  createOrganizationFormState,
  createOtherFormState,
  createStaffFormState,
  renderEditorDialogs,
} from "./editor-dialogs";

/**
 * テスト仕様: 設定ビュー・編集ダイアログの UI / SCSS 規約検証 (settings-and-dialogs.test.ts)
 *
 * - 仕様1: settings-view.scss および editor-dialogs.scss にカラー直値・!important・@extend が含まれないこと
 * - 仕様2: settings-view.ts および editor-dialogs.ts 内の wa-tooltip に trigger="hover" が明示指定されていること
 * - 仕様3: manifest.json にショートカットコマンド (Alt+Shift+H) が定義され、設定ビューにも案内が含まれること
 * - 仕様4: 設定ビューのカラーテーマボタンがアイコンのみ＋ホバーツールチップ（ライト・ダーク・システム）で構成されていること
 * - 仕様5: renderSettingsView / renderEditorDialogs 関数がエクスポートされていること
 * - 仕様6: settings-view.ts / editor-dialogs.ts 内で Web Awesome 非推奨の size 属性値（small / medium / large）が使われていないこと
 * - 仕様7: 設定画面のショートカット説明で英単語・設定 URL に折り返し防止が設定されていること
 * - 仕様8: データ管理セクションに冗長な文字コード自動判別・インポート説明文が含まれないこと
 * - 仕様9: 組織追加・編集ダイアログで「場所（建物・施設など）」が「その他（階・部屋など）」より先に配置されていること
 * - 仕様10: 設定画面に「アプリ情報」セクションがあり、HubAddress のバージョン表記が表示されること
 * - 仕様11: package.json と public/manifest.json の version が一致していること
 * - 仕様12: 設定画面に「その他」件数タグとその他 CSV インポート/エクスポートボタンが含まれ、編集ダイアログでその他フォーム（会社名 * 等）を描画できること
 */
describe("Settings View & Editor Dialogs Compliance Tests", () => {
  const srcRoot = resolve(__dirname, "..");
  const scssFiles = [
    resolve(__dirname, "settings-view.scss"),
    resolve(__dirname, "editor-dialogs.scss"),
  ];
  const templateFiles = [
    resolve(__dirname, "settings-view.ts"),
    resolve(__dirname, "editor-dialogs.ts"),
  ];

  it("SCSS ファイルにカラー直値・!important・@extend が含まれないこと", () => {
    for (const filePath of scssFiles) {
      const scss = readFileSync(filePath, "utf-8");
      expect(scss).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(scss).not.toMatch(/\brgba?\(/i);
      expect(scss).not.toMatch(/!important/i);
      expect(scss).not.toMatch(/@extend\b/);
    }
  });

  it("テンプレート内の wa-tooltip に trigger='hover' が明示指定されていること", () => {
    for (const filePath of templateFiles) {
      const content = readFileSync(filePath, "utf-8");
      const matches = content.match(/<wa-tooltip\b[^>]*>/g) ?? [];
      for (const tag of matches) {
        expect(tag).toContain('trigger="hover"');
      }
    }
  });

  it("manifest.json にショートカットコマンドが定義され、設定画面にもショートカット案内が含まれること", () => {
    const manifestRaw = readFileSync(
      resolve(srcRoot, "../public/manifest.json"),
      "utf-8",
    );
    const manifest = JSON.parse(manifestRaw) as {
      commands?: Record<string, { suggested_key?: { default?: string } }>;
    };
    expect(
      manifest.commands?.["open-hubaddress-sidepanel"]?.suggested_key?.default,
    ).toBe("Alt+Shift+H");

    const settingsSource = readFileSync(
      resolve(__dirname, "settings-view.ts"),
      "utf-8",
    );
    expect(settingsSource).toContain("Alt+Shift+H");
  });

  it("設定ビューのテーマ切替がアイコンボタン＋ホバーツールチップで構成されていること", () => {
    const rendered = flattenTemplate(
      renderSettingsView({
        staffCount: 1,
        organizationCount: 1,
        otherCount: 0,
        themeMode: "system",
        onChangeTheme: () => {},
        onRequestImport: () => {},
        onExportStaffCsv: () => {},
        onExportOrgCsv: () => {},
        onExportOtherCsv: () => {},
        onExportJson: () => {},
        onRequestClearAll: () => {},
      }),
    );
    expect(rendered).toContain("<extension-settings-view");
    expect(rendered).toContain("theme-mode=system");

    const settingsEl = new ExtensionSettingsView();
    settingsEl.themeMode = "system";
    const innerHtml = flattenTemplate(settingsEl.render());
    expect(innerHtml).toContain("<wa-button-group");
    expect(innerHtml).toContain("sun-solid-full");
    expect(innerHtml).toContain("moon-solid-full");
    expect(innerHtml).toContain("display-solid-full");
    expect(innerHtml).toMatch(/for="?theme-btn-light"?\s+trigger="hover"/);
    expect(innerHtml).toMatch(/for="?theme-btn-dark"?\s+trigger="hover"/);
    expect(innerHtml).toMatch(/for="?theme-btn-system"?\s+trigger="hover"/);
  });

  it("renderSettingsView と renderEditorDialogs が定義されていること", () => {
    expect(renderSettingsView).toBeTypeOf("function");
    expect(renderEditorDialogs).toBeTypeOf("function");
  });

  it("職員編集ダイアログにフリガナ入力欄が含まれ、createStaffFormState で初期値を受け継ぐこと", () => {
    const form = createStaffFormState({
      id: 1,
      staffId: "0010001",
      name: "田中 太郎",
      furigana: "たなか たろう",
      department: "総務課",
      title: "課長",
      emails: [],
    });
    expect(form.furigana).toBe("たなか たろう");

    const rendered = flattenTemplate(
      renderEditorDialogs({
        staffForm: form,
        orgForm: null,
        otherForm: null,
        deleteTarget: null,
        pendingImport: null,
        isClearAllConfirmOpen: false,
        onUpdateStaffForm: () => {},
        onSaveStaffForm: () => {},
        onCloseStaffForm: () => {},
        onUpdateOrgForm: () => {},
        onSaveOrgForm: () => {},
        onCloseOrgForm: () => {},
        onUpdateOtherForm: () => {},
        onSaveOtherForm: () => {},
        onCloseOtherForm: () => {},
        onConfirmDelete: () => {},
        onCancelDelete: () => {},
        onConfirmImport: () => {},
        onCancelImport: () => {},
        onConfirmClearAll: () => {},
        onCancelClearAll: () => {},
      }),
    );
    expect(rendered).toContain('label="フリガナ"');
  });

  it("テンプレート内で Web Awesome 非推奨の size='small' / 'medium' / 'large' が使われていないこと", () => {
    for (const filePath of templateFiles) {
      const content = readFileSync(filePath, "utf-8");
      expect(content).not.toMatch(/size\s*=\s*["'](?:small|medium|large)["']/);
    }
  });

  it("設定画面のショートカット説明で英文や設定 URL が途中改行されないよう定義されていること", () => {
    const settingsScss = readFileSync(
      resolve(
        __dirname,
        "../../../../packages/components/src/extension-settings/extension-settings-view.scss",
      ),
      "utf-8",
    );
    expect(settingsScss).toMatch(
      /&__shortcut-code\s*\{[^}]*white-space:\s*nowrap/s,
    );
    expect(settingsScss).toMatch(/&__nowrap\s*\{[^}]*white-space:\s*nowrap/s);
    expect(settingsScss).toMatch(
      /&__shortcut-url\s*\{[^}]*white-space:\s*nowrap/s,
    );

    const rendered = flattenTemplate(
      renderSettingsView({
        staffCount: 0,
        organizationCount: 0,
        otherCount: 0,
        themeMode: "system",
        onChangeTheme: () => {},
        onRequestImport: () => {},
        onExportStaffCsv: () => {},
        onExportOrgCsv: () => {},
        onExportOtherCsv: () => {},
        onExportJson: () => {},
        onRequestClearAll: () => {},
      }),
    );
    expect(rendered).toContain('app-name="HubAddress"');
    expect(rendered).toContain('shortcut-key="Alt+Shift+H"');

    const settingsEl = new ExtensionSettingsView();
    settingsEl.appName = "HubAddress";
    settingsEl.shortcutKey = "Alt+Shift+H";
    settingsEl.shortcutMode = "full";
    const innerHtml = flattenTemplate(settingsEl.render());
    expect(innerHtml).toContain(
      'class="extension-settings__nowrap">HubAddress<',
    );
    expect(innerHtml).toMatch(
      /class="extension-settings__shortcut-url"\s*>chrome:\/\/extensions\/shortcuts\s*<\/code\s*>/,
    );
    expect(innerHtml).toMatch(
      /class="extension-settings__shortcut-url"\s*>edge:\/\/extensions\/shortcuts\s*<\/code\s*>/,
    );
  });

  it("データ管理セクションに冗長な文字コード自動判別・インポート説明文が含まれないこと", () => {
    const rendered = flattenTemplate(
      renderSettingsView({
        staffCount: 0,
        organizationCount: 0,
        otherCount: 0,
        themeMode: "system",
        onChangeTheme: () => {},
        onRequestImport: () => {},
        onExportStaffCsv: () => {},
        onExportOrgCsv: () => {},
        onExportOtherCsv: () => {},
        onExportJson: () => {},
        onRequestClearAll: () => {},
      }),
    );
    expect(rendered).not.toContain("UTF-8 / Shift_JIS 自動判別");
    expect(rendered).not.toContain("確認後に全件洗い替え");
    expect(rendered).toContain("データ管理（CSV / JSON）");
    expect(rendered).toContain("職員 CSV をインポート");
    expect(rendered).toContain("組織 CSV をインポート");
    expect(rendered).toContain("一括 JSON をインポート");
  });

  it("組織編集ダイアログで「場所（建物・施設など）」が「その他（階・部屋など）」より先に配置されていること", () => {
    const form = createOrganizationFormState({
      id: 1,
      department: "総務部 総務課",
      location: "本庁舎",
      extra: "3階 3F-A",
      title: "課長席",
      extensionNumber: "2101",
      phoneNumber: "03-1234-2101",
      faxNumber: "03-1234-2109",
      notes: "代表窓口",
    });

    const rendered = flattenTemplate(
      renderEditorDialogs({
        staffForm: null,
        orgForm: form,
        otherForm: null,
        deleteTarget: null,
        pendingImport: null,
        isClearAllConfirmOpen: false,
        onUpdateStaffForm: () => {},
        onSaveStaffForm: () => {},
        onCloseStaffForm: () => {},
        onUpdateOrgForm: () => {},
        onSaveOrgForm: () => {},
        onCloseOrgForm: () => {},
        onUpdateOtherForm: () => {},
        onSaveOtherForm: () => {},
        onCloseOtherForm: () => {},
        onConfirmDelete: () => {},
        onCancelDelete: () => {},
        onConfirmImport: () => {},
        onCancelImport: () => {},
        onConfirmClearAll: () => {},
        onCancelClearAll: () => {},
      }),
    );

    const locationIdx = rendered.indexOf('label="場所（建物・施設など）"');
    const extraIdx = rendered.indexOf('label="その他（階・部屋など）"');
    expect(locationIdx).toBeGreaterThan(-1);
    expect(extraIdx).toBeGreaterThan(locationIdx);
  });

  it("設定画面にアプリ情報セクションがあり、HubAddress のバージョン表記が表示されること", () => {
    const rendered = flattenTemplate(
      renderSettingsView({
        staffCount: 0,
        organizationCount: 0,
        otherCount: 0,
        themeMode: "system",
        appVersion: "1.2.3",
        onChangeTheme: () => {},
        onRequestImport: () => {},
        onExportStaffCsv: () => {},
        onExportOrgCsv: () => {},
        onExportOtherCsv: () => {},
        onExportJson: () => {},
        onRequestClearAll: () => {},
      }),
    );
    expect(rendered).toContain('app-name="HubAddress"');
    expect(rendered).toContain("app-version=1.2.3");

    const settingsEl = new ExtensionSettingsView();
    settingsEl.appName = "HubAddress";
    settingsEl.appVersion = "1.2.3";
    const innerHtml = flattenTemplate(settingsEl.render());
    expect(innerHtml).toContain("アプリ情報");
    expect(innerHtml).toContain("HubAddress");
    expect(innerHtml).toContain("v1.2.3");
  });

  it("package.json と public/manifest.json の version が一致していること", () => {
    const pkgRaw = readFileSync(resolve(srcRoot, "../package.json"), "utf-8");
    const manifestRaw = readFileSync(
      resolve(srcRoot, "../public/manifest.json"),
      "utf-8",
    );
    const pkg = JSON.parse(pkgRaw) as { version: string };
    const manifest = JSON.parse(manifestRaw) as { version: string };
    expect(manifest.version).toBe(pkg.version);
  });

  it("設定画面にその他件数とその他CSV入出力があり、その他編集ダイアログに全入力項目が描画されること", () => {
    const settingsHtml = flattenTemplate(
      renderSettingsView({
        staffCount: 1,
        organizationCount: 2,
        otherCount: 3,
        themeMode: "system",
        onChangeTheme: () => {},
        onRequestImport: () => {},
        onExportStaffCsv: () => {},
        onExportOrgCsv: () => {},
        onExportOtherCsv: () => {},
        onExportJson: () => {},
        onRequestClearAll: () => {},
      }),
    );
    expect(settingsHtml).toContain("その他: 3 件");
    expect(settingsHtml).toContain("その他 CSV をインポート");
    expect(settingsHtml).toContain("その他 CSV をエクスポート");

    const otherForm = createOtherFormState({
      id: 1,
      companyName: "株式会社パートナー",
      contactName: "高橋 健一",
      department: "システム部",
      title: "マネージャ",
      phoneNumber: "03-1234-9999",
      faxNumber: "03-1234-9998",
      emails: ["takahashi@partner.example.com"],
    });
    expect(otherForm.companyName).toBe("株式会社パートナー");
    expect(otherForm.emailsText).toBe("takahashi@partner.example.com");

    const dialogHtml = flattenTemplate(
      renderEditorDialogs({
        staffForm: null,
        orgForm: null,
        otherForm,
        deleteTarget: null,
        pendingImport: null,
        isClearAllConfirmOpen: false,
        onUpdateStaffForm: () => {},
        onSaveStaffForm: () => {},
        onCloseStaffForm: () => {},
        onUpdateOrgForm: () => {},
        onSaveOrgForm: () => {},
        onCloseOrgForm: () => {},
        onUpdateOtherForm: () => {},
        onSaveOtherForm: () => {},
        onCloseOtherForm: () => {},
        onConfirmDelete: () => {},
        onCancelDelete: () => {},
        onConfirmImport: () => {},
        onCancelImport: () => {},
        onConfirmClearAll: () => {},
        onCancelClearAll: () => {},
      }),
    );
    expect(dialogHtml).toContain("その他情報を編集");
    expect(dialogHtml).toContain('label="会社名 *"');
    expect(dialogHtml).toContain('label="担当者名 *"');
    expect(dialogHtml).toContain('label="所属"');
    expect(dialogHtml).toContain('label="役職"');
    expect(dialogHtml).toContain('label="電話番号"');
    expect(dialogHtml).toContain('label="FAX番号"');
    expect(dialogHtml).toContain(
      'label="メールアドレス（カンマ区切りで複数入力可）"',
    );
  });
});
