import { html, type TemplateResult } from "lit";
import type { ExtensionThemeChangeEventDetail } from "@shared/components/extension-settings";
import type { ThemeMode } from "../models/huboffice.model";
import {
  DEFAULT_QR_LOG_MAX_COUNT,
  MAX_QR_LOG_MAX_COUNT,
  MIN_QR_LOG_MAX_COUNT,
  normalizeQrLogMaxCount,
} from "../storage/qr-reader-storage";

let settingsViewLoadPromise: Promise<void> | undefined;

/**
 * 設定画面の共通カスタム要素と Drawer を遅延ロードする
 */
export function ensureSettingsViewLoaded(): Promise<void> {
  settingsViewLoadPromise ??= Promise.all([
    import("@awesome.me/webawesome/dist/components/drawer/drawer.js"),
    import("@shared/components/extension-settings"),
  ]).then(() => undefined);
  return settingsViewLoadPromise;
}

export interface SettingsViewProps {
  themeMode: ThemeMode;
  appVersion?: string;
  qrLogMaxCount?: number;
  onChangeTheme: (mode: ThemeMode) => void;
  onChangeQrLogMaxCount?: (count: number) => void;
}

const DEFAULT_APP_VERSION =
  typeof __APP_VERSION__ !== "undefined" ? __APP_VERSION__ : "0.0.0";

function renderQrReaderSettingsSection(
  props: SettingsViewProps,
): TemplateResult {
  const maxLogCount = props.qrLogMaxCount ?? DEFAULT_QR_LOG_MAX_COUNT;
  return html`
    <section class="settings-view__section">
      <h2 class="settings-view__heading">QRコード読取ログ</h2>
      <div class="settings-view__field">
        <label class="settings-view__label" for="setting-qr-log-max-count">
          ログの保持件数（0〜100件）
        </label>
        <input
          id="setting-qr-log-max-count"
          class="settings-view__number-input"
          type="number"
          min=${String(MIN_QR_LOG_MAX_COUNT)}
          max=${String(MAX_QR_LOG_MAX_COUNT)}
          .value=${String(maxLogCount)}
          @change=${(e: Event) => {
            const input = e.target as HTMLInputElement;
            const normalized = normalizeQrLogMaxCount(Number(input.value));
            input.value = String(normalized);
            props.onChangeQrLogMaxCount?.(normalized);
          }}
        />
      </div>
      <p class="settings-view__hint">
        0
        に設定すると読み取り履歴を保存しません。件数を減らすと古い履歴から自動削除されます。
      </p>
    </section>
  `;
}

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
      @extension-theme-change=${(
        e: CustomEvent<ExtensionThemeChangeEventDetail>,
      ) => props.onChangeTheme(e.detail.mode)}
    >
      ${renderQrReaderSettingsSection(props)}
    </extension-settings-view>
  `;
}
