import * as fs from "node:fs";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { flattenTemplate } from "@shared/utils";
import {
  DatePickerInput,
  type DatePickerChangeEventDetail,
} from "./datepicker-input";

/**
 * 【DatePickerInput 仕様 (共通日付選択コンポーネント実装)】
 *
 * 1. 基本構造およびレンダリング（Basic Rendering & Structure）
 *    - 1-1. wa-input がルート入力要素としてレンダリングされ、slot="start" にカレンダーアイコンが配置されていること
 *    - 1-2. wa-popover がレンダリングされ、placement="bottom-start" およびトリガー入力欄への連動設定がなされていること
 *    - 1-3. カレンダーヘッダー（.datepicker-calendar__header）に年月表示および5つの操作ボタン（前年・前月・当日・翌月・翌年）がレンダリングされること
 *    - 1-4. 曜日ヘッダー（.datepicker-calendar__weekdays）に日〜土の7曜日がレンダリングされること
 *    - 1-5. 日付グリッド（.datepicker-calendar__grid）に42個の日付セルがレンダリングされること
 *    - 1-6. wa-input に exportparts="form-control-label, label, input" が指定され、外側からのスタイリングが可能であること
 *    - 1-7. 選択中の日付セルに、ホバー時にクリア案内を行う wa-tooltip（trigger="hover"）が付与され、「クリックして日付をクリア」と表示されること
 *    - 1-8. required: true が設定されている場合、選択中の日付セルにクリア案内の wa-tooltip が付与されないこと
 *
 * 2. プロパティ・フォーマット・初期表示（Properties & Formatting）
 *    - 2-1. value に指定された日付（例: "2026-04-15"）が入力欄にフォーマット（"2026-04-15 (水)"）されて反映されること
 *    - 2-2. size プロパティ（"s", "m", "l"）が wa-input の size 属性へ反映されること
 *    - 2-3. 現在年月表示に和暦（例: "2026年4月 (令和8年)"）が含まれていること
 *    - 2-4. 選択中の日付セルにアクティブ修飾子（datepicker-calendar__cell--current）が付与されること
 *    - 2-5. 今日の日付セルに当日修飾子（datepicker-calendar__cell--today）が付与されること
 *    - 2-6. 当月以外の日付セルに当月外修飾子（datepicker-calendar__cell--other-month）が付与されること
 *    - 2-7. label プロパティが wa-input の label 属性へ反映されること
 *    - 2-8. required プロパティが wa-input の required 属性へ反映されること
 *    - 2-9. label プロパティが未指定の場合、wa-input に label 属性が付与されず、空ラベルによる上部余白が発生しないこと
 *    - 2-10. borderless プロパティ（デフォルト false）をサポートし、true を設定可能なこと
 *    - 2-11. icon プロパティ（デフォルト "calendar-solid-full"）をサポートし、指定したアイコン名が wa-icon に反映されること
 *
 * 3. カレンダーナビゲーション操作（Navigation Handling）
 *    - 3-1. 前月操作（handlePrevMonth）により表示年月が1ヶ月前へ更新されること
 *    - 3-2. 翌月操作（handleNextMonth）により表示年月が1ヶ月先へ更新されること
 *    - 3-3. 前年操作（handlePrevYear）により表示年月が1年前へ更新されること
 *    - 3-4. 翌年操作（handleNextYear）により表示年月が1年先へ更新されること
 *    - 3-5. 当日操作（handleToday）により表示年月が現在のシステム年月に更新されること
 *
 * 4. 日付選択と専用カスタムイベント発行（Selection & Event Emission）
 *    - 4-1. 日付セルクリック（handleDateClick）時に value が選択された日付（"yyyy-MM-dd"）に更新されること
 *    - 4-2. 日付セルクリック時に専用カスタムイベント datepicker-change が発火し、detail に { value, date } が渡されること
 *    - 4-3. datepicker-change イベントは bubbles: true, composed: true で発火され、Shadow DOM 境界を越えて伝播すること
 *    - 4-4. 選択中の日付セル（現在の value と一致する日付）を再クリックした際、required が false であれば value が空文字 "" にクリアされること
 *    - 4-5. 選択中の日付セルを再クリックしてクリアされた際、専用カスタムイベント datepicker-change が発火し、detail に { value: "", date: null } が渡されること
 *    - 4-6. required: true が設定されている場合、選択中の日付セルを再クリックしてもクリアされず日付選択状態（value）が維持されること
 *    - 4-7. clearable: false が設定されている場合、選択中の日付セルを再クリックしてもクリアされず日付選択状態（value）が維持されること
 *    - 4-8. handleClear を直接呼び出した際、value が空文字にクリアされ datepicker-change イベントが発火すること
 *
 * 5. SCSSスタイル設計規約（SCSS / BEM）
 *    - 5-1. SCSSスタイルシートが存在し、ルートブロック .datepicker-input および .datepicker-calendar の簡易BEMセレクタが定義されていること
 *    - 5-2. SCSSスタイルシートにおいて!important宣言が一切存在しないこと（0箇所であること）
 *    - 5-3. SCSSスタイルシートにおいてセレクタの深すぎるネスト（3階層以上）が存在せず、最大2階層に平坦化されていること
 *    - 5-4. SCSSスタイルシートにおいて :host の display が block に設定され、インラインブロックによる不要な上部余白が抑止されていること
 *    - 5-5. SCSSスタイルシートにおいて :host([borderless]) が定義され、--wa-form-control-border-color: transparent および --wa-form-control-background-color: transparent が設定されていること
 *    - 5-6. 年月ビュー切替用の簡易BEMセレクタ（.datepicker-calendar__months / __years / __eras / __year-jump）が定義されていること
 *    - 5-7. 狭い表示領域（Side Panel 等）でもヘッダーの西暦年月と和暦年が折り返さないよう、.datepicker-popover::part(body) のコンパクトパディング、レスポンシブ幅、&__title の white-space: nowrap、&__actions の flex-shrink: 0 が定義されていること
 *    - 5-8. datepicker-input.scss で :host-context() を使用せず、:host(.wa-dark) / :host([data-theme="dark"]) によりダークテーマ用週末カラーが定義されていること
 *
 * 7. 年・月ビュー切替およびクイックジャンプ操作（View Switching & Quick Jump）
 *    - 7-1. 日ビューでヘッダー年月タイトルクリック（handleTitleClick）により月選択ビューへ切り替わり、1月〜12月の12セルが表示されること
 *    - 7-2. 月選択ビューで月セルを選択（handleMonthSelect）すると表示月が更新され日ビューへ戻ること
 *    - 7-3. 月選択ビューでヘッダー年タイトルクリック（handleTitleClick）により年選択ビューへ切り替わり、12年分の年セル（和暦併記）が表示されること
 *    - 7-4. 年選択ビューで前・次の12年移動（handlePrevYearRange / handleNextYearRange）により表示年範囲が12年単位で切り替わること
 *    - 7-5. 年選択ビューに元号クイックジャンプボタン（令和・平成・昭和・大正・明治）が表示され、クリック（handleEraJump）で該当元号の開始年から12年が表示されること
 *    - 7-6. 年選択ビューで年セルを選択（handleYearSelect）すると表示年が更新され月選択ビューへ遷移すること
 *    - 7-7. 年選択ビューに西暦年の直接入力欄が表示され、有効な年（全角含む）を入力して確定（handleYearJumpSubmit）すると該当年の月選択ビューへジャンプすること
 *    - 7-8. 西暦年の直接入力に無効な値を指定して確定した場合、エラーメッセージが表示され年選択ビューにとどまること
 *    - 7-9. 年選択ビューまたは月選択ビューから当日操作（handleToday）を実行すると現在年月の日ビューへ戻ること
 *    - 7-10. ポップオーバー終了（handlePopoverAfterHide）時にビュー状態が日ビューへリセットされ、入力バッファ・エラーがクリアされること
 *    - 7-11. ビュー切替や元号ジャンプ用の wa-tooltip にすべて trigger="hover" が指定されていること
 *    - 7-12. 子要素（wa-tooltip 等）からバブリングした wa-after-hide イベント（target !== currentTarget）では、年選択ビュー・月選択ビューが解除されないこと
 *
 * 8. 時刻選択機能（Time Selection / enableTime・アナログ文字盤・画面切替導線）
 *    - 8-1. デフォルト状態では enableTime が false であり、日付クリック後も時刻選択 UI がレンダリングされないこと
 *    - 8-2. enableTime = true の初期状態（日ビュー）では時刻選択 UI は表示されず、日付セルクリック（handleDateClick）により時刻選択画面（.datepicker-calendar__time）へ切り替わること
 *    - 8-3. 時刻選択画面に日付選択へ戻る wa-button、仮選択日付表示、デジタル時刻入力（#input-time-hour / #input-time-minute）、SVG針と24時間文字盤（.datepicker-calendar__clock）、クリア・決定ボタンがレンダリングされ、wa-time-input や Now ボタンが存在しないこと
 *    - 8-4. enableTime = true で value = "2026-04-15 09:05" が設定された場合、入力欄に "2026-04-15 (水) 09:05" が反映され、対象日付セルがアクティブになること
 *    - 8-5. enableTime = true で日付セルをクリック（handleDateClick）しても即座には value 更新や datepicker-change 発火が行われず、時刻選択画面へ遷移すること
 *    - 8-6. 時刻選択画面から戻る操作（handleBackToDays）を実行すると日付選択画面（.datepicker-calendar__grid）へ戻り、仮選択日付が保持されていること
 *    - 8-7. 時文字盤で時刻を選択（handleClockSelect）すると自動で分文字盤（5分刻み表示）へ切り替わり、1分単位の分選択後に確定（handleTimeConfirm）すると "yyyy-MM-dd HH:mm" で更新・発火すること
 *    - 8-8. 文字盤上の Pointer 操作（handleClockPointerDown / Move / Up）によりドラッグ・クリックで1分単位・24時間選択ができ、時選択の pointerup で分モードへ遷移すること
 *    - 8-9. デジタル時刻表示（handleDigitalHourInput / handleDigitalMinuteInput / モード切替 / 上下キー）による直接入力が可能で、文字盤・針と双方向連動すること
 *    - 8-10. defaultNow プロパティにより、日時未選択状態（value = ""）で時刻選択を開いた際の初期時刻（false 時は 00:00、true 時は現在時刻）を制御でき、既選択時は既存時刻を優先すること
 *    - 8-11. 確定せずにポップオーバーを閉じた（handlePopoverAfterHide）場合、仮選択値と時計モードがリセットされ、次回表示時は日ビューから開始すること
 *    - 8-12. enableTime = true でクリア操作（handleClear、フッターのクリアボタン、デジタル入力全消去後の確定）を実行すると value が "" にクリアされ datepicker-change が発火すること（required: true / clearable: false 時はクリアボタンが描画されずクリアされないこと）
 *    - 8-13. SCSSスタイルシートにアナログ文字盤用の簡易BEMセレクタ（&__time / &__time-display / &__time-digit / &__clock / &__clock-face / &__clock-number / &__time-actions / &__time-confirm）が定義され、旧 &__time-input が存在しないこと
 *    - 8-14. 時刻選択画面でマウスホバー時（handleClockPointerMove / handleClockPointerLeave）にホバープレビュー針・先端円・数字ハイライトが描画され、SCSSにデジタル欄・文字盤のホバースタイルが定義されていること
 *    - 8-15. 文字盤の左ボタン押下ドラッグ中（handleClockPointerDown / Move / Up）に、ドラッグ状態クラス（--dragging）・ハロー円（--clock-drag-halo）・grabbingカーソル・数字追従が描画され、右クリック抑止およびボタン解放検出（buttons=0）が行われること
 *    - 8-16. デジタル時刻欄の初回クリック／フォーカス時に全選択状態が維持され、1桁入力や削除操作では自動遷移せず2桁入力完了時のみ分欄へ移動すること
 *    - 8-17. デジタル時刻欄で「:」・左右矢印キーによる時分移動、IME変換中Enter抑止、および上書き・ペーストを妨げない入力属性・値同期が機能すること
 *    - 8-18. SCSSスタイルシートの &__time-digit に cursor: text; および user-select: text; が定義されていること
 */

describe("DatePickerInput Component", () => {
  let element: DatePickerInput;

  beforeEach(() => {
    element = new DatePickerInput();
    element.value = "2026-04-15";
  });

  describe("1. 基本構造およびレンダリング（Basic Rendering & Structure）", () => {
    it('1-1. wa-input がルート入力要素としてレンダリングされ、slot="start" にカレンダーアイコンが配置されていること', () => {
      const rendered = flattenTemplate(element.render());
      expect(rendered).toContain("<wa-input");
      expect(rendered).toContain('slot="start"');
      expect(rendered).toContain('name="calendar-solid-full"');
    });

    it('1-2. wa-popover がレンダリングされ、placement="bottom-start" およびトリガー入力欄への連動設定がなされていること', () => {
      const rendered = flattenTemplate(element.render());
      expect(rendered).toContain("<wa-popover");
      expect(rendered).toContain('placement="bottom-start"');
      expect(rendered).toContain('for="input-date"');
    });

    it("1-3. カレンダーヘッダー（.datepicker-calendar__header）に年月表示および5つの操作ボタン（前年・前月・当日・翌月・翌年）がレンダリングされること", () => {
      const rendered = flattenTemplate(element.render());
      expect(rendered).toContain("datepicker-calendar__header");
      expect(rendered).toContain("datepicker-calendar__title");
      expect(rendered).toContain("datepicker-calendar__btn-prev-year");
      expect(rendered).toContain("datepicker-calendar__btn-prev-month");
      expect(rendered).toContain("datepicker-calendar__btn-today");
      expect(rendered).toContain("datepicker-calendar__btn-next-month");
      expect(rendered).toContain("datepicker-calendar__btn-next-year");
    });

    it("1-4. 曜日ヘッダー（.datepicker-calendar__weekdays）に日〜土の7曜日がレンダリングされること", () => {
      const rendered = flattenTemplate(element.render());
      expect(rendered).toContain("datepicker-calendar__weekdays");
      expect(rendered).toContain("日");
      expect(rendered).toContain("月");
      expect(rendered).toContain("火");
      expect(rendered).toContain("水");
      expect(rendered).toContain("木");
      expect(rendered).toContain("金");
      expect(rendered).toContain("土");
    });

    it("1-5. 日付グリッド（.datepicker-calendar__grid）に42個の日付セルがレンダリングされること", () => {
      const rendered = flattenTemplate(element.render());
      expect(rendered).toContain("datepicker-calendar__grid");
      const matches = rendered.match(/data-date=/g) || [];
      expect(matches.length).toBe(42);
    });

    it('1-6. wa-input に exportparts="form-control-label, label, input" が指定され、外側からのスタイリングが可能であること', () => {
      const rendered = flattenTemplate(element.render());
      expect(rendered).toContain(
        'exportparts="form-control-label, label, input"',
      );
    });

    it('1-7. 選択中の日付セルに、ホバー時にクリア案内を行う wa-tooltip（trigger="hover"）が付与され、「クリックして日付をクリア」と表示されること', () => {
      element.value = "2026-04-15";
      element.required = false;
      const rendered = flattenTemplate(element.render());
      expect(rendered).toMatch(
        /<wa-tooltip[^>]*trigger=["']hover["'][^>]*>\s*クリックして日付をクリア\s*<\/wa-tooltip\s*>/,
      );
    });

    it("1-8. required: true が設定されている場合、選択中の日付セルにクリア案内の wa-tooltip が付与されないこと", () => {
      element.value = "2026-04-15";
      element.required = true;
      const rendered = flattenTemplate(element.render());
      expect(rendered).not.toContain("クリックして日付をクリア");
    });
  });

  describe("2. プロパティ・フォーマット・初期表示（Properties & Formatting）", () => {
    it('2-1. value に指定された日付（例: "2026-04-15"）が入力欄にフォーマット（"2026-04-15 (水)"）されて反映されること', () => {
      element.value = "2026-04-15";
      const rendered = flattenTemplate(element.render());
      expect(rendered).toContain("2026-04-15 (水)");
    });

    it('2-2. size プロパティ（"s", "m", "l"）が wa-input の size 属性へ反映されること', () => {
      element.size = "s";
      let rendered = flattenTemplate(element.render());
      expect(rendered).toMatch(/size=["']?s["']?/);

      element.size = "large";
      rendered = flattenTemplate(element.render());
      expect(rendered).toMatch(/size=["']?l["']?/);
    });

    it('2-3. 現在年月表示に和暦（例: "2026年4月 (令和8年)"）が含まれていること', () => {
      element.value = "2026-04-15";
      const rendered = flattenTemplate(element.render());
      expect(rendered).toContain("2026年4月");
      expect(rendered).toContain("令和8年");
    });

    it("2-4. 選択中の日付セルにアクティブ修飾子（datepicker-calendar__cell--current）が付与されること", () => {
      element.value = "2026-04-15";
      const rendered = flattenTemplate(element.render());
      expect(rendered).toContain("datepicker-calendar__cell--current");
    });

    it("2-5. 今日の日付セルに当日修飾子（datepicker-calendar__cell--today）が付与されること", () => {
      element.handleToday();
      const rendered = flattenTemplate(element.render());
      expect(rendered).toContain("datepicker-calendar__cell--today");
    });

    it("2-6. 当月以外の日付セルに当月外修飾子（datepicker-calendar__cell--other-month）が付与されること", () => {
      const rendered = flattenTemplate(element.render());
      expect(rendered).toContain("datepicker-calendar__cell--other-month");
    });

    it("2-7. label プロパティが wa-input の label 属性へ反映されること", () => {
      element.label = "期日";
      const rendered = flattenTemplate(element.render());
      expect(rendered).toMatch(/label=["']?期日["']?/);
    });

    it("2-8. required プロパティが wa-input の required 属性へ反映されること", () => {
      element.required = true;
      let rendered = flattenTemplate(element.render());
      expect(rendered).toContain("required");

      element.required = false;
      rendered = flattenTemplate(element.render());
      expect(rendered).not.toContain("required");
    });

    it("2-9. label プロパティが未指定の場合、wa-input に label 属性が付与されず、空ラベルによる上部余白が発生しないこと", () => {
      element.label = undefined;
      const rendered = flattenTemplate(element.render());
      expect(rendered).not.toContain('label=""');
      expect(rendered).not.toContain("label=''");
      expect(rendered).not.toMatch(/<wa-input[^>]*\blabel=/);
    });

    it("2-10. borderless プロパティ（デフォルト false）をサポートし、true を設定可能なこと", () => {
      expect(element.borderless).toBe(false);
      element.borderless = true;
      expect(element.borderless).toBe(true);
    });

    it('2-11. icon プロパティ（デフォルト "calendar-solid-full"）をサポートし、指定したアイコン名が wa-icon に反映されること', () => {
      expect(element.icon).toBe("calendar-solid-full");
      let rendered = flattenTemplate(element.render());
      expect(rendered).toContain('name="calendar-solid-full"');

      element.icon = "fire-solid-full";
      rendered = flattenTemplate(element.render());
      expect(rendered).toContain('name="fire-solid-full"');
    });
  });

  describe("3. カレンダーナビゲーション操作（Navigation Handling）", () => {
    it("3-1. 前月操作（handlePrevMonth）により表示年月が1ヶ月前へ更新されること", () => {
      element.value = "2026-04-15";
      element.handlePrevMonth();
      const rendered = flattenTemplate(element.render());
      expect(rendered).toContain("2026年3月");
    });

    it("3-2. 翌月操作（handleNextMonth）により表示年月が1ヶ月先へ更新されること", () => {
      element.value = "2026-04-15";
      element.handleNextMonth();
      const rendered = flattenTemplate(element.render());
      expect(rendered).toContain("2026年5月");
    });

    it("3-3. 前年操作（handlePrevYear）により表示年月が1年前へ更新されること", () => {
      element.value = "2026-04-15";
      element.handlePrevYear();
      const rendered = flattenTemplate(element.render());
      expect(rendered).toContain("2025年4月");
    });

    it("3-4. 翌年操作（handleNextYear）により表示年月が1年先へ更新されること", () => {
      element.value = "2026-04-15";
      element.handleNextYear();
      const rendered = flattenTemplate(element.render());
      expect(rendered).toContain("2027年4月");
    });

    it("3-5. 当日操作（handleToday）により表示年月が現在のシステム年月に更新されること", () => {
      element.value = "2020-01-01";
      element.handleToday();
      const now = new Date();
      const currentYearMonth = `${now.getFullYear()}年${now.getMonth() + 1}月`;
      const rendered = flattenTemplate(element.render());
      expect(rendered).toContain(currentYearMonth);
    });
  });

  describe("4. 日付選択と専用カスタムイベント発行（Selection & Event Emission）", () => {
    it('4-1. 日付セルクリック（handleDateClick）時に value が選択された日付（"yyyy-MM-dd"）に更新されること', () => {
      element.handleDateClick("2026-05-20");
      expect(element.value).toBe("2026-05-20");
    });

    it("4-2. 日付セルクリック時に専用カスタムイベント datepicker-change が発火し、detail に { value, date } が渡されること", () => {
      const listener = vi.fn();
      element.addEventListener("datepicker-change", listener);

      element.handleDateClick("2026-05-20");

      expect(listener).toHaveBeenCalledTimes(1);
      const customEvent = listener.mock
        .calls[0][0] as CustomEvent<DatePickerChangeEventDetail>;
      expect(customEvent.detail.value).toBe("2026-05-20");
      expect(customEvent.detail.date).toBeInstanceOf(Date);
      expect(customEvent.detail.date?.getFullYear()).toBe(2026);
      expect(customEvent.detail.date?.getMonth()).toBe(4); // 5月 (0-indexed)
      expect(customEvent.detail.date?.getDate()).toBe(20);
    });

    it("4-3. datepicker-change イベントは bubbles: true, composed: true で発火され、Shadow DOM 境界を越えて伝播すること", () => {
      const listener = vi.fn();
      element.addEventListener("datepicker-change", listener);

      element.handleDateClick("2026-05-20");

      const customEvent = listener.mock.calls[0][0] as CustomEvent;
      expect(customEvent.bubbles).toBe(true);
      expect(customEvent.composed).toBe(true);
    });

    it('4-4. 選択中の日付セル（現在の value と一致する日付）を再クリックした際、required が false であれば value が空文字 "" にクリアされること', () => {
      element.value = "2026-04-15";
      element.required = false;

      element.handleDateClick("2026-04-15");

      expect(element.value).toBe("");
    });

    it('4-5. 選択中の日付セルを再クリックしてクリアされた際、専用カスタムイベント datepicker-change が発火し、detail に { value: "", date: null } が渡されること', () => {
      element.value = "2026-04-15";
      element.required = false;
      const listener = vi.fn();
      element.addEventListener("datepicker-change", listener);

      element.handleDateClick("2026-04-15");

      expect(listener).toHaveBeenCalledTimes(1);
      const customEvent = listener.mock
        .calls[0][0] as CustomEvent<DatePickerChangeEventDetail>;
      expect(customEvent.detail.value).toBe("");
      expect(customEvent.detail.date).toBeNull();
    });

    it("4-6. required: true が設定されている場合、選択中の日付セルを再クリックしてもクリアされず日付選択状態（value）が維持されること", () => {
      element.value = "2026-04-15";
      element.required = true;

      element.handleDateClick("2026-04-15");

      expect(element.value).toBe("2026-04-15");
    });

    it("4-7. clearable: false が設定されている場合、選択中の日付セルを再クリックしてもクリアされず日付選択状態（value）が維持されること", () => {
      element.value = "2026-04-15";
      element.required = false;
      (element as unknown as { clearable: boolean }).clearable = false;

      element.handleDateClick("2026-04-15");

      expect(element.value).toBe("2026-04-15");
    });

    it("4-8. handleClear を直接呼び出した際、value が空文字にクリアされ datepicker-change イベントが発火すること", () => {
      element.value = "2026-04-15";
      element.required = false;
      const listener = vi.fn();
      element.addEventListener("datepicker-change", listener);

      (element as unknown as { handleClear: () => void }).handleClear();

      expect(element.value).toBe("");
      expect(listener).toHaveBeenCalledTimes(1);
      const customEvent = listener.mock
        .calls[0][0] as CustomEvent<DatePickerChangeEventDetail>;
      expect(customEvent.detail.value).toBe("");
      expect(customEvent.detail.date).toBeNull();
    });
  });

  describe("5. SCSSスタイル設計規約（SCSS / BEM）", () => {
    it("5-1. SCSSスタイルシートが存在し、ルートブロック .datepicker-input および .datepicker-calendar の簡易BEMセレクタが定義されていること", () => {
      const scssPath = new URL("./datepicker-input.scss", import.meta.url);
      expect(fs.existsSync(scssPath)).toBe(true);
      const scssContent = fs.readFileSync(scssPath, "utf-8");
      expect(scssContent).toContain(".datepicker-input");
      expect(scssContent).toContain(".datepicker-calendar");
      expect(scssContent).toContain("&__header");
      expect(scssContent).toContain("&__grid");
      expect(scssContent).toContain("&__cell");
    });

    it("5-2. SCSSスタイルシートにおいて!important宣言が一切存在しないこと（0箇所であること）", () => {
      const scssPath = new URL("./datepicker-input.scss", import.meta.url);
      const scssContent = fs.readFileSync(scssPath, "utf-8");
      const matches = scssContent.match(/!important/g) || [];
      expect(matches.length).toBe(0);
    });

    it("5-3. SCSSスタイルシートにおいてセレクタの深すぎるネスト（3階層以上）が存在せず、最大2階層に平坦化されていること", () => {
      const scssPath = new URL("./datepicker-input.scss", import.meta.url);
      const scssContent = fs.readFileSync(scssPath, "utf-8");
      const lines = scssContent.split("\n");
      let currentNesting = 0;
      let maxNestingOnSelector = 0;
      for (const line of lines) {
        const trimmed = line.trim();
        if (
          trimmed.startsWith("//") ||
          trimmed.startsWith("/*") ||
          trimmed.startsWith("*")
        ) {
          continue;
        }
        const openBraces = (line.match(/\{/g) || []).length;
        const closeBraces = (line.match(/\}/g) || []).length;
        currentNesting += openBraces - closeBraces;
        if (openBraces > 0 && currentNesting > maxNestingOnSelector) {
          maxNestingOnSelector = currentNesting;
        }
      }
      expect(maxNestingOnSelector).toBeLessThanOrEqual(2);
    });

    it("5-4. SCSSスタイルシートにおいて :host の display が block に設定され、インラインブロックによる不要な上部余白が抑止されていること", () => {
      const scssPath = new URL("./datepicker-input.scss", import.meta.url);
      const scssContent = fs.readFileSync(scssPath, "utf-8");
      expect(scssContent).toMatch(/:host\s*\{[^}]*\bdisplay:\s*block;/);
      expect(scssContent).not.toMatch(
        /:host\s*\{[^}]*\bdisplay:\s*inline-block;/,
      );
    });

    it("5-5. SCSSスタイルシートにおいて :host([borderless]) が定義され、--wa-form-control-border-color: transparent および --wa-form-control-background-color: transparent が設定されていること", () => {
      const scssPath = new URL("./datepicker-input.scss", import.meta.url);
      const scssContent = fs.readFileSync(scssPath, "utf-8");
      expect(scssContent).toMatch(
        /:host\(\[borderless\]\)\s*\{[^}]*--wa-form-control-border-color:\s*transparent;[^}]*--wa-form-control-background-color:\s*transparent;/,
      );
    });

    it("5-6. 年月ビュー切替用の簡易BEMセレクタ（__months / __years / __eras / __year-jump）が定義されていること", () => {
      const scssPath = new URL("./datepicker-input.scss", import.meta.url);
      const scssContent = fs.readFileSync(scssPath, "utf-8");
      expect(scssContent).toContain("&__months");
      expect(scssContent).toContain("&__years");
      expect(scssContent).toContain("&__eras");
      expect(scssContent).toContain("&__year-jump");
    });

    it("5-7. 狭い表示領域（Side Panel 等）でもヘッダーの西暦年月と和暦年が折り返さないよう、.datepicker-popover::part(body) のコンパクトパディング、レスポンシブ幅、&__title の white-space: nowrap、&__actions の flex-shrink: 0 が定義されていること", () => {
      const scssPath = new URL("./datepicker-input.scss", import.meta.url);
      const scssContent = fs.readFileSync(scssPath, "utf-8");
      const rendered = flattenTemplate(element.render());

      expect(rendered).toContain('class="datepicker-popover"');
      expect(scssContent).toMatch(/\.datepicker-popover::part\(body\)/);
      expect(scssContent).toMatch(/width:\s*min\(320px,/);
      expect(scssContent).toMatch(/&__title\s*\{[^}]*white-space:\s*nowrap;/);
      expect(scssContent).toMatch(/&__actions\s*\{[^}]*flex-shrink:\s*0;/);
    });

    it('5-8. datepicker-input.scss で :host-context() を使用せず、:host(.wa-dark) / :host([data-theme="dark"]) によりダークテーマ用週末カラーが定義されていること', () => {
      const scssPath = new URL("./datepicker-input.scss", import.meta.url);
      const scssContent = fs.readFileSync(scssPath, "utf-8");

      expect(scssContent).not.toContain(":host-context(");
      expect(scssContent).toContain(":host(.wa-dark)");
      expect(scssContent).toContain(':host([data-theme="dark"])');
    });
  });

  describe("6. カレンダー描画メソッド分割（renderCalendarHeader / renderCalendarWeekdays / renderCalendarGrid）の検証", () => {
    it("6-1. renderCalendarHeader により年月表示と操作ボタンがレンダリングされること", () => {
      const htmlStr = flattenTemplate(
        (
          element as unknown as { renderCalendarHeader: () => unknown }
        ).renderCalendarHeader(),
      );
      expect(htmlStr).toContain("datepicker-calendar__header");
      expect(htmlStr).toContain("datepicker-calendar__title");
      expect(htmlStr).toContain("datepicker-calendar__actions");
    });

    it("6-2. renderCalendarWeekdays により曜日ヘッダーがレンダリングされること", () => {
      const htmlStr = flattenTemplate(
        (
          element as unknown as { renderCalendarWeekdays: () => unknown }
        ).renderCalendarWeekdays(),
      );
      expect(htmlStr).toContain("datepicker-calendar__weekdays");
    });

    it("6-3. renderCalendarGrid により日付グリッドがレンダリングされること", () => {
      const cells = (
        element as unknown as { getCalendarCells: () => unknown[] }
      ).getCalendarCells();
      const htmlStr = flattenTemplate(
        (
          element as unknown as {
            renderCalendarGrid: (c: unknown[]) => unknown;
          }
        ).renderCalendarGrid(cells),
      );
      expect(htmlStr).toContain("datepicker-calendar__grid");
    });
  });

  describe("7. 年・月ビュー切替およびクイックジャンプ操作（View Switching & Quick Jump）", () => {
    it("7-1. 日ビューでヘッダー年月タイトルクリック（handleTitleClick）により月選択ビューへ切り替わり、1月〜12月の12セルが表示されること", () => {
      element.value = "2026-04-15";
      element.handleTitleClick();
      const rendered = flattenTemplate(element.render());

      expect(rendered).toContain("datepicker-calendar__months");
      expect(rendered).toContain("2026年");
      expect(rendered).toContain("令和8年");
      const monthMatches = rendered.match(/data-month=/g) || [];
      expect(monthMatches.length).toBe(12);
      expect(rendered).toContain("1月");
      expect(rendered).toContain("12月");
    });

    it("7-2. 月選択ビューで月セルを選択（handleMonthSelect）すると表示月が更新され日ビューへ戻ること", () => {
      element.value = "2026-04-15";
      element.handleTitleClick();
      element.handleMonthSelect(11);
      const rendered = flattenTemplate(element.render());

      expect(rendered).toContain("datepicker-calendar__grid");
      expect(rendered).toContain("2026年11月");
      expect(rendered).not.toContain("datepicker-calendar__months");
    });

    it("7-3. 月選択ビューでヘッダー年タイトルクリック（handleTitleClick）により年選択ビューへ切り替わり、12年分の年セル（和暦併記）が表示されること", () => {
      element.value = "2026-04-15";
      element.handleTitleClick();
      element.handleTitleClick();
      const rendered = flattenTemplate(element.render());

      expect(rendered).toContain("datepicker-calendar__years");
      expect(rendered).toContain("2020年 - 2031年");
      const yearMatches = rendered.match(/data-year=/g) || [];
      expect(yearMatches.length).toBe(12);
      expect(rendered).toContain("2026");
      expect(rendered).toContain("令和8年");
    });

    it("7-4. 年選択ビューで前・次の12年移動（handlePrevYearRange / handleNextYearRange）により表示年範囲が12年単位で切り替わること", () => {
      element.value = "2026-04-15";
      element.handleTitleClick();
      element.handleTitleClick();

      element.handlePrevYearRange();
      let rendered = flattenTemplate(element.render());
      expect(rendered).toContain("2008年 - 2019年");

      element.handleNextYearRange();
      element.handleNextYearRange();
      rendered = flattenTemplate(element.render());
      expect(rendered).toContain("2032年 - 2043年");
    });

    it("7-5. 年選択ビューに元号クイックジャンプボタン（令和・平成・昭和・大正・明治）が表示され、クリック（handleEraJump）で該当元号の開始年から12年が表示されること", () => {
      element.value = "2026-04-15";
      element.handleTitleClick();
      element.handleTitleClick();
      let rendered = flattenTemplate(element.render());

      expect(rendered).toContain("datepicker-calendar__eras");
      for (const era of ["令和", "平成", "昭和", "大正", "明治"]) {
        expect(rendered).toContain(era);
      }

      element.handleEraJump(1926);
      rendered = flattenTemplate(element.render());
      expect(rendered).toContain("1926年 - 1937年");
      expect(rendered).toContain("昭和");
    });

    it("7-6. 年選択ビューで年セルを選択（handleYearSelect）すると表示年が更新され月選択ビューへ遷移すること", () => {
      element.value = "2026-04-15";
      element.handleTitleClick();
      element.handleTitleClick();
      element.handleYearSelect(1985);
      const rendered = flattenTemplate(element.render());

      expect(rendered).toContain("datepicker-calendar__months");
      expect(rendered).toContain("1985年");
      expect(rendered).toContain("昭和60年");
    });

    it("7-7. 年選択ビューに西暦年の直接入力欄が表示され、有効な年（全角含む）を入力して確定（handleYearJumpSubmit）すると該当年の月選択ビューへジャンプすること", () => {
      element.value = "2026-04-15";
      element.handleTitleClick();
      element.handleTitleClick();
      let rendered = flattenTemplate(element.render());
      expect(rendered).toContain("datepicker-calendar__year-jump");
      expect(rendered).toContain("datepicker-calendar__year-input");

      element.handleYearJumpInput("１９７５");
      element.handleYearJumpSubmit();
      rendered = flattenTemplate(element.render());

      expect(rendered).toContain("datepicker-calendar__months");
      expect(rendered).toContain("1975年");
      expect(rendered).toContain("昭和50年");
    });

    it("7-8. 西暦年の直接入力に無効な値を指定して確定した場合、エラーメッセージが表示され年選択ビューにとどまること", () => {
      element.value = "2026-04-15";
      element.handleTitleClick();
      element.handleTitleClick();

      element.handleYearJumpInput("abc");
      element.handleYearJumpSubmit();
      const rendered = flattenTemplate(element.render());

      expect(rendered).toContain("datepicker-calendar__years");
      expect(rendered).toContain("datepicker-calendar__year-error");
      expect(rendered).toContain("1〜9999の西暦年を入力してください");
    });

    it("7-9. 年選択ビューまたは月選択ビューから当日操作（handleToday）を実行すると現在年月の日ビューへ戻ること", () => {
      element.value = "1985-04-15";
      element.handleTitleClick();
      element.handleTitleClick();

      element.handleToday();
      const now = new Date();
      const currentYearMonth = `${now.getFullYear()}年${now.getMonth() + 1}月`;
      const rendered = flattenTemplate(element.render());

      expect(rendered).toContain("datepicker-calendar__grid");
      expect(rendered).toContain(currentYearMonth);
    });

    it("7-10. ポップオーバー終了（handlePopoverAfterHide）時にビュー状態が日ビューへリセットされ、入力バッファ・エラーがクリアされること", () => {
      element.value = "2026-04-15";
      element.handleTitleClick();
      element.handleTitleClick();
      element.handleYearJumpInput("abc");
      element.handleYearJumpSubmit();

      element.handlePopoverAfterHide();
      const rendered = flattenTemplate(element.render());

      expect(rendered).toContain("datepicker-calendar__grid");
      expect(rendered).not.toContain("datepicker-calendar__years");
      expect(rendered).not.toContain("datepicker-calendar__year-error");
    });

    it('7-11. 日・月・年の各ビューに含まれるすべての wa-tooltip に trigger="hover" が指定されていること', () => {
      const checkAllTooltipsHaveHoverTrigger = (rendered: string) => {
        const tooltips = rendered.match(/<wa-tooltip[^>]*>/g) || [];
        expect(tooltips.length).toBeGreaterThan(0);
        for (const tag of tooltips) {
          expect(tag).toMatch(/trigger=["']hover["']/);
        }
      };

      element.value = "2026-04-15";
      checkAllTooltipsHaveHoverTrigger(flattenTemplate(element.render()));

      element.handleTitleClick();
      checkAllTooltipsHaveHoverTrigger(flattenTemplate(element.render()));

      element.handleTitleClick();
      checkAllTooltipsHaveHoverTrigger(flattenTemplate(element.render()));
    });

    it("7-12. 子要素（wa-tooltip 等）からバブリングした wa-after-hide イベント（target !== currentTarget）では、年選択ビュー・月選択ビューが解除されないこと", () => {
      const popoverTarget = new EventTarget();
      const tooltipTarget = new EventTarget();
      const bubbledEvent = {
        target: tooltipTarget,
        currentTarget: popoverTarget,
      } as unknown as Event;

      // 年選択ビューで子要素の wa-after-hide がバブリングした場合
      element.value = "2026-04-15";
      element.handleTitleClick();
      element.handleTitleClick();
      element.handlePopoverAfterHide(bubbledEvent);
      let rendered = flattenTemplate(element.render());
      expect(rendered).toContain("datepicker-calendar__years");

      // 月選択ビューで子要素の wa-after-hide がバブリングした場合
      element.handleTitleClick();
      element.handlePopoverAfterHide(bubbledEvent);
      rendered = flattenTemplate(element.render());
      expect(rendered).toContain("datepicker-calendar__months");

      // wa-popover 自身からの wa-after-hide（target === currentTarget）では日ビューへリセットされること
      const popoverOwnEvent = {
        target: popoverTarget,
        currentTarget: popoverTarget,
      } as unknown as Event;
      element.handlePopoverAfterHide(popoverOwnEvent);
      rendered = flattenTemplate(element.render());
      expect(rendered).toContain("datepicker-calendar__grid");
      expect(rendered).not.toContain("datepicker-calendar__months");
    });
  });

  describe("8. 時刻選択機能（Time Selection / enableTime・アナログ文字盤・画面切替導線）", () => {
    it("8-1. デフォルト状態では enableTime が false であり、日付クリック後も時刻選択 UI がレンダリングされないこと", () => {
      const picker = new DatePickerInput();
      expect(picker.enableTime).toBe(false);
      expect(picker.defaultNow).toBe(false);
      picker.handleDateClick("2026-04-20");
      const rendered = flattenTemplate(picker.render());
      expect(rendered).not.toContain("datepicker-calendar__time");
    });

    it("8-2. enableTime = true の初期状態（日ビュー）では時刻選択 UI は表示されず、日付セルクリックにより時刻選択画面へ切り替わること", () => {
      const picker = new DatePickerInput();
      picker.enableTime = true;
      picker.value = "2026-04-15 09:05";

      let rendered = flattenTemplate(picker.render());
      expect(rendered).toContain("datepicker-calendar__grid");
      expect(rendered).not.toContain("datepicker-calendar__time");

      picker.handleDateClick("2026-04-20");
      rendered = flattenTemplate(picker.render());
      expect(rendered).toContain("datepicker-calendar__time");
      expect(rendered).not.toContain("datepicker-calendar__grid");
    });

    it("8-3. 時刻選択画面にデジタル直接入力・SVG針と24時間文字盤・戻る/クリア/決定ボタンがレンダリングされ、wa-time-input や Now ボタンが存在しないこと", () => {
      const picker = new DatePickerInput();
      picker.enableTime = true;
      picker.value = "2026-04-15 09:05";
      picker.handleDateClick("2026-04-20");
      const rendered = flattenTemplate(picker.render());

      expect(rendered).toContain("datepicker-calendar__time-back");
      expect(rendered).toContain("2026-04-20 (月)");
      expect(rendered).not.toContain("<wa-time-input");
      expect(rendered).not.toContain("with-now");
      expect(rendered).not.toContain("現在時刻");

      // デジタル時刻直接入力（時・分）
      expect(rendered).toMatch(/id=["']?input-time-hour["']?/);
      expect(rendered).toMatch(/id=["']?input-time-minute["']?/);
      expect(rendered).toContain("datepicker-calendar__time-digit--active");
      expect(rendered).toContain("09");
      expect(rendered).toContain("05");

      // アナログ文字盤（SVG針＋24時間外周/内周ラベル）
      expect(rendered).toContain("datepicker-calendar__clock");
      expect(rendered).toContain("datepicker-calendar__clock-face");
      expect(rendered).toContain("datepicker-calendar__clock-svg");
      expect(rendered).toMatch(/>\s*00\s*</);
      expect(rendered).toMatch(/>\s*11\s*</);
      expect(rendered).toMatch(/>\s*12\s*</);
      expect(rendered).toMatch(/>\s*23\s*</);

      // フッターアクション（クリア・決定：アイコンのみ＋danger/brand配色）
      expect(rendered).toMatch(
        /<wa-button[\s\S]*?id="btn-time-clear"[\s\S]*?variant="danger"[\s\S]*?<wa-icon[^>]*name="xmark-solid-full"[^>]*><\/wa-icon>\s*<\/wa-button>/,
      );
      expect(rendered).not.toContain('appearance="plain" variant="neutral"');
      expect(rendered).toMatch(
        /<wa-tooltip[^>]*for="btn-time-clear"[^>]*trigger="hover"[^>]*>\s*クリア\s*<\/wa-tooltip\s*>/,
      );
      expect(rendered).toContain("datepicker-calendar__time-clear");
      expect(rendered).toContain('id="btn-time-confirm"');
      expect(rendered).toContain("datepicker-calendar__time-confirm");
      expect(rendered).toContain('name="check-solid-full"');
      expect(rendered).toMatch(
        /<wa-tooltip[^>]*for="btn-time-confirm"[^>]*trigger="hover"[^>]*>\s*決定\s*<\/wa-tooltip\s*>/,
      );
    });

    it('8-4. enableTime = true で value = "2026-04-15 09:05" が設定された場合、入力欄に "2026-04-15 (水) 09:05" が反映され、対象日付セルがアクティブになること', () => {
      const picker = new DatePickerInput();
      picker.enableTime = true;
      picker.value = "2026-04-15 09:05";
      const rendered = flattenTemplate(picker.render());

      expect(rendered).toContain("2026-04-15 (水) 09:05");
      expect(rendered).toContain("datepicker-calendar__cell--current");
    });

    it("8-5. enableTime = true で日付セルをクリック（handleDateClick）しても即座には value 更新や datepicker-change 発火が行われず、時刻選択画面へ遷移すること", () => {
      const picker = new DatePickerInput();
      picker.enableTime = true;
      picker.value = "2026-04-15 09:05";

      const listener = vi.fn();
      picker.addEventListener("datepicker-change", listener);

      picker.handleDateClick("2026-04-20");

      expect(picker.value).toBe("2026-04-15 09:05");
      expect(listener).not.toHaveBeenCalled();
      expect(flattenTemplate(picker.render())).toContain(
        "datepicker-calendar__time",
      );
    });

    it("8-6. 時刻選択画面から戻る操作（handleBackToDays）を実行すると日付選択画面へ戻り、仮選択日付が保持されていること", () => {
      const picker = new DatePickerInput();
      picker.enableTime = true;
      picker.value = "2026-04-15 09:05";

      picker.handleDateClick("2026-04-20");
      expect(flattenTemplate(picker.render())).toContain(
        "datepicker-calendar__time",
      );

      picker.handleBackToDays();
      const rendered = flattenTemplate(picker.render());
      expect(rendered).toContain("datepicker-calendar__grid");
      expect(rendered).not.toContain("datepicker-calendar__time");
      expect(rendered).toMatch(
        /datepicker-calendar__cell--current[^>]*data-date=["']?2026-04-20["']?/,
      );
    });

    it('8-7. 時文字盤で時刻を選択（handleClockSelect）すると自動で分文字盤（5分刻み表示）へ切り替わり、1分単位の分選択後に確定（handleTimeConfirm）すると "yyyy-MM-dd HH:mm" で更新・発火すること', () => {
      const picker = new DatePickerInput();
      picker.enableTime = true;
      picker.value = "2026-04-15 09:05";

      let capturedDetail: DatePickerChangeEventDetail | null = null;
      picker.addEventListener("datepicker-change", (e: Event) => {
        capturedDetail = (e as CustomEvent<DatePickerChangeEventDetail>).detail;
      });

      picker.handleDateClick("2026-04-20");
      picker.handleClockSelect(14);

      // 分モードへ自動遷移（00, 05..55 が表示され、23 等の時は消える）
      const minuteRendered = flattenTemplate(picker.render());
      expect(minuteRendered).toMatch(/>\s*55\s*</);
      expect(minuteRendered).not.toMatch(/>\s*23\s*</);

      picker.handleClockSelect(37);
      picker.handleTimeConfirm();

      expect(picker.value).toBe("2026-04-20 14:37");
      expect(capturedDetail).not.toBeNull();
      expect(capturedDetail!.value).toBe("2026-04-20 14:37");
      expect(capturedDetail!.date).toBeInstanceOf(Date);
      expect(capturedDetail!.date?.getHours()).toBe(14);
      expect(capturedDetail!.date?.getMinutes()).toBe(37);
      expect(flattenTemplate(picker.render())).toContain(
        "datepicker-calendar__grid",
      );
    });

    it("8-8. 文字盤上の Pointer 操作（handleClockPointerDown / Move / Up）によりドラッグ・クリックで時・1分単位分が選択でき、時選択の pointerup で分モードへ遷移すること", () => {
      const picker = new DatePickerInput();
      picker.enableTime = true;
      picker.value = "2026-04-15 09:05";
      picker.handleDateClick("2026-04-20");

      const mockFace = {
        getBoundingClientRect: () => ({
          left: 0,
          top: 0,
          width: 200,
          height: 200,
        }),
      } as unknown as HTMLElement;

      // 3時（外周右）を押下→ドラッグして15時（内周右）で離す
      picker.handleClockPointerDown({
        clientX: 185,
        clientY: 100,
        currentTarget: mockFace,
      } as unknown as PointerEvent);
      picker.handleClockPointerMove({
        clientX: 150,
        clientY: 100,
        currentTarget: mockFace,
      } as unknown as PointerEvent);
      picker.handleClockPointerUp({
        clientX: 150,
        clientY: 100,
        currentTarget: mockFace,
      } as unknown as PointerEvent);

      // 分モードへ自動遷移後、30分（下）へドラッグ離し（さらに1分隣の座標で確認）
      expect(flattenTemplate(picker.render())).toMatch(/>\s*55\s*</);

      const thirtyOneRad = (31 * 6 * Math.PI) / 180;
      picker.handleClockPointerDown({
        clientX: 100,
        clientY: 185,
        currentTarget: mockFace,
      } as unknown as PointerEvent);
      picker.handleClockPointerUp({
        clientX: 100 + 80 * Math.sin(thirtyOneRad),
        clientY: 100 - 80 * Math.cos(thirtyOneRad),
        currentTarget: mockFace,
      } as unknown as PointerEvent);

      picker.handleTimeConfirm();
      expect(picker.value).toBe("2026-04-20 15:31");
    });

    it("8-9. デジタル時刻表示による直接入力・モード切替・上下キー操作が可能で、文字盤と双方向連動すること", () => {
      const picker = new DatePickerInput();
      picker.enableTime = true;
      picker.value = "2026-04-15 09:05";
      picker.handleDateClick("2026-04-20");

      // 分欄フォーカスで分文字盤へ切替
      picker.handleClockModeChange("minute");
      expect(flattenTemplate(picker.render())).toMatch(/>\s*55\s*</);

      // 時欄へ戻し、全角2桁入力すると時が更新され分モードへ自動遷移
      picker.handleClockModeChange("hour");
      picker.handleDigitalHourInput("１８");
      expect(flattenTemplate(picker.render())).toMatch(/>\s*55\s*</);

      // 分を1桁ずつ入力し、上下キーで微調整
      picker.handleDigitalMinuteInput("4");
      picker.handleDigitalMinuteKeyDown({
        key: "ArrowUp",
        preventDefault: vi.fn(),
      } as unknown as KeyboardEvent);

      picker.handleTimeConfirm();
      expect(picker.value).toBe("2026-04-20 18:05");
    });

    it("8-10. defaultNow プロパティにより、日時未選択状態で時刻選択を開いた際の初期時刻（false時は00:00、true時は現在時刻）を制御でき、既選択時は既存時刻を優先すること", () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date(2026, 3, 20, 16, 42, 0));

      try {
        // defaultNow = false (デフォルト) -> 00:00
        const pickerDefault = new DatePickerInput();
        pickerDefault.enableTime = true;
        pickerDefault.handleDateClick("2026-04-20");
        pickerDefault.handleTimeConfirm();
        expect(pickerDefault.value).toBe("2026-04-20 00:00");

        // defaultNow = true + 未選択 -> 現在時刻 16:42
        const pickerNow = new DatePickerInput();
        pickerNow.enableTime = true;
        pickerNow.defaultNow = true;
        pickerNow.handleDateClick("2026-04-20");
        const renderedNow = flattenTemplate(pickerNow.render());
        expect(renderedNow).toContain("16");
        expect(renderedNow).toContain("42");
        pickerNow.handleTimeConfirm();
        expect(pickerNow.value).toBe("2026-04-20 16:42");

        // defaultNow = true + 既選択 -> 既存の 09:05 を維持
        const pickerExisting = new DatePickerInput();
        pickerExisting.enableTime = true;
        pickerExisting.defaultNow = true;
        pickerExisting.value = "2026-04-15 09:05";
        pickerExisting.handleDateClick("2026-04-20");
        pickerExisting.handleTimeConfirm();
        expect(pickerExisting.value).toBe("2026-04-20 09:05");
      } finally {
        vi.useRealTimers();
      }
    });

    it("8-11. 確定せずにポップオーバーを閉じた（handlePopoverAfterHide）場合、仮選択値と時計モードがリセットされ、次回表示時は日付選択画面（日ビュー）から開始すること", () => {
      const picker = new DatePickerInput();
      picker.enableTime = true;
      picker.value = "2026-04-15 09:05";

      picker.handleDateClick("2026-04-20");
      picker.handleClockSelect(18);
      picker.handleClockSelect(30);
      picker.handlePopoverAfterHide();

      expect(flattenTemplate(picker.render())).toContain(
        "datepicker-calendar__grid",
      );
      expect(flattenTemplate(picker.render())).not.toContain(
        "datepicker-calendar__time",
      );

      picker.handleTimeConfirm();
      expect(picker.value).toBe("2026-04-15 09:05");
    });

    it('8-12. enableTime = true でクリア操作（handleClear およびデジタル入力消去後の確定）を実行すると value が "" にクリアされ datepicker-change が発火すること', () => {
      const picker = new DatePickerInput();
      picker.enableTime = true;
      picker.value = "2026-04-15 09:05";

      let capturedDetail: DatePickerChangeEventDetail | null = null;
      picker.addEventListener("datepicker-change", (e: Event) => {
        capturedDetail = (e as CustomEvent<DatePickerChangeEventDetail>).detail;
      });

      picker.handleClear();
      expect(picker.value).toBe("");
      expect(capturedDetail).toEqual({ value: "", date: null });

      // 時刻クリア後に決定すると値がクリアされること
      capturedDetail = null;
      picker.value = "2026-04-15 09:05";
      picker.handleDateClick("2026-04-20");
      picker.handleTimeClear();
      picker.handleTimeConfirm();
      expect(picker.value).toBe("");
      expect(capturedDetail).toEqual({ value: "", date: null });

      // required: true または clearable: false 時はクリアボタンが描画されずクリアされないこと
      picker.value = "2026-04-15 09:05";
      picker.required = true;
      picker.handleDateClick("2026-04-20");
      expect(flattenTemplate(picker.render())).not.toContain(
        'id="btn-time-clear"',
      );
      picker.handleClear();
      expect(picker.value).toBe("2026-04-15 09:05");
    });

    it("8-13. SCSSスタイルシートにアナログ文字盤用の簡易BEMセレクタが定義され、旧 &__time-input が存在しないこと", () => {
      const scssPath = new URL("./datepicker-input.scss", import.meta.url);
      const scssContent = fs.readFileSync(scssPath, "utf-8");
      expect(scssContent).toContain("&__time");
      expect(scssContent).toContain("&__time-display");
      expect(scssContent).toContain("&__time-digit");
      expect(scssContent).toContain("&__clock");
      expect(scssContent).toContain("&__clock-face");
      expect(scssContent).toContain("&__clock-number");
      expect(scssContent).toContain("&__time-actions");
      expect(scssContent).toMatch(
        /&__time-actions\s*\{[^}]*padding:\s*var\(--wa-space-2xs\)\s+var\(--wa-space-s\);/,
      );
      expect(scssContent).toContain("&__time-confirm");
      expect(scssContent).not.toContain("&__time-input");
    });

    it("8-14. 時刻選択画面でマウスホバー時にホバープレビュー（SVG針・先端円・数字ハイライト）が描画され、PointerLeaveで解除され、SCSSにホバースタイルが定義されていること", () => {
      const picker = new DatePickerInput();
      picker.enableTime = true;
      picker.value = "2026-04-15 09:05";
      picker.handleDateClick("2026-04-20");

      const mockFace = {
        getBoundingClientRect: () => ({
          left: 0,
          top: 0,
          width: 200,
          height: 200,
        }),
      } as unknown as HTMLElement;

      // 押下せず 3時（外周右）へホバーすると、value/選択時刻は変えずにホバープレビューが描画されること
      picker.handleClockPointerMove({
        clientX: 185,
        clientY: 100,
        currentTarget: mockFace,
      } as unknown as PointerEvent);

      const hourHoverHtml = flattenTemplate(picker.render());
      expect(hourHoverHtml).toContain("datepicker-calendar__clock-hover-hand");
      expect(hourHoverHtml).toContain("datepicker-calendar__clock-hover-tip");
      expect(hourHoverHtml).toContain(
        "datepicker-calendar__clock-number--hovered",
      );

      // 分モードで 5分刻み以外（1分位置）へホバーすると非5分ドット付きホバー先端円が描画されること
      picker.handleClockSelect(9);
      const oneMinRad = (6 * Math.PI) / 180;
      picker.handleClockPointerMove({
        clientX: 100 + 80 * Math.sin(oneMinRad),
        clientY: 100 - 80 * Math.cos(oneMinRad),
        currentTarget: mockFace,
      } as unknown as PointerEvent);

      const minHoverHtml = flattenTemplate(picker.render());
      expect(minHoverHtml).toContain(
        "datepicker-calendar__clock-hover-tip-dot",
      );

      // PointerLeave でホバープレビューが消えること
      picker.handleClockPointerLeave();
      const leftHtml = flattenTemplate(picker.render());
      expect(leftHtml).not.toContain("datepicker-calendar__clock-hover-hand");
      expect(leftHtml).not.toContain("datepicker-calendar__clock-hover-tip");

      // SCSS に有効な WebAwesome トークンを用いたホバー規則が定義されていること
      const scssPath = new URL("./datepicker-input.scss", import.meta.url);
      const scssContent = fs.readFileSync(scssPath, "utf-8");
      expect(scssContent).toContain("&__time-digit:hover");
      expect(scssContent).toContain("&__clock-number:hover");
      expect(scssContent).toContain("&__clock-number--hovered");
      expect(scssContent).toContain("&__clock-hover-hand");
      expect(scssContent).toContain("&__clock-hover-tip");
    });

    it("8-14. 時刻選択画面でマウスホバー時にホバープレビュー（SVG針・先端円・数字ハイライト）が描画され、PointerLeaveで解除され、SCSSにホバースタイルが定義されていること", () => {
      const picker = new DatePickerInput();
      picker.enableTime = true;
      picker.value = "2026-04-15 09:05";
      picker.handleDateClick("2026-04-20");

      const mockFace = {
        getBoundingClientRect: () => ({
          left: 0,
          top: 0,
          width: 200,
          height: 200,
        }),
      } as unknown as HTMLElement;

      // 押下せず 3時（外周右）へホバーすると、value/選択時刻は変えずにホバープレビューが描画されること
      picker.handleClockPointerMove({
        clientX: 185,
        clientY: 100,
        currentTarget: mockFace,
      } as unknown as PointerEvent);

      const hourHoverHtml = flattenTemplate(picker.render());
      expect(hourHoverHtml).toContain("datepicker-calendar__clock-hover-hand");
      expect(hourHoverHtml).toContain("datepicker-calendar__clock-hover-tip");
      expect(hourHoverHtml).toContain(
        "datepicker-calendar__clock-number--hovered",
      );

      // 分モードで 5分刻み以外（1分位置）へホバーすると非5分ドット付きホバー先端円が描画されること
      picker.handleClockSelect(9);
      const oneMinRad = (6 * Math.PI) / 180;
      picker.handleClockPointerMove({
        clientX: 100 + 80 * Math.sin(oneMinRad),
        clientY: 100 - 80 * Math.cos(oneMinRad),
        currentTarget: mockFace,
      } as unknown as PointerEvent);

      const minHoverHtml = flattenTemplate(picker.render());
      expect(minHoverHtml).toContain(
        "datepicker-calendar__clock-hover-tip-dot",
      );

      // PointerLeave でホバープレビューが消えること
      picker.handleClockPointerLeave();
      const leftHtml = flattenTemplate(picker.render());
      expect(leftHtml).not.toContain("datepicker-calendar__clock-hover-hand");
      expect(leftHtml).not.toContain("datepicker-calendar__clock-hover-tip");

      // SCSS に有効な WebAwesome トークンを用いたホバー規則が定義されていること
      const scssPath = new URL("./datepicker-input.scss", import.meta.url);
      const scssContent = fs.readFileSync(scssPath, "utf-8");
      expect(scssContent).toContain("&__time-digit:hover");
      expect(scssContent).toContain("&__clock-number:hover");
      expect(scssContent).toContain("&__clock-number--hovered");
      expect(scssContent).toContain("&__clock-hover-hand");
      expect(scssContent).toContain("&__clock-hover-tip");
    });

    it("8-15. 文字盤の左ボタン押下ドラッグ中にドラッグ視覚表現（--dragging / --clock-drag-halo）が描画され、解放時に終了すること", () => {
      const picker = new DatePickerInput();
      picker.enableTime = true;
      picker.value = "2026-04-15 09:05";
      picker.handleDateClick("2026-04-20");

      const mockFace = {
        getBoundingClientRect: () => ({
          left: 0,
          top: 0,
          width: 200,
          height: 200,
        }),
      } as unknown as HTMLElement;

      // 右クリック（button: 2）ではドラッグ開始しないこと
      picker.handleClockPointerDown({
        button: 2,
        clientX: 185,
        clientY: 100,
        currentTarget: mockFace,
      } as unknown as PointerEvent);
      expect(flattenTemplate(picker.render())).not.toContain(
        "datepicker-calendar__clock-face--dragging",
      );

      // 左クリック（button: 0）押下でドラッグ状態になり、ハロー円と --dragging クラスが描画されること
      const preventDefault = vi.fn();
      picker.handleClockPointerDown({
        button: 0,
        buttons: 1,
        clientX: 185,
        clientY: 100,
        preventDefault,
        currentTarget: mockFace,
      } as unknown as PointerEvent);

      expect(preventDefault).toHaveBeenCalled();
      const draggingHtml = flattenTemplate(picker.render());
      expect(draggingHtml).toContain(
        "datepicker-calendar__clock-face--dragging",
      );
      expect(draggingHtml).toContain(
        "datepicker-calendar__clock-number--dragging",
      );
      expect(draggingHtml).toContain("datepicker-calendar__clock-drag-halo");
      expect(draggingHtml).toContain(
        "datepicker-calendar__time-digit--dragging",
      );

      // 左ボタンを押したままなぞると時刻が追従し、ドラッグ状態も維持されること
      picker.handleClockPointerMove({
        buttons: 1,
        clientX: 100,
        clientY: 185,
        currentTarget: mockFace,
      } as unknown as PointerEvent);
      const tracedHtml = flattenTemplate(picker.render());
      expect(tracedHtml).toContain("06");
      expect(tracedHtml).toContain("datepicker-calendar__clock-drag-halo");

      // pointerup でドラッグ終了し分モードへ遷移すること
      picker.handleClockPointerUp({
        clientX: 100,
        clientY: 185,
        currentTarget: mockFace,
      } as unknown as PointerEvent);
      const releasedHtml = flattenTemplate(picker.render());
      expect(releasedHtml).not.toContain(
        "datepicker-calendar__clock-face--dragging",
      );
      expect(releasedHtml).not.toContain(
        "datepicker-calendar__clock-drag-halo",
      );
      expect(releasedHtml).toMatch(/>\s*55\s*</);

      // 分モードでもドラッグ中に buttons === 0 を検出したら安全にドラッグ終了すること
      picker.handleClockPointerDown({
        button: 0,
        buttons: 1,
        clientX: 185,
        clientY: 100,
        currentTarget: mockFace,
      } as unknown as PointerEvent);
      expect(flattenTemplate(picker.render())).toContain(
        "datepicker-calendar__clock-drag-halo",
      );
      picker.handleClockPointerMove({
        buttons: 0,
        clientX: 100,
        clientY: 185,
        currentTarget: mockFace,
      } as unknown as PointerEvent);
      expect(flattenTemplate(picker.render())).not.toContain(
        "datepicker-calendar__clock-face--dragging",
      );

      const scssPath = new URL("./datepicker-input.scss", import.meta.url);
      const scssContent = fs.readFileSync(scssPath, "utf-8");
      expect(scssContent).toContain("&__clock-face--dragging");
      expect(scssContent).toContain("&__clock-number--dragging");
      expect(scssContent).toContain("&__clock-drag-halo");
      expect(scssContent).toContain("&__time-digit--dragging");
      expect(scssContent).toContain("cursor: grabbing");
      expect(scssContent).toMatch(
        /&__clock-number--selected\s*\{[^}]*background-color:\s*var\(--wa-color-brand-fill-loud\);/,
      );
      expect(scssContent).toMatch(
        /&__clock-number--hovered\s*\{[^}]*background-color:\s*var\(--wa-color-brand-fill-normal\);/,
      );

      // SVG 要素が HTML ではなく SVG 名前空間テンプレート（_$litType$ === 2）として生成されること
      const handTpl = (
        picker as unknown as {
          renderClockHandElements: (
            h: number,
            m: number,
          ) => {
            _$litType$?: number;
          };
        }
      ).renderClockHandElements(15, 30);
      expect(handTpl._$litType$).toBe(2);
    });

    it("8-16. デジタル時刻欄の初回クリック／フォーカス時に全選択状態が維持され、1桁入力や削除操作では自動遷移せず2桁入力完了時のみ分欄へ移動すること", () => {
      const picker = new DatePickerInput();
      picker.enableTime = true;
      picker.value = "2026-04-15 09:05";
      picker.handleDateClick("2026-04-20");

      // 初回クリック時は pointerdown → focus → mouseup で全選択解除を防ぐため mouseup.preventDefault() が呼ばれること
      const mockHourInput = {
        value: "09",
        select: vi.fn(),
        focus: vi.fn(),
      } as unknown as HTMLInputElement;
      const selectOnMouseUp = vi.fn();

      const internal = picker as unknown as {
        handleDigitalSegmentPointerDown: (input: HTMLInputElement) => void;
        handleDigitalSegmentMouseUp: (event: MouseEvent) => void;
        handleDigitalHourInput: (raw: string, event?: InputEvent) => void;
        handleDigitalSegmentBlur: (unit: "hour" | "minute") => void;
      };

      // 未フォーカス状態からのクリック（shadowRoot?.activeElement !== mockHourInput）
      internal.handleDigitalSegmentPointerDown(mockHourInput);
      internal.handleDigitalSegmentMouseUp({
        preventDefault: selectOnMouseUp,
      } as unknown as MouseEvent);
      expect(selectOnMouseUp).toHaveBeenCalledTimes(1);

      // 2回目以降の mouseup（フラグ消費後）では preventDefault が呼ばれないこと
      selectOnMouseUp.mockClear();
      internal.handleDigitalSegmentMouseUp({
        preventDefault: selectOnMouseUp,
      } as unknown as MouseEvent);
      expect(selectOnMouseUp).not.toHaveBeenCalled();

      // 時欄で「9」（3以上）の1桁だけ入力しても分欄へ自動遷移しないこと
      picker.handleClockModeChange("hour");
      internal.handleDigitalHourInput("9");
      let rendered = flattenTemplate(picker.render());
      expect(rendered).toMatch(/>\s*23\s*</); // 時文字盤（23表示）のままであること
      expect(rendered).not.toMatch(/>\s*55\s*</);

      // 削除操作（deleteContentBackward）で「19」→「9」になった場合も分欄へ遷移しないこと
      internal.handleDigitalHourInput("9", {
        inputType: "deleteContentBackward",
        isComposing: false,
      } as unknown as InputEvent);
      rendered = flattenTemplate(picker.render());
      expect(rendered).toMatch(/>\s*23\s*</);

      // フォーカスアウト時はバッファがクリアされ「09」に確定表示されること
      internal.handleDigitalSegmentBlur("hour");
      picker.handleTimeConfirm();
      expect(picker.value).toBe("2026-04-20 09:05");
    });

    it("8-17. デジタル時刻欄で「:」・左右矢印キーによる時分移動、IME変換中Enter抑止、および上書きを妨げない属性設定が機能すること", () => {
      const picker = new DatePickerInput();
      picker.enableTime = true;
      picker.value = "2026-04-15 09:05";
      picker.handleDateClick("2026-04-20");

      const mockHourInput = {
        value: "09",
        selectionStart: 2,
        selectionEnd: 2,
        focus: vi.fn(),
        select: vi.fn(),
      } as unknown as HTMLInputElement;
      const mockMinuteInput = {
        value: "05",
        selectionStart: 0,
        selectionEnd: 0,
        focus: vi.fn(),
        select: vi.fn(),
      } as unknown as HTMLInputElement;

      Object.defineProperty(picker, "shadowRoot", {
        value: {
          querySelector: (selector: string) => {
            if (selector === "#input-time-hour") return mockHourInput;
            if (selector === "#input-time-minute") return mockMinuteInput;
            return null;
          },
        },
        configurable: true,
      });

      // 時欄で「:」を押すと分欄へ移動し分モードになること
      const colonPrevent = vi.fn();
      picker.handleDigitalHourKeyDown({
        key: ":",
        isComposing: false,
        preventDefault: colonPrevent,
        target: mockHourInput,
      } as unknown as KeyboardEvent);
      expect(colonPrevent).toHaveBeenCalled();
      expect(mockMinuteInput.focus).toHaveBeenCalled();
      expect(flattenTemplate(picker.render())).toMatch(/>\s*55\s*</);

      // 分欄の先頭で ArrowLeft を押すと時欄へ戻り時モードになること
      const leftPrevent = vi.fn();
      picker.handleDigitalMinuteKeyDown({
        key: "ArrowLeft",
        isComposing: false,
        preventDefault: leftPrevent,
        target: mockMinuteInput,
      } as unknown as KeyboardEvent);
      expect(leftPrevent).toHaveBeenCalled();
      expect(mockHourInput.focus).toHaveBeenCalled();
      expect(flattenTemplate(picker.render())).not.toMatch(/>\s*55\s*</);

      // 時欄の末尾で ArrowRight を押すと分欄へ移動すること
      vi.mocked(mockMinuteInput.focus).mockClear();
      const rightPrevent = vi.fn();
      picker.handleDigitalHourKeyDown({
        key: "ArrowRight",
        isComposing: false,
        preventDefault: rightPrevent,
        target: mockHourInput,
      } as unknown as KeyboardEvent);
      expect(rightPrevent).toHaveBeenCalled();
      expect(mockMinuteInput.focus).toHaveBeenCalled();

      // IME 変換中（isComposing: true）の Enter では確定されないこと
      picker.handleDigitalHourInput("14");
      picker.handleDigitalMinuteKeyDown({
        key: "Enter",
        isComposing: true,
        preventDefault: vi.fn(),
        target: mockMinuteInput,
      } as unknown as KeyboardEvent);
      expect(picker.value).toBe("2026-04-15 09:05");

      // デジタル入力欄に maxlength="2" による入力ブロックがなく、enterkeyhint が付与されていること
      const timeHtml = flattenTemplate(picker.render());
      expect(timeHtml).not.toMatch(
        /<input[^>]*id=["']?input-time-hour["']?[^>]*maxlength=["']?2["']?/,
      );
      expect(timeHtml).not.toMatch(
        /<input[^>]*id=["']?input-time-minute["']?[^>]*maxlength=["']?2["']?/,
      );
      expect(timeHtml).toMatch(/enterkeyhint=["']?next["']?/);
      expect(timeHtml).toMatch(/enterkeyhint=["']?done["']?/);

      // 非数字入力時に input.value がサニタイズ結果へ同期されること
      const dummyMinuteDom = { value: "ab" } as unknown as HTMLInputElement;
      (
        picker as unknown as {
          handleDigitalSegmentInputElement: (
            u: "hour" | "minute",
            el: HTMLInputElement,
            e?: InputEvent,
          ) => void;
        }
      ).handleDigitalSegmentInputElement("minute", dummyMinuteDom, {
        isComposing: false,
        inputType: "insertText",
      } as unknown as InputEvent);
      expect(dummyMinuteDom.value).toBe("");
    });

    it("8-18. SCSSスタイルシートの &__time-digit に cursor: text; および user-select: text; が定義されていること", () => {
      const scssPath = new URL("./datepicker-input.scss", import.meta.url);
      const scssContent = fs.readFileSync(scssPath, "utf-8");
      const digitBlockMatch = scssContent.match(/&__time-digit\s*\{[^}]*\}/);
      expect(digitBlockMatch).not.toBeNull();
      const digitBlock = digitBlockMatch![0];
      expect(digitBlock).toContain("cursor: text;");
      expect(digitBlock).toContain("user-select: text;");
      expect(digitBlock).not.toContain("cursor: pointer;");
    });
  });
});
