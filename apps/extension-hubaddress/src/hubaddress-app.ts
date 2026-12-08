import {
  LitElement,
  html,
  nothing,
  unsafeCSS,
  type PropertyValues,
  type TemplateResult,
} from "lit";
import { customElement, state } from "lit/decorators.js";
import "@lit-labs/virtualizer";
import shellStyles from "./hubaddress-app.scss?inline";
import cardStyles from "./components/directory-cards.scss?inline";
import settingsStyles from "./components/settings-view.scss?inline";
import dialogStyles from "./components/editor-dialogs.scss?inline";
import { DirectoryController } from "./controllers/directory.controller";
import {
  renderOrganizationCard,
  renderStaffCard,
} from "./components/directory-cards";
import { renderSettingsBodyTemplate } from "./hubaddress-app.templates";
import { ensureSettingsViewLoaded } from "./components/settings-view";
import {
  createOrganizationFormState,
  createStaffFormState,
  ensureEditorDialogsLoaded,
  hasActiveEditorDialog,
  renderEditorDialogs,
  toOrganizationRecordInput,
  toStaffRecordInput,
  type DeleteTargetState,
  type OrganizationFormState,
  type StaffFormState,
} from "./components/editor-dialogs";
import {
  getOrganizationKey,
  getStaffKey,
} from "./utils/directory-filter.utils";
import type { ImportKind } from "./utils/import-preview.utils";
import type {
  OrganizationRecord,
  OrganizationSortMode,
  StaffRecord,
  StaffSortMode,
} from "./models/directory.model";
import {
  ORGANIZATION_SORT_OPTIONS,
  STAFF_SORT_OPTIONS,
  renderDirectoryColumnTemplate,
  renderTabButtonsTemplate,
} from "./hubaddress-app.templates";

const WIDE_LAYOUT_MEDIA_QUERY = "(min-width: 680px)";

/**
 * HubAddress Side Panel アプリケーションルートコンポーネント
 */
@customElement("hubaddress-app")
export class HubAddressApp extends LitElement {
  static styles = [
    unsafeCSS(shellStyles),
    unsafeCSS(cardStyles),
    unsafeCSS(settingsStyles),
    unsafeCSS(dialogStyles),
  ];

  readonly controller = new DirectoryController(this);

  @state() private staffForm: StaffFormState | null = null;
  @state() private orgForm: OrganizationFormState | null = null;
  @state() private deleteTarget: DeleteTargetState | null = null;
  @state() private isClearAllConfirmOpen = false;
  @state() private pendingFileKind: ImportKind = "json";
  @state() private isWideLayout = false;

  private wideMediaQuery: MediaQueryList | undefined;
  private cachedStaffRendererVersion = -1;
  private cachedStaffRenderer:
    ((staff: StaffRecord, index: number) => TemplateResult) | undefined;

  protected override willUpdate(changedProperties: PropertyValues): void {
    super.willUpdate(changedProperties);
    if (this.controller.activeTab === "settings") {
      void ensureSettingsViewLoaded();
    }
    if (hasActiveEditorDialog(this.buildDialogState())) {
      void ensureEditorDialogsLoaded();
    }
  }

  private buildDialogState() {
    return {
      staffForm: this.staffForm,
      orgForm: this.orgForm,
      deleteTarget: this.deleteTarget,
      pendingImport: this.controller.pendingImport,
      isClearAllConfirmOpen: this.isClearAllConfirmOpen,
    };
  }

  private readonly handleWideMediaChange = (
    event: MediaQueryListEvent,
  ): void => {
    this.isWideLayout = event.matches;
  };

  private readonly staffKeyFunction = (staff: StaffRecord): string =>
    typeof staff.id === "number" ? `id:${staff.id}` : getStaffKey(staff);

  private readonly organizationKeyFunction = (
    org: OrganizationRecord,
  ): string =>
    typeof org.id === "number" ? `id:${org.id}` : getOrganizationKey(org);

  private readonly renderOrganizationItem = (
    org: OrganizationRecord,
    idx: number,
  ): TemplateResult => html`
    <div class="directory-card-list__item">
      ${renderOrganizationCard(org, idx, {
        onCopy: (label, value) => void this.controller.copyField(label, value),
        onCopyRecord: (target, format) =>
          void this.controller.copyOrganizationRecord(target, format),
        onEdit: (target) => {
          this.orgForm = createOrganizationFormState(target);
        },
        onDelete: (target) => this.openDeleteOrganization(target),
      })}
    </div>
  `;

  override connectedCallback(): void {
    super.connectedCallback();
    if (
      typeof globalThis.window !== "undefined" &&
      typeof globalThis.window.matchMedia === "function"
    ) {
      this.wideMediaQuery = globalThis.window.matchMedia(
        WIDE_LAYOUT_MEDIA_QUERY,
      );
      this.isWideLayout = this.wideMediaQuery.matches;
      this.wideMediaQuery.addEventListener(
        "change",
        this.handleWideMediaChange,
      );
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.wideMediaQuery?.removeEventListener(
      "change",
      this.handleWideMediaChange,
    );
  }

  private getStaffItemRenderer(): (
    staff: StaffRecord,
    idx: number,
  ) => TemplateResult {
    const version = this.controller.expandedStaffVersion;
    if (
      this.cachedStaffRenderer &&
      this.cachedStaffRendererVersion === version
    ) {
      return this.cachedStaffRenderer;
    }

    this.cachedStaffRendererVersion = version;
    this.cachedStaffRenderer = (
      staff: StaffRecord,
      idx: number,
    ): TemplateResult => html`
      <div class="directory-card-list__item">
        ${renderStaffCard(staff, idx, {
          isEmailsExpanded: this.controller.isStaffEmailsExpanded(staff),
          onToggleEmails: (target) => this.controller.toggleStaffEmails(target),
          onJumpToDepartment: (dept) =>
            this.controller.jumpToOrganization(dept),
          onCopy: (label, value) =>
            void this.controller.copyField(label, value),
          onCopyRecord: (target, format) =>
            void this.controller.copyStaffRecord(target, format),
          onEdit: (target) => {
            this.staffForm = createStaffFormState(target);
          },
          onDelete: (target) => this.openDeleteStaff(target),
        })}
      </div>
    `;
    return this.cachedStaffRenderer;
  }

  private renderTabButtons(): TemplateResult {
    const {
      activeTab,
      hasActiveSearchFilter,
      filteredStaff,
      filteredOrganizations,
    } = this.controller;

    return renderTabButtonsTemplate({
      activeTab,
      hasActiveSearchFilter,
      staffCount: filteredStaff.length,
      organizationCount: filteredOrganizations.length,
      onSelectTab: (tab) => this.controller.setActiveTab(tab),
      onClearAllFilters: () => this.controller.clearAllSearchQueries(),
      onToggleSettings: () => this.controller.toggleSettingsTab(),
    });
  }

  private openDeleteTarget(
    kind: "staff" | "organization",
    id: number | undefined,
    label: string,
  ): void {
    if (typeof id === "number") {
      this.deleteTarget = { kind, id, label };
    }
  }

  private openDeleteStaff(staff: StaffRecord): void {
    this.openDeleteTarget(
      "staff",
      staff.id,
      staff.name || staff.staffId || "職員",
    );
  }

  private openDeleteOrganization(org: OrganizationRecord): void {
    this.openDeleteTarget("organization", org.id, org.department || "組織");
  }

  private handleStaffSortSelect(
    event: CustomEvent<{ item?: { value?: string } }>,
  ): void {
    const value = event.detail?.item?.value;
    if (value === "department" || value === "name" || value === "staffId") {
      void this.controller.setStaffSortMode(value);
    }
  }

  private handleOrganizationSortSelect(
    event: CustomEvent<{ item?: { value?: string } }>,
  ): void {
    const value = event.detail?.item?.value;
    if (
      value === "registered" ||
      value === "department" ||
      value === "location"
    ) {
      void this.controller.setOrganizationSortMode(value);
    }
  }

  private renderStaffColumn(): TemplateResult {
    const items = this.controller.filteredStaff;
    const isActive = this.controller.activeTab === "staff";

    return renderDirectoryColumnTemplate<StaffRecord, StaffSortMode>({
      isActive,
      shouldRenderList: this.isWideLayout || isActive,
      isLoading: this.controller.isLoading,
      items,
      headingTitle: `職員一覧 (${items.length})`,
      emptyMessage: "該当する職員データがありません。",
      copyAllBtnId: "copy-all-staff-btn",
      copyAllAriaLabel: "表示中の職員をTSV形式でコピー",
      copyAllTooltip: `表示中の職員をコピー (${items.length}件)`,
      sortBtnId: "sort-staff-btn",
      sortAriaLabel: "職員一覧の並び順を切り替え",
      sortOptions: STAFF_SORT_OPTIONS,
      sortMode: this.controller.staffSortMode,
      sortFallbackLabel: "所属部署・氏名",
      addBtnId: "add-staff-btn",
      addLabel: "職員を追加",
      searchPlaceholder: "職員番号・氏名・所属・役職を検索...",
      searchValue: this.controller.staffSearchQuery,
      keyFunction: this.staffKeyFunction,
      renderItem: this.getStaffItemRenderer(),
      onCopyAll: () => void this.controller.copyFilteredStaff(),
      onSortSelect: (e) => this.handleStaffSortSelect(e),
      onAdd: () => {
        this.staffForm = createStaffFormState();
      },
      onSearchInput: (val) => this.controller.scheduleStaffSearchQuery(val),
      onSearchClear: () => this.controller.setStaffSearchQuery(""),
    });
  }

  private renderOrganizationColumn(): TemplateResult {
    const items = this.controller.filteredOrganizations;
    const isActive = this.controller.activeTab === "organizations";

    return renderDirectoryColumnTemplate<
      OrganizationRecord,
      OrganizationSortMode
    >({
      isActive,
      shouldRenderList: this.isWideLayout || isActive,
      isLoading: this.controller.isLoading,
      items,
      headingTitle: `組織一覧 (${items.length})`,
      emptyMessage: "該当する組織データがありません。",
      copyAllBtnId: "copy-all-organizations-btn",
      copyAllAriaLabel: "表示中の組織をTSV形式でコピー",
      copyAllTooltip: `表示中の組織をコピー (${items.length}件)`,
      sortBtnId: "sort-organization-btn",
      sortAriaLabel: "組織一覧の並び順を切り替え",
      sortOptions: ORGANIZATION_SORT_OPTIONS,
      sortMode: this.controller.organizationSortMode,
      sortFallbackLabel: "登録順",
      addBtnId: "add-organization-btn",
      addLabel: "組織を追加",
      searchPlaceholder: "所属・内線・外線・場所・備考を検索...",
      searchValue: this.controller.organizationSearchQuery,
      keyFunction: this.organizationKeyFunction,
      renderItem: this.renderOrganizationItem,
      onCopyAll: () => void this.controller.copyFilteredOrganizations(),
      onSortSelect: (e) => this.handleOrganizationSortSelect(e),
      onAdd: () => {
        this.orgForm = createOrganizationFormState();
      },
      onSearchInput: (val) =>
        this.controller.scheduleOrganizationSearchQuery(val),
      onSearchClear: () => this.controller.setOrganizationSearchQuery(""),
    });
  }

  private openFilePicker(kind: ImportKind): void {
    this.pendingFileKind = kind;
    const input = this.shadowRoot?.querySelector(
      "#hubaddress-file-input",
    ) as HTMLInputElement | null;
    if (input) {
      input.value = "";
      input.accept =
        kind === "json" ? ".json,application/json" : ".csv,text/csv";
      input.click();
    }
  }

  private async handleFileSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }

    try {
      const buffer = await file.arrayBuffer();
      this.controller.prepareImport(
        this.pendingFileKind,
        file.name,
        new Uint8Array(buffer),
      );
    } catch (error) {
      const msg = error instanceof Error ? error.message : "読み込み失敗";
      this.controller.showToast(`インポートエラー: ${msg}`);
    }
  }

  private async submitForm<T extends { error: string | null }>(
    form: T | null,
    save: (target: T) => Promise<void>,
    assign: (next: T | null) => void,
  ): Promise<void> {
    if (!form) return;
    try {
      await save(form);
      assign(null);
    } catch (error) {
      assign({
        ...form,
        error: error instanceof Error ? error.message : "保存に失敗しました。",
      });
    }
  }

  private saveStaffForm = () =>
    this.submitForm(
      this.staffForm,
      (f) => this.controller.saveStaff(toStaffRecordInput(f), f.editingId),
      (next) => (this.staffForm = next),
    );

  private saveOrgForm = () =>
    this.submitForm(
      this.orgForm,
      (f) =>
        this.controller.saveOrganization(
          toOrganizationRecordInput(f),
          f.editingId,
        ),
      (next) => (this.orgForm = next),
    );

  private async handleConfirmDelete(): Promise<void> {
    const target = this.deleteTarget;
    if (!target) {
      return;
    }
    this.deleteTarget = null;
    if (target.kind === "staff") {
      await this.controller.removeStaff(target.id);
    } else {
      await this.controller.removeOrganization(target.id);
    }
  }

  private renderBody(): TemplateResult {
    if (this.controller.activeTab === "settings") {
      return renderSettingsBodyTemplate({
        staffCount: this.controller.staff.length,
        organizationCount: this.controller.organizations.length,
        themeMode: this.controller.themeMode,
        onChangeTheme: (mode) => void this.controller.setThemeMode(mode),
        onRequestImport: (kind) => this.openFilePicker(kind),
        onExportStaffCsv: () => this.controller.exportStaffCsvBytes(),
        onExportOrgCsv: () => this.controller.exportOrganizationCsvBytes(),
        onExportJson: () => this.controller.exportDirectoryJsonText(),
        onRequestClearAll: () => {
          this.isClearAllConfirmOpen = true;
        },
      });
    }

    return html`
      <main class="hubaddress-shell__body">
        <div class="hubaddress-shell__split-grid">
          ${this.renderStaffColumn()} ${this.renderOrganizationColumn()}
        </div>
      </main>
    `;
  }

  private renderDialogs(): TemplateResult {
    return renderEditorDialogs({
      ...this.buildDialogState(),
      onUpdateStaffForm: (patch) => {
        if (this.staffForm) {
          this.staffForm = { ...this.staffForm, ...patch };
        }
      },
      onSaveStaffForm: () => void this.saveStaffForm(),
      onCloseStaffForm: () => (this.staffForm = null),
      onUpdateOrgForm: (patch) => {
        if (this.orgForm) {
          this.orgForm = { ...this.orgForm, ...patch };
        }
      },
      onSaveOrgForm: () => void this.saveOrgForm(),
      onCloseOrgForm: () => (this.orgForm = null),
      onConfirmDelete: () => void this.handleConfirmDelete(),
      onCancelDelete: () => (this.deleteTarget = null),
      onConfirmImport: () => void this.controller.confirmImport(),
      onCancelImport: () => this.controller.cancelImport(),
      onConfirmClearAll: () => {
        this.isClearAllConfirmOpen = false;
        void this.controller.clearAllDirectoryData();
      },
      onCancelClearAll: () => (this.isClearAllConfirmOpen = false),
    });
  }

  override render(): TemplateResult {
    const { toastMessage } = this.controller;

    return html`
      <input
        id="hubaddress-file-input"
        class="hubaddress-shell__hidden-input"
        type="file"
        @change=${(e: Event) => void this.handleFileSelected(e)}
      />
      ${this.renderTabButtons()} ${this.renderBody()} ${this.renderDialogs()}
      ${
        toastMessage
          ? html`<div class="hubaddress-shell__toast" role="status">
              ${toastMessage}
            </div>`
          : nothing
      }
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "hubaddress-app": HubAddressApp;
  }
}
