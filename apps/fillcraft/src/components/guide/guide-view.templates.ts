import { html, nothing, type HTMLTemplateResult } from "lit";
import type { DatePickerChangeEventDetail } from "@shared/components/datepicker-input";
import {
  getGuideTabContent,
  type GuideExample,
  type GuideSection,
} from "../../constants/guide.constants";
import {
  DATE_OUTPUT_FORMATS,
  DATE_OUTPUT_FORMAT_LABELS,
  FISCAL_YEAR_OUTPUT_FORMATS,
  FISCAL_YEAR_OUTPUT_FORMAT_LABELS,
  TEXT_CASE_MODES,
  TEXT_CASE_MODE_LABELS,
} from "../../constants/template.constants";
import type {
  DateOutputFormat,
  FiscalYearOutputFormat,
  TextCaseMode,
} from "../../types/domain/template.type";
import type { GuideTab } from "../../types/view/ui.types";
import {
  normalizeSingleLinePreviewText,
  resolveDateGuidePreviewOutput,
  resolveFiscalYearGuidePreviewOutput,
  resolveTextGuidePreviewOutput,
  type ChoiceGuidePreviewState,
  type DateGuidePreviewState,
  type FiscalYearGuidePreviewState,
  type GuidePreviewState,
  type TextGuidePreviewState,
} from "../../utils/guide.utils";
import {
  buildCurrentDateInputValue,
  formatFiscalYearValue,
  getFiscalYearOptions,
  parseDateListValues,
} from "../../utils/template-render.utils";

export interface GuidePreviewCallbacks {
  onUpdateText: (patch: Partial<TextGuidePreviewState>) => void;
  onResetText: () => void;
  onUpdateChoice: (patch: Partial<ChoiceGuidePreviewState>) => void;
  onAddChoiceOption: (label: string) => void;
  onRemoveChoiceOption: (index: number) => void;
  onMoveChoiceOption: (index: number, direction: -1 | 1) => void;
  onChangeChoiceDefault: (defaultValue: string) => void;
  onResetChoice: () => void;
  onUpdateDate: (
    kind: "date" | "datetime",
    patch: Partial<DateGuidePreviewState>,
  ) => void;
  onAddDateRow: (kind: "date" | "datetime") => void;
  onRemoveDateRow: (kind: "date" | "datetime", index: number) => void;
  onChangeDateRow: (
    kind: "date" | "datetime",
    index: number,
    value: string,
  ) => void;
  onResetDateRow: (kind: "date" | "datetime", index?: number) => void;
  onResetDateAll: (kind: "date" | "datetime") => void;
  onUpdateFiscalYear: (patch: Partial<FiscalYearGuidePreviewState>) => void;
  onResetFiscalYear: () => void;
}

function readValue(e: Event): string {
  const target = e.target as { value?: string } | null;
  return target?.value ?? "";
}

function readChecked(e: Event): boolean {
  const target = e.target as { checked?: boolean } | null;
  return Boolean(target?.checked);
}

function readPositiveInt(e: Event): number | undefined {
  const parsed = Number.parseInt(readValue(e), 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
}

function readNonNegativeInt(e: Event): number | undefined {
  const raw = readValue(e).trim();
  if (!/^\d+$/.test(raw)) return undefined;
  const parsed = Number.parseInt(raw, 10);
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : undefined;
}

function renderSummaryCard(
  title: string,
  summary: string,
  purpose: string,
): HTMLTemplateResult {
  return html`
    <section class="guide-view__card guide-view__card--summary">
      <div class="guide-view__card-title">${title}</div>
      <p class="guide-view__summary">${summary}</p>
      <div class="guide-view__purpose">
        <span class="guide-view__purpose-label">目的</span>
        <span class="guide-view__purpose-text">${purpose}</span>
      </div>
    </section>
  `;
}

function renderExampleCard(example: GuideExample): HTMLTemplateResult {
  return html`
    <article class="guide-view__example">
      <div class="guide-view__example-header">
        <span class="guide-view__example-label">${example.label}</span>
        <span class="guide-view__example-setting"
          >${example.settingSummary}</span
        >
      </div>
      <div class="guide-view__diff">
        <div class="guide-view__diff-col">
          <span class="guide-view__diff-badge">Before（入力・操作）</span>
          <pre class="guide-view__code">${example.before}</pre>
        </div>
        <div class="guide-view__diff-arrow" aria-hidden="true">
          <wa-icon name="angle-right-solid-full"></wa-icon>
        </div>
        <div class="guide-view__diff-col">
          <span class="guide-view__diff-badge guide-view__diff-badge--after">
            After（出力結果）
          </span>
          <pre class="guide-view__code guide-view__code--after">
${example.after}</pre>
        </div>
      </div>
      ${
        example.note
          ? html`<p class="guide-view__note">${example.note}</p>`
          : nothing
      }
    </article>
  `;
}

function renderGuideSection(section: GuideSection): HTMLTemplateResult {
  return html`
    <section class="guide-view__card">
      <div class="guide-view__card-title">${section.title}</div>
      <p class="guide-view__description">${section.description}</p>
      <div class="guide-view__examples">
        ${section.examples.map((ex) => renderExampleCard(ex))}
      </div>
    </section>
  `;
}

function renderPreviewHeader(
  title: string,
  resetId: string,
  onReset: () => void,
): HTMLTemplateResult {
  return html`
    <div class="guide-view__preview-header">
      <span class="guide-view__card-title guide-view__card-title--preview">
        <wa-icon name="wand-magic-sparkles-solid-full"></wa-icon>
        ${title}
      </span>
      <wa-button
        id="${resetId}"
        size="s"
        variant="neutral"
        appearance="outlined"
        @click=${onReset}
      >
        <wa-icon slot="start" name="clock-rotate-left-solid-full"></wa-icon>
        サンプルをリセット
      </wa-button>
    </div>
  `;
}

function renderPreviewOutputControl(
  outputText: string,
  forceMultiline: boolean,
  emptyFallback = "（出力結果なし）",
): HTMLTemplateResult {
  const displayValue = outputText.length > 0 ? outputText : emptyFallback;
  const isSingleLine = !forceMultiline && !outputText.includes("\n");
  return html`
    <div class="guide-view__preview-output-box">
      <span class="guide-view__diff-badge guide-view__diff-badge--after">
        変換後の出力結果
      </span>
      ${
        isSingleLine
          ? html`
              <wa-input
                class="guide-view__output-control"
                size="s"
                readonly
                aria-label="変換後の出力結果"
                .value=${displayValue}
              ></wa-input>
            `
          : html`
              <wa-textarea
                class="guide-view__output-control"
                rows="4"
                size="s"
                readonly
                aria-label="変換後の出力結果"
                .value=${displayValue}
              ></wa-textarea>
            `
      }
    </div>
  `;
}

function renderTextPreviewNumberControl(
  label: string,
  ariaLabel: string,
  unit: string,
  enabled: boolean,
  value: number,
  onToggle: (checked: boolean) => void,
  onChangeVal: (next: number) => void,
): HTMLTemplateResult {
  return html`
    <div class="guide-view__option-row">
      <wa-checkbox
        size="s"
        ?checked=${enabled}
        @change=${(e: Event) => onToggle(readChecked(e))}
      >
        ${label}
      </wa-checkbox>
      ${
        enabled
          ? html`
              <div class="guide-view__unit-field">
                <wa-input
                  class="guide-view__number-input"
                  type="number"
                  min="1"
                  step="1"
                  size="s"
                  aria-label="${ariaLabel}"
                  .value=${String(value)}
                  @input=${(e: Event) => {
                    const next = readPositiveInt(e);
                    if (next !== undefined) onChangeVal(next);
                  }}
                ></wa-input>
                <span class="guide-view__unit">${unit}</span>
              </div>
            `
          : nothing
      }
    </div>
  `;
}

function renderTextPreviewSwitches(
  state: TextGuidePreviewState,
  cb: GuidePreviewCallbacks,
): HTMLTemplateResult {
  return html`
    <div class="guide-view__switches">
      <wa-switch
        ?checked=${state.multiline}
        @change=${(e: Event) => {
          const multiline = readChecked(e);
          cb.onUpdateText({
            multiline,
            bulleted: multiline ? state.bulleted : false,
            rawValue: multiline
              ? state.rawValue
              : normalizeSingleLinePreviewText(state.rawValue),
          });
        }}
      >
        複数行入力
      </wa-switch>
      <wa-switch
        ?checked=${state.bulleted}
        ?disabled=${!state.multiline}
        @change=${(e: Event) => cb.onUpdateText({ bulleted: readChecked(e) })}
      >
        箇条書き
      </wa-switch>
    </div>
  `;
}

function renderTextPreviewCaseGroup(
  state: TextGuidePreviewState,
  cb: GuidePreviewCallbacks,
): HTMLTemplateResult {
  return html`
    <wa-radio-group
      label="文字種変換"
      orientation="horizontal"
      size="s"
      .value=${state.textCaseMode}
      @change=${(e: Event) =>
        cb.onUpdateText({ textCaseMode: readValue(e) as TextCaseMode })}
    >
      ${TEXT_CASE_MODES.map(
        (mode) =>
          html`<wa-radio value="${mode}"
            >${TEXT_CASE_MODE_LABELS[mode]}</wa-radio
          >`,
      )}
    </wa-radio-group>
  `;
}

function renderTextPreviewOptions(
  state: TextGuidePreviewState,
  cb: GuidePreviewCallbacks,
): HTMLTemplateResult {
  return html`
    <div class="guide-view__preview-controls">
      ${renderTextPreviewSwitches(state, cb)}
      ${renderTextPreviewCaseGroup(state, cb)}
      <div class="guide-view__option-row">
        <wa-checkbox
          size="s"
          ?checked=${state.commaSeparated}
          @change=${(e: Event) =>
            cb.onUpdateText({ commaSeparated: readChecked(e) })}
        >
          数値をカンマ区切りに変換
        </wa-checkbox>
      </div>
      ${renderTextPreviewNumberControl(
        "指定文字数で自動改行",
        "サンプル自動改行文字数",
        "文字",
        state.autoWrapEnabled,
        state.autoWrapLength,
        (checked) => cb.onUpdateText({ autoWrapEnabled: checked }),
        (next) => cb.onUpdateText({ autoWrapLength: next }),
      )}
      ${renderTextPreviewNumberControl(
        "先頭に指定桁数の半角空白設定",
        "サンプル先頭半角空白桁数",
        "桁",
        state.leadingSpaceEnabled,
        state.leadingSpaceLength,
        (checked) => cb.onUpdateText({ leadingSpaceEnabled: checked }),
        (next) => cb.onUpdateText({ leadingSpaceLength: next }),
      )}
    </div>
  `;
}

function renderTextPreviewInputField(
  state: TextGuidePreviewState,
  cb: GuidePreviewCallbacks,
): HTMLTemplateResult {
  if (state.multiline) {
    return html`
      <wa-textarea
        label="入力サンプル"
        rows="4"
        size="s"
        .value=${state.rawValue}
        @input=${(e: Event) => cb.onUpdateText({ rawValue: readValue(e) })}
      ></wa-textarea>
    `;
  }
  return html`
    <wa-input
      label="入力サンプル"
      size="s"
      .value=${normalizeSingleLinePreviewText(state.rawValue)}
      @input=${(e: Event) => cb.onUpdateText({ rawValue: readValue(e) })}
    ></wa-input>
  `;
}

function renderTextPreviewPanel(
  state: TextGuidePreviewState,
  cb: GuidePreviewCallbacks,
): HTMLTemplateResult {
  const output = resolveTextGuidePreviewOutput(state);
  return html`
    <section class="guide-view__card guide-view__preview">
      ${renderPreviewHeader(
        "動作を試す（文字列プレビュー）",
        "btn-guide-reset-text",
        cb.onResetText,
      )}
      <div class="guide-view__preview-grid">
        <div class="guide-view__preview-input">
          ${renderTextPreviewInputField(state, cb)}
          ${renderTextPreviewOptions(state, cb)}
        </div>
        ${renderPreviewOutputControl(output, state.multiline)}
      </div>
    </section>
  `;
}

function renderChoicePreviewForm(
  state: ChoiceGuidePreviewState,
  options: readonly string[],
  cb: GuidePreviewCallbacks,
): HTMLTemplateResult {
  if (options.length === 0) {
    return html`<div class="guide-view__empty">選択肢を入力してください</div>`;
  }
  const activeValue = options.includes(state.selectedValue)
    ? state.selectedValue
    : "";
  if (state.displayType === "radio") {
    return html`
      <wa-radio-group
        label="作成画面での表示イメージ"
        .value=${activeValue}
        @change=${(e: Event) =>
          cb.onUpdateChoice({ selectedValue: readValue(e) })}
      >
        ${options.map(
          (opt) => html`<wa-radio value="${opt}">${opt}</wa-radio>`,
        )}
      </wa-radio-group>
    `;
  }
  return html`
    <wa-select
      label="作成画面での表示イメージ"
      size="s"
      with-clear
      .value=${activeValue}
      @change=${(e: Event) =>
        cb.onUpdateChoice({ selectedValue: readValue(e) })}
      @wa-clear=${() => cb.onUpdateChoice({ selectedValue: "" })}
    >
      ${options.map(
        (opt) => html`<wa-option value="${opt}">${opt}</wa-option>`,
      )}
    </wa-select>
  `;
}

function renderChoiceOptionRow(
  opt: string,
  idx: number,
  total: number,
  cb: GuidePreviewCallbacks,
): HTMLTemplateResult {
  return html`
    <div class="guide-view__option-item">
      <span>${opt}</span>
      <div class="guide-view__option-actions">
        <wa-button
          size="s"
          appearance="plain"
          aria-label="上へ移動"
          ?disabled=${idx === 0}
          @click=${() => cb.onMoveChoiceOption(idx, -1)}
        >
          <wa-icon name="angle-up-solid-full"></wa-icon>
        </wa-button>
        <wa-button
          size="s"
          appearance="plain"
          aria-label="下へ移動"
          ?disabled=${idx === total - 1}
          @click=${() => cb.onMoveChoiceOption(idx, 1)}
        >
          <wa-icon name="angle-down-solid-full"></wa-icon>
        </wa-button>
        <wa-button
          class="guide-view__delete-btn"
          size="s"
          appearance="plain"
          aria-label="削除"
          @click=${() => cb.onRemoveChoiceOption(idx)}
        >
          <wa-icon name="xmark-solid-full"></wa-icon>
        </wa-button>
      </div>
    </div>
  `;
}

function submitChoiceOptionInput(
  input: HTMLInputElement | null,
  cb: GuidePreviewCallbacks,
): void {
  if (!input) return;
  cb.onAddChoiceOption(input.value);
  input.value = "";
}

function renderChoiceOptionAddButton(
  inputId: string,
  cb: GuidePreviewCallbacks,
): HTMLTemplateResult {
  const addBtnId = "btn-guide-add-choice-opt";
  return html`
    <wa-button
      id="${addBtnId}"
      size="s"
      variant="neutral"
      aria-label="選択肢を追加"
      @click=${(e: Event) => {
        const parent = (e.currentTarget as HTMLElement).parentElement;
        const input = parent?.querySelector<HTMLInputElement>(`#${inputId}`);
        submitChoiceOptionInput(input ?? null, cb);
      }}
    >
      <wa-icon name="plus-solid-full"></wa-icon>
    </wa-button>
    <wa-tooltip for="${addBtnId}" trigger="hover">選択肢を追加</wa-tooltip>
  `;
}

function renderChoiceOptionsList(
  options: readonly string[],
  cb: GuidePreviewCallbacks,
): HTMLTemplateResult | typeof nothing {
  if (options.length === 0) return nothing;
  return html`
    <div class="guide-view__options-list">
      ${options.map((opt, idx) =>
        renderChoiceOptionRow(opt, idx, options.length, cb),
      )}
    </div>
  `;
}

function renderChoiceOptionsEditor(
  options: readonly string[],
  cb: GuidePreviewCallbacks,
): HTMLTemplateResult {
  const inputId = "guide-choice-opt-input";
  return html`
    <div class="guide-view__options-section">
      <label class="guide-view__label" for="${inputId}">選択肢を追加</label>
      <div class="guide-view__add-row">
        <wa-input
          id="${inputId}"
          class="guide-view__add-input"
          size="s"
          placeholder="項目名を入力..."
          @keydown=${(e: KeyboardEvent) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            submitChoiceOptionInput(e.target as HTMLInputElement, cb);
          }}
        ></wa-input>
        ${renderChoiceOptionAddButton(inputId, cb)}
      </div>
    </div>
    ${renderChoiceOptionsList(options, cb)}
  `;
}

function renderChoiceDefaultSelect(
  state: ChoiceGuidePreviewState,
  cb: GuidePreviewCallbacks,
): HTMLTemplateResult {
  return html`
    <wa-select
      label="初期選択値"
      size="s"
      with-clear
      .value=${state.defaultValue}
      @change=${(e: Event) => cb.onChangeChoiceDefault(readValue(e))}
      @wa-clear=${() => cb.onChangeChoiceDefault("")}
    >
      ${state.options.map(
        (opt) => html`<wa-option value="${opt}">${opt}</wa-option>`,
      )}
    </wa-select>
  `;
}

function renderChoicePreviewPanel(
  state: ChoiceGuidePreviewState,
  cb: GuidePreviewCallbacks,
): HTMLTemplateResult {
  const selectedOut = state.options.includes(state.selectedValue)
    ? state.selectedValue
    : "";
  return html`
    <section class="guide-view__card guide-view__preview">
      ${renderPreviewHeader(
        "動作を試す（選択肢プレビュー）",
        "btn-guide-reset-choice",
        cb.onResetChoice,
      )}
      <div class="guide-view__preview-grid">
        <div class="guide-view__preview-input">
          <wa-radio-group
            label="属性（表示形式）"
            orientation="horizontal"
            size="s"
            .value=${state.displayType}
            @change=${(e: Event) =>
              cb.onUpdateChoice({
                displayType: readValue(e) as "radio" | "select",
              })}
          >
            <wa-radio value="radio">ラジオボタン</wa-radio>
            <wa-radio value="select">ドロップダウンリスト</wa-radio>
          </wa-radio-group>
          ${renderChoiceOptionsEditor(state.options, cb)}
          ${renderChoiceDefaultSelect(state, cb)}
        </div>
        <div class="guide-view__preview-output">
          ${renderChoicePreviewForm(state, state.options, cb)}
          ${renderPreviewOutputControl(selectedOut, false, "（未選択）")}
        </div>
      </div>
    </section>
  `;
}

function renderDateRowResetButton(
  kind: "date" | "datetime",
  index: number,
  bulleted: boolean,
  cb: GuidePreviewCallbacks,
): HTMLTemplateResult {
  const resetId = `btn-guide-date-reset-${kind}-${index}`;
  const onClick = () =>
    bulleted
      ? cb.onResetDateRow(kind, index)
      : cb.onUpdateDate(kind, { rawValue: buildCurrentDateInputValue(kind) });
  return html`
    <wa-button
      id="${resetId}"
      size="s"
      variant="neutral"
      appearance="plain"
      aria-label="現在時刻にリセット"
      @click=${onClick}
    >
      <wa-icon name="clock-rotate-left-solid-full"></wa-icon>
    </wa-button>
    <wa-tooltip for="${resetId}" trigger="hover">現在へリセット</wa-tooltip>
  `;
}

function renderDateRowRemoveButton(
  kind: "date" | "datetime",
  index: number,
  total: number,
  cb: GuidePreviewCallbacks,
): HTMLTemplateResult {
  const removeId = `btn-guide-date-remove-${kind}-${index}`;
  return html`
    <wa-button
      id="${removeId}"
      class="guide-view__delete-btn"
      size="s"
      variant="neutral"
      appearance="plain"
      aria-label="行を削除"
      ?disabled=${total <= 1}
      @click=${() => cb.onRemoveDateRow(kind, index)}
    >
      <wa-icon name="xmark-solid-full"></wa-icon>
    </wa-button>
    <wa-tooltip for="${removeId}" trigger="hover">行を削除</wa-tooltip>
  `;
}

function renderDatePreviewRow(
  kind: "date" | "datetime",
  itemValue: string,
  index: number,
  total: number,
  bulleted: boolean,
  cb: GuidePreviewCallbacks,
): HTMLTemplateResult {
  const onDateChange = (e: CustomEvent<DatePickerChangeEventDetail>) => {
    const val = e.detail?.value ?? "";
    if (bulleted) {
      cb.onChangeDateRow(kind, index, val);
    } else {
      cb.onUpdateDate(kind, { rawValue: val });
    }
  };
  return html`
    <div class="guide-view__date-row">
      <datepicker-input
        class="guide-view__date-picker"
        size="s"
        ?enable-time=${kind === "datetime"}
        .value=${itemValue}
        @datepicker-change=${onDateChange}
      ></datepicker-input>
      ${renderDateRowResetButton(kind, index, bulleted, cb)}
      ${bulleted ? renderDateRowRemoveButton(kind, index, total, cb) : nothing}
    </div>
  `;
}

function renderDatePreviewInputs(
  state: DateGuidePreviewState,
  cb: GuidePreviewCallbacks,
): HTMLTemplateResult {
  const kind = state.type;
  const rows = parseDateListValues(state.rawValue);
  const displayRows = state.bulleted ? rows : [rows[0] ?? ""];
  return html`
    <div class="guide-view__date-field">
      <span class="guide-view__label">作成画面での表示イメージ</span>
      <div class="guide-view__date-list">
        ${displayRows.map((val, idx) =>
          renderDatePreviewRow(
            kind,
            val,
            idx,
            displayRows.length,
            state.bulleted,
            cb,
          ),
        )}
        ${
          state.bulleted
            ? html`
                <wa-button
                  class="guide-view__add-row-btn"
                  size="s"
                  variant="neutral"
                  appearance="outlined"
                  @click=${() => cb.onAddDateRow(kind)}
                >
                  <wa-icon slot="start" name="plus-solid-full"></wa-icon>
                  行を追加
                </wa-button>
              `
            : nothing
        }
      </div>
    </div>
  `;
}

function renderNonNegativeUnitField(
  ariaLabel: string,
  unit: string,
  value: number,
  onChangeValue: (next: number) => void,
): HTMLTemplateResult {
  return html`
    <div class="guide-view__unit-field">
      <wa-input
        class="guide-view__number-input"
        type="number"
        min="0"
        step="1"
        size="s"
        aria-label="${ariaLabel}"
        .value=${String(value)}
        @input=${(e: Event) => {
          const next = readNonNegativeInt(e);
          if (next !== undefined) onChangeValue(next);
        }}
      ></wa-input>
      <span class="guide-view__unit">${unit}</span>
    </div>
  `;
}

function renderDateRangeInputs(
  state: DateGuidePreviewState,
  cb: GuidePreviewCallbacks,
): HTMLTemplateResult | typeof nothing {
  if (!state.rangeEnabled) return nothing;
  const kind = state.type;
  return html`
    <div class="guide-view__range-row">
      ${renderNonNegativeUnitField("経過日数", "日", state.rangeDays, (next) =>
        cb.onUpdateDate(kind, { rangeDays: next }),
      )}
      ${
        kind === "datetime"
          ? renderNonNegativeUnitField(
              "経過時間",
              "時間",
              state.rangeHours,
              (next) => cb.onUpdateDate(kind, { rangeHours: next }),
            )
          : nothing
      }
      <span class="guide-view__unit">後</span>
    </div>
  `;
}

function renderDateFormatConfigGroup(
  state: DateGuidePreviewState,
  cb: GuidePreviewCallbacks,
): HTMLTemplateResult {
  const kind = state.type;
  const formatLabels = DATE_OUTPUT_FORMAT_LABELS[kind];
  return html`
    <section class="guide-view__group">
      <span class="guide-view__group-title">出力形式</span>
      <wa-radio-group
        aria-label="${kind} の出力形式"
        orientation="horizontal"
        size="s"
        .value=${state.dateOutputFormat}
        @change=${(e: Event) =>
          cb.onUpdateDate(kind, {
            dateOutputFormat: readValue(e) as DateOutputFormat,
          })}
      >
        ${DATE_OUTPUT_FORMATS.map(
          (fmt) =>
            html`<wa-radio value="${fmt}">${formatLabels[fmt]}</wa-radio>`,
        )}
      </wa-radio-group>
    </section>
  `;
}

function renderDateOptionsConfigGroup(
  state: DateGuidePreviewState,
  cb: GuidePreviewCallbacks,
): HTMLTemplateResult {
  const kind = state.type;
  const isCompact = state.dateOutputFormat === "compact";
  const rangeRow = renderDateRangeInputs(state, cb);
  return html`
    <section class="guide-view__group">
      <span class="guide-view__group-title">出力オプション</span>
      <div class="guide-view__switches">
        <wa-switch
          ?checked=${state.includeWeekday}
          ?disabled=${isCompact}
          @change=${(e: Event) =>
            cb.onUpdateDate(kind, { includeWeekday: readChecked(e) })}
        >
          曜日を含める
        </wa-switch>
      </div>
      <div class="guide-view__switches">
        <wa-switch
          ?checked=${state.bulleted}
          @change=${(e: Event) =>
            cb.onUpdateDate(kind, { bulleted: readChecked(e) })}
        >
          箇条書き
        </wa-switch>
      </div>
      <div class="guide-view__option-block">
        <div class="guide-view__switches">
          <wa-switch
            ?checked=${state.rangeEnabled}
            @change=${(e: Event) =>
              cb.onUpdateDate(kind, { rangeEnabled: readChecked(e) })}
          >
            範囲指定
          </wa-switch>
        </div>
        ${
          rangeRow === nothing
            ? nothing
            : html`<div class="guide-view__sub-option">${rangeRow}</div>`
        }
      </div>
    </section>
  `;
}

function renderDatePreviewOptions(
  state: DateGuidePreviewState,
  cb: GuidePreviewCallbacks,
): HTMLTemplateResult {
  return html`
    <div class="guide-view__groups">
      ${renderDateFormatConfigGroup(state, cb)}
      ${renderDateOptionsConfigGroup(state, cb)}
    </div>
  `;
}

function renderDatePreviewPanel(
  state: DateGuidePreviewState,
  cb: GuidePreviewCallbacks,
): HTMLTemplateResult {
  const kind = state.type;
  const title =
    kind === "datetime"
      ? "動作を試す（日時プレビュー）"
      : "動作を試す（日付プレビュー）";
  const output = resolveDateGuidePreviewOutput(state);
  return html`
    <section class="guide-view__card guide-view__preview">
      ${renderPreviewHeader(title, `btn-guide-reset-${kind}`, () =>
        cb.onResetDateAll(kind),
      )}
      <div class="guide-view__preview-grid">
        <div class="guide-view__preview-input">
          ${renderDatePreviewOptions(state, cb)}
        </div>
        <div class="guide-view__preview-output">
          ${renderDatePreviewInputs(state, cb)}
          ${renderPreviewOutputControl(output, state.bulleted)}
        </div>
      </div>
    </section>
  `;
}

function renderFiscalYearPreviewOptions(
  state: FiscalYearGuidePreviewState,
  cb: GuidePreviewCallbacks,
): HTMLTemplateResult {
  return html`
    <div class="guide-view__groups">
      <section class="guide-view__group">
        <span class="guide-view__group-title">出力形式</span>
        <wa-radio-group
          aria-label="年度プレビューの出力形式"
          orientation="horizontal"
          size="s"
          .value=${state.fiscalYearOutputFormat}
          @change=${(e: Event) =>
            cb.onUpdateFiscalYear({
              fiscalYearOutputFormat: readValue(e) as FiscalYearOutputFormat,
            })}
        >
          ${FISCAL_YEAR_OUTPUT_FORMATS.map(
            (fmt) =>
              html`<wa-radio value="${fmt}"
                >${FISCAL_YEAR_OUTPUT_FORMAT_LABELS[fmt]}</wa-radio
              >`,
          )}
        </wa-radio-group>
      </section>
      <section class="guide-view__group">
        <span class="guide-view__group-title">出力オプション</span>
        <div class="guide-view__switches">
          <wa-switch
            ?checked=${state.fullwidth}
            @change=${(e: Event) =>
              cb.onUpdateFiscalYear({ fullwidth: readChecked(e) })}
          >
            全角変換
          </wa-switch>
        </div>
      </section>
    </div>
  `;
}

function renderFiscalYearPreviewInput(
  state: FiscalYearGuidePreviewState,
  cb: GuidePreviewCallbacks,
): HTMLTemplateResult {
  const options = getFiscalYearOptions();
  return html`
    <div class="guide-view__date-field">
      <span class="guide-view__label">作成画面での表示イメージ</span>
      <wa-select
        aria-label="年度プレビュー入力"
        size="s"
        with-clear
        .value=${state.rawValue}
        @change=${(e: Event) =>
          cb.onUpdateFiscalYear({ rawValue: readValue(e) })}
        @wa-clear=${() => cb.onUpdateFiscalYear({ rawValue: "" })}
      >
        ${options.map(
          (year) => html`
            <wa-option value="${String(year)}">
              ${formatFiscalYearValue(
                year,
                state.fiscalYearOutputFormat,
                state.fullwidth,
              )}
            </wa-option>
          `,
        )}
      </wa-select>
    </div>
  `;
}

function renderFiscalYearPreviewPanel(
  state: FiscalYearGuidePreviewState,
  cb: GuidePreviewCallbacks,
): HTMLTemplateResult {
  const output = resolveFiscalYearGuidePreviewOutput(state);
  return html`
    <section class="guide-view__card guide-view__preview">
      ${renderPreviewHeader(
        "動作を試す（年度プレビュー）",
        "btn-guide-reset-fiscal-year",
        cb.onResetFiscalYear,
      )}
      <div class="guide-view__preview-grid">
        <div class="guide-view__preview-input">
          ${renderFiscalYearPreviewOptions(state, cb)}
        </div>
        <div class="guide-view__preview-output">
          ${renderFiscalYearPreviewInput(state, cb)}
          ${renderPreviewOutputControl(output, false, "（未選択）")}
        </div>
      </div>
    </section>
  `;
}

function renderInteractivePreviewByTab(
  tab: GuideTab,
  preview: GuidePreviewState,
  cb: GuidePreviewCallbacks,
): HTMLTemplateResult {
  switch (tab) {
    case "text":
      return renderTextPreviewPanel(preview.text, cb);
    case "choice":
      return renderChoicePreviewPanel(preview.choice, cb);
    case "date":
      return renderDatePreviewPanel(preview.date, cb);
    case "datetime":
      return renderDatePreviewPanel(preview.datetime, cb);
    case "fiscalYear":
      return renderFiscalYearPreviewPanel(preview.fiscalYear, cb);
  }
}

/** 指定タブのパラメータ属性説明パネル全体を描画する */
export function renderGuideTabPanelContent(
  tab: GuideTab,
  preview: GuidePreviewState,
  cb: GuidePreviewCallbacks,
): HTMLTemplateResult {
  const content = getGuideTabContent(tab);
  return html`
    <div class="guide-view__panel">
      ${renderSummaryCard(content.title, content.summary, content.purpose)}
      ${content.sections.map((section) => renderGuideSection(section))}
      ${renderInteractivePreviewByTab(tab, preview, cb)}
    </div>
  `;
}
