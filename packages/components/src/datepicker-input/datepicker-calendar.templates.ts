import { html, type HTMLTemplateResult } from "lit";
import {
  JAPANESE_ERA_PRESETS,
  YEAR_GRID_SIZE,
  getMonthCells,
  getYearCells,
  getYearEraLabel,
  type CalendarViewMode,
  type MonthCellData,
  type YearCellData,
} from "./datepicker-input.utils";

export const WEEKDAY_NAMES = [
  "日",
  "月",
  "火",
  "水",
  "木",
  "金",
  "土",
] as const;

/**
 * カレンダーヘッダーのナビゲーションボタン設定
 */
export interface NavButtonConfig {
  id: string;
  label: string;
  icon: string;
  onClick: () => void;
  extraClass: string;
}

/**
 * カレンダーグリッドの日付セル情報
 */
export interface CalendarCellData {
  year: number;
  month: number;
  day: number;
  dateStr: string;
  isCurrent: boolean;
  isToday: boolean;
  isOtherMonth: boolean;
  isWeekend: boolean;
}

export interface CalendarNavHandlers {
  onPrevYear: () => void;
  onNextYear: () => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onPrevYearRange: () => void;
  onNextYearRange: () => void;
  onToday: () => void;
}

export interface CalendarHeaderMeta {
  text: string;
  era: string;
  tooltip: string;
  caretIcon: string;
}

/**
 * カレンダーのナビゲーション操作ボタンを描画する
 */
export function renderNavButtonTemplate(
  config: NavButtonConfig,
): HTMLTemplateResult {
  const { id, label, icon, onClick, extraClass } = config;
  return html`
    <button
      type="button"
      id=${id}
      class="datepicker-calendar__btn ${extraClass}"
      aria-label=${label}
      @click=${onClick}
    >
      <wa-tooltip for=${id} trigger="hover">${label}</wa-tooltip>
      <wa-icon
        class="datepicker-calendar__btn-icon"
        library="my-icons"
        name=${icon}
      ></wa-icon>
    </button>
  `;
}

/**
 * 現在のビューに応じたヘッダータイトル情報を構築する
 */
export function getCalendarHeaderTitleMeta(
  viewMode: CalendarViewMode,
  currentYear: number,
  yearRangeStart: number,
  yearMonthTitle: { western: string; japanese: string },
): CalendarHeaderMeta {
  if (viewMode === "months") {
    return {
      text: `${currentYear}年`,
      era: getYearEraLabel(currentYear),
      tooltip: "年を選択",
      caretIcon: "angle-down-solid-full",
    };
  }

  if (viewMode === "years") {
    const rangeEnd = yearRangeStart + YEAR_GRID_SIZE - 1;
    return {
      text: `${yearRangeStart}年 - ${rangeEnd}年`,
      era: "",
      tooltip: "月選択に戻る",
      caretIcon: "angle-up-solid-full",
    };
  }

  return {
    text: yearMonthTitle.western,
    era: yearMonthTitle.japanese,
    tooltip: "月・年を選択",
    caretIcon: "angle-down-solid-full",
  };
}

/**
 * ヘッダーのタイトル表示とツールチップ文言を描画する
 */
export function renderHeaderTitleTemplate(
  meta: CalendarHeaderMeta,
  onTitleClick: () => void,
): HTMLTemplateResult {
  const { text, era, tooltip, caretIcon } = meta;
  return html`
    <button
      type="button"
      id="btn-view-title"
      class="datepicker-calendar__title"
      aria-label=${tooltip}
      @click=${onTitleClick}
    >
      <wa-tooltip for="btn-view-title" trigger="hover">${tooltip}</wa-tooltip>
      <span>${text}</span>
      ${era ? html`<span class="datepicker-calendar__era">(${era})</span>` : ""}
      <wa-icon
        class="datepicker-calendar__title-caret"
        library="my-icons"
        name=${caretIcon}
      ></wa-icon>
    </button>
  `;
}

function createNavButton(
  id: string,
  label: string,
  icon: string,
  onClick: () => void,
  extraClass: string,
): NavButtonConfig {
  return { id, label, icon, onClick, extraClass };
}

function buildBaseNavButtons(handlers: CalendarNavHandlers) {
  return {
    prevYear: createNavButton(
      "btn-prev-year",
      "前年",
      "angles-left-solid-full",
      handlers.onPrevYear,
      "datepicker-calendar__btn-prev-year",
    ),
    today: createNavButton(
      "btn-today",
      "当日",
      "location-dot-solid-full",
      handlers.onToday,
      "datepicker-calendar__btn-today",
    ),
    nextYear: createNavButton(
      "btn-next-year",
      "翌年",
      "angles-right-solid-full",
      handlers.onNextYear,
      "datepicker-calendar__btn-next-year",
    ),
  };
}

/**
 * 現在のビューに応じたナビゲーションボタン定義一覧を返す
 */
export function buildNavButtonConfigs(
  viewMode: CalendarViewMode,
  handlers: CalendarNavHandlers,
): NavButtonConfig[] {
  const { prevYear, today, nextYear } = buildBaseNavButtons(handlers);
  if (viewMode === "months") return [prevYear, today, nextYear];

  if (viewMode === "years") {
    return [
      createNavButton(
        "btn-prev-year-range",
        "前の12年",
        "angles-left-solid-full",
        handlers.onPrevYearRange,
        "datepicker-calendar__btn-prev-year-range",
      ),
      today,
      createNavButton(
        "btn-next-year-range",
        "次の12年",
        "angles-right-solid-full",
        handlers.onNextYearRange,
        "datepicker-calendar__btn-next-year-range",
      ),
    ];
  }

  return [
    prevYear,
    createNavButton(
      "btn-prev-month",
      "前月",
      "angle-left-solid-full",
      handlers.onPrevMonth,
      "datepicker-calendar__btn-prev-month",
    ),
    today,
    createNavButton(
      "btn-next-month",
      "翌月",
      "angle-right-solid-full",
      handlers.onNextMonth,
      "datepicker-calendar__btn-next-month",
    ),
    nextYear,
  ];
}

/**
 * カレンダーの曜日ヘッダー部を描画する
 */
export function renderCalendarWeekdaysTemplate(): HTMLTemplateResult {
  return html`
    <div class="datepicker-calendar__weekdays">
      ${WEEKDAY_NAMES.map(
        (w, i) => html`
          <div
            class="datepicker-calendar__weekday ${
              i === 0 || i === 6 ? "datepicker-calendar__weekday--weekend" : ""
            }"
          >
            ${w}
          </div>
        `,
      )}
    </div>
  `;
}

function renderCalendarDayCell(
  cell: CalendarCellData,
  isClearableCurrent: boolean,
  onDateClick: (dateStr: string) => void,
): HTMLTemplateResult {
  const classes = [
    "datepicker-calendar__cell",
    cell.isCurrent ? "datepicker-calendar__cell--current" : "",
    cell.isToday ? "datepicker-calendar__cell--today" : "",
    cell.isOtherMonth ? "datepicker-calendar__cell--other-month" : "",
    cell.isWeekend ? "datepicker-calendar__cell--weekend" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const ariaLabel = isClearableCurrent
    ? `${cell.dateStr} (クリックして日付をクリア)`
    : cell.dateStr;

  return html`
    <button
      type="button"
      id=${isClearableCurrent ? "datepicker-cell-current" : undefined}
      class=${classes}
      data-date=${cell.dateStr}
      aria-label=${ariaLabel}
      aria-selected=${cell.isCurrent ? "true" : "false"}
      @click=${() => onDateClick(cell.dateStr)}
    >
      ${
        isClearableCurrent
          ? html`<wa-tooltip for="datepicker-cell-current" trigger="hover"
              >クリックして日付をクリア</wa-tooltip
            >`
          : ""
      }
      ${cell.day}
    </button>
  `;
}

/**
 * カレンダーの日付グリッド部（42セル）を描画する
 */
export function renderCalendarGridTemplate(
  cells: CalendarCellData[],
  options: { enableTime: boolean; required: boolean; clearable: boolean },
  onDateClick: (dateStr: string) => void,
): HTMLTemplateResult {
  return html`
    <div class="datepicker-calendar__grid">
      ${cells.map((cell) => {
        const isClearableCurrent =
          !options.enableTime &&
          cell.isCurrent &&
          !options.required &&
          options.clearable;
        return renderCalendarDayCell(cell, isClearableCurrent, onDateClick);
      })}
    </div>
  `;
}

/**
 * 月選択グリッド（1月〜12月）を描画する
 */
export function renderMonthGridTemplate(
  currentYear: number,
  currentMonth: number,
  onMonthSelect: (month: number) => void,
): HTMLTemplateResult {
  const today = new Date();
  const cells: MonthCellData[] = getMonthCells(
    currentYear,
    currentMonth,
    today.getFullYear(),
    today.getMonth() + 1,
  );

  return html`
    <div class="datepicker-calendar__months">
      ${cells.map(
        (cell) => html`
          <button
            type="button"
            class="datepicker-calendar__month-cell ${
              cell.isCurrent ? "datepicker-calendar__month-cell--current" : ""
            } ${cell.isToday ? "datepicker-calendar__month-cell--today" : ""}"
            data-month=${cell.month}
            aria-selected=${cell.isCurrent ? "true" : "false"}
            @click=${() => onMonthSelect(cell.month)}
          >
            ${cell.label}
          </button>
        `,
      )}
    </div>
  `;
}

/**
 * 元号クイックジャンプボタン群を描画する
 */
export function renderEraQuickJumpTemplate(
  yearRangeStart: number,
  onEraJump: (startYear: number) => void,
): HTMLTemplateResult {
  const rangeEnd = yearRangeStart + YEAR_GRID_SIZE - 1;

  return html`
    <div class="datepicker-calendar__eras" aria-label="元号クイックジャンプ">
      ${JAPANESE_ERA_PRESETS.map((era) => {
        const btnId = `btn-era-${era.id}`;
        const isActive =
          era.startYear >= yearRangeStart && era.startYear <= rangeEnd;
        return html`
          <button
            type="button"
            id=${btnId}
            class="datepicker-calendar__era-btn ${
              isActive ? "datepicker-calendar__era-btn--active" : ""
            }"
            aria-label="${era.label}（${era.startYear}年〜）へ移動"
            @click=${() => onEraJump(era.startYear)}
          >
            <wa-tooltip for=${btnId} trigger="hover"
              >${era.label}（${era.startYear}年〜）</wa-tooltip
            >
            ${era.label}
          </button>
        `;
      })}
    </div>
  `;
}

/**
 * 西暦年の直接入力フォームを描画する
 */
export function renderYearJumpFormTemplate(
  yearJumpInput: string,
  yearJumpError: string,
  onInput: (value: string) => void,
  onSubmit: () => void,
): HTMLTemplateResult {
  return html`
    <div class="datepicker-calendar__year-jump">
      <input
        type="text"
        inputmode="numeric"
        maxlength="4"
        class="datepicker-calendar__year-input"
        placeholder="西暦年 (例: 1985)"
        aria-label="西暦年を直接入力"
        .value=${yearJumpInput}
        @input=${(e: Event) => onInput((e.target as HTMLInputElement).value)}
        @keydown=${(e: KeyboardEvent) => {
          if (e.key === "Enter") {
            e.preventDefault();
            onSubmit();
          }
        }}
      />
      <button
        type="button"
        class="datepicker-calendar__year-submit"
        @click=${onSubmit}
      >
        移動
      </button>
    </div>
    ${
      yearJumpError
        ? html`<div class="datepicker-calendar__year-error" role="alert">
            ${yearJumpError}
          </div>`
        : ""
    }
  `;
}

function renderYearCellButton(
  cell: YearCellData,
  onYearSelect: (year: number) => void,
): HTMLTemplateResult {
  return html`
    <button
      type="button"
      class="datepicker-calendar__year-cell ${
        cell.isCurrent ? "datepicker-calendar__year-cell--current" : ""
      } ${cell.isToday ? "datepicker-calendar__year-cell--today" : ""}"
      data-year=${cell.year}
      aria-selected=${cell.isCurrent ? "true" : "false"}
      @click=${() => onYearSelect(cell.year)}
    >
      <span class="datepicker-calendar__year-number">${cell.year}</span>
      ${
        cell.eraLabel
          ? html`<span class="datepicker-calendar__year-era"
              >${cell.eraLabel}</span
            >`
          : ""
      }
    </button>
  `;
}

/**
 * 年選択ビュー（元号クイックジャンプ・西暦直接入力・12年グリッド）を描画する
 */
export function renderYearGridTemplate(params: {
  yearRangeStart: number;
  currentYear: number;
  yearJumpInput: string;
  yearJumpError: string;
  onEraJump: (startYear: number) => void;
  onYearJumpInput: (value: string) => void;
  onYearJumpSubmit: () => void;
  onYearSelect: (year: number) => void;
}): HTMLTemplateResult {
  const cells: YearCellData[] = getYearCells(
    params.yearRangeStart,
    params.currentYear,
    new Date().getFullYear(),
  );

  return html`
    <div class="datepicker-calendar__years-panel">
      ${renderEraQuickJumpTemplate(params.yearRangeStart, params.onEraJump)}
      ${renderYearJumpFormTemplate(
        params.yearJumpInput,
        params.yearJumpError,
        params.onYearJumpInput,
        params.onYearJumpSubmit,
      )}
      <div class="datepicker-calendar__years">
        ${cells.map((cell) => renderYearCellButton(cell, params.onYearSelect))}
      </div>
    </div>
  `;
}
