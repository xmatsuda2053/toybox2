import { html, type TemplateResult } from "lit";
import type { ExtensionThemeChangeEventDetail } from "@shared/components/extension-settings";
import type { ThemeMode } from "../models/huboffice.model";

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
  themeMode: ThemeMode;
  appVersion?: string;
  onChangeTheme: (mode: ThemeMode) => void;
}

const DEFAULT_APP_VERSION =
  typeof __APP_VERSION__ !== "undefined" ? __APP_VERSION__ : "0.0.0";

/**
 * 設定ビューをレンダリングする
 */
export function renderSettingsView(props: SettingsViewProps): TemplateResult {
  const version = props.appVersion ?? DEFAULT_APP_VERSION;
  return html`
    <extension-settings-view
      theme-mode=${props.themeMode}
      app-name="HubOffice"
      app-version=${version}
      shortcut-key="Alt+Shift+O"
      shortcut-mode="full"
      @extension-theme-change=${(
        e: CustomEvent<ExtensionThemeChangeEventDetail>,
      ) => props.onChangeTheme(e.detail.mode)}
    ></extension-settings-view>
  `;
}
