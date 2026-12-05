import {
  LitElement,
  html,
  svg,
  unsafeCSS,
  type HTMLTemplateResult,
  type SVGTemplateResult,
} from "lit";
import { customElement, property, state, query } from "lit/decorators.js";

// Third-party UI (WebAwesome)
import "@awesome.me/webawesome/dist/components/input/input.js";
import "@awesome.me/webawesome/dist/components/popover/popover.js";
import "@awesome.me/webawesome/dist/components/icon/icon.js";
import "@awesome.me/webawesome/dist/components/tooltip/tooltip.js";
import "@awesome.me/webawesome/dist/components/divider/divider.js";
import "@awesome.me/webawesome/dist/components/button/button.js";
import type WaPopover from "@awesome.me/webawesome/dist/components/popover/popover.js";

// Shared Utilities
import { dispatchCustomEvent, format, getJapaneseEraYear } from "@shared/utils";

import styles from "./datepicker-input.scss?inline";

/**
 * 日付変更時に発行されるカスタムイベントのペイロード型定義
 */
export interface DatePickerChangeEventDetail {
  /** yyyy-MM-dd 形式の文字列 */
  value: string;
  /** パースされた Date オブジェクト（未選択・クリア時は null） */
  date: Date | null;
}

import { normalizeWaSize, type ComponentSize } from "../utils/size.utils";
import {
  detectIsDarkMode,
  observeThemeChanges,
  syncHostTheme,
} from "../markdown/utils/theme-sync";
import {
  JAPANESE_ERA_PRESETS,
  MAX_PICKER_YEAR,
  MIN_PICKER_YEAR,
  YEAR_GRID_SIZE,
  clampYearRangeStart,
  formatDateTimeValue,
  formatDisplayDateTime,
  getClockHandGeometry,
  getClockHourItems,
  getClockMinuteItems,
  getMonthCells,
  getYearCells,
  getYearEraLabel,
  getYearRangeStart,
  parseDateTimeValue,
  parseYearInput,
  resolveClockValueFromPoint,
  resolveDigitalSegmentInput,
  shiftYearRange,
  type CalendarViewMode,
  type ClockDialNumber,
  type ClockSelectMode,
  type MonthCellData,
  type YearCellData,
} from "./datepicker-input.utils";

export type DatePickerInputSize = ComponentSize;

/**
 * カレンダーヘッダーのナビゲーションボタン設定
 */
interface NavButtonConfig {
  id: string;
  label: string;
  icon: string;
  onClick: () => void;
  extraClass: string;
}

/**
 * カレンダーグリッドの日付セル情報
 */
interface CalendarCellData {
  year: number;
  month: number;
  day: number;
  dateStr: string;
  isCurrent: boolean;
  isToday: boolean;
  isOtherMonth: boolean;
  isWeekend: boolean;
}

/**
 * カレンダーセルの単一データを構築する純粋ヘルパー関数
 */
function createCalendarCell(
  year: number,
  month: number,
  day: number,
  isOtherMonth: boolean,
  selectedValue: string,
  todayStr: string,
): CalendarCellData {
  const pad = (n: number) => String(n).padStart(2, "0");
  const dateStr = `${year}-${pad(month)}-${pad(day)}`;
  const dayOfWeek = new Date(year, month - 1, day).getDay();

  return {
    year,
    month,
    day,
    dateStr,
    isCurrent: dateStr === selectedValue,
    isToday: dateStr === todayStr,
    isOtherMonth,
    isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
  };
}

const WEEKDAY_NAMES = ["日", "月", "火", "水", "木", "金", "土"] as const;

/**
 * 共通日付選択コンポーネント (DatePickerInput)
 *
 * Web Awesome の wa-input と wa-popover をベースとし、
 * 和暦・前年・翌年・当日ジャンプ機能を備えた高機能なカレンダー日付選択を提供します。
 *
 * @element datepicker-input
 * @fires datepicker-change - 日付選択確定時に発火
 */
@customElement("datepicker-input")
export class DatePickerInput extends LitElement {
  static formAssociated = true;
  static styles = unsafeCSS(styles);

  // ブラウザの Form 連携インターフェース
  private _internals: ElementInternals | null = null;

  private disconnectThemeObserver?: () => void;

  constructor() {
    super();
    if (typeof this.attachInternals === "function") {
      try {
        this._internals = this.attachInternals();
      } catch {
        this._internals = null;
      }
    }
  }

  public override connectedCallback(): void {
    super.connectedCallback();
    syncHostTheme(this, detectIsDarkMode(this));
    this.disconnectThemeObserver = observeThemeChanges(() => {
      syncHostTheme(this, detectIsDarkMode(this));
    });
  }

  public override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.disconnectThemeObserver?.();
    this.disconnectThemeObserver = undefined;
  }

  private _value: string = "";

  /**
   * 選択中の日付・日時文字列（yyyy-MM-dd または yyyy-MM-dd HH:mm 形式）
   */
  @property({ type: String })
  public get value(): string {
    return this._value;
  }

  public set value(val: string) {
    const oldVal = this._value;
    this._value = val;
    this.syncStateFromValue(val);
    this.requestUpdate("value", oldVal);
  }

  /**
   * 時刻選択機能を有効にするフラグ（デフォルトは日付選択のみ）
   */
  @property({ type: Boolean, attribute: "enable-time" })
  public enableTime: boolean = false;

  /**
   * 日時未選択状態から時刻選択を起動した際に現在時刻を初期表示するフラグ
   */
  @property({ type: Boolean, attribute: "default-now" })
  public defaultNow: boolean = false;

  /**
   * 入力欄のラベル
   */
  @property({ type: String })
  public label?: string;

  /**
   * 必須入力フラグ
   */
  @property({ type: Boolean })
  public required: boolean = false;

  /**
   * 選択中日付の再クリックによるクリア（未選択化）を許可するフラグ
   */
  @property({ type: Boolean })
  public clearable: boolean = true;

  /**
   * 入力欄のサイズ
   */
  @property({ type: String })
  public size: DatePickerInputSize = "m";

  /**
   * プレースホルダー文字列
   */
  @property({ type: String })
  public placeholder: string = "日付を選択...";

  /**
   * 非活性状態フラグ
   */
  @property({ type: Boolean })
  public disabled: boolean = false;

  /**
   * フォーム連携時のフィールド名
   */
  @property({ type: String })
  public name: string = "";

  /**
   * 枠線および背景を非表示にするフラグ（一覧行などでのインライン表示向け）
   */
  @property({ type: Boolean, reflect: true })
  public borderless: boolean = false;

  /**
   * 入力欄の先頭に表示するアイコン名
   */
  @property({ type: String })
  public icon: string = "calendar-solid-full";

  /**
   * カレンダー表示中の年
   */
  @state()
  private _currentYear: number = new Date().getFullYear();

  /**
   * カレンダー表示中の月（1〜12）
   */
  @state()
  private _currentMonth: number = new Date().getMonth() + 1;

  /**
   * カレンダーポップオーバーの現在ビュー（日 / 月 / 年）
   */
  @state()
  private _viewMode: CalendarViewMode = "days";

  /**
   * 年選択ビューの開始年
   */
  @state()
  private _yearRangeStart: number = getYearRangeStart(new Date().getFullYear());

  /**
   * 西暦年直接入力のバッファ値
   */
  @state()
  private _yearJumpInput: string = "";

  /**
   * 西暦年直接入力のバリデーションエラーメッセージ
   */
  @state()
  private _yearJumpError: string = "";

  /**
   * 時刻選択モード時の仮選択日付（yyyy-MM-dd）
   */
  @state()
  private _draftDate: string = "";

  /**
   * 時刻選択モード時の仮選択時（0〜23、クリア時は null）
   */
  @state()
  private _draftHour: number | null = 0;

  /**
   * 時刻選択モード時の仮選択分（0〜59、クリア時は null）
   */
  @state()
  private _draftMinute: number | null = 0;

  /**
   * アナログ文字盤の選択モード（時 / 分）
   */
  @state()
  private _clockMode: ClockSelectMode = "hour";

  /**
   * デジタル時入力欄の編集バッファ（null の場合はゼロ埋め確定表示）
   */
  @state()
  private _hourInputBuffer: string | null = null;

  /**
   * デジタル分入力欄の編集バッファ（null の場合はゼロ埋め確定表示）
   */
  @state()
  private _minuteInputBuffer: string | null = null;

  /**
   * アナログ文字盤上のポインターホバー位置に対応する値（ホバー外時は null）
   */
  @state()
  private _hoverClockValue: number | null = null;

  /**
   * アナログ文字盤を左ボタン押下でドラッグ操作中かどうか
   */
  @state()
  private _isDraggingClock: boolean = false;

  /**
   * ポップオーバー要素の参照
   */
  @query("#calendar-popover")
  private _calendarPopover?: WaPopover;

  /**
   * 未選択時の初期仮選択時刻を返す
   */
  private getDefaultDraftTime(): { hour: number; minute: number } {
    if (this.defaultNow) {
      const now = new Date();
      return { hour: now.getHours(), minute: now.getMinutes() };
    }
    return { hour: 0, minute: 0 };
  }

  /**
   * 確定値からカレンダー表示年月および仮選択状態を同期する
   */
  private syncStateFromValue(val: string): void {
    const parsed = parseDateTimeValue(val);
    this._hourInputBuffer = null;
    this._minuteInputBuffer = null;
    if (!parsed) {
      this._draftDate = "";
      const init = this.getDefaultDraftTime();
      this._draftHour = init.hour;
      this._draftMinute = init.minute;
      return;
    }

    this._currentYear = parsed.year;
    this._currentMonth = parsed.month;
    this._yearRangeStart = getYearRangeStart(parsed.year);
    this._draftDate = parsed.dateStr;
    this._draftHour = parsed.hour;
    this._draftMinute = parsed.minute;
  }

  /**
   * ビュー状態および年入力バッファを初期の日ビューへリセットする
   */
  private resetViewToDays(): void {
    this._viewMode = "days";
    this._clockMode = "hour";
    this._hourInputBuffer = null;
    this._minuteInputBuffer = null;
    this._hoverClockValue = null;
    this._isDraggingClock = false;
    this._yearJumpInput = "";
    this._yearJumpError = "";
  }

  /**
   * 前月へ移動
   */
  public handlePrevMonth = (): void => {
    if (this._currentMonth === 1) {
      if (this._currentYear <= MIN_PICKER_YEAR) return;
      this._currentMonth = 12;
      this._currentYear--;
    } else {
      this._currentMonth--;
    }
  };

  /**
   * 翌月へ移動
   */
  public handleNextMonth = (): void => {
    if (this._currentMonth === 12) {
      if (this._currentYear >= MAX_PICKER_YEAR) return;
      this._currentMonth = 1;
      this._currentYear++;
    } else {
      this._currentMonth++;
    }
  };

  /**
   * 前年へ移動
   */
  public handlePrevYear = (): void => {
    if (this._currentYear > MIN_PICKER_YEAR) {
      this._currentYear--;
    }
  };

  /**
   * 翌年へ移動
   */
  public handleNextYear = (): void => {
    if (this._currentYear < MAX_PICKER_YEAR) {
      this._currentYear++;
    }
  };

  /**
   * ヘッダーの年月タイトルクリック時のビュー切替（日 → 月 → 年 ⇄ 月）
   */
  public handleTitleClick = (): void => {
    if (this._viewMode === "days") {
      this._viewMode = "months";
      return;
    }

    if (this._viewMode === "months") {
      this._yearRangeStart = getYearRangeStart(this._currentYear);
      this._yearJumpInput = "";
      this._yearJumpError = "";
      this._viewMode = "years";
      return;
    }

    this._viewMode = "months";
  };

  /**
   * 月選択ビューで月セルを選択
   */
  public handleMonthSelect = (month: number): void => {
    this._currentMonth = month;
    this.resetViewToDays();
  };

  /**
   * 年選択ビューで年セルを選択
   */
  public handleYearSelect = (year: number): void => {
    this._currentYear = year;
    this._yearRangeStart = getYearRangeStart(year);
    this._yearJumpError = "";
    this._viewMode = "months";
  };

  /**
   * 年選択ビューで前の12年へ移動
   */
  public handlePrevYearRange = (): void => {
    this._yearRangeStart = shiftYearRange(this._yearRangeStart, -1);
  };

  /**
   * 年選択ビューで次の12年へ移動
   */
  public handleNextYearRange = (): void => {
    this._yearRangeStart = shiftYearRange(this._yearRangeStart, 1);
  };

  /**
   * 元号クイックジャンプにより該当元号の開始年ページへ移動
   */
  public handleEraJump = (startYear: number): void => {
    this._yearRangeStart = clampYearRangeStart(startYear);
    this._yearJumpError = "";
  };

  /**
   * 西暦年直接入力の変更ハンドラ
   */
  public handleYearJumpInput = (value: string): void => {
    this._yearJumpInput = value;
    this._yearJumpError = "";
  };

  /**
   * 西暦年直接入力の確定ハンドラ
   */
  public handleYearJumpSubmit = (): void => {
    const parsed = parseYearInput(this._yearJumpInput);
    if (parsed === null) {
      this._yearJumpError = "1〜9999の西暦年を入力してください";
      return;
    }

    this._currentYear = parsed;
    this._yearRangeStart = getYearRangeStart(parsed);
    this._yearJumpInput = "";
    this._yearJumpError = "";
    this._viewMode = "months";
  };

  /**
   * ポップオーバーが完全に閉じた際のリセット処理
   * 子要素（wa-tooltip 等）からバブリングした wa-after-hide は無視する
   */
  public handlePopoverAfterHide = (event?: Event): void => {
    if (event && event.target !== event.currentTarget) {
      return;
    }
    this.resetViewToDays();
    this.syncStateFromValue(this._value);
  };

  /**
   * カレンダーの表示年月をシステム日付の現在年月にリセットする
   */
  private resetToCurrentYearMonth(): void {
    const today = new Date();
    this._currentYear = today.getFullYear();
    this._currentMonth = today.getMonth() + 1;
    this._yearRangeStart = getYearRangeStart(this._currentYear);
  }

  /**
   * 当日へ移動
   */
  public handleToday = (): void => {
    this.resetToCurrentYearMonth();
    this.resetViewToDays();
  };

  /**
   * datepicker-change カスタムイベントを発火する共通ヘルパー
   */
  private emitDatePickerChange(value: string, date: Date | null): void {
    dispatchCustomEvent<DatePickerChangeEventDetail>(
      this,
      "datepicker-change",
      {
        detail: { value, date },
        bubbles: true,
        composed: true,
        cancelable: true,
      },
    );
  }

  /**
   * 確定した値・Date を反映してポップオーバーを閉じイベントを発火する
   */
  private commitValue(nextValue: string, dateObj: Date | null): void {
    this.value = nextValue;
    this.resetViewToDays();
    if (this._internals?.setFormValue) {
      this._internals.setFormValue(nextValue);
    }
    if (this._calendarPopover) {
      this._calendarPopover.open = false;
    }
    this.emitDatePickerChange(nextValue, dateObj);
  }

  /**
   * 日付クリア処理（未選択状態にリセット）
   */
  public handleClear = (): void => {
    if (this.disabled || this.required || !this.clearable) return;
    this.commitValue("", null);
  };

  /**
   * 日付セルクリック時の選択処理
   */
  public handleDateClick = (dateStr: string): void => {
    if (this.disabled) return;

    if (this.enableTime) {
      this._draftDate = dateStr;
      this._clockMode = "hour";
      this._hourInputBuffer = null;
      this._minuteInputBuffer = null;
      if (!parseDateTimeValue(this._value)) {
        const init = this.getDefaultDraftTime();
        this._draftHour = init.hour;
        this._draftMinute = init.minute;
      }
      this._viewMode = "time";
      return;
    }

    if (this.value === dateStr && this.clearable && !this.required) {
      this.handleClear();
      return;
    }

    const [y, m, d] = dateStr.split("-").map(Number);
    const dateObj = new Date(y, m - 1, d);
    this.commitValue(dateStr, dateObj);
  };

  /**
   * 時刻選択画面から日付選択画面へ戻るハンドラ
   */
  public handleBackToDays = (): void => {
    this._viewMode = "days";
    this._clockMode = "hour";
    this._hourInputBuffer = null;
    this._minuteInputBuffer = null;
    this._hoverClockValue = null;
  };

  /**
   * 時セレクト変更ハンドラ
   */
  public handleTimeHourChange = (hour: number): void => {
    if (this.disabled) return;
    const truncated = Number.isFinite(hour) ? Math.trunc(hour) : 0;
    this._draftHour = Math.max(0, Math.min(23, truncated));
    if (this._draftMinute === null) {
      this._draftMinute = 0;
    }
  };

  /**
   * 分セレクト変更ハンドラ
   */
  public handleTimeMinuteChange = (minute: number): void => {
    if (this.disabled) return;
    const truncated = Number.isFinite(minute) ? Math.trunc(minute) : 0;
    this._draftMinute = Math.max(0, Math.min(59, truncated));
    if (this._draftHour === null) {
      this._draftHour = 0;
    }
  };

  /**
   * 仮選択中の時刻をクリア状態にする
   */
  public handleTimeClear = (): void => {
    if (this.disabled) return;
    this._draftHour = null;
    this._draftMinute = null;
    this._hourInputBuffer = null;
    this._minuteInputBuffer = null;
  };

  /**
   * アナログ文字盤の選択モード（時 / 分）を切り替える
   */
  public handleClockModeChange = (mode: ClockSelectMode): void => {
    if (this.disabled) return;
    this._clockMode = mode;
    this._hourInputBuffer = null;
    this._minuteInputBuffer = null;
    this._hoverClockValue = null;
  };

  private applyClockDraftValue(nextValue: number): void {
    if (this._clockMode === "hour") {
      this.handleTimeHourChange(nextValue);
      this._hourInputBuffer = null;
      return;
    }
    this.handleTimeMinuteChange(nextValue);
    this._minuteInputBuffer = null;
  }

  /**
   * 文字盤上の項目選択（キーボード操作・直接選択）ハンドラ
   */
  public handleClockSelect = (value: number): void => {
    if (this.disabled) return;
    this._hoverClockValue = null;
    this.applyClockDraftValue(value);
    if (this._clockMode === "hour") {
      this._clockMode = "minute";
    }
  };

  private resolvePointerClockValue(event: PointerEvent): number | null {
    const face = event.currentTarget as HTMLElement | null;
    if (!face) return null;
    const rect = face.getBoundingClientRect();
    const dialSize = Math.min(rect.width, rect.height);
    if (dialSize <= 0) return null;

    return resolveClockValueFromPoint(
      this._clockMode,
      event.clientX - rect.left,
      event.clientY - rect.top,
      dialSize,
    );
  }

  private updateClockFromPointer(event: PointerEvent): void {
    const nextValue = this.resolvePointerClockValue(event);
    if (nextValue === null) return;
    this.applyClockDraftValue(nextValue);
  }

  /**
   * 文字盤上の PointerDown ハンドラ
   */
  public handleClockPointerDown = (event: PointerEvent): void => {
    if (this.disabled) return;
    if (typeof event.button === "number" && event.button !== 0) return;

    event.preventDefault?.();
    const face = event.currentTarget as HTMLElement | null;
    face?.setPointerCapture?.(event.pointerId);
    this._isDraggingClock = true;
    this._hoverClockValue = null;
    this.updateClockFromPointer(event);
  };

  /**
   * 文字盤上の PointerMove ハンドラ（ドラッグ中は選択更新、非ドラッグ時はホバープレビュー更新）
   */
  public handleClockPointerMove = (event: PointerEvent): void => {
    if (this.disabled) return;
    if (this._isDraggingClock) {
      if (typeof event.buttons === "number" && (event.buttons & 1) === 0) {
        this._isDraggingClock = false;
        this._hoverClockValue = this.resolvePointerClockValue(event);
        return;
      }
      this._hoverClockValue = null;
      this.updateClockFromPointer(event);
      return;
    }
    this._hoverClockValue = this.resolvePointerClockValue(event);
  };

  /**
   * 文字盤上の PointerLeave ハンドラ
   */
  public handleClockPointerLeave = (): void => {
    this._hoverClockValue = null;
  };

  /**
   * 文字盤上の PointerUp ハンドラ（時モード時は自動で分モードへ遷移）
   */
  public handleClockPointerUp = (event: PointerEvent): void => {
    if (!this._isDraggingClock || this.disabled) return;
    this._isDraggingClock = false;
    this._hoverClockValue = null;
    this.updateClockFromPointer(event);
    if (this._clockMode === "hour") {
      this._clockMode = "minute";
    }
  };

  /**
   * 文字盤のドラッグキャンセルハンドラ
   */
  public handleClockPointerCancel = (): void => {
    this._isDraggingClock = false;
    this._hoverClockValue = null;
  };

  /**
   * デジタル時入力欄の入力ハンドラ
   */
  public handleDigitalHourInput = (raw: string): void => {
    if (this.disabled) return;
    const result = resolveDigitalSegmentInput(raw, 23, 3);
    if (result.value === null) {
      this._hourInputBuffer = "";
      this._draftHour = null;
      return;
    }

    this._hourInputBuffer = result.buffer;
    this.handleTimeHourChange(result.value);
    if (result.shouldAdvance) {
      this._clockMode = "minute";
      const minInput = this.shadowRoot?.querySelector(
        "#input-time-minute",
      ) as HTMLInputElement | null;
      minInput?.focus();
    }
  };

  /**
   * デジタル分入力欄の入力ハンドラ
   */
  public handleDigitalMinuteInput = (raw: string): void => {
    if (this.disabled) return;
    const result = resolveDigitalSegmentInput(raw, 59, 6);
    if (result.value === null) {
      this._minuteInputBuffer = "";
      this._draftMinute = null;
      return;
    }

    this._minuteInputBuffer = result.buffer;
    this.handleTimeMinuteChange(result.value);
  };

  private handleDigitalSegmentKeyDown(
    unit: ClockSelectMode,
    event: KeyboardEvent,
  ): void {
    if (this.disabled) return;
    if (event.key === "Enter") {
      event.preventDefault();
      this.handleTimeConfirm();
      return;
    }
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;

    event.preventDefault();
    const delta = event.key === "ArrowUp" ? 1 : -1;
    const modulo = unit === "hour" ? 24 : 60;
    const base =
      unit === "hour" ? (this._draftHour ?? 0) : (this._draftMinute ?? 0);
    const next = (base + delta + modulo) % modulo;

    if (unit === "hour") {
      this._hourInputBuffer = null;
      this.handleTimeHourChange(next);
      return;
    }
    this._minuteInputBuffer = null;
    this.handleTimeMinuteChange(next);
  }

  /**
   * デジタル時入力欄のキー操作ハンドラ
   */
  public handleDigitalHourKeyDown = (event: KeyboardEvent): void => {
    this.handleDigitalSegmentKeyDown("hour", event);
  };

  /**
   * デジタル分入力欄のキー操作ハンドラ
   */
  public handleDigitalMinuteKeyDown = (event: KeyboardEvent): void => {
    this.handleDigitalSegmentKeyDown("minute", event);
  };

  /**
   * 時刻選択モード時の確定ボタンハンドラ
   */
  public handleTimeConfirm = (): void => {
    if (this.disabled) return;

    if (this._draftHour === null || this._draftMinute === null) {
      this.handleClear();
      return;
    }

    const targetDateStr = this._draftDate || format(new Date(), "yyyy-MM-dd");
    const nextValue = formatDateTimeValue(
      targetDateStr,
      this._draftHour,
      this._draftMinute,
    );
    const parsed = parseDateTimeValue(nextValue);
    if (!parsed) return;

    const dateObj = new Date(
      parsed.year,
      parsed.month - 1,
      parsed.day,
      parsed.hour,
      parsed.minute,
    );
    dateObj.setFullYear(parsed.year);
    this.commitValue(nextValue, dateObj);
  };

  /**
   * 42日分のカレンダーセルデータを算出する
   */
  private getCalendarCells(): CalendarCellData[] {
    const year = this._currentYear;
    const month = this._currentMonth;
    const firstDayOfWeek = new Date(year, month - 1, 1).getDay();
    const prevMonthLastDate = new Date(year, month - 1, 0).getDate();
    const currentMonthLastDate = new Date(year, month, 0).getDate();
    const todayStr = format(new Date(), "yyyy-MM-dd");
    const selectedDate = this.enableTime ? this._draftDate : this.value;
    const cells: CalendarCellData[] = [];

    // 1. 前月分の日付（パディング）
    const prevYear = month === 1 ? year - 1 : year;
    const prevMonth = month === 1 ? 12 : month - 1;
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const d = prevMonthLastDate - i;
      cells.push(
        createCalendarCell(
          prevYear,
          prevMonth,
          d,
          true,
          selectedDate,
          todayStr,
        ),
      );
    }

    // 2. 当月分の日付
    for (let d = 1; d <= currentMonthLastDate; d++) {
      cells.push(
        createCalendarCell(year, month, d, false, selectedDate, todayStr),
      );
    }

    // 3. 翌月分の日付（42個になるまでパディング）
    const nextYear = month === 12 ? year + 1 : year;
    const nextMonth = month === 12 ? 1 : month + 1;
    const remaining = 42 - cells.length;
    for (let d = 1; d <= remaining; d++) {
      cells.push(
        createCalendarCell(
          nextYear,
          nextMonth,
          d,
          true,
          selectedDate,
          todayStr,
        ),
      );
    }

    return cells;
  }

  /**
   * 入力欄の表示用テキストを取得する
   */
  private getDisplayValue(): string {
    return formatDisplayDateTime(this.value, this.enableTime);
  }

  /**
   * ヘッダー部の年月表示文字列（和暦付き）を取得する
   */
  private getYearMonthTitle(): { western: string; japanese: string } {
    const dateObj = new Date(this._currentYear, this._currentMonth - 1, 1);
    const western = `${this._currentYear}年${this._currentMonth}月`;
    const japanese = getJapaneseEraYear(dateObj);
    return { western, japanese };
  }

  /**
   * 入力欄を描画する
   */
  private renderInput(): HTMLTemplateResult {
    const icon = html`
      <wa-icon
        slot="start"
        part="icon"
        class="datepicker-input__icon"
        library="my-icons"
        name="${this.icon}"
      ></wa-icon>
    `;

    if (this.label) {
      return html`
        <wa-input
          id="input-date"
          exportparts="form-control-label, label, input"
          label=${this.label}
          ?required=${this.required}
          size=${normalizeWaSize(this.size)}
          .value=${this.getDisplayValue()}
          placeholder=${this.placeholder}
          ?disabled=${this.disabled}
          readonly
        >
          ${icon}
        </wa-input>
      `;
    }

    return html`
      <wa-input
        id="input-date"
        exportparts="form-control-label, label, input"
        ?required=${this.required}
        size=${normalizeWaSize(this.size)}
        .value=${this.getDisplayValue()}
        placeholder=${this.placeholder}
        ?disabled=${this.disabled}
        readonly
      >
        ${icon}
      </wa-input>
    `;
  }

  /**
   * カレンダーのナビゲーション操作ボタンを描画する
   */
  private renderNavButton(
    id: string,
    label: string,
    icon: string,
    onClick: () => void,
    extraClass: string = "",
  ): HTMLTemplateResult {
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
  private getHeaderTitleMeta(): {
    text: string;
    era: string;
    tooltip: string;
    caretIcon: string;
  } {
    if (this._viewMode === "months") {
      return {
        text: `${this._currentYear}年`,
        era: getYearEraLabel(this._currentYear),
        tooltip: "年を選択",
        caretIcon: "angle-down-solid-full",
      };
    }

    if (this._viewMode === "years") {
      const rangeEnd = this._yearRangeStart + YEAR_GRID_SIZE - 1;
      return {
        text: `${this._yearRangeStart}年 - ${rangeEnd}年`,
        era: "",
        tooltip: "月選択に戻る",
        caretIcon: "angle-up-solid-full",
      };
    }

    const { western, japanese } = this.getYearMonthTitle();
    return {
      text: western,
      era: japanese,
      tooltip: "月・年を選択",
      caretIcon: "angle-down-solid-full",
    };
  }

  /**
   * ヘッダーのタイトル表示とツールチップ文言を描画する
   */
  private renderHeaderTitle(): HTMLTemplateResult {
    const { text, era, tooltip, caretIcon } = this.getHeaderTitleMeta();

    return html`
      <button
        type="button"
        id="btn-view-title"
        class="datepicker-calendar__title"
        aria-label=${tooltip}
        @click=${this.handleTitleClick}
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

  /**
   * 共通の年移動・当日ナビゲーションボタン定義を返す
   */
  private getBaseNavButtons(): {
    prevYear: NavButtonConfig;
    today: NavButtonConfig;
    nextYear: NavButtonConfig;
  } {
    return {
      prevYear: {
        id: "btn-prev-year",
        label: "前年",
        icon: "angles-left-solid-full",
        onClick: this.handlePrevYear,
        extraClass: "datepicker-calendar__btn-prev-year",
      },
      today: {
        id: "btn-today",
        label: "当日",
        icon: "location-dot-solid-full",
        onClick: this.handleToday,
        extraClass: "datepicker-calendar__btn-today",
      },
      nextYear: {
        id: "btn-next-year",
        label: "翌年",
        icon: "angles-right-solid-full",
        onClick: this.handleNextYear,
        extraClass: "datepicker-calendar__btn-next-year",
      },
    };
  }

  /**
   * 現在のビューに応じたナビゲーションボタン定義一覧を返す
   */
  private getNavButtonConfigs(): NavButtonConfig[] {
    const { prevYear, today, nextYear } = this.getBaseNavButtons();

    if (this._viewMode === "months") {
      return [prevYear, today, nextYear];
    }

    if (this._viewMode === "years") {
      return [
        {
          id: "btn-prev-year-range",
          label: "前の12年",
          icon: "angles-left-solid-full",
          onClick: this.handlePrevYearRange,
          extraClass: "datepicker-calendar__btn-prev-year-range",
        },
        today,
        {
          id: "btn-next-year-range",
          label: "次の12年",
          icon: "angles-right-solid-full",
          onClick: this.handleNextYearRange,
          extraClass: "datepicker-calendar__btn-next-year-range",
        },
      ];
    }

    return [
      prevYear,
      {
        id: "btn-prev-month",
        label: "前月",
        icon: "angle-left-solid-full",
        onClick: this.handlePrevMonth,
        extraClass: "datepicker-calendar__btn-prev-month",
      },
      today,
      {
        id: "btn-next-month",
        label: "翌月",
        icon: "angle-right-solid-full",
        onClick: this.handleNextMonth,
        extraClass: "datepicker-calendar__btn-next-month",
      },
      nextYear,
    ];
  }

  /**
   * 現在のビューに応じたヘッダー操作ボタン群を描画する
   */
  private renderCalendarActions(): HTMLTemplateResult {
    return html`
      <div class="datepicker-calendar__actions">
        ${this.getNavButtonConfigs().map((btn) =>
          this.renderNavButton(
            btn.id,
            btn.label,
            btn.icon,
            btn.onClick,
            btn.extraClass,
          ),
        )}
      </div>
    `;
  }

  /**
   * 時刻選択画面のヘッダー部（戻るボタンおよび仮選択日付）を描画する
   */
  private renderTimeHeader(): HTMLTemplateResult {
    const targetDate = this._draftDate || format(new Date(), "yyyy-MM-dd");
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
          @click=${this.handleBackToDays}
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
   * カレンダーヘッダー部（年月・和暦および操作ボタン）を描画する
   */
  private renderCalendarHeader(): HTMLTemplateResult {
    if (this._viewMode === "time") {
      return this.renderTimeHeader();
    }

    return html`
      <div class="datepicker-calendar__header">
        ${this.renderHeaderTitle()} ${this.renderCalendarActions()}
      </div>
    `;
  }

  /**
   * カレンダーの曜日ヘッダー部を描画する
   */
  private renderCalendarWeekdays(): HTMLTemplateResult {
    return html`
      <div class="datepicker-calendar__weekdays">
        ${WEEKDAY_NAMES.map(
          (w, i) => html`
            <div
              class="datepicker-calendar__weekday ${
                i === 0 || i === 6
                  ? "datepicker-calendar__weekday--weekend"
                  : ""
              }"
            >
              ${w}
            </div>
          `,
        )}
      </div>
    `;
  }

  /**
   * カレンダーの日付グリッド部（42セル）を描画する
   */
  private renderCalendarGrid(cells: CalendarCellData[]): HTMLTemplateResult {
    return html`
      <div class="datepicker-calendar__grid">
        ${cells.map((c) => {
          const isClearableCurrent =
            !this.enableTime && c.isCurrent && !this.required && this.clearable;
          return html`
            <button
              type="button"
              id=${isClearableCurrent ? "datepicker-cell-current" : undefined}
              class="datepicker-calendar__cell ${
                c.isCurrent ? "datepicker-calendar__cell--current" : ""
              } ${c.isToday ? "datepicker-calendar__cell--today" : ""} ${
                c.isOtherMonth ? "datepicker-calendar__cell--other-month" : ""
              } ${c.isWeekend ? "datepicker-calendar__cell--weekend" : ""}"
              data-date=${c.dateStr}
              aria-label=${
                isClearableCurrent
                  ? `${c.dateStr} (クリックして日付をクリア)`
                  : c.dateStr
              }
              aria-selected=${c.isCurrent ? "true" : "false"}
              @click=${() => this.handleDateClick(c.dateStr)}
            >
              ${
                isClearableCurrent
                  ? html`<wa-tooltip
                      for="datepicker-cell-current"
                      trigger="hover"
                      >クリックして日付をクリア</wa-tooltip
                    >`
                  : ""
              }
              ${c.day}
            </button>
          `;
        })}
      </div>
    `;
  }

  /**
   * 月選択グリッド（1月〜12月）を描画する
   */
  private renderMonthGrid(): HTMLTemplateResult {
    const today = new Date();
    const cells: MonthCellData[] = getMonthCells(
      this._currentYear,
      this._currentMonth,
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
              @click=${() => this.handleMonthSelect(cell.month)}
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
  private renderEraQuickJump(): HTMLTemplateResult {
    const rangeEnd = this._yearRangeStart + YEAR_GRID_SIZE - 1;

    return html`
      <div class="datepicker-calendar__eras" aria-label="元号クイックジャンプ">
        ${JAPANESE_ERA_PRESETS.map((era) => {
          const btnId = `btn-era-${era.id}`;
          const isActive =
            era.startYear >= this._yearRangeStart && era.startYear <= rangeEnd;
          return html`
            <button
              type="button"
              id=${btnId}
              class="datepicker-calendar__era-btn ${
                isActive ? "datepicker-calendar__era-btn--active" : ""
              }"
              aria-label="${era.label}（${era.startYear}年〜）へ移動"
              @click=${() => this.handleEraJump(era.startYear)}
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
  private renderYearJumpForm(): HTMLTemplateResult {
    return html`
      <div class="datepicker-calendar__year-jump">
        <input
          type="text"
          inputmode="numeric"
          maxlength="4"
          class="datepicker-calendar__year-input"
          placeholder="西暦年 (例: 1985)"
          aria-label="西暦年を直接入力"
          .value=${this._yearJumpInput}
          @input=${(e: Event) => {
            const target = e.target as HTMLInputElement;
            this.handleYearJumpInput(target.value);
          }}
          @keydown=${(e: KeyboardEvent) => {
            if (e.key === "Enter") {
              e.preventDefault();
              this.handleYearJumpSubmit();
            }
          }}
        />
        <button
          type="button"
          class="datepicker-calendar__year-submit"
          @click=${this.handleYearJumpSubmit}
        >
          移動
        </button>
      </div>
      ${
        this._yearJumpError
          ? html`<div class="datepicker-calendar__year-error" role="alert">
              ${this._yearJumpError}
            </div>`
          : ""
      }
    `;
  }

  /**
   * 年選択ビュー（元号クイックジャンプ・西暦直接入力・12年グリッド）を描画する
   */
  private renderYearGrid(): HTMLTemplateResult {
    const todayYear = new Date().getFullYear();
    const cells: YearCellData[] = getYearCells(
      this._yearRangeStart,
      this._currentYear,
      todayYear,
    );

    return html`
      <div class="datepicker-calendar__years-panel">
        ${this.renderEraQuickJump()} ${this.renderYearJumpForm()}
        <div class="datepicker-calendar__years">
          ${cells.map(
            (cell) => html`
              <button
                type="button"
                class="datepicker-calendar__year-cell ${
                  cell.isCurrent
                    ? "datepicker-calendar__year-cell--current"
                    : ""
                } ${
                  cell.isToday ? "datepicker-calendar__year-cell--today" : ""
                }"
                data-year=${cell.year}
                aria-selected=${cell.isCurrent ? "true" : "false"}
                @click=${() => this.handleYearSelect(cell.year)}
              >
                <span class="datepicker-calendar__year-number"
                  >${cell.year}</span
                >
                ${
                  cell.eraLabel
                    ? html`<span class="datepicker-calendar__year-era"
                        >${cell.eraLabel}</span
                      >`
                    : ""
                }
              </button>
            `,
          )}
        </div>
      </div>
    `;
  }

  /**
   * デジタル表示欄（時 / 分）の表示文字列を返す
   */
  private getDigitalDisplayText(unit: ClockSelectMode): string {
    if (unit === "hour") {
      if (this._hourInputBuffer !== null) return this._hourInputBuffer;
      return this._draftHour === null
        ? ""
        : String(this._draftHour).padStart(2, "0");
    }

    if (this._minuteInputBuffer !== null) return this._minuteInputBuffer;
    return this._draftMinute === null
      ? ""
      : String(this._draftMinute).padStart(2, "0");
  }

  /**
   * デジタル時刻入力の単一セグメント（時 / 分）を描画する
   */
  private renderDigitalSegment(unit: ClockSelectMode): HTMLTemplateResult {
    const isHour = unit === "hour";
    const isActive = this._clockMode === unit;
    const isDraggingActive = isActive && this._isDraggingClock;

    return html`
      <input
        id=${isHour ? "input-time-hour" : "input-time-minute"}
        type="text"
        inputmode="numeric"
        maxlength="2"
        aria-label=${isHour ? "時" : "分"}
        placeholder="--"
        class="datepicker-calendar__time-digit ${
          isActive ? "datepicker-calendar__time-digit--active" : ""
        } ${
          isDraggingActive ? "datepicker-calendar__time-digit--dragging" : ""
        }"
        .value=${this.getDigitalDisplayText(unit)}
        ?disabled=${this.disabled}
        @focus=${(e: FocusEvent) => {
          this.handleClockModeChange(unit);
          (e.target as HTMLInputElement).select();
        }}
        @input=${(e: Event) => {
          const val = (e.target as HTMLInputElement).value;
          if (isHour) {
            this.handleDigitalHourInput(val);
          } else {
            this.handleDigitalMinuteInput(val);
          }
        }}
        @blur=${() => {
          if (isHour) {
            this._hourInputBuffer = null;
          } else {
            this._minuteInputBuffer = null;
          }
        }}
        @keydown=${
          isHour
            ? this.handleDigitalHourKeyDown
            : this.handleDigitalMinuteKeyDown
        }
      />
    `;
  }

  /**
   * デジタル時刻表示・直接入力ヘッダーを描画する
   */
  private renderDigitalTimeDisplay(): HTMLTemplateResult {
    return html`
      <div class="datepicker-calendar__time-display">
        ${this.renderDigitalSegment("hour")}
        <span class="datepicker-calendar__time-colon" aria-hidden="true"
          >:</span
        >
        ${this.renderDigitalSegment("minute")}
      </div>
    `;
  }

  /**
   * アナログ時計の針・中心点・先端円を描画する
   */
  private renderClockHandElements(
    hour: number,
    minute: number,
  ): SVGTemplateResult {
    const hand = getClockHandGeometry(this._clockMode, hour, minute);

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
        this._isDraggingClock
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
  private renderClockHoverElements(): SVGTemplateResult | string {
    if (this._hoverClockValue === null) return "";
    const selectedValue =
      this._clockMode === "hour" ? this._draftHour : this._draftMinute;
    if (this._hoverClockValue === selectedValue) return "";

    const hoverHour = this._clockMode === "hour" ? this._hoverClockValue : 0;
    const hoverMinute =
      this._clockMode === "minute" ? this._hoverClockValue : 0;
    const hoverHand = getClockHandGeometry(
      this._clockMode,
      hoverHour,
      hoverMinute,
    );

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

  /**
   * アナログ時計の文字盤 SVG（中心点・針・先端円・ホバープレビュー）を描画する
   */
  private renderClockSvg(): HTMLTemplateResult {
    const hasDraft = this._draftHour !== null && this._draftMinute !== null;

    return html`
      <svg
        class="datepicker-calendar__clock-svg"
        viewBox="0 0 100 100"
        aria-hidden="true"
      >
        ${this.renderClockHoverElements()}
        ${
          hasDraft
            ? this.renderClockHandElements(
                this._draftHour as number,
                this._draftMinute as number,
              )
            : ""
        }
      </svg>
    `;
  }

  /**
   * アナログ時計文字盤上の単一数字ボタンを描画する
   */
  private renderClockNumberButton(
    item: ClockDialNumber,
    selectedValue: number | null,
    isHour: boolean,
  ): HTMLTemplateResult {
    const isSelected = selectedValue === item.value;
    const isHovered = !isSelected && this._hoverClockValue === item.value;

    return html`
      <button
        type="button"
        class="datepicker-calendar__clock-number ${
          item.isInner ? "datepicker-calendar__clock-number--inner" : ""
        } ${isHovered ? "datepicker-calendar__clock-number--hovered" : ""} ${
          this._isDraggingClock
            ? "datepicker-calendar__clock-number--dragging"
            : ""
        } ${isSelected ? "datepicker-calendar__clock-number--selected" : ""}"
        style=${`left: ${item.xPercent}%; top: ${item.yPercent}%;`}
        data-value=${item.value}
        aria-label=${`${item.label}${isHour ? "時" : "分"}`}
        aria-selected=${isSelected ? "true" : "false"}
        @click=${(e: MouseEvent) => {
          if (e.detail === 0) {
            this.handleClockSelect(item.value);
          }
        }}
      >
        ${item.label}
      </button>
    `;
  }

  /**
   * アナログ時計文字盤（24時間二重円 / 5分刻み目盛り）を描画する
   */
  private renderClockDial(): HTMLTemplateResult {
    const isHour = this._clockMode === "hour";
    const items = isHour ? getClockHourItems() : getClockMinuteItems();
    const selectedValue = isHour ? this._draftHour : this._draftMinute;

    return html`
      <div class="datepicker-calendar__clock">
        <div
          class="datepicker-calendar__clock-face ${
            this._isDraggingClock
              ? "datepicker-calendar__clock-face--dragging"
              : ""
          }"
          role="listbox"
          aria-label=${isHour ? "時を選択" : "分を選択"}
          @pointerdown=${this.handleClockPointerDown}
          @pointermove=${this.handleClockPointerMove}
          @pointerleave=${this.handleClockPointerLeave}
          @pointerup=${this.handleClockPointerUp}
          @pointercancel=${this.handleClockPointerCancel}
        >
          ${this.renderClockSvg()}
          ${items.map((item) =>
            this.renderClockNumberButton(item, selectedValue, isHour),
          )}
        </div>
      </div>
    `;
  }

  /**
   * 時刻選択画面の下部アクション（クリア・決定）を描画する
   */
  private renderTimeActions(): HTMLTemplateResult {
    const canClear = this.clearable && !this.required;
    const isDraftEmpty = this._draftHour === null || this._draftMinute === null;
    const confirmDisabled = this.disabled || (!canClear && isDraftEmpty);

    return html`
      <div class="datepicker-calendar__time-actions">
        ${
          canClear
            ? html`
                <wa-button
                  id="btn-time-clear"
                  class="datepicker-calendar__time-clear"
                  size="s"
                  variant="danger"
                  aria-label="クリア"
                  ?disabled=${this.disabled}
                  @click=${this.handleClear}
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
          ?disabled=${confirmDisabled}
          @click=${this.handleTimeConfirm}
        >
          <wa-icon library="my-icons" name="check-solid-full"></wa-icon>
        </wa-button>
        <wa-tooltip for="btn-time-confirm" trigger="hover">決定</wa-tooltip>
      </div>
    `;
  }

  /**
   * 時刻選択画面を描画する
   */
  private renderTimeView(): HTMLTemplateResult {
    return html`
      <div class="datepicker-calendar__time">
        ${this.renderDigitalTimeDisplay()} ${this.renderClockDial()}
        ${this.renderTimeActions()}
      </div>
    `;
  }

  /**
   * 現在のビューモードに応じたカレンダー本文を描画する
   */
  private renderCalendarBody(): HTMLTemplateResult {
    if (this._viewMode === "months") {
      return this.renderMonthGrid();
    }

    if (this._viewMode === "years") {
      return this.renderYearGrid();
    }

    if (this._viewMode === "time") {
      return this.renderTimeView();
    }

    const cells = this.getCalendarCells();
    return html`
      ${this.renderCalendarWeekdays()} ${this.renderCalendarGrid(cells)}
    `;
  }

  /**
   * カレンダーポップオーバーを描画する
   */
  private renderCalendar(): HTMLTemplateResult {
    return html`
      <wa-popover
        id="calendar-popover"
        class="datepicker-popover"
        for="input-date"
        placement="bottom-start"
        @wa-after-hide=${this.handlePopoverAfterHide}
      >
        <div class="datepicker-calendar">
          ${this.renderCalendarHeader()}
          <wa-divider class="datepicker-calendar__divider"></wa-divider>
          ${this.renderCalendarBody()}
        </div>
      </wa-popover>
    `;
  }

  override render(): HTMLTemplateResult {
    return html`
      <div class="datepicker-input">
        ${this.renderInput()} ${this.renderCalendar()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "datepicker-input": DatePickerInput;
  }
}
