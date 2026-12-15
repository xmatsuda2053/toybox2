import { html, nothing, type TemplateResult } from "lit";
import type {
  OrganizationRecord,
  OtherRecord,
  StaffRecord,
} from "../models/directory.model";
import { parseEmailsInput } from "../utils/directory-validation.utils";
import type { ImportPreview } from "../utils/import-preview.utils";

let dialogLoadPromise: Promise<void> | undefined;

/**
 * ダイアログ（wa-dialog）カスタム要素を遅延ロードする
 */
export function ensureEditorDialogsLoaded(): Promise<void> {
  dialogLoadPromise ??=
    import("@awesome.me/webawesome/dist/components/dialog/dialog.js").then(
      () => undefined,
    );
  return dialogLoadPromise;
}

export interface StaffFormState {
  editingId?: number;
  staffId: string;
  name: string;
  furigana: string;
  department: string;
  title: string;
  emailsText: string;
  error: string | null;
}

export interface OrganizationFormState {
  editingId?: number;
  department: string;
  extra: string;
  location: string;
  title: string;
  extensionNumber: string;
  phoneNumber: string;
  faxNumber: string;
  notes: string;
  error: string | null;
}

export interface OtherFormState {
  editingId?: number;
  companyName: string;
  contactName: string;
  department: string;
  title: string;
  phoneNumber: string;
  faxNumber: string;
  emailsText: string;
  error: string | null;
}

export interface DeleteTargetState {
  kind: "staff" | "organization" | "other";
  id: number;
  label: string;
}

export interface EditorDialogsProps {
  staffForm: StaffFormState | null;
  orgForm: OrganizationFormState | null;
  otherForm: OtherFormState | null;
  deleteTarget: DeleteTargetState | null;
  pendingImport: ImportPreview | null;
  isClearAllConfirmOpen: boolean;
  onUpdateStaffForm: (patch: Partial<StaffFormState>) => void;
  onSaveStaffForm: () => void;
  onCloseStaffForm: () => void;
  onUpdateOrgForm: (patch: Partial<OrganizationFormState>) => void;
  onSaveOrgForm: () => void;
  onCloseOrgForm: () => void;
  onUpdateOtherForm: (patch: Partial<OtherFormState>) => void;
  onSaveOtherForm: () => void;
  onCloseOtherForm: () => void;
  onConfirmDelete: () => void;
  onCancelDelete: () => void;
  onConfirmImport: () => void;
  onCancelImport: () => void;
  onConfirmClearAll: () => void;
  onCancelClearAll: () => void;
}

export function hasActiveEditorDialog(
  state: Pick<
    EditorDialogsProps,
    | "staffForm"
    | "orgForm"
    | "otherForm"
    | "deleteTarget"
    | "pendingImport"
    | "isClearAllConfirmOpen"
  >,
): boolean {
  return Boolean(
    state.staffForm ||
    state.orgForm ||
    state.otherForm ||
    state.deleteTarget ||
    state.pendingImport ||
    state.isClearAllConfirmOpen,
  );
}

export function toStaffRecordInput(
  form: StaffFormState,
): Omit<StaffRecord, "id"> {
  return {
    staffId: form.staffId,
    name: form.name,
    furigana: form.furigana,
    department: form.department,
    title: form.title,
    emails: parseEmailsInput(form.emailsText),
  };
}

export function toOrganizationRecordInput(
  form: OrganizationFormState,
): Omit<OrganizationRecord, "id"> {
  return {
    department: form.department,
    extra: form.extra,
    location: form.location,
    title: form.title,
    extensionNumber: form.extensionNumber,
    phoneNumber: form.phoneNumber,
    faxNumber: form.faxNumber,
    notes: form.notes,
  };
}

export function createStaffFormState(staff?: StaffRecord): StaffFormState {
  return {
    editingId: staff?.id,
    staffId: staff?.staffId ?? "",
    name: staff?.name ?? "",
    furigana: staff?.furigana ?? "",
    department: staff?.department ?? "",
    title: staff?.title ?? "",
    emailsText: staff ? staff.emails.join(", ") : "",
    error: null,
  };
}

export function createOrganizationFormState(
  org?: OrganizationRecord,
): OrganizationFormState {
  return {
    editingId: org?.id,
    department: org?.department ?? "",
    extra: org?.extra ?? "",
    location: org?.location ?? "",
    title: org?.title ?? "",
    extensionNumber: org?.extensionNumber ?? "",
    phoneNumber: org?.phoneNumber ?? "",
    faxNumber: org?.faxNumber ?? "",
    notes: org?.notes ?? "",
    error: null,
  };
}

export function toOtherRecordInput(
  form: OtherFormState,
): Omit<OtherRecord, "id"> {
  return {
    companyName: form.companyName,
    contactName: form.contactName,
    department: form.department,
    title: form.title,
    phoneNumber: form.phoneNumber,
    faxNumber: form.faxNumber,
    emails: parseEmailsInput(form.emailsText),
  };
}

export function createOtherFormState(other?: OtherRecord): OtherFormState {
  return {
    editingId: other?.id,
    companyName: other?.companyName ?? "",
    contactName: other?.contactName ?? "",
    department: other?.department ?? "",
    title: other?.title ?? "",
    phoneNumber: other?.phoneNumber ?? "",
    faxNumber: other?.faxNumber ?? "",
    emailsText: other ? other.emails.join(", ") : "",
    error: null,
  };
}

function readInputValue(event: Event): string {
  return (event.target as HTMLInputElement).value ?? "";
}

function renderStaffDialogFields(
  form: StaffFormState,
  onUpdate: (patch: Partial<StaffFormState>) => void,
): TemplateResult {
  return html`
    <wa-input
      label="氏名 *"
      size="s"
      .value=${form.name}
      @input=${(e: Event) => onUpdate({ name: readInputValue(e), error: null })}
    ></wa-input>
    <wa-input
      label="フリガナ"
      size="s"
      .value=${form.furigana}
      @input=${(e: Event) => onUpdate({ furigana: readInputValue(e) })}
    ></wa-input>
    <wa-input
      label="職員番号"
      size="s"
      .value=${form.staffId}
      @input=${(e: Event) => onUpdate({ staffId: readInputValue(e) })}
    ></wa-input>
    <wa-input
      label="所属"
      size="s"
      .value=${form.department}
      @input=${(e: Event) => onUpdate({ department: readInputValue(e) })}
    ></wa-input>
    <wa-input
      label="役職"
      size="s"
      .value=${form.title}
      @input=${(e: Event) => onUpdate({ title: readInputValue(e) })}
    ></wa-input>
    <wa-textarea
      label="メールアドレス（カンマ区切りで複数入力可）"
      size="s"
      rows="2"
      .value=${form.emailsText}
      @input=${(e: Event) => onUpdate({ emailsText: readInputValue(e) })}
    ></wa-textarea>
  `;
}

function renderStaffDialog(
  props: EditorDialogsProps,
): TemplateResult | typeof nothing {
  const form = props.staffForm;
  if (!form) {
    return nothing;
  }

  const dialogTitle =
    typeof form.editingId === "number" ? "職員情報を編集" : "職員を追加";

  return html`
    <wa-dialog
      label=${dialogTitle}
      open
      @wa-after-hide=${props.onCloseStaffForm}
    >
      <div class="editor-dialog__form">
        ${renderStaffDialogFields(form, props.onUpdateStaffForm)}
        ${
          form.error
            ? html`<p class="editor-dialog__error">${form.error}</p>`
            : nothing
        }
      </div>
      <div slot="footer" class="editor-dialog__footer">
        <wa-button size="s" @click=${props.onCloseStaffForm}>
          キャンセル
        </wa-button>
        <wa-button size="s" variant="brand" @click=${props.onSaveStaffForm}>
          保存
        </wa-button>
      </div>
    </wa-dialog>
  `;
}

function renderOrgBasicFields(
  form: OrganizationFormState,
  onUpdate: (patch: Partial<OrganizationFormState>) => void,
): TemplateResult {
  return html`
    <wa-input
      label="所属 *"
      size="s"
      .value=${form.department}
      @input=${(e: Event) =>
        onUpdate({ department: readInputValue(e), error: null })}
    ></wa-input>
    <wa-input
      label="場所（建物・施設など）"
      size="s"
      .value=${form.location}
      @input=${(e: Event) => onUpdate({ location: readInputValue(e) })}
    ></wa-input>
    <wa-input
      label="その他（階・部屋など）"
      size="s"
      .value=${form.extra}
      @input=${(e: Event) => onUpdate({ extra: readInputValue(e) })}
    ></wa-input>
    <wa-input
      label="役職・席"
      size="s"
      .value=${form.title}
      @input=${(e: Event) => onUpdate({ title: readInputValue(e) })}
    ></wa-input>
  `;
}

function renderOrgContactFields(
  form: OrganizationFormState,
  onUpdate: (patch: Partial<OrganizationFormState>) => void,
): TemplateResult {
  return html`
    <wa-input
      label="内線番号"
      size="s"
      .value=${form.extensionNumber}
      @input=${(e: Event) => onUpdate({ extensionNumber: readInputValue(e) })}
    ></wa-input>
    <wa-input
      label="外線番号"
      size="s"
      .value=${form.phoneNumber}
      @input=${(e: Event) => onUpdate({ phoneNumber: readInputValue(e) })}
    ></wa-input>
    <wa-input
      label="FAX番号"
      size="s"
      .value=${form.faxNumber}
      @input=${(e: Event) => onUpdate({ faxNumber: readInputValue(e) })}
    ></wa-input>
    <wa-textarea
      label="備考"
      size="s"
      rows="2"
      .value=${form.notes}
      @input=${(e: Event) => onUpdate({ notes: readInputValue(e) })}
    ></wa-textarea>
  `;
}

function renderOrgDialogFields(
  form: OrganizationFormState,
  onUpdate: (patch: Partial<OrganizationFormState>) => void,
): TemplateResult {
  return html`
    ${renderOrgBasicFields(form, onUpdate)}
    ${renderOrgContactFields(form, onUpdate)}
  `;
}

function renderOrgDialog(
  props: EditorDialogsProps,
): TemplateResult | typeof nothing {
  const form = props.orgForm;
  if (!form) {
    return nothing;
  }

  const dialogTitle =
    typeof form.editingId === "number" ? "組織情報を編集" : "組織を追加";

  return html`
    <wa-dialog label=${dialogTitle} open @wa-after-hide=${props.onCloseOrgForm}>
      <div class="editor-dialog__form">
        ${renderOrgDialogFields(form, props.onUpdateOrgForm)}
        ${
          form.error
            ? html`<p class="editor-dialog__error">${form.error}</p>`
            : nothing
        }
      </div>
      <div slot="footer" class="editor-dialog__footer">
        <wa-button size="s" @click=${props.onCloseOrgForm}>
          キャンセル
        </wa-button>
        <wa-button size="s" variant="brand" @click=${props.onSaveOrgForm}>
          保存
        </wa-button>
      </div>
    </wa-dialog>
  `;
}

function renderOtherBasicFields(
  form: OtherFormState,
  onUpdate: (patch: Partial<OtherFormState>) => void,
): TemplateResult {
  return html`
    <wa-input
      label="会社名 *"
      size="s"
      .value=${form.companyName}
      @input=${(e: Event) =>
        onUpdate({ companyName: readInputValue(e), error: null })}
    ></wa-input>
    <wa-input
      label="担当者名 *"
      size="s"
      .value=${form.contactName}
      @input=${(e: Event) =>
        onUpdate({ contactName: readInputValue(e), error: null })}
    ></wa-input>
    <wa-input
      label="所属"
      size="s"
      .value=${form.department}
      @input=${(e: Event) => onUpdate({ department: readInputValue(e) })}
    ></wa-input>
    <wa-input
      label="役職"
      size="s"
      .value=${form.title}
      @input=${(e: Event) => onUpdate({ title: readInputValue(e) })}
    ></wa-input>
  `;
}

function renderOtherContactFields(
  form: OtherFormState,
  onUpdate: (patch: Partial<OtherFormState>) => void,
): TemplateResult {
  return html`
    <wa-input
      label="電話番号"
      size="s"
      .value=${form.phoneNumber}
      @input=${(e: Event) => onUpdate({ phoneNumber: readInputValue(e) })}
    ></wa-input>
    <wa-input
      label="FAX番号"
      size="s"
      .value=${form.faxNumber}
      @input=${(e: Event) => onUpdate({ faxNumber: readInputValue(e) })}
    ></wa-input>
    <wa-textarea
      label="メールアドレス（カンマ区切りで複数入力可）"
      size="s"
      rows="2"
      .value=${form.emailsText}
      @input=${(e: Event) => onUpdate({ emailsText: readInputValue(e) })}
    ></wa-textarea>
  `;
}

function renderOtherDialog(
  props: EditorDialogsProps,
): TemplateResult | typeof nothing {
  const form = props.otherForm;
  if (!form) {
    return nothing;
  }

  const dialogTitle =
    typeof form.editingId === "number" ? "その他情報を編集" : "その他を追加";

  return html`
    <wa-dialog
      label=${dialogTitle}
      open
      @wa-after-hide=${props.onCloseOtherForm}
    >
      <div class="editor-dialog__form">
        ${renderOtherBasicFields(form, props.onUpdateOtherForm)}
        ${renderOtherContactFields(form, props.onUpdateOtherForm)}
        ${
          form.error
            ? html`<p class="editor-dialog__error">${form.error}</p>`
            : nothing
        }
      </div>
      <div slot="footer" class="editor-dialog__footer">
        <wa-button size="s" @click=${props.onCloseOtherForm}>
          キャンセル
        </wa-button>
        <wa-button size="s" variant="brand" @click=${props.onSaveOtherForm}>
          保存
        </wa-button>
      </div>
    </wa-dialog>
  `;
}

function renderDeleteDialog(
  props: EditorDialogsProps,
): TemplateResult | typeof nothing {
  const target = props.deleteTarget;
  if (!target) {
    return nothing;
  }

  return html`
    <wa-dialog label="削除の確認" open @wa-after-hide=${props.onCancelDelete}>
      <p class="editor-dialog__summary">
        「${target.label}」を削除しますか？この操作は元に戻せません。
      </p>
      <div slot="footer" class="editor-dialog__footer">
        <wa-button size="s" @click=${props.onCancelDelete}>
          キャンセル
        </wa-button>
        <wa-button size="s" variant="danger" @click=${props.onConfirmDelete}>
          削除する
        </wa-button>
      </div>
    </wa-dialog>
  `;
}

function renderImportPreviewBody(preview: ImportPreview): TemplateResult {
  const showStaff = preview.kind === "staff-csv" || preview.kind === "json";
  const showOrg = preview.kind === "org-csv" || preview.kind === "json";
  const showOther = preview.kind === "other-csv" || preview.kind === "json";

  return html`
    <div class="editor-dialog__form">
      <p class="editor-dialog__summary">
        ファイル「${preview.fileName}」を取り込み、既存データを置き換えます。
      </p>
      ${
        preview.encoding
          ? html`<p class="editor-dialog__meta">
              判定文字コード: ${preview.encoding.toUpperCase()}
            </p>`
          : nothing
      }
      ${
        showStaff
          ? html`<p class="editor-dialog__meta">
              職員データ: 現在 ${preview.currentStaffCount} 件 → 取込後
              ${preview.staffCount} 件
            </p>`
          : nothing
      }
      ${
        showOrg
          ? html`<p class="editor-dialog__meta">
              組織データ: 現在 ${preview.currentOrganizationCount} 件 → 取込後
              ${preview.organizationCount} 件
            </p>`
          : nothing
      }
      ${
        showOther
          ? html`<p class="editor-dialog__meta">
              その他データ: 現在 ${preview.currentOtherCount} 件 → 取込後
              ${preview.otherCount} 件
            </p>`
          : nothing
      }
    </div>
  `;
}

function renderImportConfirmDialog(
  props: EditorDialogsProps,
): TemplateResult | typeof nothing {
  const preview = props.pendingImport;
  if (!preview) {
    return nothing;
  }

  return html`
    <wa-dialog
      label="インポートの確認（全件洗い替え）"
      open
      @wa-after-hide=${props.onCancelImport}
    >
      ${renderImportPreviewBody(preview)}
      <div slot="footer" class="editor-dialog__footer">
        <wa-button size="s" @click=${props.onCancelImport}>
          キャンセル
        </wa-button>
        <wa-button size="s" variant="brand" @click=${props.onConfirmImport}>
          インポートを実行
        </wa-button>
      </div>
    </wa-dialog>
  `;
}

function renderClearAllDialog(
  props: EditorDialogsProps,
): TemplateResult | typeof nothing {
  if (!props.isClearAllConfirmOpen) {
    return nothing;
  }

  return html`
    <wa-dialog
      label="全データ削除の確認"
      open
      @wa-after-hide=${props.onCancelClearAll}
    >
      <p class="editor-dialog__summary">
        登録されているすべての職員・組織・その他データを削除しますか？この操作は元に戻せません。
      </p>
      <div slot="footer" class="editor-dialog__footer">
        <wa-button size="s" @click=${props.onCancelClearAll}>
          キャンセル
        </wa-button>
        <wa-button size="s" variant="danger" @click=${props.onConfirmClearAll}>
          すべて削除
        </wa-button>
      </div>
    </wa-dialog>
  `;
}

/**
 * 追加・編集・削除・インポート確認ダイアログ群をレンダリングする
 */
export function renderEditorDialogs(props: EditorDialogsProps): TemplateResult {
  return html`
    ${renderStaffDialog(props)} ${renderOrgDialog(props)}
    ${renderOtherDialog(props)} ${renderDeleteDialog(props)}
    ${renderImportConfirmDialog(props)} ${renderClearAllDialog(props)}
  `;
}
