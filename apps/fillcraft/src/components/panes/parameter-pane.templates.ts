import { html, nothing, type HTMLTemplateResult } from "lit";
import type { DatePickerChangeEventDetail } from "@shared/components/datepicker-input";
import {
  DATE_OUTPUT_FORMATS,
  DATE_OUTPUT_FORMAT_LABELS,
  PARAMETER_TYPES,
  PARAMETER_TYPE_LABELS,
} from "../../constants/template.constants";
import type { ListSetRecord } from "../../db/models/index";
import type {
  ChoiceParameterDefinition,
  DateDefaultMode,
  DateOutputFormat,
  DateParameterDefinition,
  ParameterDefinition,
  ParameterType,
  TextParameterDefinition,
} from "../../types/domain/template.type";
import { resolveChoiceOptions } from "../../utils/parameter-editor.utils";

export interface ParameterInputCallbacks {
  onChangeValue: (name: string, value: string) => void;
  onFocusParam: (name: string) => void;
  onBlurParam: () => void;
  onResetDateParam: (name: string) => void;
}

export interface ParameterConfigCallbacks {
  onChangeType: (name: string, nextType: ParameterType) => void;
  onUpdateParam: (name: string, nextParam: ParameterDefinition) => void;
  onAddInlineOption: (name: string, label: string) => void;
  onRemoveInlineOption: (name: string, index: number) => void;
  onMoveInlineOption: (name: string, index: number, direction: -1 | 1) => void;
  onOpenListSetDialog: (name: string) => void;
}

function readInputValue(e: Event): string {
  const target = e.target as { value?: string } | null;
  return target?.value ?? "";
}

function readChecked(e: Event): boolean {
  const target = e.target as { checked?: boolean } | null;
  return Boolean(target?.checked);
}

function renderTextInputField(
  param: TextParameterDefinition,
  value: string,
  cb: ParameterInputCallbacks,
): HTMLTemplateResult {
  if (param.multiline) {
    return html`
      <wa-textarea
        data-param-name="${param.name}"
        label="${param.name}"
        rows="4"
        .value=${value}
        @focusin=${() => cb.onFocusParam(param.name)}
        @focusout=${cb.onBlurParam}
        @input=${(e: Event) => cb.onChangeValue(param.name, readInputValue(e))}
      ></wa-textarea>
    `;
  }
  return html`
    <wa-input
      data-param-name="${param.name}"
      label="${param.name}"
      .value=${value}
      @focusin=${() => cb.onFocusParam(param.name)}
      @focusout=${cb.onBlurParam}
      @input=${(e: Event) => cb.onChangeValue(param.name, readInputValue(e))}
    ></wa-input>
  `;
}

function renderRadioInputField(
  param: ChoiceParameterDefinition,
  value: string,
  listSets: readonly ListSetRecord[],
  cb: ParameterInputCallbacks,
): HTMLTemplateResult {
  const options = resolveChoiceOptions(param, listSets);
  if (options.length === 0) {
    return html`<div
      class="parameter-pane__empty"
      data-param-name="${param.name}"
    >
      ${param.name}: 選択肢が未設定です
    </div>`;
  }
  return html`
    <wa-radio-group
      data-param-name="${param.name}"
      label="${param.name}"
      .value=${value}
      @focusin=${() => cb.onFocusParam(param.name)}
      @focusout=${cb.onBlurParam}
      @change=${(e: Event) => cb.onChangeValue(param.name, readInputValue(e))}
    >
      ${options.map((opt) => html`<wa-radio value="${opt}">${opt}</wa-radio>`)}
    </wa-radio-group>
  `;
}

function renderSelectInputField(
  param: ChoiceParameterDefinition,
  value: string,
  listSets: readonly ListSetRecord[],
  cb: ParameterInputCallbacks,
): HTMLTemplateResult {
  const options = resolveChoiceOptions(param, listSets);
  return html`
    <wa-select
      data-param-name="${param.name}"
      label="${param.name}"
      with-clear
      .value=${value}
      @focusin=${() => cb.onFocusParam(param.name)}
      @focusout=${cb.onBlurParam}
      @change=${(e: Event) => cb.onChangeValue(param.name, readInputValue(e))}
      @wa-clear=${() => cb.onChangeValue(param.name, "")}
    >
      ${options.map(
        (opt) => html`<wa-option value="${opt}">${opt}</wa-option>`,
      )}
    </wa-select>
  `;
}

function renderDateInputField(
  param: DateParameterDefinition,
  value: string,
  cb: ParameterInputCallbacks,
): HTMLTemplateResult {
  const isDateTime = param.type === "datetime";
  const resetBtnId = `btn-reset-date-${param.name}`;
  const resetLabel = isDateTime ? "現在日時にリセット" : "当日日付にリセット";
  return html`
    <div
      class="parameter-pane__field"
      @focusin=${() => cb.onFocusParam(param.name)}
      @focusout=${cb.onBlurParam}
    >
      <label class="parameter-pane__label">${param.name}</label>
      <div class="parameter-pane__date-row">
        <datepicker-input
          class="parameter-pane__date-picker"
          data-param-name="${param.name}"
          size="s"
          ?enable-time=${isDateTime}
          ?default-now=${isDateTime && param.dateDefaultMode === "today"}
          .value=${value}
          @datepicker-change=${(
            e: CustomEvent<DatePickerChangeEventDetail>,
          ) => {
            cb.onChangeValue(param.name, e.detail?.value ?? "");
          }}
        ></datepicker-input>
        <wa-button
          id="${resetBtnId}"
          size="s"
          variant="neutral"
          appearance="plain"
          aria-label="${resetLabel}"
          @click=${() => cb.onResetDateParam(param.name)}
        >
          <wa-icon name="clock-rotate-left-solid-full"></wa-icon>
        </wa-button>
        <wa-tooltip for="${resetBtnId}" trigger="hover">
          ${resetLabel}
        </wa-tooltip>
      </div>
    </div>
  `;
}

/** 作成モード用パラメータ入力フォームを描画する */
export function renderParameterInputField(
  param: ParameterDefinition,
  value: string,
  listSets: readonly ListSetRecord[],
  cb: ParameterInputCallbacks,
): HTMLTemplateResult {
  switch (param.type) {
    case "text":
      return renderTextInputField(param, value, cb);
    case "radio":
      return renderRadioInputField(param, value, listSets, cb);
    case "select":
      return renderSelectInputField(param, value, listSets, cb);
    case "date":
    case "datetime":
      return renderDateInputField(param, value, cb);
  }
}

function renderTextConfigBody(
  param: TextParameterDefinition,
  cb: ParameterConfigCallbacks,
): HTMLTemplateResult {
  return html`
    <div class="parameter-pane__row parameter-pane__switches">
      <wa-switch
        ?checked=${param.multiline}
        @change=${(e: Event) => {
          const multiline = readChecked(e);
          cb.onUpdateParam(param.name, {
            ...param,
            multiline,
            bulleted: multiline ? param.bulleted : false,
          });
        }}
      >
        複数行入力
      </wa-switch>
      <wa-switch
        ?checked=${param.bulleted}
        ?disabled=${!param.multiline}
        @change=${(e: Event) =>
          cb.onUpdateParam(param.name, { ...param, bulleted: readChecked(e) })}
      >
        箇条書き
      </wa-switch>
    </div>
    <wa-input
      class="parameter-pane__default-input"
      label="初期値"
      size="s"
      .value=${param.defaultValue}
      @input=${(e: Event) =>
        cb.onUpdateParam(param.name, {
          ...param,
          defaultValue: readInputValue(e),
        })}
    ></wa-input>
  `;
}

function renderInlineOptionRow(
  paramName: string,
  opt: string,
  idx: number,
  total: number,
  cb: ParameterConfigCallbacks,
): HTMLTemplateResult {
  return html`
    <div class="parameter-pane__option-item">
      <span>${opt}</span>
      <div class="parameter-pane__option-actions">
        <wa-button
          size="s"
          appearance="plain"
          aria-label="上へ移動"
          ?disabled=${idx === 0}
          @click=${() => cb.onMoveInlineOption(paramName, idx, -1)}
        >
          <wa-icon name="angle-up-solid-full"></wa-icon>
        </wa-button>
        <wa-button
          size="s"
          appearance="plain"
          aria-label="下へ移動"
          ?disabled=${idx === total - 1}
          @click=${() => cb.onMoveInlineOption(paramName, idx, 1)}
        >
          <wa-icon name="angle-down-solid-full"></wa-icon>
        </wa-button>
        <wa-button
          class="parameter-pane__delete-btn"
          size="s"
          appearance="plain"
          aria-label="削除"
          @click=${() => cb.onRemoveInlineOption(paramName, idx)}
        >
          <wa-icon name="xmark-solid-full"></wa-icon>
        </wa-button>
      </div>
    </div>
  `;
}

function renderInlineOptionsList(
  param: ChoiceParameterDefinition,
  cb: ParameterConfigCallbacks,
): HTMLTemplateResult | typeof nothing {
  if (param.inlineOptions.length === 0) return nothing;
  return html`
    <div class="parameter-pane__options-list">
      ${param.inlineOptions.map((opt, idx) =>
        renderInlineOptionRow(
          param.name,
          opt,
          idx,
          param.inlineOptions.length,
          cb,
        ),
      )}
    </div>
  `;
}

function submitInlineOptionInput(
  input: HTMLInputElement | null,
  paramName: string,
  cb: ParameterConfigCallbacks,
): void {
  if (!input) return;
  cb.onAddInlineOption(paramName, input.value);
  input.value = "";
}

function renderInlineOptionActionButtons(
  paramName: string,
  cb: ParameterConfigCallbacks,
): HTMLTemplateResult {
  const addBtnId = `btn-add-inline-opt-${paramName}`;
  const listSetBtnId = `btn-open-listset-${paramName}`;
  return html`
    <wa-button
      id="${addBtnId}"
      size="s"
      variant="neutral"
      aria-label="選択肢を追加"
      @click=${(e: Event) => {
        const parent = (e.currentTarget as HTMLElement).parentElement;
        const input = parent?.querySelector<HTMLInputElement>(
          `#inline-opt-input-${CSS.escape(paramName)}`,
        );
        submitInlineOptionInput(input ?? null, paramName, cb);
      }}
    >
      <wa-icon name="plus-solid-full"></wa-icon>
    </wa-button>
    <wa-tooltip for="${addBtnId}" trigger="hover">選択肢を追加</wa-tooltip>
    <wa-button
      id="${listSetBtnId}"
      size="s"
      variant="neutral"
      aria-label="リストセット呼び出し"
      @click=${() => cb.onOpenListSetDialog(paramName)}
    >
      <wa-icon name="list-ul-solid-full"></wa-icon>
    </wa-button>
    <wa-tooltip for="${listSetBtnId}" trigger="hover">
      リストセット呼び出し
    </wa-tooltip>
  `;
}

function renderInlineOptionsEditor(
  param: ChoiceParameterDefinition,
  cb: ParameterConfigCallbacks,
): HTMLTemplateResult {
  const inputId = `inline-opt-input-${param.name}`;
  return html`
    <div class="parameter-pane__options-section">
      <label class="parameter-pane__label" for="${inputId}">
        選択肢を追加
      </label>
      <div class="parameter-pane__add-row">
        <wa-input
          id="${inputId}"
          class="parameter-pane__add-input"
          size="s"
          placeholder="項目名を入力..."
          @keydown=${(e: KeyboardEvent) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            submitInlineOptionInput(
              e.target as HTMLInputElement,
              param.name,
              cb,
            );
          }}
        ></wa-input>
        ${renderInlineOptionActionButtons(param.name, cb)}
      </div>
    </div>
    ${renderInlineOptionsList(param, cb)}
  `;
}

function renderChoiceConfigBody(
  param: ChoiceParameterDefinition,
  listSets: readonly ListSetRecord[],
  cb: ParameterConfigCallbacks,
): HTMLTemplateResult {
  const options = resolveChoiceOptions(param, listSets);
  return html`
    ${renderInlineOptionsEditor(param, cb)}
    <wa-select
      class="parameter-pane__default-input"
      label="初期選択値"
      size="s"
      with-clear
      .value=${param.defaultValue}
      @change=${(e: Event) =>
        cb.onUpdateParam(param.name, {
          ...param,
          defaultValue: readInputValue(e),
        })}
      @wa-clear=${() =>
        cb.onUpdateParam(param.name, { ...param, defaultValue: "" })}
    >
      ${options.map(
        (opt) => html`<wa-option value="${opt}">${opt}</wa-option>`,
      )}
    </wa-select>
  `;
}

export interface ListSetDialogRenderOptions {
  targetParamName: string | null;
  listSets: readonly ListSetRecord[];
  selectedIds: readonly number[];
  onToggle: (listSetId: number, checked: boolean) => void;
  onClose: () => void;
  onConfirm: () => void;
}

function renderListSetDialogBody(
  listSets: readonly ListSetRecord[],
  selectedIds: readonly number[],
  onToggle: (listSetId: number, checked: boolean) => void,
): HTMLTemplateResult {
  if (listSets.length === 0) {
    return html`<p class="parameter-pane__dialog-empty">
      登録済みのリストセットがありません
    </p>`;
  }
  return html`
    <div class="parameter-pane__dialog-list">
      ${listSets.map((ls) => {
        const id = ls.id;
        if (id === undefined) return nothing;
        return html`
          <div class="parameter-pane__dialog-item">
            <wa-checkbox
              size="s"
              ?checked=${selectedIds.includes(id)}
              @change=${(e: Event) => onToggle(id, readChecked(e))}
            >
              ${ls.name}
            </wa-checkbox>
            <div class="parameter-pane__dialog-options">
              ${ls.options.join(" / ")}
            </div>
          </div>
        `;
      })}
    </div>
  `;
}

/** リストセット選択ダイアログを描画する */
export function renderListSetPickerDialog(
  opts: ListSetDialogRenderOptions,
): HTMLTemplateResult {
  const {
    targetParamName,
    listSets,
    selectedIds,
    onToggle,
    onClose,
    onConfirm,
  } = opts;
  return html`
    <wa-dialog
      class="parameter-pane__dialog"
      label="リストセット呼び出し"
      ?open=${targetParamName !== null}
      @wa-after-hide=${onClose}
    >
      ${renderListSetDialogBody(listSets, selectedIds, onToggle)}
      <wa-button slot="footer" variant="neutral" @click=${onClose}>
        キャンセル
      </wa-button>
      <wa-button
        slot="footer"
        variant="brand"
        ?disabled=${selectedIds.length === 0}
        @click=${onConfirm}
      >
        追加
      </wa-button>
    </wa-dialog>
  `;
}

function renderDateConfigBody(
  param: DateParameterDefinition,
  cb: ParameterConfigCallbacks,
): HTMLTemplateResult {
  const todayLabel = param.type === "datetime" ? "当日日時" : "当日日付";
  const formatLabels = DATE_OUTPUT_FORMAT_LABELS[param.type];
  const currentFormat = param.dateOutputFormat ?? "western";
  return html`
    <wa-radio-group
      label="作成画面の初期値"
      orientation="horizontal"
      size="s"
      .value=${param.dateDefaultMode}
      @change=${(e: Event) => {
        const dateDefaultMode = readInputValue(e) as DateDefaultMode;
        cb.onUpdateParam(param.name, { ...param, dateDefaultMode });
      }}
    >
      <wa-radio value="today">${todayLabel}</wa-radio>
      <wa-radio value="empty">空欄</wa-radio>
    </wa-radio-group>
    <wa-radio-group
      label="出力形式"
      orientation="horizontal"
      size="s"
      .value=${currentFormat}
      @change=${(e: Event) => {
        const dateOutputFormat = readInputValue(e) as DateOutputFormat;
        cb.onUpdateParam(param.name, { ...param, dateOutputFormat });
      }}
    >
      ${DATE_OUTPUT_FORMATS.map(
        (fmt) => html`<wa-radio value="${fmt}">${formatLabels[fmt]}</wa-radio>`,
      )}
    </wa-radio-group>
  `;
}

function renderConfigBodyByType(
  param: ParameterDefinition,
  listSets: readonly ListSetRecord[],
  cb: ParameterConfigCallbacks,
): HTMLTemplateResult {
  switch (param.type) {
    case "text":
      return renderTextConfigBody(param, cb);
    case "radio":
    case "select":
      return renderChoiceConfigBody(param, listSets, cb);
    case "date":
    case "datetime":
      return renderDateConfigBody(param, cb);
  }
}

/** 編集モード用パラメータ属性設定カードを描画する */
export function renderParameterConfigCard(
  param: ParameterDefinition,
  listSets: readonly ListSetRecord[],
  cb: ParameterConfigCallbacks,
): HTMLTemplateResult {
  return html`
    <div class="parameter-pane__card">
      <div class="parameter-pane__card-header">
        <span class="parameter-pane__param-name">{{${param.name}}}</span>
        <wa-select
          size="s"
          aria-label="${param.name} の属性"
          .value=${param.type}
          @change=${(e: Event) =>
            cb.onChangeType(param.name, readInputValue(e) as ParameterType)}
        >
          ${PARAMETER_TYPES.map(
            (type) =>
              html`<wa-option value="${type}"
                >${PARAMETER_TYPE_LABELS[type]}</wa-option
              >`,
          )}
        </wa-select>
      </div>
      ${renderConfigBodyByType(param, listSets, cb) ?? nothing}
    </div>
  `;
}
