import type { ReactiveController, ReactiveControllerHost } from "lit";
import {
  DEFAULT_REMINDER_SETTINGS,
  REMINDER_NOTIFICATION_PREFIX,
  type ReminderRecord,
  type ReminderSettings,
  type ThemeMode,
} from "../models/reminder.model";
import {
  clearPopupIds,
  loadPopupIds,
  loadReminders,
  loadSettings,
  removePopupIdFromStorage,
  snoozeReminder,
  softDeleteReminder,
  subscribeReminderStorage,
  type LocalStorageAreaLike,
  type StorageOnChangedLike,
} from "../storage/reminder-storage";
import {
  applyThemeToRoot,
  loadTheme,
  resolveStorageArea,
} from "../storage/theme-storage";
import { resolvePopupReminderItems } from "../utils/reminder.utils";

export interface NotificationPopupControllerDeps {
  readonly localStorage?: LocalStorageAreaLike;
  readonly onChanged?: StorageOnChangedLike;
  readonly clearNotification?: (notificationId: string) => Promise<unknown>;
  readonly onCloseWindow?: () => void;
  readonly now?: () => number;
}

interface ChromeNotificationGlobalLike {
  notifications?: {
    clear: (notificationId: string) => Promise<boolean> | void;
  };
}

function defaultClearNotification(notificationId: string): Promise<unknown> {
  const api = (globalThis as { chrome?: ChromeNotificationGlobalLike }).chrome
    ?.notifications;
  if (!api) return Promise.resolve();
  return Promise.resolve(api.clear(notificationId));
}

function defaultCloseWindow(): void {
  if (typeof window !== "undefined") {
    window.close();
  }
}

/**
 * 常駐通知ポップアップウィンドウの状態・アクションを管理するコントローラー
 */
export class NotificationPopupController implements ReactiveController {
  private readonly host: ReactiveControllerHost;
  private readonly deps: NotificationPopupControllerDeps;
  private unsubscribeStorage: (() => void) | null = null;
  private initialized: boolean = false;

  public items: ReminderRecord[] = [];
  public settings: ReminderSettings = { ...DEFAULT_REMINDER_SETTINGS };
  public themeMode: ThemeMode = "system";

  constructor(
    host: ReactiveControllerHost,
    deps: NotificationPopupControllerDeps = {},
  ) {
    this.host = host;
    this.deps = deps;
    this.host.addController(this);
  }

  hostConnected(): void {
    this.unsubscribeStorage = subscribeReminderStorage(() => {
      void this.refresh();
    }, this.deps.onChanged);
    void this.initialize();
  }

  hostDisconnected(): void {
    this.unsubscribeStorage?.();
    this.unsubscribeStorage = null;
  }

  private get storageArea(): LocalStorageAreaLike | undefined {
    return this.deps.localStorage;
  }

  private applyTheme(): void {
    if (typeof document === "undefined") return;
    applyThemeToRoot(this.themeMode);
  }

  private closeWindow(): void {
    const closer = this.deps.onCloseWindow ?? defaultCloseWindow;
    closer();
  }

  private clearOsNotification(id: string): Promise<unknown> {
    const clearFn = this.deps.clearNotification ?? defaultClearNotification;
    return clearFn(`${REMINDER_NOTIFICATION_PREFIX}${id}`).catch(
      () => undefined,
    );
  }

  private async syncFromStorage(isInitial: boolean): Promise<void> {
    const themeArea = resolveStorageArea(this.deps.localStorage);
    const [theme, settings, reminders, popupIds] = await Promise.all([
      loadTheme(themeArea),
      loadSettings(this.storageArea),
      loadReminders(this.storageArea),
      loadPopupIds(this.storageArea),
    ]);

    this.themeMode = theme;
    this.settings = settings;
    this.items = resolvePopupReminderItems(reminders, popupIds);
    if (isInitial) {
      this.initialized = true;
    }
    this.applyTheme();
    this.host.requestUpdate();

    if (!isInitial && this.initialized && this.items.length === 0) {
      this.closeWindow();
    }
  }

  async initialize(): Promise<void> {
    await this.syncFromStorage(true);
  }

  async refresh(): Promise<void> {
    await this.syncFromStorage(false);
  }

  private async finalizeItemAction(id: string): Promise<void> {
    await this.clearOsNotification(id);
    await removePopupIdFromStorage(id, this.storageArea);
    await this.refresh();
  }

  async snooze(id: string): Promise<void> {
    const now = (this.deps.now ?? Date.now)();
    await snoozeReminder(id, this.settings.snoozeMinutes, {
      storage: this.storageArea,
      now,
    });
    await this.finalizeItemAction(id);
  }

  async dismiss(id: string): Promise<void> {
    await this.finalizeItemAction(id);
  }

  async deleteItem(id: string): Promise<void> {
    const now = (this.deps.now ?? Date.now)();
    await softDeleteReminder(id, {
      storage: this.storageArea,
      now,
    });
    await this.finalizeItemAction(id);
  }

  async dismissAll(): Promise<void> {
    const targets = this.items.map((item) => item.id);
    await Promise.all(targets.map((id) => this.clearOsNotification(id)));
    await clearPopupIds(this.storageArea);
    this.items = [];
    this.host.requestUpdate();
    this.closeWindow();
  }
}
