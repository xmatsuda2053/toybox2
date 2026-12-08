import { html, type TemplateResult } from "lit";
import type { ExtensionThemeChangeEventDetail } from "@shared/components/extension-settings";
import type { ReminderSettings, ThemeMode } from "../models/reminder.model";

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
  readonly settings: ReminderSettings;
  readonly themeMode: ThemeMode;
  readonly appVersion?: string;
  readonly onSaveSettings: (next: Partial<ReminderSettings>) => void;
  readonly onChangeTheme: (mode: ThemeMode) => void;
}

const DEFAULT_APP_VERSION =
  typeof __APP_VERSION__ !== "undefined" ? __APP_VERSION__ : "0.0.0";

function renderNumberSettingField(params: {
  id: string;
  label: string;
  value: number;
  max: number;
  onChange: (val: number) => void;
}): TemplateResult {
  return html`
    <div class="settings-view__field">
      <label class="settings-view__label" for=${params.id}>
        ${params.label}
      </label>
      <input
        id=${params.id}
        class="settings-view__number-input"
        type="number"
        min="1"
        max=${String(params.max)}
        .value=${String(params.value)}
        @change=${(e: Event) => {
          const val = Number((e.target as HTMLInputElement).value);
          if (Number.isFinite(val)) {
            params.onChange(val);
          }
        }}
      />
    </div>
  `;
}

function renderSwitchSettingField(params: {
  id: string;
  label: string;
  checked: boolean;
  onToggle: (checked: boolean) => void;
}): TemplateResult {
  return html`
    <div class="settings-view__switch-field">
      <wa-switch
        id=${params.id}
        class="settings-view__switch"
        size="s"
        ?checked=${params.checked}
        @change=${(e: Event) => {
          const target = e.target as { checked?: boolean } | null;
          params.onToggle(Boolean(target?.checked));
        }}
      >
        ${params.label}
      </wa-switch>
    </div>
  `;
}

function renderLifecycleSection(props: SettingsViewProps): TemplateResult {
  const { settings, onSaveSettings } = props;

  return html`
    <section slot="before-theme" class="settings-view__section">
      <h2 class="settings-view__heading">通知・削除サイクル設定</h2>
      ${renderNumberSettingField({
        id: "setting-snooze-minutes",
        label: "スヌーズ時間（分）",
        value: settings.snoozeMinutes,
        max: 1440,
        onChange: (val) => onSaveSettings({ ...settings, snoozeMinutes: val }),
      })}
      ${renderNumberSettingField({
        id: "setting-auto-trash-days",
        label: "通知後の自動論理削除までの日数（日）",
        value: settings.autoTrashDays,
        max: 365,
        onChange: (val) => onSaveSettings({ ...settings, autoTrashDays: val }),
      })}
      ${renderNumberSettingField({
        id: "setting-auto-purge-days",
        label: "論理削除後の自動完全削除までの日数（日）",
        value: settings.autoPurgeDays,
        max: 365,
        onChange: (val) => onSaveSettings({ ...settings, autoPurgeDays: val }),
      })}
      ${renderSwitchSettingField({
        id: "setting-os-notification",
        label: "OS通知を表示",
        checked: settings.osNotification,
        onToggle: (checked) =>
          onSaveSettings({ ...settings, osNotification: checked }),
      })}
      ${renderSwitchSettingField({
        id: "setting-persistent-popup",
        label: "操作するまで閉じない通知ウィンドウを表示",
        checked: settings.persistentPopup,
        onToggle: (checked) =>
          onSaveSettings({ ...settings, persistentPopup: checked }),
      })}
    </section>
  `;
}

/**
 * 設定画面をレンダリングする
 */
export function renderSettingsView(props: SettingsViewProps): TemplateResult {
  const version = props.appVersion ?? DEFAULT_APP_VERSION;
  return html`
    <div class="settings-view">
      <extension-settings-view
        theme-mode=${props.themeMode}
        app-name="Reminder"
        app-version=${version}
        shortcut-key="Alt+Shift+R"
        shortcut-mode="compact"
        @extension-theme-change=${(
          e: CustomEvent<ExtensionThemeChangeEventDetail>,
        ) => props.onChangeTheme(e.detail.mode)}
      >
        ${renderLifecycleSection(props)}
      </extension-settings-view>
    </div>
  `;
}
