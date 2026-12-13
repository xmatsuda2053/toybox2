import { html, type TemplateResult } from "lit";
import type { ExtensionThemeChangeEventDetail } from "@shared/components/extension-settings";
import type { ThemeMode } from "../models/directory.model";
import type { ImportKind } from "../utils/import-preview.utils";

let settingsViewLoadPromise: Promise<void> | undefined;

/**
 * 設定画面の共通カスタム要素を遅延ロードする
 */
export function ensureSettingsViewLoaded(): Promise<void> {
  settingsViewLoadPromise ??=
    import("@shared/components/extension-settings").then(() => undefined);
  return settingsViewLoadPromise;
}

export interface SettingsViewProps {
  staffCount: number;
  organizationCount: number;
  otherCount: number;
  themeMode: ThemeMode;
  appVersion?: string;
  onChangeTheme: (mode: ThemeMode) => void;
  onRequestImport: (kind: ImportKind) => void;
  onExportStaffCsv: () => void;
  onExportOrgCsv: () => void;
  onExportOtherCsv: () => void;
  onExportJson: () => void;
  onRequestClearAll: () => void;
}

const DEFAULT_APP_VERSION =
  typeof __APP_VERSION__ !== "undefined" ? __APP_VERSION__ : "0.0.0";

function renderImportButtons(
  onRequestImport: (kind: ImportKind) => void,
): TemplateResult {
  return html`
    <div class="settings-view__btn-grid">
      <wa-button
        size="s"
        variant="neutral"
        appearance="outlined"
        @click=${() => onRequestImport("staff-csv")}
      >
        <wa-icon slot="start" name="upload-solid-full"></wa-icon>
        職員 CSV をインポート
      </wa-button>
      <wa-button
        size="s"
        variant="neutral"
        appearance="outlined"
        @click=${() => onRequestImport("org-csv")}
      >
        <wa-icon slot="start" name="upload-solid-full"></wa-icon>
        組織 CSV をインポート
      </wa-button>
      <wa-button
        size="s"
        variant="neutral"
        appearance="outlined"
        @click=${() => onRequestImport("other-csv")}
      >
        <wa-icon slot="start" name="upload-solid-full"></wa-icon>
        その他 CSV をインポート
      </wa-button>
      <wa-button
        size="s"
        variant="brand"
        appearance="outlined"
        @click=${() => onRequestImport("json")}
      >
        <wa-icon slot="start" name="upload-solid-full"></wa-icon>
        一括 JSON をインポート
      </wa-button>
    </div>
  `;
}

function renderExportButton(
  label: string,
  iconName: string,
  onClick: () => void,
  variant: "neutral" | "danger" = "neutral",
): TemplateResult {
  return html`
    <wa-button
      size="s"
      variant=${variant}
      appearance="outlined"
      @click=${onClick}
    >
      <wa-icon slot="start" name=${iconName}></wa-icon>
      ${label}
    </wa-button>
  `;
}

function renderExportButtons(props: SettingsViewProps): TemplateResult {
  return html`
    <div class="settings-view__btn-grid">
      ${renderExportButton(
        "職員 CSV をエクスポート（BOM付 UTF-8）",
        "download-solid-full",
        props.onExportStaffCsv,
      )}
      ${renderExportButton(
        "組織 CSV をエクスポート（BOM付 UTF-8）",
        "download-solid-full",
        props.onExportOrgCsv,
      )}
      ${renderExportButton(
        "その他 CSV をエクスポート（BOM付 UTF-8）",
        "download-solid-full",
        props.onExportOtherCsv,
      )}
      ${renderExportButton(
        "一括 JSON をエクスポート",
        "download-solid-full",
        props.onExportJson,
      )}
      ${renderExportButton(
        "すべての登録データを削除",
        "trash-solid-full",
        props.onRequestClearAll,
        "danger",
      )}
    </div>
  `;
}

function renderImportExportSection(props: SettingsViewProps): TemplateResult {
  return html`
    <section class="settings-view__section">
      <h2 class="settings-view__heading">データ管理（CSV / JSON）</h2>
      <div class="settings-view__stats">
        <wa-tag size="s">職員: ${props.staffCount} 件</wa-tag>
        <wa-tag size="s">組織: ${props.organizationCount} 件</wa-tag>
        <wa-tag size="s">その他: ${props.otherCount} 件</wa-tag>
      </div>
      ${renderImportButtons(props.onRequestImport)}
      <wa-divider></wa-divider>
      ${renderExportButtons(props)}
    </section>
  `;
}

/**
 * 設定タブビューをレンダリングする
 */
export function renderSettingsView(props: SettingsViewProps): TemplateResult {
  const version = props.appVersion ?? DEFAULT_APP_VERSION;
  return html`
    <extension-settings-view
      theme-mode=${props.themeMode}
      app-name="HubAddress"
      app-version=${version}
      shortcut-key="Alt+Shift+H"
      shortcut-mode="full"
      @extension-theme-change=${(
        e: CustomEvent<ExtensionThemeChangeEventDetail>,
      ) => props.onChangeTheme(e.detail.mode)}
    >
      ${renderImportExportSection(props)}
    </extension-settings-view>
  `;
}
