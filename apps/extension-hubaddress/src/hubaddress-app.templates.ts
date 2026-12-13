import { html, nothing, type TemplateResult } from "lit";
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
} from "./models/directory.model";
import { renderSettingsView } from "./components/settings-view";
import type { ImportKind } from "./utils/import-preview.utils";
import { triggerFileDownload } from "./utils/download.utils";

export interface SortOption<T extends string> {
  readonly value: T;
  readonly label: string;
}

export const STAFF_SORT_OPTIONS: readonly SortOption<StaffSortMode>[] = [
  { value: "department", label: "所属部署・氏名" },
  { value: "name", label: "氏名" },
  { value: "staffId", label: "職員番号" },
] as const;

export const ORGANIZATION_SORT_OPTIONS: readonly SortOption<OrganizationSortMode>[] =
  [
    { value: "registered", label: "登録順" },
    { value: "department", label: "組織名" },
    { value: "location", label: "場所" },
  ] as const;

export const OTHER_SORT_OPTIONS: readonly SortOption<OtherSortMode>[] = [
  { value: "registered", label: "登録順" },
  { value: "companyName", label: "会社名" },
  { value: "contactName", label: "担当者名" },
] as const;

export function getSortOptionLabel<T extends string>(
  options: readonly SortOption<T>[],
  mode: T,
  fallback: string,
): string {
  return options.find((option) => option.value === mode)?.label ?? fallback;
}

function renderTabActionsTemplate(params: {
  isSettings: boolean;
  hasActiveSearchFilter: boolean;
  onClearAllFilters: () => void;
  onToggleSettings: () => void;
}): TemplateResult {
  return html`
    <div class="hubaddress-shell__tab-actions">
      <wa-button
        id="clear-all-filters-btn"
        size="s"
        variant="neutral"
        appearance="outlined"
        ?disabled=${params.isSettings || !params.hasActiveSearchFilter}
        aria-label="検索フィルタをクリア"
        @click=${params.onClearAllFilters}
      >
        <wa-icon name="xmark-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for="clear-all-filters-btn" trigger="hover"
        >検索フィルタをクリア</wa-tooltip
      >
      <wa-button
        id="hubaddress-settings-btn"
        size="s"
        variant=${params.isSettings ? "brand" : "neutral"}
        appearance=${params.isSettings ? "filled" : "outlined"}
        aria-label="設定"
        aria-pressed=${String(params.isSettings)}
        @click=${params.onToggleSettings}
      >
        <wa-icon name="gear-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for="hubaddress-settings-btn" trigger="hover"
        >設定</wa-tooltip
      >
    </div>
  `;
}

const DIRECTORY_TABS: readonly {
  readonly id: DirectoryTab;
  readonly buttonId: string;
  readonly label: string;
  readonly icon: string;
}[] = [
  {
    id: "staff",
    buttonId: "tab-staff-btn",
    label: "職員",
    icon: "user-solid-full",
  },
  {
    id: "organizations",
    buttonId: "tab-organizations-btn",
    label: "組織",
    icon: "building-solid-full",
  },
  {
    id: "others",
    buttonId: "tab-others-btn",
    label: "その他",
    icon: "ellipsis-solid-full",
  },
];

function renderDirectoryTabButton(
  tab: (typeof DIRECTORY_TABS)[number],
  activeTab: ActiveTab,
  onSelectTab: (tab: DirectoryTab) => void,
): TemplateResult {
  const isActive = activeTab === tab.id;
  return html`
    <wa-button
      id=${tab.buttonId}
      class="hubaddress-shell__tab-btn hubaddress-shell__tab-btn--directory"
      size="s"
      variant=${isActive ? "brand" : "neutral"}
      appearance=${isActive ? "filled" : "outlined"}
      aria-label=${tab.label}
      @click=${() => onSelectTab(tab.id)}
    >
      <span class="hubaddress-shell__tab-content">
        <wa-icon name=${tab.icon}></wa-icon>
        <span class="hubaddress-shell__tab-label">${tab.label}</span>
      </span>
    </wa-button>
    <wa-tooltip
      class="hubaddress-shell__tab-tooltip"
      for=${tab.buttonId}
      trigger="hover"
      >${tab.label}</wa-tooltip
    >
  `;
}

export function renderTabButtonsTemplate(params: {
  activeTab: ActiveTab;
  hasActiveSearchFilter: boolean;
  onSelectTab: (tab: DirectoryTab) => void;
  onClearAllFilters: () => void;
  onToggleSettings: () => void;
}): TemplateResult {
  const isSettings = params.activeTab === "settings";

  return html`
    <nav class="hubaddress-shell__tabs" aria-label="表示切り替え">
      ${DIRECTORY_TABS.map((tab) =>
        renderDirectoryTabButton(tab, params.activeTab, params.onSelectTab),
      )}
      ${renderTabActionsTemplate({
        isSettings,
        hasActiveSearchFilter: params.hasActiveSearchFilter,
        onClearAllFilters: params.onClearAllFilters,
        onToggleSettings: params.onToggleSettings,
      })}
    </nav>
  `;
}

function renderSortDropdownTemplate<T extends string>(params: {
  buttonId: string;
  ariaLabel: string;
  options: readonly SortOption<T>[];
  currentMode: T;
  currentLabel: string;
  onSelect: (e: CustomEvent<{ item?: { value?: string } }>) => void;
}): TemplateResult {
  return html`
    <wa-dropdown placement="bottom-end" @wa-select=${params.onSelect}>
      <wa-button
        id=${params.buttonId}
        slot="trigger"
        size="xs"
        variant="neutral"
        appearance="outlined"
        aria-label=${params.ariaLabel}
      >
        <wa-icon name="arrow-down-wide-short-solid-full"></wa-icon>
      </wa-button>
      ${params.options.map(
        (option) => html`
          <wa-dropdown-item
            type="checkbox"
            value=${option.value}
            ?checked=${params.currentMode === option.value}
          >
            ${option.label}
          </wa-dropdown-item>
        `,
      )}
    </wa-dropdown>
    <wa-tooltip for=${params.buttonId} trigger="hover"
      >並び順: ${params.currentLabel}</wa-tooltip
    >
  `;
}

export interface DirectoryColumnTemplateParams<TItem, TSort extends string> {
  isActive: boolean;
  shouldRenderList: boolean;
  isLoading: boolean;
  items: readonly TItem[];
  headingTitle: string;
  emptyMessage: string;
  copyAllBtnId: string;
  copyAllAriaLabel: string;
  copyAllTooltip: string;
  sortBtnId: string;
  sortAriaLabel: string;
  sortOptions: readonly SortOption<TSort>[];
  sortMode: TSort;
  sortFallbackLabel: string;
  addBtnId: string;
  addLabel: string;
  searchPlaceholder: string;
  searchValue: string;
  keyFunction: (item: TItem) => string;
  renderItem: (item: TItem, index: number) => TemplateResult;
  onCopyAll: () => void;
  onSortSelect: (e: CustomEvent<{ item?: { value?: string } }>) => void;
  onAdd: () => void;
  onSearchInput: (value: string) => void;
  onSearchClear: () => void;
}

function renderDirectoryColumnBodyTemplate<TItem>(params: {
  isLoading: boolean;
  items: readonly TItem[];
  emptyMessage: string;
  keyFunction: (item: TItem) => string;
  renderItem: (item: TItem, index: number) => TemplateResult;
}): TemplateResult {
  if (params.isLoading) {
    return html`
      <div class="hubaddress-shell__loading" role="status">
        <wa-spinner></wa-spinner>
        <span>読み込み中...</span>
      </div>
    `;
  }
  if (params.items.length === 0) {
    return html`<p class="hubaddress-shell__empty">${params.emptyMessage}</p>`;
  }

  return html`
    <lit-virtualizer
      scroller
      class="directory-card-list"
      .items=${params.items}
      .keyFunction=${params.keyFunction}
      .renderItem=${params.renderItem}
    ></lit-virtualizer>
  `;
}

function renderColumnHeaderActionsTemplate<TItem, TSort extends string>(
  params: DirectoryColumnTemplateParams<TItem, TSort>,
): TemplateResult {
  const sortLabel = getSortOptionLabel(
    params.sortOptions,
    params.sortMode,
    params.sortFallbackLabel,
  );

  return html`
    <div class="hubaddress-shell__column-actions">
      <wa-button
        id=${params.copyAllBtnId}
        size="xs"
        variant="neutral"
        appearance="outlined"
        ?disabled=${params.items.length === 0}
        aria-label=${params.copyAllAriaLabel}
        @click=${params.onCopyAll}
      >
        <wa-icon name="copy-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for=${params.copyAllBtnId} trigger="hover"
        >${params.copyAllTooltip}</wa-tooltip
      >
      ${renderSortDropdownTemplate({
        buttonId: params.sortBtnId,
        ariaLabel: params.sortAriaLabel,
        options: params.sortOptions,
        currentMode: params.sortMode,
        currentLabel: sortLabel,
        onSelect: params.onSortSelect,
      })}
      <wa-button
        id=${params.addBtnId}
        size="xs"
        variant="brand"
        appearance="outlined"
        aria-label=${params.addLabel}
        @click=${params.onAdd}
      >
        <wa-icon name="plus-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for=${params.addBtnId} trigger="hover"
        >${params.addLabel}</wa-tooltip
      >
    </div>
  `;
}

export function renderDirectoryColumnTemplate<TItem, TSort extends string>(
  params: DirectoryColumnTemplateParams<TItem, TSort>,
): TemplateResult {
  return html`
    <section
      class="hubaddress-shell__column"
      data-active=${String(params.isActive)}
    >
      <div class="hubaddress-shell__column-toolbar">
        <div class="hubaddress-shell__column-bar">
          <h2 class="hubaddress-shell__column-heading">
            ${params.headingTitle}
          </h2>
          ${renderColumnHeaderActionsTemplate(params)}
        </div>
        <wa-input
          size="m"
          placeholder=${params.searchPlaceholder}
          .value=${params.searchValue}
          with-clear
          @input=${(e: Event) =>
            params.onSearchInput((e.target as HTMLInputElement).value)}
          @wa-clear=${params.onSearchClear}
        >
          <wa-icon slot="start" name="magnifying-glass-solid-full"></wa-icon>
        </wa-input>
      </div>
      ${
        params.shouldRenderList
          ? renderDirectoryColumnBodyTemplate(params)
          : nothing
      }
    </section>
  `;
}

export interface DirectoryColumnBinding<TItem, TSort extends string> {
  isActive: boolean;
  isWideLayout: boolean;
  isLoading: boolean;
  items: readonly TItem[];
  sortMode: TSort;
  searchValue: string;
  keyFunction: (item: TItem) => string;
  renderItem: (item: TItem, index: number) => TemplateResult;
  onCopyAll: () => void;
  onSortSelect: (e: CustomEvent<{ item?: { value?: string } }>) => void;
  onAdd: () => void;
  onSearchInput: (value: string) => void;
  onSearchClear: () => void;
}

export function renderStaffColumn(
  binding: DirectoryColumnBinding<StaffRecord, StaffSortMode>,
): TemplateResult {
  const count = binding.items.length;
  return renderDirectoryColumnTemplate<StaffRecord, StaffSortMode>({
    ...binding,
    shouldRenderList: binding.isWideLayout || binding.isActive,
    headingTitle: `職員一覧 (${count})`,
    emptyMessage: "該当する職員データがありません。",
    copyAllBtnId: "copy-all-staff-btn",
    copyAllAriaLabel: "表示中の職員をTSV形式でコピー",
    copyAllTooltip: `表示中の職員をコピー (${count}件)`,
    sortBtnId: "sort-staff-btn",
    sortAriaLabel: "職員一覧の並び順を切り替え",
    sortOptions: STAFF_SORT_OPTIONS,
    sortFallbackLabel: "所属部署・氏名",
    addBtnId: "add-staff-btn",
    addLabel: "職員を追加",
    searchPlaceholder: "職員番号・氏名・所属・役職を検索...",
  });
}

export function renderOrganizationColumn(
  binding: DirectoryColumnBinding<OrganizationRecord, OrganizationSortMode>,
): TemplateResult {
  const count = binding.items.length;
  return renderDirectoryColumnTemplate<
    OrganizationRecord,
    OrganizationSortMode
  >({
    ...binding,
    shouldRenderList: binding.isWideLayout || binding.isActive,
    headingTitle: `組織一覧 (${count})`,
    emptyMessage: "該当する組織データがありません。",
    copyAllBtnId: "copy-all-organizations-btn",
    copyAllAriaLabel: "表示中の組織をTSV形式でコピー",
    copyAllTooltip: `表示中の組織をコピー (${count}件)`,
    sortBtnId: "sort-organization-btn",
    sortAriaLabel: "組織一覧の並び順を切り替え",
    sortOptions: ORGANIZATION_SORT_OPTIONS,
    sortFallbackLabel: "登録順",
    addBtnId: "add-organization-btn",
    addLabel: "組織を追加",
    searchPlaceholder: "所属・内線・外線・場所・備考を検索...",
  });
}

export function renderOtherColumn(
  binding: DirectoryColumnBinding<OtherRecord, OtherSortMode>,
): TemplateResult {
  const count = binding.items.length;
  return renderDirectoryColumnTemplate<OtherRecord, OtherSortMode>({
    ...binding,
    shouldRenderList: binding.isWideLayout || binding.isActive,
    headingTitle: `その他一覧 (${count})`,
    emptyMessage: "該当するその他データがありません。",
    copyAllBtnId: "copy-all-others-btn",
    copyAllAriaLabel: "表示中のその他をTSV形式でコピー",
    copyAllTooltip: `表示中のその他をコピー (${count}件)`,
    sortBtnId: "sort-other-btn",
    sortAriaLabel: "その他一覧の並び順を切り替え",
    sortOptions: OTHER_SORT_OPTIONS,
    sortFallbackLabel: "登録順",
    addBtnId: "add-other-btn",
    addLabel: "その他を追加",
    searchPlaceholder: "会社名・担当者名・所属・電話番号を検索...",
  });
}

function runCsvDownload(
  exportFn: () => { filename: string; bytes: Uint8Array },
): void {
  const out = exportFn();
  triggerFileDownload(out.filename, out.bytes, "text/csv;charset=utf-8");
}

export function renderSettingsBodyTemplate(params: {
  staffCount: number;
  organizationCount: number;
  otherCount: number;
  themeMode: ThemeMode;
  onChangeTheme: (mode: ThemeMode) => void;
  onRequestImport: (kind: ImportKind) => void;
  onExportStaffCsv: () => { filename: string; bytes: Uint8Array };
  onExportOrgCsv: () => { filename: string; bytes: Uint8Array };
  onExportOtherCsv: () => { filename: string; bytes: Uint8Array };
  onExportJson: () => { filename: string; text: string };
  onRequestClearAll: () => void;
}): TemplateResult {
  return html`
    <main class="hubaddress-shell__body hubaddress-shell__body--scrollable">
      ${renderSettingsView({
        staffCount: params.staffCount,
        organizationCount: params.organizationCount,
        otherCount: params.otherCount,
        themeMode: params.themeMode,
        onChangeTheme: params.onChangeTheme,
        onRequestImport: params.onRequestImport,
        onExportStaffCsv: () => runCsvDownload(params.onExportStaffCsv),
        onExportOrgCsv: () => runCsvDownload(params.onExportOrgCsv),
        onExportOtherCsv: () => runCsvDownload(params.onExportOtherCsv),
        onExportJson: () => {
          const out = params.onExportJson();
          triggerFileDownload(out.filename, out.text, "application/json");
        },
        onRequestClearAll: params.onRequestClearAll,
      })}
    </main>
  `;
}
