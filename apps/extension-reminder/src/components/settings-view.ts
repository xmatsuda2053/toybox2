import { html, type TemplateResult } from "lit";
import type { ReminderSettings, ThemeMode } from "../models/reminder.model";

export interface SettingsViewProps {
  readonly settings: ReminderSettings;
  readonly themeMode: ThemeMode;
  readonly appVersion?: string;
  readonly onSaveSettings: (next: Partial<ReminderSettings>) => void;
  readonly onChangeTheme: (mode: ThemeMode) => void;
}

const DEFAULT_APP_VERSION =
  typeof __APP_VERSION__ !== "undefined" ? __APP_VERSION__ : "0.0.0";

interface ThemeOption {
  readonly value: ThemeMode;
  readonly id: string;
  readonly label: string;
  readonly icon: string;
}

const THEME_OPTIONS: readonly ThemeOption[] = [
  {
    value: "light",
    id: "theme-btn-light",
    label: "ライト",
    icon: "sun-solid-full",
  },
  {
    value: "dark",
    id: "theme-btn-dark",
    label: "ダーク",
    icon: "moon-solid-full",
  },
  {
    value: "system",
    id: "theme-btn-system",
    label: "システム",
    icon: "display-solid-full",
  },
] as const;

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
    <section class="settings-view__section">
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

function renderThemeSection(
  themeMode: ThemeMode,
  onChangeTheme: (mode: ThemeMode) => void,
): TemplateResult {
  return html`
    <section class="settings-view__section">
      <div class="settings-view__theme-row">
        <h2 class="settings-view__heading">カラーテーマ</h2>
        <wa-button-group label="テーマ切り替え">
          ${THEME_OPTIONS.map((option) => {
            const isActive = themeMode === option.value;
            return html`
              <wa-button
                id=${option.id}
                size="s"
                variant="neutral"
                appearance=${isActive ? "filled" : "plain"}
                aria-label=${option.label}
                aria-pressed=${isActive ? "true" : "false"}
                @click=${() => onChangeTheme(option.value)}
              >
                <wa-icon name=${option.icon}></wa-icon>
              </wa-button>
            `;
          })}
        </wa-button-group>
      </div>
      ${THEME_OPTIONS.map(
        (option) => html`
          <wa-tooltip for=${option.id} trigger="hover">
            ${option.label}
          </wa-tooltip>
        `,
      )}
    </section>
  `;
}

function renderShortcutAndInfoSection(appVersion: string): TemplateResult {
  return html`
    <section class="settings-view__section">
      <h2 class="settings-view__heading">ショートカット・アプリ情報</h2>
      <p class="settings-view__description">
        既定のショートカット
        <code class="settings-view__code">Alt+Shift+R</code>
        でサイドパネルを開閉できます（変更は
        <code class="settings-view__code">chrome://extensions/shortcuts</code>
        ）。
      </p>
      <div class="settings-view__info-row">
        <span class="settings-view__info-name">Reminder</span>
        <span class="settings-view__version">v${appVersion}</span>
      </div>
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
      ${renderLifecycleSection(props)}
      ${renderThemeSection(props.themeMode, props.onChangeTheme)}
      ${renderShortcutAndInfoSection(version)}
    </div>
  `;
}
