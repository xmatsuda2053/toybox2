import { html, nothing, type HTMLTemplateResult } from "lit";
import type { DatePickerChangeEventDetail } from "@shared/components/datepicker-input";
import {
  DATE_OUTPUT_FORMATS,
  DATE_OUTPUT_FORMAT_LABELS,
  DEFAULT_AUTO_WRAP_LENGTH,
  DEFAULT_LEADING_SPACE_LENGTH,
  DEFAULT_RANGE_DAYS,
  DEFAULT_RANGE_HOURS,
  FISCAL_YEAR_OUTPUT_FORMATS,
  FISCAL_YEAR_OUTPUT_FORMAT_LABELS,
  PARAMETER_TYPES,
  PARAMETER_TYPE_LABELS,
  TEXT_CASE_MODES,
  TEXT_CASE_MODE_LABELS,
} from "../../constants/template.constants";
import type { ListSetRecord } from "../../db/models/index";
import type {
  ChoiceParameterDefinition,
  DateDefaultMode,
  DateOutputFormat,
  DateParameterDefinition,
  FiscalYearOutputFormat,
  FiscalYearParameterDefinition,
  ParameterDefinition,
  ParameterType,
  TextCaseMode,
  TextParameterDefinition,
} from "../../types/domain/template.type";
import { resolveChoiceOptions } from "../../utils/parameter-editor.utils";
import {
  formatFiscalYearValue,
  getFiscalYearOptions,
  parseDateListValues,
} from "../../utils/template-render.utils";

export interface ParameterInputCallbacks {
  onChangeValue: (name: string, value: string) => void;
  onFocusParam: (name: string) => void;
  onBlurParam: () => void;
  onResetDateParam: (name: string, index?: number) => void;
  onAddDateItem: (name: string) => void;
  onRemoveDateItem: (name: string, index: number) => void;
  onChangeDateItemValue: (name: string, index: number, value: string) => void;
}

export interface ParameterConfigCallbacks {
  onChangeType: (name: string, nextType: ParameterType) => void;
  onUpdateParam: (name: string, nextParam: ParameterDefinition) => void;
  onAddInlineOption: (name: string, label: string) => void;
  onRemoveInlineOption: (name: string, index: number) => void;
  onMoveInlineOption: (name: string, index: number, direction: -1 | 1) => void;
  onOpenListSetDialog: (name: string) => void;
  onUnbindListSet: (name: string) => void;
}

function readInputValue(e: Event): string {
  const target = e.target as { value?: string } | null;
  return target?.value ?? "";
}

function readChecked(e: Event): boolean {
  const target = e.target as { checked?: boolean } | null;
  return Boolean(target?.checked);
}

function readPositiveIntInput(e: Event): number | undefined {
  const parsed = Number.parseInt(readInputValue(e), 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
}

function readNonNegativeIntInput(e: Event): number | undefined {
  const raw = readInputValue(e).trim();
  if (!/^\d+$/.test(raw)) return undefined;
  const parsed = Number.parseInt(raw, 10);
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : undefined;
}

/** カード内の別要素へのフォーカス移動か判定し、カード外への移動時のみ true を返す */
export function shouldBlurParamOnFocusOut(
  currentTarget: EventTarget | null,
  relatedTarget: EventTarget | null,
): boolean {
  const container = currentTarget as {
    contains?: (node: Node | null) => boolean;
  } | null;
  if (!container?.contains || !relatedTarget) return true;
  return !container.contains(relatedTarget as Node);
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
        aria-label="${param.name}"
        rows="4"
        .value=${value}
        @input=${(e: Event) => cb.onChangeValue(param.name, readInputValue(e))}
      ></wa-textarea>
    `;
  }
  return html`
    <wa-input
      data-param-name="${param.name}"
      aria-label="${param.name}"
      .value=${value}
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
      選択肢が未設定です
    </div>`;
  }
  return html`
    <wa-radio-group
      data-param-name="${param.name}"
      aria-label="${param.name}"
      .value=${value}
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
      aria-label="${param.name}"
      with-clear
      .value=${value}
      @change=${(e: Event) => cb.onChangeValue(param.name, readInputValue(e))}
      @wa-clear=${() => cb.onChangeValue(param.name, "")}
    >
      ${options.map(
        (opt) => html`<wa-option value="${opt}">${opt}</wa-option>`,
      )}
    </wa-select>
  `;
}

interface DatePickerRowOptions {
  param: DateParameterDefinition;
  value: string;
  resetBtnId: string;
  dataParamName: string;
  onDateChange: (nextValue: string) => void;
  onReset: () => void;
  trailingContent?: HTMLTemplateResult | string;
}

function renderDatePickerRow(opts: DatePickerRowOptions): HTMLTemplateResult {
  const isDateTime = opts.param.type === "datetime";
  const resetLabel = isDateTime ? "現在日時にリセット" : "当日日付にリセット";
  return html`
    <div class="parameter-pane__date-row">
      <datepicker-input
        class="parameter-pane__date-picker"
        data-param-name="${opts.dataParamName}"
        size="s"
        ?enable-time=${isDateTime}
        ?default-now=${isDateTime && opts.param.dateDefaultMode === "today"}
        .value=${opts.value}
        @datepicker-change=${(e: CustomEvent<DatePickerChangeEventDetail>) => {
          opts.onDateChange(e.detail?.value ?? "");
        }}
      ></datepicker-input>
      <wa-button
        id="${opts.resetBtnId}"
        size="s"
        variant="neutral"
        appearance="plain"
        aria-label="${resetLabel}"
        @click=${opts.onReset}
      >
        <wa-icon name="clock-rotate-left-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for="${opts.resetBtnId}" trigger="hover">
        ${resetLabel}
      </wa-tooltip>
      ${opts.trailingContent ?? ""}
    </div>
  `;
}

function renderSingleDateInputField(
  param: DateParameterDefinition,
  value: string,
  cb: ParameterInputCallbacks,
): HTMLTemplateResult {
  return renderDatePickerRow({
    param,
    value,
    resetBtnId: `btn-reset-date-${param.name}`,
    dataParamName: param.name,
    onDateChange: (next) => cb.onChangeValue(param.name, next),
    onReset: () => cb.onResetDateParam(param.name),
  });
}

function renderBulletedDateRow(
  param: DateParameterDefinition,
  itemValue: string,
  index: number,
  total: number,
  cb: ParameterInputCallbacks,
): HTMLTemplateResult {
  const removeBtnId = `btn-remove-date-${param.name}-${index}`;
  const removeButton = html`
    <wa-button
      id="${removeBtnId}"
      class="parameter-pane__delete-btn"
      size="s"
      variant="neutral"
      appearance="plain"
      aria-label="行を削除"
      ?disabled=${total <= 1}
      @click=${() => cb.onRemoveDateItem(param.name, index)}
    >
      <wa-icon name="xmark-solid-full"></wa-icon>
    </wa-button>
    <wa-tooltip for="${removeBtnId}" trigger="hover">行を削除</wa-tooltip>
  `;
  return renderDatePickerRow({
    param,
    value: itemValue,
    resetBtnId: `btn-reset-date-${param.name}-${index}`,
    dataParamName: index === 0 ? param.name : "",
    onDateChange: (next) => cb.onChangeDateItemValue(param.name, index, next),
    onReset: () => cb.onResetDateParam(param.name, index),
    trailingContent: removeButton,
  });
}

function renderBulletedDateInputField(
  param: DateParameterDefinition,
  value: string,
  cb: ParameterInputCallbacks,
): HTMLTemplateResult {
  const items = parseDateListValues(value);
  return html`
    <div class="parameter-pane__field">
      <div class="parameter-pane__date-list">
        ${items.map((itemValue, index) =>
          renderBulletedDateRow(param, itemValue, index, items.length, cb),
        )}
      </div>
      <wa-button
        id="btn-add-date-row-${param.name}"
        class="parameter-pane__add-date-btn"
        size="s"
        variant="neutral"
        appearance="outlined"
        @click=${() => cb.onAddDateItem(param.name)}
      >
        <wa-icon slot="start" name="plus-solid-full"></wa-icon>
        行を追加
      </wa-button>
    </div>
  `;
}

function renderDateInputField(
  param: DateParameterDefinition,
  value: string,
  cb: ParameterInputCallbacks,
): HTMLTemplateResult {
  if (param.bulleted) {
    return renderBulletedDateInputField(param, value, cb);
  }
  return renderSingleDateInputField(param, value, cb);
}

function renderFiscalYearInputField(
  param: FiscalYearParameterDefinition,
  value: string,
  cb: ParameterInputCallbacks,
): HTMLTemplateResult {
  const options = getFiscalYearOptions();
  const outputFormat = param.fiscalYearOutputFormat ?? "western";
  const fullwidth = Boolean(param.fullwidth);
  return html`
    <wa-select
      data-param-name="${param.name}"
      aria-label="${param.name}"
      size="s"
      with-clear
      .value=${value}
      @change=${(e: Event) => cb.onChangeValue(param.name, readInputValue(e))}
      @wa-clear=${() => cb.onChangeValue(param.name, "")}
    >
      ${options.map(
        (year) => html`
          <wa-option value="${String(year)}">
            ${formatFiscalYearValue(year, outputFormat, fullwidth)}
          </wa-option>
        `,
      )}
    </wa-select>
  `;
}

function renderInputControlByType(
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
    case "fiscalYear":
      return renderFiscalYearInputField(param, value, cb);
  }
}

/** 作成モード用パラメータ入力カードを描画する */
export function renderParameterInputField(
  param: ParameterDefinition,
  value: string,
  listSets: readonly ListSetRecord[],
  cb: ParameterInputCallbacks,
  isActive = false,
): HTMLTemplateResult {
  const cardClass = isActive
    ? "parameter-pane__card parameter-pane__card--active"
    : "parameter-pane__card";
  return html`
    <div
      class="${cardClass}"
      @focusin=${() => cb.onFocusParam(param.name)}
      @focusout=${(e: FocusEvent) => {
        if (shouldBlurParamOnFocusOut(e.currentTarget, e.relatedTarget)) {
          cb.onBlurParam();
        }
      }}
    >
      <div class="parameter-pane__card-header">
        <span class="parameter-pane__param-name">${param.name}</span>
      </div>
      ${renderInputControlByType(param, value, listSets, cb)}
    </div>
  `;
}

interface ConfigGroupSpec {
  paramName: string;
  groupKey: string;
  title: string;
  content: HTMLTemplateResult;
}

function renderConfigGroup(spec: ConfigGroupSpec): HTMLTemplateResult {
  const titleId = `param-group-${spec.groupKey}-${spec.paramName}`;
  return html`
    <section class="parameter-pane__group" aria-labelledby="${titleId}">
      <span id="${titleId}" class="parameter-pane__group-title"
        >${spec.title}</span
      >
      ${spec.content}
    </section>
  `;
}

function renderTextCaseRadioGroup(
  param: TextParameterDefinition,
  cb: ParameterConfigCallbacks,
): HTMLTemplateResult {
  return renderConfigGroup({
    paramName: param.name,
    groupKey: "text-case",
    title: "文字種変換",
    content: html`
      <wa-radio-group
        aria-label="${param.name} の文字種変換"
        orientation="horizontal"
        size="s"
        .value=${param.textCaseMode ?? "default"}
        @change=${(e: Event) => {
          const textCaseMode = readInputValue(e) as TextCaseMode;
          cb.onUpdateParam(param.name, { ...param, textCaseMode });
        }}
      >
        ${TEXT_CASE_MODES.map(
          (mode) =>
            html`<wa-radio value="${mode}"
              >${TEXT_CASE_MODE_LABELS[mode]}</wa-radio
            >`,
        )}
      </wa-radio-group>
    `,
  });
}

interface TextNumberOptionSpec {
  label: string;
  inputAriaLabel: string;
  unitLabel: string;
  enabled: boolean;
  value: number;
  onToggle: (checked: boolean) => void;
  onChangeValue: (nextValue: number) => void;
}

interface NumberUnitInputSpec {
  inputAriaLabel: string;
  unitLabel: string;
  value: number;
  min: number;
  fixedUnitWidth?: boolean;
  onInput: (e: Event) => void;
}

function renderNumberUnitInput(spec: NumberUnitInputSpec): HTMLTemplateResult {
  const unitClass = spec.fixedUnitWidth
    ? "parameter-pane__unit parameter-pane__unit--fixed"
    : "parameter-pane__unit";
  return html`
    <div class="parameter-pane__number-field">
      <wa-input
        class="parameter-pane__number-input"
        type="number"
        min="${spec.min}"
        step="1"
        size="s"
        aria-label="${spec.inputAriaLabel}"
        .value=${String(spec.value)}
        @input=${spec.onInput}
      ></wa-input>
      <span class="${unitClass}">${spec.unitLabel}</span>
    </div>
  `;
}

function renderTextCheckboxRow(
  label: string,
  checked: boolean,
  onChange: (checked: boolean) => void,
  trailingContent: HTMLTemplateResult | typeof nothing = nothing,
): HTMLTemplateResult {
  return html`
    <div class="parameter-pane__checkbox-row">
      <wa-checkbox
        size="s"
        ?checked=${checked}
        @change=${(e: Event) => onChange(readChecked(e))}
      >
        ${label}
      </wa-checkbox>
      ${trailingContent}
    </div>
  `;
}

function renderTextNumberOptionRow(
  spec: TextNumberOptionSpec,
): HTMLTemplateResult {
  const trailingInput = spec.enabled
    ? renderNumberUnitInput({
        inputAriaLabel: spec.inputAriaLabel,
        unitLabel: spec.unitLabel,
        value: spec.value,
        min: 1,
        fixedUnitWidth: true,
        onInput: (e: Event) => {
          const next = readPositiveIntInput(e);
          if (next !== undefined) spec.onChangeValue(next);
        },
      })
    : nothing;
  return renderTextCheckboxRow(
    spec.label,
    spec.enabled,
    spec.onToggle,
    trailingInput,
  );
}

function buildTextNumberOptionSpecs(
  param: TextParameterDefinition,
  cb: ParameterConfigCallbacks,
): TextNumberOptionSpec[] {
  const wrapLength = param.autoWrapLength ?? DEFAULT_AUTO_WRAP_LENGTH;
  const leadLength = param.leadingSpaceLength ?? DEFAULT_LEADING_SPACE_LENGTH;
  return [
    {
      label: "指定文字数で自動改行",
      inputAriaLabel: `${param.name} の自動改行文字数`,
      unitLabel: "文字",
      enabled: Boolean(param.autoWrapEnabled),
      value: wrapLength,
      onToggle: (checked) =>
        cb.onUpdateParam(param.name, {
          ...param,
          autoWrapEnabled: checked,
          autoWrapLength: checked ? wrapLength : param.autoWrapLength,
        }),
      onChangeValue: (next) =>
        cb.onUpdateParam(param.name, { ...param, autoWrapLength: next }),
    },
    {
      label: "先頭に指定桁数の半角空白設定",
      inputAriaLabel: `${param.name} の先頭半角空白桁数`,
      unitLabel: "桁",
      enabled: Boolean(param.leadingSpaceEnabled),
      value: leadLength,
      onToggle: (checked) =>
        cb.onUpdateParam(param.name, {
          ...param,
          leadingSpaceEnabled: checked,
          leadingSpaceLength: checked ? leadLength : param.leadingSpaceLength,
        }),
      onChangeValue: (next) =>
        cb.onUpdateParam(param.name, { ...param, leadingSpaceLength: next }),
    },
  ];
}

function renderTextFormatOptions(
  param: TextParameterDefinition,
  cb: ParameterConfigCallbacks,
): HTMLTemplateResult {
  const specs = buildTextNumberOptionSpecs(param, cb);
  return renderConfigGroup({
    paramName: param.name,
    groupKey: "text-format",
    title: "整形オプション",
    content: html`
      <div class="parameter-pane__text-options">
        ${renderTextCheckboxRow(
          "数値をカンマ区切りに変換",
          Boolean(param.commaSeparated),
          (checked) =>
            cb.onUpdateParam(param.name, {
              ...param,
              commaSeparated: checked,
            }),
        )}
        ${specs.map((spec) => renderTextNumberOptionRow(spec))}
      </div>
    `,
  });
}

function renderTextSwitchesBlock(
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
          cb.onUpdateParam(param.name, {
            ...param,
            bulleted: readChecked(e),
          })}
      >
        箇条書き
      </wa-switch>
    </div>
  `;
}

function renderTextInputGroup(
  param: TextParameterDefinition,
  cb: ParameterConfigCallbacks,
): HTMLTemplateResult {
  return renderConfigGroup({
    paramName: param.name,
    groupKey: "text-input",
    title: "入力設定",
    content: html`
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
      ${renderTextSwitchesBlock(param, cb)}
    `,
  });
}

function renderTextConfigBody(
  param: TextParameterDefinition,
  cb: ParameterConfigCallbacks,
): HTMLTemplateResult {
  return html`
    <div class="parameter-pane__groups">
      ${renderTextInputGroup(param, cb)} ${renderTextCaseRadioGroup(param, cb)}
      ${renderTextFormatOptions(param, cb)}
    </div>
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

function renderBoundListSetOptions(
  options: readonly string[],
): HTMLTemplateResult {
  if (options.length === 0) {
    return html`<p class="parameter-pane__dialog-empty">
      リストセットに項目が登録されていません
    </p>`;
  }
  return html`
    <div class="parameter-pane__options-list">
      ${options.map(
        (opt) => html`
          <div
            class="parameter-pane__option-item parameter-pane__option-item--readonly"
          >
            <span>${opt}</span>
          </div>
        `,
      )}
    </div>
  `;
}

function renderBoundListSetSection(
  param: ChoiceParameterDefinition,
  listSets: readonly ListSetRecord[],
  cb: ParameterConfigCallbacks,
): HTMLTemplateResult {
  const boundSet = listSets.find((ls) => ls.id === param.listSetId);
  const options = resolveChoiceOptions(param, listSets);
  const changeBtnId = `btn-change-listset-${param.name}`;
  const unbindBtnId = `btn-unbind-listset-${param.name}`;

  return html`
    <div class="parameter-pane__listset-box">
      <div class="parameter-pane__listset-header">
        <div class="parameter-pane__listset-info">
          <wa-icon name="list-ul-solid-full"></wa-icon>
          <span class="parameter-pane__listset-name">
            ${boundSet?.name ?? "未登録のリストセット"}
          </span>
        </div>
        <div class="parameter-pane__listset-actions">
          <wa-button
            id="${changeBtnId}"
            size="s"
            variant="neutral"
            @click=${() => cb.onOpenListSetDialog(param.name)}
          >
            変更
          </wa-button>
          <wa-button
            id="${unbindBtnId}"
            class="parameter-pane__delete-btn"
            size="s"
            variant="neutral"
            @click=${() => cb.onUnbindListSet(param.name)}
          >
            解除
          </wa-button>
        </div>
      </div>
      ${renderBoundListSetOptions(options)}
    </div>
  `;
}

function renderChoiceConfigBody(
  param: ChoiceParameterDefinition,
  listSets: readonly ListSetRecord[],
  cb: ParameterConfigCallbacks,
): HTMLTemplateResult {
  const options = resolveChoiceOptions(param, listSets);
  return html`
    ${
      param.listSetId !== undefined
        ? renderBoundListSetSection(param, listSets, cb)
        : renderInlineOptionsEditor(param, cb)
    }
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
  selectedId: number | null;
  onSelect: (listSetId: number | null) => void;
  onClose: () => void;
  onConfirm: () => void;
}

function renderListSetDialogBody(
  listSets: readonly ListSetRecord[],
  selectedId: number | null,
  onSelect: (listSetId: number | null) => void,
): HTMLTemplateResult {
  if (listSets.length === 0) {
    return html`<p class="parameter-pane__dialog-empty">
      登録済みのリストセットがありません
    </p>`;
  }
  return html`
    <wa-radio-group
      label="使用するリストセット"
      size="s"
      .value=${selectedId !== null ? String(selectedId) : ""}
      @change=${(e: Event) => {
        const raw = readInputValue(e);
        const parsed = Number(raw);
        onSelect(raw !== "" && Number.isFinite(parsed) ? parsed : null);
      }}
    >
      <div class="parameter-pane__dialog-list">
        ${listSets.map((ls) => {
          const id = ls.id;
          if (id === undefined) return nothing;
          return html`
            <div class="parameter-pane__dialog-item">
              <wa-radio value="${String(id)}">${ls.name}</wa-radio>
              <div class="parameter-pane__dialog-options">
                ${ls.options.join(" / ")}
              </div>
            </div>
          `;
        })}
      </div>
    </wa-radio-group>
  `;
}

/** リストセット選択ダイアログを描画する */
export function renderListSetPickerDialog(
  opts: ListSetDialogRenderOptions,
): HTMLTemplateResult {
  const {
    targetParamName,
    listSets,
    selectedId,
    onSelect,
    onClose,
    onConfirm,
  } = opts;
  return html`
    <wa-dialog
      class="parameter-pane__dialog"
      label="リストセット呼び出し"
      ?open=${targetParamName !== null}
      @wa-after-hide=${(e: Event) => {
        if (e.target !== e.currentTarget) return;
        onClose();
      }}
    >
      ${renderListSetDialogBody(listSets, selectedId, onSelect)}
      <wa-button slot="footer" variant="neutral" @click=${onClose}>
        キャンセル
      </wa-button>
      <wa-button
        slot="footer"
        variant="brand"
        ?disabled=${selectedId === null}
        @click=${onConfirm}
      >
        適用
      </wa-button>
    </wa-dialog>
  `;
}

function renderDateRangeConfigRow(
  param: DateParameterDefinition,
  cb: ParameterConfigCallbacks,
): HTMLTemplateResult | typeof nothing {
  if (!param.rangeEnabled) return nothing;
  const days = param.rangeDays ?? DEFAULT_RANGE_DAYS;
  const hours = param.rangeHours ?? DEFAULT_RANGE_HOURS;
  return html`
    <div class="parameter-pane__sub-option">
      <div class="parameter-pane__row">
        ${renderNumberUnitInput({
          inputAriaLabel: `${param.name} の範囲日数`,
          unitLabel: "日",
          value: days,
          min: 0,
          onInput: (e: Event) => {
            const next = readNonNegativeIntInput(e);
            if (next !== undefined) {
              cb.onUpdateParam(param.name, { ...param, rangeDays: next });
            }
          },
        })}
        ${
          param.type === "datetime"
            ? renderNumberUnitInput({
                inputAriaLabel: `${param.name} の範囲時間`,
                unitLabel: "時間",
                value: hours,
                min: 0,
                onInput: (e: Event) => {
                  const next = readNonNegativeIntInput(e);
                  if (next !== undefined) {
                    cb.onUpdateParam(param.name, {
                      ...param,
                      rangeHours: next,
                    });
                  }
                },
              })
            : nothing
        }
        <span class="parameter-pane__unit">後</span>
      </div>
    </div>
  `;
}

function renderDateDefaultGroup(
  param: DateParameterDefinition,
  cb: ParameterConfigCallbacks,
): HTMLTemplateResult {
  const todayLabel = param.type === "datetime" ? "当日日時" : "当日日付";
  return renderConfigGroup({
    paramName: param.name,
    groupKey: "date-default",
    title: "初期値",
    content: html`
      <wa-radio-group
        aria-label="${param.name} の作成画面の初期値"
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
    `,
  });
}

function renderDateFormatGroup(
  param: DateParameterDefinition,
  cb: ParameterConfigCallbacks,
): HTMLTemplateResult {
  const formatLabels = DATE_OUTPUT_FORMAT_LABELS[param.type];
  const currentFormat = param.dateOutputFormat ?? "western";
  return renderConfigGroup({
    paramName: param.name,
    groupKey: "date-format",
    title: "出力形式",
    content: html`
      <wa-radio-group
        aria-label="${param.name} の出力形式"
        orientation="horizontal"
        size="s"
        .value=${currentFormat}
        @change=${(e: Event) => {
          const dateOutputFormat = readInputValue(e) as DateOutputFormat;
          cb.onUpdateParam(param.name, { ...param, dateOutputFormat });
        }}
      >
        ${DATE_OUTPUT_FORMATS.map(
          (fmt) =>
            html`<wa-radio value="${fmt}">${formatLabels[fmt]}</wa-radio>`,
        )}
      </wa-radio-group>
    `,
  });
}

function renderDateWeekdayOptionBlock(
  param: DateParameterDefinition,
  cb: ParameterConfigCallbacks,
): HTMLTemplateResult {
  const isCompact = param.dateOutputFormat === "compact";
  return html`
    <div class="parameter-pane__switches">
      <wa-switch
        aria-label="${param.name} の曜日を含める"
        ?checked=${param.includeWeekday !== false}
        ?disabled=${isCompact}
        @change=${(e: Event) =>
          cb.onUpdateParam(param.name, {
            ...param,
            includeWeekday: readChecked(e),
          })}
      >
        曜日を含める
      </wa-switch>
    </div>
  `;
}

function renderDateBulletedOptionBlock(
  param: DateParameterDefinition,
  cb: ParameterConfigCallbacks,
): HTMLTemplateResult {
  return html`
    <div class="parameter-pane__switches">
      <wa-switch
        aria-label="${param.name} の箇条書き"
        ?checked=${Boolean(param.bulleted)}
        @change=${(e: Event) =>
          cb.onUpdateParam(param.name, {
            ...param,
            bulleted: readChecked(e),
          })}
      >
        箇条書き
      </wa-switch>
    </div>
  `;
}

function renderDateRangeOptionBlock(
  param: DateParameterDefinition,
  cb: ParameterConfigCallbacks,
): HTMLTemplateResult {
  return html`
    <div class="parameter-pane__option-block">
      <div class="parameter-pane__switches">
        <wa-switch
          aria-label="${param.name} の範囲指定"
          ?checked=${Boolean(param.rangeEnabled)}
          @change=${(e: Event) => {
            const rangeEnabled = readChecked(e);
            cb.onUpdateParam(param.name, {
              ...param,
              rangeEnabled,
              rangeDays: rangeEnabled
                ? (param.rangeDays ?? DEFAULT_RANGE_DAYS)
                : param.rangeDays,
              rangeHours:
                rangeEnabled && param.type === "datetime"
                  ? (param.rangeHours ?? DEFAULT_RANGE_HOURS)
                  : param.rangeHours,
            });
          }}
        >
          範囲指定
        </wa-switch>
      </div>
      ${renderDateRangeConfigRow(param, cb)}
    </div>
  `;
}

function renderDateOptionsGroup(
  param: DateParameterDefinition,
  cb: ParameterConfigCallbacks,
): HTMLTemplateResult {
  return renderConfigGroup({
    paramName: param.name,
    groupKey: "date-options",
    title: "出力オプション",
    content: html`
      ${renderDateWeekdayOptionBlock(param, cb)}
      ${renderDateBulletedOptionBlock(param, cb)}
      ${renderDateRangeOptionBlock(param, cb)}
    `,
  });
}

function renderDateConfigBody(
  param: DateParameterDefinition,
  cb: ParameterConfigCallbacks,
): HTMLTemplateResult {
  return html`
    <div class="parameter-pane__groups">
      ${renderDateDefaultGroup(param, cb)} ${renderDateFormatGroup(param, cb)}
      ${renderDateOptionsGroup(param, cb)}
    </div>
  `;
}

function renderFiscalYearFormatGroup(
  param: FiscalYearParameterDefinition,
  cb: ParameterConfigCallbacks,
): HTMLTemplateResult {
  const currentFormat = param.fiscalYearOutputFormat ?? "western";
  return renderConfigGroup({
    paramName: param.name,
    groupKey: "fiscal-year-format",
    title: "出力形式",
    content: html`
      <wa-radio-group
        aria-label="${param.name} の出力形式"
        orientation="horizontal"
        size="s"
        .value=${currentFormat}
        @change=${(e: Event) => {
          const fiscalYearOutputFormat = readInputValue(
            e,
          ) as FiscalYearOutputFormat;
          cb.onUpdateParam(param.name, { ...param, fiscalYearOutputFormat });
        }}
      >
        ${FISCAL_YEAR_OUTPUT_FORMATS.map(
          (fmt) =>
            html`<wa-radio value="${fmt}"
              >${FISCAL_YEAR_OUTPUT_FORMAT_LABELS[fmt]}</wa-radio
            >`,
        )}
      </wa-radio-group>
    `,
  });
}

function renderFiscalYearOptionsGroup(
  param: FiscalYearParameterDefinition,
  cb: ParameterConfigCallbacks,
): HTMLTemplateResult {
  return renderConfigGroup({
    paramName: param.name,
    groupKey: "fiscal-year-options",
    title: "出力オプション",
    content: html`
      <div class="parameter-pane__switches">
        <wa-switch
          aria-label="${param.name} の全角変換"
          ?checked=${Boolean(param.fullwidth)}
          @change=${(e: Event) =>
            cb.onUpdateParam(param.name, {
              ...param,
              fullwidth: readChecked(e),
            })}
        >
          全角変換
        </wa-switch>
      </div>
    `,
  });
}

function renderFiscalYearConfigBody(
  param: FiscalYearParameterDefinition,
  cb: ParameterConfigCallbacks,
): HTMLTemplateResult {
  return html`
    <div class="parameter-pane__groups">
      ${renderFiscalYearFormatGroup(param, cb)}
      ${renderFiscalYearOptionsGroup(param, cb)}
    </div>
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
    case "fiscalYear":
      return renderFiscalYearConfigBody(param, cb);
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
        <span class="parameter-pane__param-name">${param.name}</span>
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
