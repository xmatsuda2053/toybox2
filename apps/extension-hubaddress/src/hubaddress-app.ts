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
  renderOtherCard,
  renderStaffCard,
} from "./components/directory-cards";
import type {
  OrganizationRecord,
  OtherRecord,
  StaffRecord,
} from "./models/directory.model";
import {
  renderOrganizationColumn,
  renderOtherColumn,
  renderSettingsBodyTemplate,
  renderStaffColumn,
  renderTabButtonsTemplate,
} from "./hubaddress-app.templates";
import { ensureSettingsViewLoaded } from "./components/settings-view";
import {
  createOrganizationFormState,
  createOtherFormState,
  createStaffFormState,
  ensureEditorDialogsLoaded,
  hasActiveEditorDialog,
  renderEditorDialogs,
  toOrganizationRecordInput,
  toOtherRecordInput,
  toStaffRecordInput,
  type DeleteTargetState,
  type OrganizationFormState,
  type OtherFormState,
  type StaffFormState,
} from "./components/editor-dialogs";
import {
  getOrganizationKey,
  getOtherKey,
  getStaffKey,
} from "./utils/directory-filter.utils";
import type { ImportKind } from "./utils/import-preview.utils";

const WIDE_LAYOUT_MEDIA_QUERY = "(min-width: 680px)";

type CachedItemRenderer<T> = {
  version: number;
  fn: (item: T, idx: number) => TemplateResult;
};

function keyById<T extends { id?: number }>(
  item: T,
  fallback: (item: T) => string,
): string {
  return typeof item.id === "number" ? `id:${item.id}` : fallback(item);
}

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
  @state() private otherForm: OtherFormState | null = null;
  @state() private deleteTarget: DeleteTargetState | null = null;
  @state() private isClearAllConfirmOpen = false;
  @state() private pendingFileKind: ImportKind = "json";
  @state() private isWideLayout = false;

  private wideMediaQuery: MediaQueryList | undefined;
  private cachedStaffRenderer: CachedItemRenderer<StaffRecord> | undefined;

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
      otherForm: this.otherForm,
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

  private readonly renderOrganizationItem = (
    org: OrganizationRecord,
    idx: number,
  ): TemplateResult => html`
    <div class="directory-card-list__item">
      ${renderOrganizationCard(org, idx, {
        onCopy: (label, value) => void this.controller.copyField(label, value),
        onCopyRecord: (target, format) =>
          void this.controller.copyOrganizationRecord(target, format),
        onEdit: (target) =>
          (this.orgForm = createOrganizationFormState(target)),
        onDelete: (t) =>
          this.openDeleteTarget("organization", t.id, t.department || "組織"),
      })}
    </div>
  `;

  override connectedCallback(): void {
    super.connectedCallback();
    const matchMedia = globalThis.window?.matchMedia;
    if (typeof matchMedia === "function") {
      this.wideMediaQuery = matchMedia.call(
        globalThis.window,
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

  private getCachedRenderer<T>(
    cache: CachedItemRenderer<T> | undefined,
    version: number,
    build: () => (item: T, idx: number) => TemplateResult,
  ): CachedItemRenderer<T> {
    return cache?.version === version ? cache : { version, fn: build() };
  }

  private getStaffItemRenderer() {
    this.cachedStaffRenderer = this.getCachedRenderer(
      this.cachedStaffRenderer,
      this.controller.expandedStaffVersion,
      () => (staff, idx) => html`
        <div class="directory-card-list__item">
          ${renderStaffCard(staff, idx, {
            isEmailsExpanded: this.controller.isStaffEmailsExpanded(staff),
            onToggleEmails: (target) =>
              this.controller.toggleStaffEmails(target),
            onJumpToDepartment: (dept) =>
              this.controller.jumpToOrganization(dept),
            onCopy: (label, value) =>
              void this.controller.copyField(label, value),
            onCopyRecord: (target, format) =>
              void this.controller.copyStaffRecord(target, format),
            onEdit: (target) => (this.staffForm = createStaffFormState(target)),
            onDelete: (t) =>
              this.openDeleteTarget(
                "staff",
                t.id,
                t.name || t.staffId || "職員",
              ),
          })}
        </div>
      `,
    );
    return this.cachedStaffRenderer.fn;
  }

  private readonly renderOtherItem = (
    other: OtherRecord,
    idx: number,
  ): TemplateResult => html`
    <div class="directory-card-list__item">
      ${renderOtherCard(other, idx, {
        onCopy: (label, value) => void this.controller.copyField(label, value),
        onCopyRecord: (target, format) =>
          void this.controller.copyOtherRecord(target, format),
        onEdit: (target) => (this.otherForm = createOtherFormState(target)),
        onDelete: (t) =>
          this.openDeleteTarget(
            "other",
            t.id,
            t.companyName || t.contactName || "その他",
          ),
      })}
    </div>
  `;

  private openDeleteTarget(
    kind: DeleteTargetState["kind"],
    id: number | undefined,
    label: string,
  ): void {
    if (typeof id === "number") {
      this.deleteTarget = { kind, id, label };
    }
  }

  private applySortSelect<T extends string>(
    event: CustomEvent<{ item?: { value?: string } }>,
    allowed: readonly T[],
    apply: (mode: T) => Promise<void>,
  ): void {
    const value = event.detail?.item?.value as T | undefined;
    if (value && allowed.includes(value)) {
      void apply(value);
    }
  }

  private renderStaffCol(): TemplateResult {
    return renderStaffColumn({
      isActive: this.controller.activeTab === "staff",
      isWideLayout: this.isWideLayout,
      isLoading: this.controller.isLoading,
      items: this.controller.filteredStaff,
      sortMode: this.controller.staffSortMode,
      searchValue: this.controller.staffSearchQuery,
      keyFunction: (s) => keyById(s, getStaffKey),
      renderItem: this.getStaffItemRenderer(),
      onCopyAll: () => void this.controller.copyFilteredStaff(),
      onSortSelect: (e) =>
        this.applySortSelect(e, ["department", "name", "staffId"], (m) =>
          this.controller.setStaffSortMode(m),
        ),
      onAdd: () => (this.staffForm = createStaffFormState()),
      onSearchInput: (val) => this.controller.scheduleStaffSearchQuery(val),
      onSearchClear: () => this.controller.setStaffSearchQuery(""),
    });
  }

  private renderOrganizationCol(): TemplateResult {
    return renderOrganizationColumn({
      isActive: this.controller.activeTab === "organizations",
      isWideLayout: this.isWideLayout,
      isLoading: this.controller.isLoading,
      items: this.controller.filteredOrganizations,
      sortMode: this.controller.organizationSortMode,
      searchValue: this.controller.organizationSearchQuery,
      keyFunction: (o) => keyById(o, getOrganizationKey),
      renderItem: this.renderOrganizationItem,
      onCopyAll: () => void this.controller.copyFilteredOrganizations(),
      onSortSelect: (e) =>
        this.applySortSelect(e, ["registered", "department", "location"], (m) =>
          this.controller.setOrganizationSortMode(m),
        ),
      onAdd: () => (this.orgForm = createOrganizationFormState()),
      onSearchInput: (val) =>
        this.controller.scheduleOrganizationSearchQuery(val),
      onSearchClear: () => this.controller.setOrganizationSearchQuery(""),
    });
  }

  private renderOtherCol(): TemplateResult {
    return renderOtherColumn({
      isActive: this.controller.activeTab === "others",
      isWideLayout: this.isWideLayout,
      isLoading: this.controller.isLoading,
      items: this.controller.filteredOthers,
      sortMode: this.controller.otherSortMode,
      searchValue: this.controller.otherSearchQuery,
      keyFunction: (o) => keyById(o, getOtherKey),
      renderItem: this.renderOtherItem,
      onCopyAll: () => void this.controller.copyFilteredOthers(),
      onSortSelect: (e) =>
        this.applySortSelect(
          e,
          ["registered", "companyName", "contactName"],
          (m) => this.controller.setOtherSortMode(m),
        ),
      onAdd: () => (this.otherForm = createOtherFormState()),
      onSearchInput: (val) => this.controller.scheduleOtherSearchQuery(val),
      onSearchClear: () => this.controller.setOtherSearchQuery(""),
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

  private async handleConfirmDelete(): Promise<void> {
    const target = this.deleteTarget;
    if (!target) return;
    this.deleteTarget = null;
    const removers = {
      staff: (id: number) => this.controller.removeStaff(id),
      organization: (id: number) => this.controller.removeOrganization(id),
      other: (id: number) => this.controller.removeOther(id),
    };
    await removers[target.kind](target.id);
  }

  private renderBody(): TemplateResult {
    if (this.controller.activeTab === "settings") {
      return renderSettingsBodyTemplate({
        staffCount: this.controller.staff.length,
        organizationCount: this.controller.organizations.length,
        otherCount: this.controller.others.length,
        themeMode: this.controller.themeMode,
        onChangeTheme: (mode) => void this.controller.setThemeMode(mode),
        onRequestImport: (kind) => this.openFilePicker(kind),
        onExportStaffCsv: () => this.controller.exportStaffCsvBytes(),
        onExportOrgCsv: () => this.controller.exportOrganizationCsvBytes(),
        onExportOtherCsv: () => this.controller.exportOtherCsvBytes(),
        onExportJson: () => this.controller.exportDirectoryJsonText(),
        onRequestClearAll: () => (this.isClearAllConfirmOpen = true),
      });
    }

    return html`
      <main class="hubaddress-shell__body">
        <div class="hubaddress-shell__split-grid">
          ${this.renderStaffCol()} ${this.renderOrganizationCol()}
          ${this.renderOtherCol()}
        </div>
      </main>
    `;
  }

  private renderDialogs(): TemplateResult {
    return renderEditorDialogs({
      ...this.buildDialogState(),
      onUpdateStaffForm: (patch) => {
        if (this.staffForm) this.staffForm = { ...this.staffForm, ...patch };
      },
      onSaveStaffForm: () =>
        void this.submitForm(
          this.staffForm,
          (f) => this.controller.saveStaff(toStaffRecordInput(f), f.editingId),
          (next) => (this.staffForm = next),
        ),
      onCloseStaffForm: () => (this.staffForm = null),
      onUpdateOrgForm: (patch) => {
        if (this.orgForm) this.orgForm = { ...this.orgForm, ...patch };
      },
      onSaveOrgForm: () =>
        void this.submitForm(
          this.orgForm,
          (f) =>
            this.controller.saveOrganization(
              toOrganizationRecordInput(f),
              f.editingId,
            ),
          (next) => (this.orgForm = next),
        ),
      onCloseOrgForm: () => (this.orgForm = null),
      onUpdateOtherForm: (patch) => {
        if (this.otherForm) this.otherForm = { ...this.otherForm, ...patch };
      },
      onSaveOtherForm: () =>
        void this.submitForm(
          this.otherForm,
          (f) => this.controller.saveOther(toOtherRecordInput(f), f.editingId),
          (next) => (this.otherForm = next),
        ),
      onCloseOtherForm: () => (this.otherForm = null),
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
      ${renderTabButtonsTemplate({
        activeTab: this.controller.activeTab,
        hasActiveSearchFilter: this.controller.hasActiveSearchFilter,
        onSelectTab: (tab) => this.controller.setActiveTab(tab),
        onClearAllFilters: () => this.controller.clearAllSearchQueries(),
        onToggleSettings: () => this.controller.toggleSettingsTab(),
      })}
      ${this.renderBody()} ${this.renderDialogs()}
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
