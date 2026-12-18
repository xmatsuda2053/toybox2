import type { ReactiveController, ReactiveControllerHost } from "lit";
import {
  DEFAULT_REMINDER_SETTINGS,
  type ReminderRecord,
  type ReminderSettings,
  type ReminderStatus,
  type ThemeMode,
} from "../models/reminder.model";
import {
  addReminder,
  loadReminders,
  loadSettings,
  moveReminderToNotified,
  purgeReminder,
  removePopupIdFromStorage,
  restoreReminder,
  runLifecycleCleanup,
  saveSettings,
  snoozeReminder,
  softDeleteReminder,
  subscribeReminderStorage,
  updateReminder,
  type LocalStorageAreaLike,
  type StorageOnChangedLike,
} from "../storage/reminder-storage";
import {
  applyThemeToRoot,
  loadTheme,
  resolveStorageArea,
  saveTheme,
} from "../storage/theme-storage";
import {
  consumePendingDraftText,
  subscribePendingDraftText,
  type SessionStorageAreaLike,
} from "../storage/pending-draft-storage";
import {
  consumePendingEditId,
  subscribePendingEditId,
} from "../storage/pending-edit-storage";
import {
  clearReminderOsNotification,
  type ClearOsNotificationFn,
} from "../utils/os-notification";
import {
  filterRemindersByQuery,
  formatReminderDateTimeValue,
  parseReminderDateTimeValue,
  sortReminders,
} from "../utils/reminder.utils";

export interface DragOverlayState {
  readonly record: ReminderRecord;
  readonly status: ReminderStatus;
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly dx: number;
  readonly dy: number;
}

export interface PanelControllerDeps {
  readonly localStorage?: LocalStorageAreaLike;
  readonly sessionStorage?: SessionStorageAreaLike;
  readonly pendingDraftAreaName?: "session" | "local";
  readonly onChanged?: StorageOnChangedLike;
  readonly clearNotification?: ClearOsNotificationFn;
  readonly now?: () => number;
}

/**
 * Side Panel 画面の状態管理（一覧・編集・ゴミ箱・設定）を担当するコントローラー
 */
export class ReminderPanelController implements ReactiveController {
  private readonly host: ReactiveControllerHost;
  private readonly deps: PanelControllerDeps;
  private unsubscribeStorage: (() => void) | null = null;
  private unsubscribeDraft: (() => void) | null = null;
  private unsubscribeEdit: (() => void) | null = null;
  private isInitializing: boolean = false;

  public reminders: ReminderRecord[] = [];
  public settings: ReminderSettings = { ...DEFAULT_REMINDER_SETTINGS };
  public themeMode: ThemeMode = "system";
  public isSettingsOpen: boolean = false;
  public searchQuery: string = "";

  public draggingId: string | null = null;
  public draggingFromStatus: ReminderStatus | null = null;
  public dropTargetStatus: ReminderStatus | null = null;
  public dragOverlay: DragOverlayState | null = null;

  public isEditorOpen: boolean = false;
  public editingId: string | null = null;
  public editorDescription: string = "";
  public editorDateTimeValue: string = "";
  public editorError: string = "";

  constructor(host: ReactiveControllerHost, deps: PanelControllerDeps = {}) {
    this.host = host;
    this.deps = deps;
    this.host.addController(this);
  }

  hostConnected(): void {
    this.unsubscribeStorage = subscribeReminderStorage(() => {
      void this.refresh();
    }, this.deps.onChanged);
    this.unsubscribeDraft = subscribePendingDraftText(
      (draft) => {
        if (this.isInitializing) {
          return;
        }
        void consumePendingDraftText(this.deps.sessionStorage);
        this.openCreateEditor(draft.text);
      },
      {
        onChanged: this.deps.onChanged,
        areaName: this.deps.pendingDraftAreaName,
      },
    );
    this.unsubscribeEdit = subscribePendingEditId(
      (pending) => {
        if (this.isInitializing) {
          return;
        }
        void consumePendingEditId(this.deps.sessionStorage);
        this.openEditById(pending.id);
      },
      {
        onChanged: this.deps.onChanged,
        areaName: this.deps.pendingDraftAreaName,
      },
    );
    void this.initialize();
  }

  hostDisconnected(): void {
    this.unsubscribeStorage?.();
    this.unsubscribeStorage = null;
    this.unsubscribeDraft?.();
    this.unsubscribeDraft = null;
    this.unsubscribeEdit?.();
    this.unsubscribeEdit = null;
  }

  private get storageArea(): LocalStorageAreaLike | undefined {
    return this.deps.localStorage;
  }

  async initialize(): Promise<void> {
    this.isInitializing = true;
    try {
      const themeArea = resolveStorageArea(this.deps.localStorage);
      const now = (this.deps.now ?? Date.now)();
      const [theme, settings, currentReminders, pendingDraft, pendingEdit] =
        await Promise.all([
          loadTheme(themeArea),
          loadSettings(this.storageArea),
          loadReminders(this.storageArea),
          consumePendingDraftText(this.deps.sessionStorage),
          consumePendingEditId(this.deps.sessionStorage),
        ]);
      const reminders = await runLifecycleCleanup({
        storage: this.storageArea,
        now,
        settings,
        currentReminders,
      });

      this.themeMode = theme;
      applyThemeToRoot(theme);
      this.settings = settings;
      this.reminders = reminders;

      if (pendingEdit?.id && this.openEditById(pendingEdit.id)) {
        return;
      }

      if (pendingDraft?.text) {
        this.openCreateEditor(pendingDraft.text);
        return;
      }

      this.host.requestUpdate();
    } finally {
      this.isInitializing = false;
    }
  }

  async refresh(): Promise<void> {
    const [settings, reminders] = await Promise.all([
      loadSettings(this.storageArea),
      loadReminders(this.storageArea),
    ]);
    this.settings = settings;
    this.reminders = reminders;
    this.host.requestUpdate();
  }

  get scheduledReminders(): ReminderRecord[] {
    return sortReminders(
      this.reminders.filter((item) => item.status === "scheduled"),
      "scheduled",
    );
  }

  get notifiedReminders(): ReminderRecord[] {
    return sortReminders(
      this.reminders.filter((item) => item.status === "notified"),
      "notified",
    );
  }

  get deletedReminders(): ReminderRecord[] {
    return sortReminders(
      this.reminders.filter((item) => item.status === "deleted"),
      "deleted",
    );
  }

  get filteredScheduledReminders(): ReminderRecord[] {
    return filterRemindersByQuery(this.scheduledReminders, this.searchQuery);
  }

  get filteredNotifiedReminders(): ReminderRecord[] {
    return filterRemindersByQuery(this.notifiedReminders, this.searchQuery);
  }

  get filteredDeletedReminders(): ReminderRecord[] {
    return filterRemindersByQuery(this.deletedReminders, this.searchQuery);
  }

  startDragging(id: string, status: ReminderStatus): void {
    this.draggingId = id;
    this.draggingFromStatus = status;
    this.dropTargetStatus = null;
    this.host.requestUpdate();
  }

  setDropTarget(status: ReminderStatus | null): void {
    const next =
      status !== null && status !== this.draggingFromStatus ? status : null;
    if (this.dropTargetStatus === next) {
      return;
    }
    this.dropTargetStatus = next;
    this.host.requestUpdate();
  }

  setDragOverlay(overlay: DragOverlayState | null): void {
    this.dragOverlay = overlay;
    this.host.requestUpdate();
  }

  updateDragOffset(dx: number, dy: number): void {
    if (!this.dragOverlay) {
      return;
    }
    this.dragOverlay = { ...this.dragOverlay, dx, dy };
    this.host.requestUpdate();
  }

  endDragging(): void {
    if (
      this.draggingId === null &&
      this.draggingFromStatus === null &&
      this.dropTargetStatus === null &&
      this.dragOverlay === null
    ) {
      return;
    }
    this.draggingId = null;
    this.draggingFromStatus = null;
    this.dropTargetStatus = null;
    this.dragOverlay = null;
    this.host.requestUpdate();
  }

  async handleDropOnColumn(
    targetStatus: ReminderStatus,
    transferredId?: string,
  ): Promise<void> {
    const targetId = transferredId || this.draggingId;
    this.endDragging();
    if (!targetId) {
      return;
    }
    await this.moveReminderByDrop(targetId, targetStatus);
  }

  openSettings(): void {
    this.isSettingsOpen = true;
    this.host.requestUpdate();
  }

  closeSettings(): void {
    this.isSettingsOpen = false;
    this.host.requestUpdate();
  }

  toggleSettings(): void {
    this.isSettingsOpen = !this.isSettingsOpen;
    this.host.requestUpdate();
  }

  setSearchQuery(query: string): void {
    this.searchQuery = query;
    this.host.requestUpdate();
  }

  openCreateEditor(initialDescription: string = ""): void {
    this.isSettingsOpen = false;
    this.editingId = null;
    this.editorDescription = initialDescription;
    this.editorDateTimeValue = "";
    this.editorError = "";
    this.isEditorOpen = true;
    this.host.requestUpdate();
  }

  openEditEditor(record: ReminderRecord, formattedDateTime: string): void {
    this.isSettingsOpen = false;
    this.editingId = record.id;
    this.editorDescription = record.description;
    this.editorDateTimeValue = formattedDateTime;
    this.editorError = "";
    this.isEditorOpen = true;
    this.host.requestUpdate();
  }

  openEditById(id: string): boolean {
    const record = this.reminders.find((item) => item.id === id);
    if (!record) {
      return false;
    }
    const formattedDateTime =
      record.scheduledAt !== null
        ? formatReminderDateTimeValue(record.scheduledAt)
        : "";
    this.openEditEditor(record, formattedDateTime);
    return true;
  }

  closeEditor(): void {
    this.isEditorOpen = false;
    this.editorError = "";
    this.host.requestUpdate();
  }

  setEditorDescription(value: string): void {
    this.editorDescription = value;
    this.editorError = "";
    this.host.requestUpdate();
  }

  setEditorDateTimeValue(value: string): void {
    this.editorDateTimeValue = value;
    this.editorError = "";
    this.host.requestUpdate();
  }

  applyEditorPresetMinutes(minutesFromNow: number): void {
    const now = (this.deps.now ?? Date.now)();
    const target = now + minutesFromNow * 60_000;
    this.setEditorDateTimeValue(formatReminderDateTimeValue(target));
  }

  applyEditorTomorrowNine(): void {
    const now = (this.deps.now ?? Date.now)();
    const d = new Date(now);
    d.setDate(d.getDate() + 1);
    d.setHours(9, 0, 0, 0);
    this.setEditorDateTimeValue(formatReminderDateTimeValue(d.getTime()));
  }

  async saveReminderForm(
    form: { readonly description: string; readonly dateTimeValue: string },
    targetId: string | null = this.editingId,
  ): Promise<boolean> {
    const description = form.description.trim();
    if (!description) {
      this.editorError = "説明を入力してください";
      this.host.requestUpdate();
      return false;
    }

    const trimmedDateTime = form.dateTimeValue.trim();
    const scheduledAt =
      trimmedDateTime === ""
        ? null
        : parseReminderDateTimeValue(trimmedDateTime);
    if (trimmedDateTime !== "" && scheduledAt === null) {
      this.editorError = "有効な日時を選択してください";
      this.host.requestUpdate();
      return false;
    }

    const now = (this.deps.now ?? Date.now)();
    if (targetId) {
      await updateReminder(
        targetId,
        { description, scheduledAt },
        { storage: this.storageArea, now },
      );
      await this.syncEditedNotificationState(targetId);
    } else {
      await addReminder(
        { description, scheduledAt },
        { storage: this.storageArea, now },
      );
    }

    this.isEditorOpen = false;
    this.editorError = "";
    await this.refresh();
    return true;
  }

  private async syncEditedNotificationState(targetId: string): Promise<void> {
    await removePopupIdFromStorage(targetId, this.storageArea);
    await clearReminderOsNotification(targetId, this.deps.clearNotification);
  }

  async snoozeByDefault(id: string): Promise<void> {
    const now = (this.deps.now ?? Date.now)();
    await snoozeReminder(id, this.settings.snoozeMinutes, {
      storage: this.storageArea,
      now,
    });
    await this.refresh();
  }

  async moveReminderByDrop(
    id: string,
    targetStatus: ReminderStatus,
  ): Promise<"moved" | "edit" | "noop"> {
    const record = this.reminders.find((item) => item.id === id);
    if (!record || record.status === targetStatus) {
      return "noop";
    }
    if (targetStatus === "deleted") {
      await this.moveToTrash(id);
      return "moved";
    }
    if (targetStatus === "notified") {
      const now = (this.deps.now ?? Date.now)();
      await moveReminderToNotified(id, { storage: this.storageArea, now });
      await this.refresh();
      return "moved";
    }
    const initialDateTime =
      record.scheduledAt !== null
        ? formatReminderDateTimeValue(record.scheduledAt)
        : "";
    this.openEditEditor(record, initialDateTime);
    return "edit";
  }

  async moveToTrash(id: string): Promise<void> {
    const now = (this.deps.now ?? Date.now)();
    await softDeleteReminder(id, { storage: this.storageArea, now });
    await this.refresh();
  }

  async restoreFromTrash(id: string): Promise<void> {
    const now = (this.deps.now ?? Date.now)();
    await restoreReminder(id, { storage: this.storageArea, now });
    await this.refresh();
  }

  async purgePermanently(id: string): Promise<void> {
    await purgeReminder(id, { storage: this.storageArea });
    await this.refresh();
  }

  async updateSettings(next: Partial<ReminderSettings>): Promise<void> {
    const saved = await saveSettings(next, this.storageArea);
    this.settings = saved;
    this.reminders = await runLifecycleCleanup({
      storage: this.storageArea,
      now: (this.deps.now ?? Date.now)(),
    });
    this.host.requestUpdate();
  }

  async setThemeMode(mode: ThemeMode): Promise<void> {
    this.themeMode = mode;
    applyThemeToRoot(mode);
    const themeArea = resolveStorageArea(this.deps.localStorage);
    await saveTheme(mode, themeArea);
    this.host.requestUpdate();
  }
}
