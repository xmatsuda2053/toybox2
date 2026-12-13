import {
  LitElement,
  html,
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
  MAX_PICKER_YEAR,
  MIN_PICKER_YEAR,
  canMoveDigitalSegment,
  clampYearRangeStart,
  formatDateTimeValue,
  formatDisplayDateTime,
  getYearRangeStart,
  isDigitalInputDeletion,
  parseDateTimeValue,
  parseYearInput,
  resolveClockValueFromPoint,
  resolveDigitalSegmentInput,
  shiftYearRange,
  type CalendarViewMode,
  type ClockSelectMode,
} from "./datepicker-input.utils";
import {
  buildNavButtonConfigs,
  getCalendarHeaderTitleMeta,
  renderCalendarGridTemplate,
  renderCalendarWeekdaysTemplate,
  renderHeaderTitleTemplate,
  renderMonthGridTemplate,
  renderNavButtonTemplate,
  renderYearGridTemplate,
  type CalendarCellData,
} from "./datepicker-calendar.templates";
import {
  getDigitalDisplayText,
  renderClockDialTemplate,
  renderClockHandElementsTemplate,
  renderDigitalSegmentTemplate,
  renderTimeActionsTemplate,
  renderTimeHeaderTemplate,
  type DigitalSegmentRenderParams,
} from "./datepicker-clock.templates";

export type DatePickerInputSize = ComponentSize;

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
   * デジタル時刻欄で初回クリック時の全選択解除を抑止する対象 input
   */
  private _pendingSelectInput: HTMLInputElement | null = null;

  /**
   * デジタル時刻欄で IME 変換中かどうか
   */
  private _isComposingDigitalInput: boolean = false;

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

  private focusDigitalSegment(unit: ClockSelectMode): void {
    this.handleClockModeChange(unit);
    const selector =
      unit === "hour" ? "#input-time-hour" : "#input-time-minute";
    const target = this.shadowRoot?.querySelector(
      selector,
    ) as HTMLInputElement | null;
    target?.focus();
    target?.select();
  }

  /**
   * デジタル時刻欄のポインター押下時に初回クリックの選択解除抑止を予約する
   */
  public handleDigitalSegmentPointerDown = (input: HTMLInputElement): void => {
    if (this.disabled) return;
    const activeEl = this.shadowRoot?.activeElement;
    this._pendingSelectInput = activeEl === input ? null : input;
  };

  /**
   * デジタル時刻欄の初回クリック直後の mouseup で全選択維持を優先する
   */
  public handleDigitalSegmentMouseUp = (event: MouseEvent): void => {
    if (!this._pendingSelectInput) return;
    this._pendingSelectInput = null;
    event.preventDefault?.();
  };

  /**
   * デジタル時刻欄のフォーカスアウト時に編集バッファを確定表示へ戻す
   */
  public handleDigitalSegmentBlur = (unit: ClockSelectMode): void => {
    this._pendingSelectInput = null;
    this._isComposingDigitalInput = false;
    if (unit === "hour") {
      this._hourInputBuffer = null;
      return;
    }
    this._minuteInputBuffer = null;
  };

  private applyDigitalSegmentResult(
    unit: ClockSelectMode,
    raw: string,
    event?: InputEvent,
  ): void {
    const max = unit === "hour" ? 23 : 59;
    const isDeletion = isDigitalInputDeletion(event);
    const result = resolveDigitalSegmentInput(raw, max, isDeletion);

    if (unit === "hour") {
      this._hourInputBuffer = result.value === null ? "" : result.buffer;
      if (result.value === null) {
        this._draftHour = null;
        return;
      }
      this.handleTimeHourChange(result.value);
      if (result.shouldAdvance) {
        this.focusDigitalSegment("minute");
      }
      return;
    }

    this._minuteInputBuffer = result.value === null ? "" : result.buffer;
    if (result.value === null) {
      this._draftMinute = null;
      return;
    }
    this.handleTimeMinuteChange(result.value);
  }

  private handleDigitalSegmentInputElement(
    unit: ClockSelectMode,
    input: HTMLInputElement,
    event?: InputEvent,
  ): void {
    if (this.disabled || this._isComposingDigitalInput || event?.isComposing) {
      return;
    }
    this.applyDigitalSegmentResult(unit, input.value, event);
    const nextText = getDigitalDisplayText(
      unit,
      this._draftHour,
      this._draftMinute,
      this._hourInputBuffer,
      this._minuteInputBuffer,
    );
    if (input.value !== nextText) {
      input.value = nextText;
    }
  }

  /**
   * デジタル時入力欄の入力ハンドラ
   */
  public handleDigitalHourInput = (raw: string, event?: InputEvent): void => {
    if (this.disabled) return;
    this.applyDigitalSegmentResult("hour", raw, event);
  };

  /**
   * デジタル分入力欄の入力ハンドラ
   */
  public handleDigitalMinuteInput = (raw: string, event?: InputEvent): void => {
    if (this.disabled) return;
    this.applyDigitalSegmentResult("minute", raw, event);
  };

  private stepDigitalSegmentValue(unit: ClockSelectMode, delta: 1 | -1): void {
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

  private tryMoveDigitalSegmentByKey(
    unit: ClockSelectMode,
    event: KeyboardEvent,
  ): boolean {
    const input = event.target as HTMLInputElement | null;
    if (unit === "hour" && (event.key === ":" || event.key === "：")) {
      event.preventDefault();
      this.focusDigitalSegment("minute");
      return true;
    }
    if (
      unit === "hour" &&
      event.key === "ArrowRight" &&
      canMoveDigitalSegment("next", input)
    ) {
      event.preventDefault();
      this.focusDigitalSegment("minute");
      return true;
    }
    if (
      unit === "minute" &&
      event.key === "ArrowLeft" &&
      canMoveDigitalSegment("prev", input)
    ) {
      event.preventDefault();
      this.focusDigitalSegment("hour");
      return true;
    }
    return false;
  }

  private handleDigitalSegmentKeyDown(
    unit: ClockSelectMode,
    event: KeyboardEvent,
  ): void {
    if (this.disabled || event.isComposing || this._isComposingDigitalInput) {
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      this.handleTimeConfirm();
      return;
    }
    if (this.tryMoveDigitalSegmentByKey(unit, event)) {
      return;
    }
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;

    event.preventDefault();
    this.stepDigitalSegmentValue(unit, event.key === "ArrowUp" ? 1 : -1);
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
   * 現在のビューに応じたヘッダー操作ボタン群を描画する
   */
  private renderCalendarActions(): HTMLTemplateResult {
    const configs = buildNavButtonConfigs(this._viewMode, {
      onPrevYear: this.handlePrevYear,
      onNextYear: this.handleNextYear,
      onPrevMonth: this.handlePrevMonth,
      onNextMonth: this.handleNextMonth,
      onPrevYearRange: this.handlePrevYearRange,
      onNextYearRange: this.handleNextYearRange,
      onToday: this.handleToday,
    });
    return html`
      <div class="datepicker-calendar__actions">
        ${configs.map((btn) => renderNavButtonTemplate(btn))}
      </div>
    `;
  }

  /**
   * カレンダーヘッダー部（年月・和暦および操作ボタン）を描画する
   */
  private renderCalendarHeader(): HTMLTemplateResult {
    if (this._viewMode === "time") {
      return renderTimeHeaderTemplate(this._draftDate, this.handleBackToDays);
    }

    const meta = getCalendarHeaderTitleMeta(
      this._viewMode,
      this._currentYear,
      this._yearRangeStart,
      this.getYearMonthTitle(),
    );

    return html`
      <div class="datepicker-calendar__header">
        ${renderHeaderTitleTemplate(meta, this.handleTitleClick)}
        ${this.renderCalendarActions()}
      </div>
    `;
  }

  /**
   * カレンダーの曜日ヘッダー部を描画する
   */
  private renderCalendarWeekdays(): HTMLTemplateResult {
    return renderCalendarWeekdaysTemplate();
  }

  /**
   * カレンダーの日付グリッド部（42セル）を描画する
   */
  private renderCalendarGrid(cells: CalendarCellData[]): HTMLTemplateResult {
    return renderCalendarGridTemplate(
      cells,
      {
        enableTime: this.enableTime,
        required: this.required,
        clearable: this.clearable,
      },
      (dateStr) => this.handleDateClick(dateStr),
    );
  }

  private buildDigitalSegmentParams(
    unit: ClockSelectMode,
  ): DigitalSegmentRenderParams {
    return {
      unit,
      displayText: getDigitalDisplayText(
        unit,
        this._draftHour,
        this._draftMinute,
        this._hourInputBuffer,
        this._minuteInputBuffer,
      ),
      isActive: this._clockMode === unit,
      isDraggingActive: this._clockMode === unit && this._isDraggingClock,
      disabled: this.disabled,
      onPointerDown: this.handleDigitalSegmentPointerDown,
      onMouseUp: this.handleDigitalSegmentMouseUp,
      onFocusSelect: (u, input) => {
        this.handleClockModeChange(u);
        input.select();
      },
      onCompositionStart: () => {
        this._isComposingDigitalInput = true;
      },
      onCompositionEnd: (u, input) => {
        this._isComposingDigitalInput = false;
        this.handleDigitalSegmentInputElement(u, input);
      },
      onInput: (input, event) =>
        this.handleDigitalSegmentInputElement(unit, input, event),
      onBlur: this.handleDigitalSegmentBlur,
      onKeyDown:
        unit === "hour"
          ? this.handleDigitalHourKeyDown
          : this.handleDigitalMinuteKeyDown,
    };
  }

  /**
   * デジタル時刻表示・直接入力ヘッダーを描画する
   */
  private renderDigitalTimeDisplay(): HTMLTemplateResult {
    return html`
      <div class="datepicker-calendar__time-display">
        ${renderDigitalSegmentTemplate(this.buildDigitalSegmentParams("hour"))}
        <span class="datepicker-calendar__time-colon" aria-hidden="true"
          >:</span
        >
        ${renderDigitalSegmentTemplate(
          this.buildDigitalSegmentParams("minute"),
        )}
      </div>
    `;
  }

  /**
   * @internal テストおよびサブテンプレートから利用するアナログ時計の針描画デリゲータ
   */
  renderClockHandElements(hour: number, minute: number): SVGTemplateResult {
    return renderClockHandElementsTemplate(
      this._clockMode,
      hour,
      minute,
      this._isDraggingClock,
    );
  }

  /**
   * 時刻選択画面を描画する
   */
  private renderTimeView(): HTMLTemplateResult {
    const canClear = this.clearable && !this.required;
    const isDraftEmpty = this._draftHour === null || this._draftMinute === null;

    return html`
      <div class="datepicker-calendar__time">
        ${this.renderDigitalTimeDisplay()}
        ${renderClockDialTemplate({
          clockMode: this._clockMode,
          draftHour: this._draftHour,
          draftMinute: this._draftMinute,
          hoverClockValue: this._hoverClockValue,
          isDraggingClock: this._isDraggingClock,
          onPointerDown: this.handleClockPointerDown,
          onPointerMove: this.handleClockPointerMove,
          onPointerLeave: this.handleClockPointerLeave,
          onPointerUp: this.handleClockPointerUp,
          onPointerCancel: this.handleClockPointerCancel,
          onClockSelect: (val) => this.handleClockSelect(val),
        })}
        ${renderTimeActionsTemplate({
          canClear,
          confirmDisabled: this.disabled || (!canClear && isDraftEmpty),
          disabled: this.disabled,
          onClear: this.handleClear,
          onConfirm: this.handleTimeConfirm,
        })}
      </div>
    `;
  }

  /**
   * 現在のビューモードに応じたカレンダー本文を描画する
   */
  private renderCalendarBody(): HTMLTemplateResult {
    if (this._viewMode === "months") {
      return renderMonthGridTemplate(
        this._currentYear,
        this._currentMonth,
        (month) => this.handleMonthSelect(month),
      );
    }

    if (this._viewMode === "years") {
      return renderYearGridTemplate({
        yearRangeStart: this._yearRangeStart,
        currentYear: this._currentYear,
        yearJumpInput: this._yearJumpInput,
        yearJumpError: this._yearJumpError,
        onEraJump: (startYear) => this.handleEraJump(startYear),
        onYearJumpInput: (val) => this.handleYearJumpInput(val),
        onYearJumpSubmit: this.handleYearJumpSubmit,
        onYearSelect: (year) => this.handleYearSelect(year),
      });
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
