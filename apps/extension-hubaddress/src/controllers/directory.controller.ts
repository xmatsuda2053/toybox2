import type { ReactiveController, ReactiveControllerHost } from "lit";
import { directoryDb } from "../db/directory-db";
import type {
  ActiveTab,
  DirectoryTab,
  OrganizationRecord,
  OrganizationSortMode,
  OtherRecord,
  OtherSortMode,
  StaffRecord,
  StaffSortMode,
  ThemeMode,
} from "../models/directory.model";
import {
  loadOrganizationSortMode,
  loadOtherSortMode,
  loadStaffSortMode,
  saveOrganizationSortMode,
  saveOtherSortMode,
  saveStaffSortMode,
} from "../storage/sort-storage";
import {
  applyThemeToRoot,
  loadTheme,
  saveTheme,
  type StorageAreaLike,
} from "../storage/theme-storage";
import {
  consumePendingSearch,
  normalizeSelectionSearchQuery,
  subscribePendingSearch,
  type SessionStorageAreaLike,
  type StorageOnChangedLike,
} from "../storage/pending-search-storage";
import {
  copyRawTextToClipboard,
  copyTextToClipboard,
  type ClipboardLike,
} from "../utils/clipboard.utils";
import {
  formatOrganizationForClipboard,
  formatOrganizationListAsTsv,
  formatOtherForClipboard,
  formatOtherListAsTsv,
  formatStaffForClipboard,
  formatStaffListAsTsv,
  type RecordCopyFormat,
} from "../utils/directory-clipboard.utils";
import {
  serializeOrganizationCsv,
  serializeOtherCsv,
  serializeStaffCsv,
} from "../utils/csv-codec";
import {
  buildOrganizationSearchIndex,
  buildOtherSearchIndex,
  buildStaffSearchIndex,
  filterIndexedOrganizations,
  filterIndexedOthers,
  filterIndexedStaff,
  getStaffKey,
  sortOrganizations,
  sortOthers,
  sortStaff,
  type IndexedSearchItem,
} from "../utils/directory-filter.utils";
import {
  normalizeOrganizationInput,
  normalizeOtherInput,
  normalizeStaffInput,
  validateOrganizationInput,
  validateOtherInput,
  validateStaffInput,
} from "../utils/directory-validation.utils";
import { encodeUtf8WithBom } from "../utils/encoding.utils";
import {
  prepareImportPreview,
  type ImportKind,
  type ImportPreview,
} from "../utils/import-preview.utils";
import { serializeDirectoryJson } from "../utils/json-codec";

export interface DirectoryControllerDeps {
  storage?: StorageAreaLike;
  sessionStorage?: SessionStorageAreaLike;
  storageOnChanged?: StorageOnChangedLike;
  clipboard?: ClipboardLike;
}

interface FilterCache<T> {
  readonly source: readonly T[];
  readonly query: string;
  readonly result: T[];
}

const DEFAULT_SEARCH_DEBOUNCE_MS = 150;

/**
 * HubAddress Side Panel の状態管理・CRUD・入出力・テーマ管理コントローラー
 */
export class DirectoryController implements ReactiveController {
  private readonly host: ReactiveControllerHost;
  private readonly deps: DirectoryControllerDeps;
  private toastTimerId: ReturnType<typeof setTimeout> | undefined;
  private staffSearchTimerId: ReturnType<typeof setTimeout> | undefined;
  private organizationSearchTimerId: ReturnType<typeof setTimeout> | undefined;
  private otherSearchTimerId: ReturnType<typeof setTimeout> | undefined;
  private unsubscribePendingSearch: (() => void) | undefined;
  private mediaQuery: MediaQueryList | undefined;
  private indexedStaff: IndexedSearchItem<StaffRecord>[] = [];
  private indexedOrganizations: IndexedSearchItem<OrganizationRecord>[] = [];
  private indexedOthers: IndexedSearchItem<OtherRecord>[] = [];
  private appliedStaffSearchQuery = "";
  private appliedOrganizationSearchQuery = "";
  private appliedOtherSearchQuery = "";
  private staffFilterCache: FilterCache<StaffRecord> | null = null;
  private organizationFilterCache: FilterCache<OrganizationRecord> | null =
    null;
  private otherFilterCache: FilterCache<OtherRecord> | null = null;

  private readonly handleSystemThemeChange = (): void => {
    if (this.themeMode === "system") {
      applyThemeToRoot("system");
    }
  };

  staff: StaffRecord[] = [];
  organizations: OrganizationRecord[] = [];
  others: OtherRecord[] = [];
  activeTab: ActiveTab = "staff";
  private lastDirectoryTab: DirectoryTab = "staff";
  staffSearchQuery = "";
  organizationSearchQuery = "";
  otherSearchQuery = "";
  expandedStaffKeys = new Set<string>();
  expandedStaffVersion = 0;
  toastMessage: string | null = null;
  themeMode: ThemeMode = "system";
  staffSortMode: StaffSortMode = "department";
  organizationSortMode: OrganizationSortMode = "registered";
  otherSortMode: OtherSortMode = "registered";
  pendingImport: ImportPreview | null = null;
  isLoading = false;

  constructor(
    host: ReactiveControllerHost,
    deps: DirectoryControllerDeps = {},
  ) {
    this.host = host;
    this.deps = deps;
    this.host.addController(this);
  }

  hostConnected(): void {
    this.attachThemeListener();
    this.attachPendingSearchListener();
    void this.loadInitialData();
  }

  hostDisconnected(): void {
    if (this.toastTimerId !== undefined) {
      clearTimeout(this.toastTimerId);
    }
    this.clearStaffSearchTimer();
    this.clearOrganizationSearchTimer();
    this.clearOtherSearchTimer();
    this.unsubscribePendingSearch?.();
    this.unsubscribePendingSearch = undefined;
    this.mediaQuery?.removeEventListener(
      "change",
      this.handleSystemThemeChange,
    );
  }

  private clearStaffSearchTimer(): void {
    if (this.staffSearchTimerId !== undefined) {
      clearTimeout(this.staffSearchTimerId);
      this.staffSearchTimerId = undefined;
    }
  }

  private clearOrganizationSearchTimer(): void {
    if (this.organizationSearchTimerId !== undefined) {
      clearTimeout(this.organizationSearchTimerId);
      this.organizationSearchTimerId = undefined;
    }
  }

  private clearOtherSearchTimer(): void {
    if (this.otherSearchTimerId !== undefined) {
      clearTimeout(this.otherSearchTimerId);
      this.otherSearchTimerId = undefined;
    }
  }

  private attachThemeListener(): void {
    if (
      typeof globalThis.window === "undefined" ||
      typeof globalThis.window.matchMedia !== "function"
    ) {
      return;
    }
    this.mediaQuery = globalThis.window.matchMedia(
      "(prefers-color-scheme: dark)",
    );
    this.mediaQuery.addEventListener("change", this.handleSystemThemeChange);
  }

  private attachPendingSearchListener(): void {
    this.unsubscribePendingSearch?.();
    this.unsubscribePendingSearch = subscribePendingSearch(
      (request) => {
        if (this.isLoading) {
          return;
        }
        void consumePendingSearch(this.deps.sessionStorage);
        this.applyExternalSearchQuery(request.query);
      },
      { onChanged: this.deps.storageOnChanged },
    );
  }

  private updateStaffStore(records: StaffRecord[]): void {
    const sorted = sortStaff(records, this.staffSortMode);
    this.staff = sorted;
    this.indexedStaff = buildStaffSearchIndex(sorted);
    this.staffFilterCache = null;
  }

  private updateOrganizationStore(records: OrganizationRecord[]): void {
    const sorted = sortOrganizations(records, this.organizationSortMode);
    this.organizations = sorted;
    this.indexedOrganizations = buildOrganizationSearchIndex(sorted);
    this.organizationFilterCache = null;
  }

  private updateOtherStore(records: OtherRecord[]): void {
    const sorted = sortOthers(records, this.otherSortMode);
    this.others = sorted;
    this.indexedOthers = buildOtherSearchIndex(sorted);
    this.otherFilterCache = null;
  }

  /**
   * IndexedDB とローカルストレージから初期データを読み込む
   */
  async loadInitialData(): Promise<void> {
    this.isLoading = true;
    this.host.requestUpdate();

    try {
      const [
        staff,
        organizations,
        others,
        themeMode,
        staffSortMode,
        organizationSortMode,
        otherSortMode,
      ] = await Promise.all([
        directoryDb.getAllStaff(),
        directoryDb.getAllOrganizations(),
        directoryDb.getAllOthers(),
        loadTheme(this.deps.storage),
        loadStaffSortMode(this.deps.storage),
        loadOrganizationSortMode(this.deps.storage),
        loadOtherSortMode(this.deps.storage),
      ]);
      this.staffSortMode = staffSortMode;
      this.organizationSortMode = organizationSortMode;
      this.otherSortMode = otherSortMode;
      this.updateStaffStore(staff);
      this.updateOrganizationStore(organizations);
      this.updateOtherStore(others);
      this.themeMode = themeMode;
      applyThemeToRoot(themeMode);
      const pending = await consumePendingSearch(this.deps.sessionStorage);
      if (pending) {
        this.applyExternalSearchQuery(pending.query);
      }
    } finally {
      this.isLoading = false;
      this.host.requestUpdate();
    }
  }

  private async reloadStaffRecords(): Promise<void> {
    const staff = await directoryDb.getAllStaff();
    this.updateStaffStore(staff);
    this.host.requestUpdate();
  }

  private async reloadOrganizationRecords(): Promise<void> {
    const organizations = await directoryDb.getAllOrganizations();
    this.updateOrganizationStore(organizations);
    this.host.requestUpdate();
  }

  private async reloadOtherRecords(): Promise<void> {
    const others = await directoryDb.getAllOthers();
    this.updateOtherStore(others);
    this.host.requestUpdate();
  }

  private async reloadRecords(): Promise<void> {
    const [staff, organizations, others] = await Promise.all([
      directoryDb.getAllStaff(),
      directoryDb.getAllOrganizations(),
      directoryDb.getAllOthers(),
    ]);
    this.updateStaffStore(staff);
    this.updateOrganizationStore(organizations);
    this.updateOtherStore(others);
    this.host.requestUpdate();
  }

  get filteredStaff(): StaffRecord[] {
    const cache = this.staffFilterCache;
    if (
      cache &&
      cache.source === this.staff &&
      cache.query === this.appliedStaffSearchQuery
    ) {
      return cache.result;
    }

    const result =
      this.appliedStaffSearchQuery.trim().length === 0
        ? this.staff
        : filterIndexedStaff(this.indexedStaff, this.appliedStaffSearchQuery);
    this.staffFilterCache = {
      source: this.staff,
      query: this.appliedStaffSearchQuery,
      result,
    };
    return result;
  }

  get filteredOrganizations(): OrganizationRecord[] {
    const cache = this.organizationFilterCache;
    if (
      cache &&
      cache.source === this.organizations &&
      cache.query === this.appliedOrganizationSearchQuery
    ) {
      return cache.result;
    }

    const result =
      this.appliedOrganizationSearchQuery.trim().length === 0
        ? this.organizations
        : filterIndexedOrganizations(
            this.indexedOrganizations,
            this.appliedOrganizationSearchQuery,
          );
    this.organizationFilterCache = {
      source: this.organizations,
      query: this.appliedOrganizationSearchQuery,
      result,
    };
    return result;
  }

  get filteredOthers(): OtherRecord[] {
    const cache = this.otherFilterCache;
    if (
      cache &&
      cache.source === this.others &&
      cache.query === this.appliedOtherSearchQuery
    ) {
      return cache.result;
    }

    const result =
      this.appliedOtherSearchQuery.trim().length === 0
        ? this.others
        : filterIndexedOthers(this.indexedOthers, this.appliedOtherSearchQuery);
    this.otherFilterCache = {
      source: this.others,
      query: this.appliedOtherSearchQuery,
      result,
    };
    return result;
  }

  setActiveTab(tab: ActiveTab): void {
    if (tab !== "settings") {
      this.lastDirectoryTab = tab;
    }
    this.activeTab = tab;
    this.host.requestUpdate();
  }

  toggleSettingsTab(): void {
    if (this.activeTab === "settings") {
      this.activeTab = this.lastDirectoryTab;
    } else {
      this.lastDirectoryTab = this.activeTab;
      this.activeTab = "settings";
    }
    this.host.requestUpdate();
  }

  get hasActiveSearchFilter(): boolean {
    return (
      this.staffSearchQuery.length > 0 ||
      this.organizationSearchQuery.length > 0 ||
      this.otherSearchQuery.length > 0 ||
      this.appliedStaffSearchQuery.length > 0 ||
      this.appliedOrganizationSearchQuery.length > 0 ||
      this.appliedOtherSearchQuery.length > 0
    );
  }

  private resetStaffSearchState(): void {
    this.clearStaffSearchTimer();
    this.staffSearchQuery = "";
    this.appliedStaffSearchQuery = "";
    this.staffFilterCache = null;
  }

  private resetOrganizationSearchState(): void {
    this.clearOrganizationSearchTimer();
    this.organizationSearchQuery = "";
    this.appliedOrganizationSearchQuery = "";
    this.organizationFilterCache = null;
  }

  private resetOtherSearchState(): void {
    this.clearOtherSearchTimer();
    this.otherSearchQuery = "";
    this.appliedOtherSearchQuery = "";
    this.otherFilterCache = null;
  }

  setStaffSearchQuery(query: string): void {
    this.clearStaffSearchTimer();
    this.staffSearchQuery = query;
    this.appliedStaffSearchQuery = query;
    this.staffFilterCache = null;
    this.host.requestUpdate();
  }

  scheduleStaffSearchQuery(
    query: string,
    delayMs = DEFAULT_SEARCH_DEBOUNCE_MS,
  ): void {
    this.staffSearchQuery = query;
    this.clearStaffSearchTimer();
    this.staffSearchTimerId = setTimeout(() => {
      this.staffSearchTimerId = undefined;
      this.appliedStaffSearchQuery = query;
      this.staffFilterCache = null;
      this.host.requestUpdate();
    }, delayMs);
  }

  setOrganizationSearchQuery(query: string): void {
    this.clearOrganizationSearchTimer();
    this.organizationSearchQuery = query;
    this.appliedOrganizationSearchQuery = query;
    this.organizationFilterCache = null;
    this.host.requestUpdate();
  }

  setOtherSearchQuery(query: string): void {
    this.clearOtherSearchTimer();
    this.otherSearchQuery = query;
    this.appliedOtherSearchQuery = query;
    this.otherFilterCache = null;
    this.host.requestUpdate();
  }

  scheduleOtherSearchQuery(
    query: string,
    delayMs = DEFAULT_SEARCH_DEBOUNCE_MS,
  ): void {
    this.otherSearchQuery = query;
    this.clearOtherSearchTimer();
    this.otherSearchTimerId = setTimeout(() => {
      this.otherSearchTimerId = undefined;
      this.appliedOtherSearchQuery = query;
      this.otherFilterCache = null;
      this.host.requestUpdate();
    }, delayMs);
  }

  /**
   * 職員・組織・その他すべての検索フィルタと待機中デバウンスタイマーを一括クリアする
   */
  clearAllSearchQueries(): void {
    if (!this.hasActiveSearchFilter) {
      return;
    }
    this.resetStaffSearchState();
    this.resetOrganizationSearchState();
    this.resetOtherSearchState();
    this.showToast("検索フィルタをクリアしました");
  }

  private applyQueryToAllCategories(query: string): void {
    this.clearStaffSearchTimer();
    this.clearOrganizationSearchTimer();
    this.clearOtherSearchTimer();

    this.staffSearchQuery = query;
    this.appliedStaffSearchQuery = query;
    this.staffFilterCache = null;

    this.organizationSearchQuery = query;
    this.appliedOrganizationSearchQuery = query;
    this.organizationFilterCache = null;

    this.otherSearchQuery = query;
    this.appliedOtherSearchQuery = query;
    this.otherFilterCache = null;
  }

  /**
   * 右クリックメニュー等の外部入力クエリを全検索欄へ即時適用し、
   * ヒットした分類のタブへ遷移しつつ未ヒット分類の検索条件をクリアする
   */
  applyExternalSearchQuery(rawQuery: string): void {
    const query = normalizeSelectionSearchQuery(rawQuery);
    if (!query) {
      return;
    }

    this.applyQueryToAllCategories(query);

    const hasStaffHit = this.filteredStaff.length > 0;
    const hasOrgHit = this.filteredOrganizations.length > 0;
    const hasOtherHit = this.filteredOthers.length > 0;
    const hasAnyHit = hasStaffHit || hasOrgHit || hasOtherHit;

    const targetTab: DirectoryTab = hasStaffHit
      ? "staff"
      : hasOrgHit
        ? "organizations"
        : hasOtherHit
          ? "others"
          : "staff";

    this.activeTab = targetTab;
    this.lastDirectoryTab = targetTab;

    if (hasAnyHit) {
      if (!hasStaffHit) this.resetStaffSearchState();
      if (!hasOrgHit) this.resetOrganizationSearchState();
      if (!hasOtherHit) this.resetOtherSearchState();
    }

    this.host.requestUpdate();
  }

  scheduleOrganizationSearchQuery(
    query: string,
    delayMs = DEFAULT_SEARCH_DEBOUNCE_MS,
  ): void {
    this.organizationSearchQuery = query;
    this.clearOrganizationSearchTimer();
    this.organizationSearchTimerId = setTimeout(() => {
      this.organizationSearchTimerId = undefined;
      this.appliedOrganizationSearchQuery = query;
      this.organizationFilterCache = null;
      this.host.requestUpdate();
    }, delayMs);
  }

  isStaffEmailsExpanded(staff: StaffRecord): boolean {
    return this.expandedStaffKeys.has(getStaffKey(staff));
  }

  toggleStaffEmails(staff: StaffRecord): void {
    const key = getStaffKey(staff);
    if (this.expandedStaffKeys.has(key)) {
      this.expandedStaffKeys.delete(key);
    } else {
      this.expandedStaffKeys.add(key);
    }
    this.expandedStaffVersion += 1;
    this.host.requestUpdate();
  }

  /**
   * 職員レコードを追加または更新する
   */
  async saveStaff(
    input: Omit<StaffRecord, "id">,
    editingId?: number,
  ): Promise<void> {
    const errors = validateStaffInput(input);
    if (errors.length > 0) {
      throw new Error(errors.join(" "));
    }

    const normalized = normalizeStaffInput(input);
    if (typeof editingId === "number") {
      await directoryDb.updateStaff(editingId, normalized);
      this.showToast(`職員「${normalized.name}」を更新しました`);
    } else {
      await directoryDb.addStaff(normalized);
      this.showToast(`職員「${normalized.name}」を追加しました`);
    }
    await this.reloadStaffRecords();
  }

  /**
   * 職員レコードを削除する
   */
  async removeStaff(id: number): Promise<void> {
    await directoryDb.deleteStaff(id);
    await this.reloadStaffRecords();
    this.showToast("職員レコードを削除しました");
  }

  /**
   * 組織レコードを追加または更新する
   */
  async saveOrganization(
    input: Omit<OrganizationRecord, "id">,
    editingId?: number,
  ): Promise<void> {
    const errors = validateOrganizationInput(input);
    if (errors.length > 0) {
      throw new Error(errors.join(" "));
    }

    const normalized = normalizeOrganizationInput(input);
    if (typeof editingId === "number") {
      await directoryDb.updateOrganization(editingId, normalized);
      this.showToast(`組織「${normalized.department}」を更新しました`);
    } else {
      await directoryDb.addOrganization(normalized);
      this.showToast(`組織「${normalized.department}」を追加しました`);
    }
    await this.reloadOrganizationRecords();
  }

  /**
   * 組織レコードを削除する
   */
  async removeOrganization(id: number): Promise<void> {
    await directoryDb.deleteOrganization(id);
    await this.reloadOrganizationRecords();
    this.showToast("組織レコードを削除しました");
  }

  /**
   * その他レコードを追加または更新する
   */
  async saveOther(
    input: Omit<OtherRecord, "id">,
    editingId?: number,
  ): Promise<void> {
    const errors = validateOtherInput(input);
    if (errors.length > 0) {
      throw new Error(errors.join(" "));
    }

    const normalized = normalizeOtherInput(input);
    if (typeof editingId === "number") {
      await directoryDb.updateOther(editingId, normalized);
      this.showToast(`その他「${normalized.companyName}」を更新しました`);
    } else {
      await directoryDb.addOther(normalized);
      this.showToast(`その他「${normalized.companyName}」を追加しました`);
    }
    await this.reloadOtherRecords();
  }

  /**
   * その他レコードを削除する
   */
  async removeOther(id: number): Promise<void> {
    await directoryDb.deleteOther(id);
    await this.reloadOtherRecords();
    this.showToast("その他レコードを削除しました");
  }

  /**
   * インポートファイルを解析し確認ダイアログ用プレビューを準備する
   */
  prepareImport(kind: ImportKind, fileName: string, bytes: Uint8Array): void {
    this.pendingImport = prepareImportPreview(fileName, bytes, kind, {
      staff: this.staff.length,
      organizations: this.organizations.length,
      others: this.others.length,
    });
    this.host.requestUpdate();
  }

  cancelImport(): void {
    this.pendingImport = null;
    this.host.requestUpdate();
  }

  /**
   * プレビュー中のインポートを確定して全件洗い替えを実行する
   */
  async confirmImport(): Promise<void> {
    const preview = this.pendingImport;
    if (!preview) {
      return;
    }

    this.pendingImport = null;
    if (preview.kind === "staff-csv" && preview.staffRecords) {
      await directoryDb.bulkReplaceStaff(preview.staffRecords);
      this.showToast(`職員データを ${preview.staffCount} 件インポートしました`);
      await this.reloadStaffRecords();
    } else if (preview.kind === "org-csv" && preview.organizationRecords) {
      await directoryDb.bulkReplaceOrganizations(preview.organizationRecords);
      this.showToast(
        `組織データを ${preview.organizationCount} 件インポートしました`,
      );
      await this.reloadOrganizationRecords();
    } else if (preview.kind === "other-csv" && preview.otherRecords) {
      await directoryDb.bulkReplaceOthers(preview.otherRecords);
      this.showToast(
        `その他データを ${preview.otherCount} 件インポートしました`,
      );
      await this.reloadOtherRecords();
    } else if (preview.kind === "json") {
      await directoryDb.bulkReplaceAll(
        preview.staffRecords ?? [],
        preview.organizationRecords ?? [],
        preview.otherRecords ?? [],
      );
      this.showToast(
        `JSON（職員 ${preview.staffCount} 件・組織 ${preview.organizationCount} 件・その他 ${preview.otherCount} 件）をインポートしました`,
      );
      await this.reloadRecords();
    }
  }

  exportStaffCsvBytes(): { filename: string; bytes: Uint8Array } {
    const csv = serializeStaffCsv(this.staff);
    return {
      filename: "hubaddress-staff.csv",
      bytes: encodeUtf8WithBom(csv),
    };
  }

  exportOrganizationCsvBytes(): { filename: string; bytes: Uint8Array } {
    const csv = serializeOrganizationCsv(this.organizations);
    return {
      filename: "hubaddress-organizations.csv",
      bytes: encodeUtf8WithBom(csv),
    };
  }

  exportOtherCsvBytes(): { filename: string; bytes: Uint8Array } {
    const csv = serializeOtherCsv(this.others);
    return {
      filename: "hubaddress-others.csv",
      bytes: encodeUtf8WithBom(csv),
    };
  }

  exportDirectoryJsonText(): { filename: string; text: string } {
    return {
      filename: "hubaddress-directory.json",
      text: serializeDirectoryJson(this.staff, this.organizations, this.others),
    };
  }

  async clearAllDirectoryData(): Promise<void> {
    await directoryDb.clearAll();
    await this.reloadRecords();
    this.showToast("すべての職員・組織・その他データを削除しました");
  }

  /**
   * テーマ変更を即時適用・再描画し、ストレージへ永続化する（2フレーム点滅防止）
   */
  async setThemeMode(mode: ThemeMode): Promise<void> {
    this.themeMode = mode;
    applyThemeToRoot(mode);
    this.host.requestUpdate();
    await saveTheme(mode, this.deps.storage);
  }

  /**
   * 職員一覧のソート順を切り替え、即時再並替とストレージ保存を行う
   */
  async setStaffSortMode(mode: StaffSortMode): Promise<void> {
    this.staffSortMode = mode;
    this.updateStaffStore(this.staff);
    this.host.requestUpdate();
    await saveStaffSortMode(mode, this.deps.storage);
  }

  /**
   * 組織一覧のソート順を切り替え、即時再並替とストレージ保存を行う
   */
  async setOrganizationSortMode(mode: OrganizationSortMode): Promise<void> {
    this.organizationSortMode = mode;
    this.updateOrganizationStore(this.organizations);
    this.host.requestUpdate();
    await saveOrganizationSortMode(mode, this.deps.storage);
  }

  /**
   * その他一覧のソート順を切り替え、即時再並替とストレージ保存を行う
   */
  async setOtherSortMode(mode: OtherSortMode): Promise<void> {
    this.otherSortMode = mode;
    this.updateOtherStore(this.others);
    this.host.requestUpdate();
    await saveOtherSortMode(mode, this.deps.storage);
  }

  /**
   * 職員カードでクリックされた所属文字列を組織タブの検索欄にセットして遷移する
   */
  jumpToOrganization(department: string): void {
    const trimmed = department.trim();
    if (trimmed.length === 0) {
      return;
    }

    this.clearOrganizationSearchTimer();
    this.lastDirectoryTab = "organizations";
    this.activeTab = "organizations";
    this.organizationSearchQuery = trimmed;
    this.appliedOrganizationSearchQuery = trimmed;
    this.organizationFilterCache = null;
    this.host.requestUpdate();
  }

  /**
   * 指定フィールドの値をクリップボードへコピーし通知メッセージを表示する
   */
  async copyField(label: string, value: string): Promise<boolean> {
    const copied = await copyTextToClipboard(value, this.deps.clipboard);
    if (copied) {
      this.showToast(`${label}をコピーしました: ${value.trim()}`);
    } else {
      this.showToast(`${label}のコピーに失敗しました`);
    }
    return copied;
  }

  private async copyFormattedText(
    text: string,
    successMessage: string,
    failureMessage: string,
  ): Promise<boolean> {
    const copied = await copyRawTextToClipboard(text, this.deps.clipboard);
    this.showToast(copied ? successMessage : failureMessage);
    return copied;
  }

  /**
   * 職員レコード1件を指定形式（ラベル付き / 見出し付きTSV）でコピーする
   */
  async copyStaffRecord(
    staff: StaffRecord,
    format: RecordCopyFormat,
  ): Promise<boolean> {
    const text = formatStaffForClipboard(staff, format);
    const label = staff.name.trim() || staff.staffId.trim() || "職員";
    const formatName = format === "tsv" ? "TSV形式" : "ラベル付きテキスト";
    return this.copyFormattedText(
      text,
      `職員「${label}」を${formatName}でコピーしました`,
      `職員「${label}」のコピーに失敗しました`,
    );
  }

  /**
   * 組織レコード1件を指定形式（ラベル付き / 見出し付きTSV）でコピーする
   */
  async copyOrganizationRecord(
    org: OrganizationRecord,
    format: RecordCopyFormat,
  ): Promise<boolean> {
    const text = formatOrganizationForClipboard(org, format);
    const label = org.department.trim() || "組織";
    const formatName = format === "tsv" ? "TSV形式" : "ラベル付きテキスト";
    return this.copyFormattedText(
      text,
      `組織「${label}」を${formatName}でコピーしました`,
      `組織「${label}」のコピーに失敗しました`,
    );
  }

  /**
   * 現在表示中（フィルタ・ソート適用後）の職員全件を見出し付きTSV形式でコピーする
   */
  async copyFilteredStaff(): Promise<boolean> {
    const records = this.filteredStaff;
    if (records.length === 0) {
      return false;
    }
    const text = formatStaffListAsTsv(records);
    return this.copyFormattedText(
      text,
      `表示中の職員 ${records.length} 件をTSV形式でコピーしました`,
      "職員データのコピーに失敗しました",
    );
  }

  /**
   * 現在表示中（フィルタ・ソート適用後）の組織全件を見出し付きTSV形式でコピーする
   */
  async copyFilteredOrganizations(): Promise<boolean> {
    const records = this.filteredOrganizations;
    if (records.length === 0) {
      return false;
    }
    const text = formatOrganizationListAsTsv(records);
    return this.copyFormattedText(
      text,
      `表示中の組織 ${records.length} 件をTSV形式でコピーしました`,
      "組織データのコピーに失敗しました",
    );
  }

  /**
   * その他レコード1件を指定形式（ラベル付き / 見出し付きTSV）でコピーする
   */
  async copyOtherRecord(
    other: OtherRecord,
    format: RecordCopyFormat,
  ): Promise<boolean> {
    const text = formatOtherForClipboard(other, format);
    const label =
      other.companyName.trim() || other.contactName.trim() || "その他";
    const formatName = format === "tsv" ? "TSV形式" : "ラベル付きテキスト";
    return this.copyFormattedText(
      text,
      `その他「${label}」を${formatName}でコピーしました`,
      `その他「${label}」のコピーに失敗しました`,
    );
  }

  /**
   * 現在表示中（フィルタ・ソート適用後）のその他全件を見出し付きTSV形式でコピーする
   */
  async copyFilteredOthers(): Promise<boolean> {
    const records = this.filteredOthers;
    if (records.length === 0) {
      return false;
    }
    const text = formatOtherListAsTsv(records);
    return this.copyFormattedText(
      text,
      `表示中のその他 ${records.length} 件をTSV形式でコピーしました`,
      "その他データのコピーに失敗しました",
    );
  }

  showToast(message: string): void {
    this.toastMessage = message;
    if (this.toastTimerId !== undefined) {
      clearTimeout(this.toastTimerId);
    }
    this.toastTimerId = setTimeout(() => {
      this.toastMessage = null;
      this.host.requestUpdate();
    }, 2600);
    this.host.requestUpdate();
  }
}
