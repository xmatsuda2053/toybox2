import {
  html,
  svg,
  type HTMLTemplateResult,
  type SVGTemplateResult,
} from "lit";
import { format } from "@shared/utils";
import {
  formatDisplayDateTime,
  getClockHandGeometry,
  getClockHourItems,
  getClockMinuteItems,
  type ClockDialNumber,
  type ClockSelectMode,
} from "./datepicker-input.utils";

export interface DigitalSegmentRenderParams {
  unit: ClockSelectMode;
  displayText: string;
  isActive: boolean;
  isDraggingActive: boolean;
  disabled: boolean;
  onPointerDown: (input: HTMLInputElement) => void;
  onMouseUp: (e: MouseEvent) => void;
  onFocusSelect: (unit: ClockSelectMode, input: HTMLInputElement) => void;
  onCompositionStart: () => void;
  onCompositionEnd: (unit: ClockSelectMode, input: HTMLInputElement) => void;
  onInput: (input: HTMLInputElement, e: InputEvent) => void;
  onBlur: (unit: ClockSelectMode) => void;
  onKeyDown: (e: KeyboardEvent) => void;
}

export interface ClockDialRenderParams {
  clockMode: ClockSelectMode;
  draftHour: number | null;
  draftMinute: number | null;
  hoverClockValue: number | null;
  isDraggingClock: boolean;
  onPointerDown: (e: PointerEvent) => void;
  onPointerMove: (e: PointerEvent) => void;
  onPointerLeave: () => void;
  onPointerUp: (e: PointerEvent) => void;
  onPointerCancel: (e: PointerEvent) => void;
  onClockSelect: (value: number) => void;
}

export interface TimeActionsRenderParams {
  canClear: boolean;
  confirmDisabled: boolean;
  disabled: boolean;
  onClear: () => void;
  onConfirm: () => void;
}

/**
 * 時刻選択画面のヘッダー部（戻るボタンおよび仮選択日付）を描画する
 */
export function renderTimeHeaderTemplate(
  draftDate: string,
  onBackToDays: () => void,
): HTMLTemplateResult {
  const targetDate = draftDate || format(new Date(), "yyyy-MM-dd");
  const dateLabel = formatDisplayDateTime(targetDate, false);

  return html`
    <div class="datepicker-calendar__header">
      <wa-button
        id="btn-time-back"
        class="datepicker-calendar__time-back"
        size="s"
        appearance="plain"
        variant="neutral"
        aria-label="日付選択へ戻る"
        @click=${onBackToDays}
      >
        <wa-icon
          slot="start"
          library="my-icons"
          name="angle-left-solid-full"
        ></wa-icon>
        日付選択へ
      </wa-button>
      <span class="datepicker-calendar__time-date">${dateLabel}</span>
    </div>
  `;
}

/**
 * デジタル表示欄（時 / 分）の表示文字列を返す
 */
export function getDigitalDisplayText(
  unit: ClockSelectMode,
  draftHour: number | null,
  draftMinute: number | null,
  hourInputBuffer: string | null,
  minuteInputBuffer: string | null,
): string {
  const buffer = unit === "hour" ? hourInputBuffer : minuteInputBuffer;
  if (buffer !== null) return buffer;
  const value = unit === "hour" ? draftHour : draftMinute;
  return value === null ? "" : String(value).padStart(2, "0");
}

/**
 * デジタル時刻入力の単一セグメント（時 / 分）を描画する
 */
export function renderDigitalSegmentTemplate(
  params: DigitalSegmentRenderParams,
): HTMLTemplateResult {
  const isHour = params.unit === "hour";
  const classes = [
    "datepicker-calendar__time-digit",
    params.isActive ? "datepicker-calendar__time-digit--active" : "",
    params.isDraggingActive ? "datepicker-calendar__time-digit--dragging" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return html`
    <input
      id=${isHour ? "input-time-hour" : "input-time-minute"}
      type="text"
      inputmode="numeric"
      enterkeyhint=${isHour ? "next" : "done"}
      autocomplete="off"
      aria-label=${isHour ? "時" : "分"}
      placeholder="--"
      class=${classes}
      .value=${params.displayText}
      ?disabled=${params.disabled}
      @pointerdown=${(e: PointerEvent) =>
        params.onPointerDown(e.currentTarget as HTMLInputElement)}
      @mouseup=${params.onMouseUp}
      @focus=${(e: FocusEvent) =>
        params.onFocusSelect(params.unit, e.currentTarget as HTMLInputElement)}
      @compositionstart=${params.onCompositionStart}
      @compositionend=${(e: CompositionEvent) =>
        params.onCompositionEnd(
          params.unit,
          e.currentTarget as HTMLInputElement,
        )}
      @input=${(e: InputEvent) =>
        params.onInput(e.currentTarget as HTMLInputElement, e)}
      @blur=${() => params.onBlur(params.unit)}
      @keydown=${params.onKeyDown}
    />
  `;
}

/**
 * アナログ時計の針・中心点・先端円を描画する
 */
export function renderClockHandElementsTemplate(
  clockMode: ClockSelectMode,
  hour: number,
  minute: number,
  isDraggingClock: boolean,
): SVGTemplateResult {
  const hand = getClockHandGeometry(clockMode, hour, minute);

  return svg`
    <line
      class="datepicker-calendar__clock-hand"
      x1="50"
      y1="50"
      x2=${hand.tipXPercent}
      y2=${hand.tipYPercent}
    />
    <circle class="datepicker-calendar__clock-center" cx="50" cy="50" r="2" />
    ${
      isDraggingClock
        ? svg`<circle
          class="datepicker-calendar__clock-drag-halo"
          cx=${hand.tipXPercent}
          cy=${hand.tipYPercent}
          r="10.5"
        />`
        : ""
    }
    <circle
      class="datepicker-calendar__clock-tip"
      cx=${hand.tipXPercent}
      cy=${hand.tipYPercent}
      r="7.5"
    />
    ${
      hand.isNonFiveMinute
        ? svg`<circle
          class="datepicker-calendar__clock-tip-dot"
          cx=${hand.tipXPercent}
          cy=${hand.tipYPercent}
          r="1.5"
        />`
        : ""
    }
  `;
}

/**
 * アナログ時計のホバープレビュー針・先端円を描画する
 */
export function renderClockHoverElementsTemplate(
  clockMode: ClockSelectMode,
  hoverClockValue: number | null,
  selectedValue: number | null,
): SVGTemplateResult | string {
  if (hoverClockValue === null || hoverClockValue === selectedValue) {
    return "";
  }

  const hoverHour = clockMode === "hour" ? hoverClockValue : 0;
  const hoverMinute = clockMode === "minute" ? hoverClockValue : 0;
  const hoverHand = getClockHandGeometry(clockMode, hoverHour, hoverMinute);

  return svg`
    <line
      class="datepicker-calendar__clock-hover-hand"
      x1="50"
      y1="50"
      x2=${hoverHand.tipXPercent}
      y2=${hoverHand.tipYPercent}
    />
    <circle
      class="datepicker-calendar__clock-hover-tip"
      cx=${hoverHand.tipXPercent}
      cy=${hoverHand.tipYPercent}
      r="7.5"
    />
    ${
      hoverHand.isNonFiveMinute
        ? svg`<circle
          class="datepicker-calendar__clock-hover-tip-dot"
          cx=${hoverHand.tipXPercent}
          cy=${hoverHand.tipYPercent}
          r="1.5"
        />`
        : ""
    }
  `;
}

function renderClockSvgTemplate(
  params: ClockDialRenderParams,
  selectedValue: number | null,
): HTMLTemplateResult {
  const hasDraft = params.draftHour !== null && params.draftMinute !== null;

  return html`
    <svg
      class="datepicker-calendar__clock-svg"
      viewBox="0 0 100 100"
      aria-hidden="true"
    >
      ${renderClockHoverElementsTemplate(
        params.clockMode,
        params.hoverClockValue,
        selectedValue,
      )}
      ${
        hasDraft
          ? renderClockHandElementsTemplate(
              params.clockMode,
              params.draftHour as number,
              params.draftMinute as number,
              params.isDraggingClock,
            )
          : ""
      }
    </svg>
  `;
}

function renderClockNumberButtonTemplate(
  item: ClockDialNumber,
  selectedValue: number | null,
  params: ClockDialRenderParams,
): HTMLTemplateResult {
  const isHour = params.clockMode === "hour";
  const isSelected = selectedValue === item.value;
  const isHovered = !isSelected && params.hoverClockValue === item.value;
  const classes = [
    "datepicker-calendar__clock-number",
    item.isInner ? "datepicker-calendar__clock-number--inner" : "",
    isHovered ? "datepicker-calendar__clock-number--hovered" : "",
    params.isDraggingClock ? "datepicker-calendar__clock-number--dragging" : "",
    isSelected ? "datepicker-calendar__clock-number--selected" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return html`
    <button
      type="button"
      class=${classes}
      style=${`left: ${item.xPercent}%; top: ${item.yPercent}%;`}
      data-value=${item.value}
      aria-label=${`${item.label}${isHour ? "時" : "分"}`}
      aria-selected=${isSelected ? "true" : "false"}
      @click=${(e: MouseEvent) => {
        if (e.detail === 0) params.onClockSelect(item.value);
      }}
    >
      ${item.label}
    </button>
  `;
}

/**
 * アナログ時計文字盤（24時間二重円 / 5分刻み目盛り）を描画する
 */
export function renderClockDialTemplate(
  params: ClockDialRenderParams,
): HTMLTemplateResult {
  const isHour = params.clockMode === "hour";
  const items = isHour ? getClockHourItems() : getClockMinuteItems();
  const selectedValue = isHour ? params.draftHour : params.draftMinute;

  return html`
    <div class="datepicker-calendar__clock">
      <div
        class="datepicker-calendar__clock-face ${
          params.isDraggingClock
            ? "datepicker-calendar__clock-face--dragging"
            : ""
        }"
        role="listbox"
        aria-label=${isHour ? "時を選択" : "分を選択"}
        @pointerdown=${params.onPointerDown}
        @pointermove=${params.onPointerMove}
        @pointerleave=${params.onPointerLeave}
        @pointerup=${params.onPointerUp}
        @pointercancel=${params.onPointerCancel}
      >
        ${renderClockSvgTemplate(params, selectedValue)}
        ${items.map((item) =>
          renderClockNumberButtonTemplate(item, selectedValue, params),
        )}
      </div>
    </div>
  `;
}

/**
 * 時刻選択画面の下部アクション（クリア・決定）を描画する
 */
export function renderTimeActionsTemplate(
  params: TimeActionsRenderParams,
): HTMLTemplateResult {
  return html`
    <div class="datepicker-calendar__time-actions">
      ${
        params.canClear
          ? html`
              <wa-button
                id="btn-time-clear"
                class="datepicker-calendar__time-clear"
                size="s"
                variant="danger"
                aria-label="クリア"
                ?disabled=${params.disabled}
                @click=${params.onClear}
              >
                <wa-icon library="my-icons" name="xmark-solid-full"></wa-icon>
              </wa-button>
              <wa-tooltip for="btn-time-clear" trigger="hover"
                >クリア</wa-tooltip
              >
            `
          : html`<span></span>`
      }
      <wa-button
        id="btn-time-confirm"
        class="datepicker-calendar__time-confirm"
        size="s"
        variant="brand"
        aria-label="決定"
        ?disabled=${params.confirmDisabled}
        @click=${params.onConfirm}
      >
        <wa-icon library="my-icons" name="check-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for="btn-time-confirm" trigger="hover">決定</wa-tooltip>
    </div>
  `;
}
