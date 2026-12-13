import { describe, it, expect } from "vitest";
import {
  JAPANESE_ERA_PRESETS,
  YEAR_GRID_SIZE,
  clampYearRangeStart,
  formatDateTimeValue,
  formatDisplayDateTime,
  formatTimeValue,
  getMonthCells,
  getYearCells,
  getYearRangeStart,
  parseDateTimeValue,
  parseTimeValue,
  parseYearInput,
  shiftYearRange,
  getClockHourItems,
  getClockMinuteItems,
  getClockHandGeometry,
  resolveClockValueFromPoint,
  parseClockSegmentInput,
  resolveDigitalSegmentInput,
} from "./datepicker-input.utils";

/**
 * 【datepicker-input.utils 仕様（年月選択・元号ジャンプ・西暦入力ユーティリティ）】
 *
 * 1. 年範囲算出・ページ移動（getYearRangeStart / clampYearRangeStart / shiftYearRange）
 *    - 1-1. 指定した年を含むキリの良い開始年（10年区切り）を算出し、その年が12年範囲内に必ず含まれること
 *    - 1-2. shiftYearRange で前後12年単位に移動でき、最小年（1）〜最大開始年（9988）の範囲にクランプされること
 *    - 1-3. clampYearRangeStart で範囲外の値が最小年・最大開始年に補正されること
 *
 * 2. 年セル・月セル生成（getYearCells / getMonthCells）
 *    - 2-1. getYearCells が 12年分のセルを生成し、現在選択年（isCurrent）および今年（isToday）フラグが正しく設定されること
 *    - 2-2. getYearCells の各セルに 1868年以降の和暦表記（改元年は12月31日基準の元号）が付与され、1867年以前は空文字になること
 *    - 2-3. getMonthCells が 1〜12月の12セルを生成し、現在表示月（isCurrent）および今月（isToday）フラグが正しく設定されること
 *
 * 3. 元号クイックジャンププリセット（JAPANESE_ERA_PRESETS）
 *    - 3-1. 令和・平成・昭和・大正・明治の5元号が定義され、正しい開始西暦年を持つこと
 *
 * 4. 西暦年入力パース（parseYearInput）
 *    - 4-1. 半角数字の有効な西暦年（例: "1985", "2026", "1", "9999"）を数値としてパースできること
 *    - 4-2. 全角数字および前後空白を含む入力（例: " １９８５ "）を半角正規化してパースできること
 *    - 4-3. 空文字・非数値・0以下・10000以上・小数・負数は null を返すこと
 *
 * 5. 日時文字列のパース・フォーマット・時刻ユーティリティ
 *    - 5-1. parseDateTimeValue が "yyyy-MM-dd HH:mm" および "yyyy-MM-dd" を正しくパースし、不正な日付・範囲外時刻には null を返すこと
 *    - 5-2. formatDateTimeValue が日付文字列と時・分から "yyyy-MM-dd HH:mm" を生成し、範囲外の数値をクランプすること
 *    - 5-3. formatDisplayDateTime が enableTime: false で "yyyy-MM-dd (EEE)"、enableTime: true で "yyyy-MM-dd (EEE) HH:mm" を返すこと
 *    - 5-4. parseTimeValue / formatTimeValue が "HH:mm"（および秒付き）を正しくパース・正規化し、範囲外時刻には null を返すこと
 *
 * 6. アナログ文字盤時計ユーティリティ（Clock Dial / Pointer / Digital Input）
 *    - 6-1. getClockHourItems が外周（00, 1..11）と内周（12..23）の24時間配置を返すこと
 *    - 6-2. getClockMinuteItems が5分刻み（00, 05, ..., 55）の12項目を外周配置で返すこと
 *    - 6-3. getClockHandGeometry が時モード（外周/内周長さ・角度）および分モード（6度刻み・5分以外のフラグ）を正しく算出すること
 *    - 6-4. resolveClockValueFromPoint が中心からの角度・距離に応じて時（外周0..11 / 内周12..23）および1分単位の分（0..59）を判定すること
 *    - 6-5. parseClockSegmentInput が全角・半角数字を検証し、範囲外・非数値に対して null を返すこと
 *    - 6-6. resolveDigitalSegmentInput が 2桁入力完了時のみ自動遷移フラグを true とし、1桁入力および削除操作時はバッファを保持して自動遷移しないこと
 */

describe("datepicker-input.utils", () => {
  describe("1. 年範囲算出・ページ移動", () => {
    it("1-1. 指定した年を含むキリの良い開始年（10年区切り）を算出し、その年が12年範囲内に必ず含まれること", () => {
      expect(getYearRangeStart(2026)).toBe(2020);
      expect(getYearRangeStart(1989)).toBe(1980);
      expect(getYearRangeStart(2000)).toBe(2000);
      expect(getYearRangeStart(5)).toBe(1);

      for (const year of [1, 1868, 1926, 1989, 2019, 2026, 2029, 9999]) {
        const start = getYearRangeStart(year);
        expect(year).toBeGreaterThanOrEqual(start);
        expect(year).toBeLessThanOrEqual(start + YEAR_GRID_SIZE - 1);
      }
    });

    it("1-2. shiftYearRange で前後12年単位に移動でき、最小年（1）〜最大開始年（9988）の範囲にクランプされること", () => {
      expect(shiftYearRange(2020, -1)).toBe(2008);
      expect(shiftYearRange(2020, 1)).toBe(2032);
      expect(shiftYearRange(5, -1)).toBe(1);
      expect(shiftYearRange(9985, 1)).toBe(9988);
    });

    it("1-3. clampYearRangeStart で範囲外の値が最小年・最大開始年に補正されること", () => {
      expect(clampYearRangeStart(0)).toBe(1);
      expect(clampYearRangeStart(-50)).toBe(1);
      expect(clampYearRangeStart(9995)).toBe(9988);
      expect(clampYearRangeStart(1926)).toBe(1926);
    });
  });

  describe("2. 年セル・月セル生成", () => {
    it("2-1. getYearCells が 12年分のセルを生成し、現在選択年（isCurrent）および今年（isToday）フラグが正しく設定されること", () => {
      const cells = getYearCells(2020, 2024, 2026);
      expect(cells).toHaveLength(12);
      expect(cells[0].year).toBe(2020);
      expect(cells[11].year).toBe(2031);

      const cell2024 = cells.find((c) => c.year === 2024);
      const cell2026 = cells.find((c) => c.year === 2026);
      expect(cell2024?.isCurrent).toBe(true);
      expect(cell2024?.isToday).toBe(false);
      expect(cell2026?.isCurrent).toBe(false);
      expect(cell2026?.isToday).toBe(true);
    });

    it("2-2. getYearCells の各セルに 1868年以降の和暦表記（改元年は12月31日基準の元号）が付与され、1867年以前は空文字になること", () => {
      const reiwaCells = getYearCells(2019, 2026, 2026);
      expect(reiwaCells[0].year).toBe(2019);
      expect(reiwaCells[0].eraLabel).toContain("令和");

      const heiseiCells = getYearCells(1989, 1989, 2026);
      expect(heiseiCells[0].year).toBe(1989);
      expect(heiseiCells[0].eraLabel).toContain("平成");

      const meijiBoundaryCells = getYearCells(1866, 1868, 2026);
      expect(meijiBoundaryCells[0].year).toBe(1866);
      expect(meijiBoundaryCells[0].eraLabel).toBe("");
      expect(meijiBoundaryCells[1].year).toBe(1867);
      expect(meijiBoundaryCells[1].eraLabel).toBe("");
      expect(meijiBoundaryCells[2].year).toBe(1868);
      expect(meijiBoundaryCells[2].eraLabel).toContain("明治");
    });

    it("2-3. getMonthCells が 1〜12月の12セルを生成し、現在表示月（isCurrent）および今月（isToday）フラグが正しく設定されること", () => {
      const cells = getMonthCells(2026, 4, 2026, 11);
      expect(cells).toHaveLength(12);
      expect(cells[0]).toEqual({
        month: 1,
        label: "1月",
        isCurrent: false,
        isToday: false,
      });
      expect(cells[3]).toEqual({
        month: 4,
        label: "4月",
        isCurrent: true,
        isToday: false,
      });
      expect(cells[10]).toEqual({
        month: 11,
        label: "11月",
        isCurrent: false,
        isToday: true,
      });

      const otherYearCells = getMonthCells(2020, 11, 2026, 11);
      expect(otherYearCells[10].isCurrent).toBe(true);
      expect(otherYearCells[10].isToday).toBe(false);
    });
  });

  describe("3. 元号クイックジャンププリセット", () => {
    it("3-1. 令和・平成・昭和・大正・明治の5元号が定義され、正しい開始西暦年を持つこと", () => {
      expect(JAPANESE_ERA_PRESETS.map((e) => e.label)).toEqual([
        "令和",
        "平成",
        "昭和",
        "大正",
        "明治",
      ]);
      expect(JAPANESE_ERA_PRESETS.map((e) => e.startYear)).toEqual([
        2019, 1989, 1926, 1912, 1868,
      ]);
    });
  });

  describe("4. 西暦年入力パース", () => {
    it("4-1. 半角数字の有効な西暦年を数値としてパースできること", () => {
      expect(parseYearInput("1985")).toBe(1985);
      expect(parseYearInput("2026")).toBe(2026);
      expect(parseYearInput("1")).toBe(1);
      expect(parseYearInput("9999")).toBe(9999);
    });

    it("4-2. 全角数字および前後空白を含む入力を半角正規化してパースできること", () => {
      expect(parseYearInput(" １９８５ ")).toBe(1985);
      expect(parseYearInput("２０２６")).toBe(2026);
    });

    it("4-3. 空文字・非数値・0以下・10000以上・小数・負数は null を返すこと", () => {
      expect(parseYearInput("")).toBeNull();
      expect(parseYearInput("   ")).toBeNull();
      expect(parseYearInput("abcd")).toBeNull();
      expect(parseYearInput("0")).toBeNull();
      expect(parseYearInput("-1985")).toBeNull();
      expect(parseYearInput("10000")).toBeNull();
      expect(parseYearInput("1985.5")).toBeNull();
    });
  });

  describe("5. 日時文字列のパース・フォーマット・時刻選択肢生成", () => {
    it('5-1. parseDateTimeValue が "yyyy-MM-dd HH:mm" および "yyyy-MM-dd" を正しくパースし、不正な日付・範囲外時刻には null を返すこと', () => {
      expect(parseDateTimeValue("2026-04-15 09:05")).toEqual({
        dateStr: "2026-04-15",
        year: 2026,
        month: 4,
        day: 15,
        hour: 9,
        minute: 5,
      });
      expect(parseDateTimeValue("2026-04-15")).toEqual({
        dateStr: "2026-04-15",
        year: 2026,
        month: 4,
        day: 15,
        hour: 0,
        minute: 0,
      });
      expect(parseDateTimeValue("2026-04-15 09:05:12.345")).toEqual({
        dateStr: "2026-04-15",
        year: 2026,
        month: 4,
        day: 15,
        hour: 9,
        minute: 5,
      });
      expect(parseDateTimeValue("")).toBeNull();
      expect(parseDateTimeValue("2026-02-30 10:00")).toBeNull();
      expect(parseDateTimeValue("2026-04-15 24:00")).toBeNull();
      expect(parseDateTimeValue("2026-04-15 12:60")).toBeNull();
      expect(parseDateTimeValue("invalid")).toBeNull();
    });

    it('5-2. formatDateTimeValue が日付文字列と時・分から "yyyy-MM-dd HH:mm" を生成し、範囲外の数値をクランプすること', () => {
      expect(formatDateTimeValue("2026-04-15", 9, 5)).toBe("2026-04-15 09:05");
      expect(formatDateTimeValue("2026-04-15", -1, 70)).toBe(
        "2026-04-15 00:59",
      );
      expect(formatDateTimeValue("2026-04-15", 25, -3)).toBe(
        "2026-04-15 23:00",
      );
      expect(formatDateTimeValue("", 9, 0)).toBe("");
    });

    it('5-3. formatDisplayDateTime が enableTime: false で "yyyy-MM-dd (EEE)"、enableTime: true で "yyyy-MM-dd (EEE) HH:mm" を返すこと', () => {
      expect(formatDisplayDateTime("2026-04-15", false)).toBe(
        "2026-04-15 (水)",
      );
      expect(formatDisplayDateTime("2026-04-15 09:05", true)).toBe(
        "2026-04-15 (水) 09:05",
      );
      expect(formatDisplayDateTime("2026-04-15 09:05:12.345", true)).toBe(
        "2026-04-15 (水) 09:05",
      );
      expect(formatDisplayDateTime("2026-04-15", true)).toBe(
        "2026-04-15 (水) 00:00",
      );
      expect(formatDisplayDateTime("", true)).toBe("");
    });

    it('5-4. parseTimeValue / formatTimeValue が "HH:mm" を正しくパース・正規化し、範囲外時刻には null を返すこと', () => {
      expect(parseTimeValue("09:05")).toEqual({ hour: 9, minute: 5 });
      expect(parseTimeValue("14:37:00")).toEqual({ hour: 14, minute: 37 });
      expect(parseTimeValue("")).toBeNull();
      expect(parseTimeValue("24:00")).toBeNull();
      expect(parseTimeValue("12:60")).toBeNull();
      expect(formatTimeValue(9, 5)).toBe("09:05");
      expect(formatTimeValue(25, -3)).toBe("23:00");
    });
  });

  describe("6. アナログ文字盤時計ユーティリティ", () => {
    it("6-1. getClockHourItems が外周（00, 1..11）と内周（12..23）の24時間配置を返すこと", () => {
      const items = getClockHourItems();
      expect(items).toHaveLength(24);

      const zero = items.find((i) => i.value === 0);
      const three = items.find((i) => i.value === 3);
      const twelve = items.find((i) => i.value === 12);
      const fifteen = items.find((i) => i.value === 15);
      const twentyThree = items.find((i) => i.value === 23);

      expect(zero).toMatchObject({
        value: 0,
        label: "00",
        angleDeg: 0,
        isInner: false,
      });
      expect(zero!.xPercent).toBeCloseTo(50, 4);
      expect(zero!.yPercent).toBeLessThan(20);

      expect(three).toMatchObject({
        value: 3,
        label: "3",
        angleDeg: 90,
        isInner: false,
      });
      expect(three!.xPercent).toBeGreaterThan(80);
      expect(three!.yPercent).toBeCloseTo(50, 4);

      expect(twelve).toMatchObject({
        value: 12,
        label: "12",
        angleDeg: 0,
        isInner: true,
      });
      expect(twelve!.yPercent).toBeGreaterThan(zero!.yPercent);

      expect(fifteen).toMatchObject({
        value: 15,
        label: "15",
        angleDeg: 90,
        isInner: true,
      });
      expect(fifteen!.xPercent).toBeLessThan(three!.xPercent);

      expect(twentyThree).toMatchObject({
        value: 23,
        label: "23",
        angleDeg: 330,
        isInner: true,
      });
    });

    it("6-2. getClockMinuteItems が5分刻み（00, 05, ..., 55）の12項目を外周配置で返すこと", () => {
      const items = getClockMinuteItems();
      expect(items).toHaveLength(12);
      expect(items.map((i) => i.label)).toEqual([
        "00",
        "05",
        "10",
        "15",
        "20",
        "25",
        "30",
        "35",
        "40",
        "45",
        "50",
        "55",
      ]);
      expect(items.every((i) => !i.isInner)).toBe(true);
      expect(items[3]).toMatchObject({ value: 15, angleDeg: 90 });
      expect(items[6]).toMatchObject({ value: 30, angleDeg: 180 });
    });

    it("6-3. getClockHandGeometry が時モードおよび分モードの針角度・先端座標・5分刻み外フラグを正しく算出すること", () => {
      const outerHour = getClockHandGeometry("hour", 3, 15);
      expect(outerHour.angleDeg).toBe(90);
      expect(outerHour.isInner).toBe(false);
      expect(outerHour.isNonFiveMinute).toBe(false);
      expect(outerHour.tipXPercent).toBeGreaterThan(80);
      expect(outerHour.tipYPercent).toBeCloseTo(50, 4);

      const innerHour = getClockHandGeometry("hour", 15, 0);
      expect(innerHour.angleDeg).toBe(90);
      expect(innerHour.isInner).toBe(true);
      expect(innerHour.lengthPercent).toBeLessThan(outerHour.lengthPercent);

      const fiveMin = getClockHandGeometry("minute", 9, 30);
      expect(fiveMin.angleDeg).toBe(180);
      expect(fiveMin.isNonFiveMinute).toBe(false);
      expect(fiveMin.tipXPercent).toBeCloseTo(50, 4);

      const nonFiveMin = getClockHandGeometry("minute", 9, 37);
      expect(nonFiveMin.angleDeg).toBe(222);
      expect(nonFiveMin.isNonFiveMinute).toBe(true);
    });

    it("6-4. resolveClockValueFromPoint が角度と距離に応じて時（外周0..11 / 内周12..23）および1分単位の分（0..59）を判定すること", () => {
      const size = 200;
      // 上方向・外周 -> 0時
      expect(resolveClockValueFromPoint("hour", 100, 15, size)).toBe(0);
      // 上方向・内周 -> 12時
      expect(resolveClockValueFromPoint("hour", 100, 50, size)).toBe(12);
      // 右方向・外周 -> 3時
      expect(resolveClockValueFromPoint("hour", 185, 100, size)).toBe(3);
      // 右方向・内周 -> 15時
      expect(resolveClockValueFromPoint("hour", 150, 100, size)).toBe(15);
      // 下方向・内周 -> 18時
      expect(resolveClockValueFromPoint("hour", 100, 150, size)).toBe(18);
      // 左方向・外周 -> 9時
      expect(resolveClockValueFromPoint("hour", 15, 100, size)).toBe(9);

      // 分モード: 0分（上）、15分（右）、30分（下）、1分（6度右）
      expect(resolveClockValueFromPoint("minute", 100, 15, size)).toBe(0);
      expect(resolveClockValueFromPoint("minute", 185, 100, size)).toBe(15);
      expect(resolveClockValueFromPoint("minute", 100, 185, size)).toBe(30);
      const oneMinRad = (6 * Math.PI) / 180;
      expect(
        resolveClockValueFromPoint(
          "minute",
          100 + 80 * Math.sin(oneMinRad),
          100 - 80 * Math.cos(oneMinRad),
          size,
        ),
      ).toBe(1);
    });

    it("6-5. parseClockSegmentInput が全角・半角数字を検証し、範囲外・非数値に対して null を返すこと", () => {
      expect(parseClockSegmentInput("09", 23)).toBe(9);
      expect(parseClockSegmentInput("２３", 23)).toBe(23);
      expect(parseClockSegmentInput("59", 59)).toBe(59);
      expect(parseClockSegmentInput("24", 23)).toBeNull();
      expect(parseClockSegmentInput("60", 59)).toBeNull();
      expect(parseClockSegmentInput("", 23)).toBeNull();
      expect(parseClockSegmentInput("ab", 23)).toBeNull();
    });

    it("6-6. resolveDigitalSegmentInput が 2桁入力完了時のみ自動遷移フラグを true とし、1桁入力および削除操作時はバッファを保持して自動遷移しないこと", () => {
      // 1桁入力では「時3以上 / 分6以上」でも自動遷移せずバッファを保持すること
      expect(resolveDigitalSegmentInput("1", 23)).toEqual({
        value: 1,
        buffer: "1",
        shouldAdvance: false,
      });
      expect(resolveDigitalSegmentInput("9", 23)).toEqual({
        value: 9,
        buffer: "9",
        shouldAdvance: false,
      });
      expect(resolveDigitalSegmentInput("6", 59)).toEqual({
        value: 6,
        buffer: "6",
        shouldAdvance: false,
      });

      // 2桁入力完了時はバッファを確定（null）し自動遷移すること（範囲外はクランプ、全角数字許容）
      expect(resolveDigitalSegmentInput("03", 23)).toEqual({
        value: 3,
        buffer: null,
        shouldAdvance: true,
      });
      expect(resolveDigitalSegmentInput("１８", 23)).toEqual({
        value: 18,
        buffer: null,
        shouldAdvance: true,
      });
      expect(resolveDigitalSegmentInput("29", 23)).toEqual({
        value: 23,
        buffer: null,
        shouldAdvance: true,
      });
      expect(resolveDigitalSegmentInput("59", 59)).toEqual({
        value: 59,
        buffer: null,
        shouldAdvance: true,
      });
      expect(resolveDigitalSegmentInput("75", 59)).toEqual({
        value: 59,
        buffer: null,
        shouldAdvance: true,
      });

      // 削除操作中（isDeletion = true）は2桁・1桁に関わらず自動遷移しないこと
      expect(resolveDigitalSegmentInput("9", 23, true)).toEqual({
        value: 9,
        buffer: "9",
        shouldAdvance: false,
      });
      expect(resolveDigitalSegmentInput("12", 23, true)).toEqual({
        value: 12,
        buffer: "12",
        shouldAdvance: false,
      });

      // 空文字・非数字は null / 空バッファを返すこと
      expect(resolveDigitalSegmentInput("", 23)).toEqual({
        value: null,
        buffer: "",
        shouldAdvance: false,
      });
      expect(resolveDigitalSegmentInput("ab", 59)).toEqual({
        value: null,
        buffer: "",
        shouldAdvance: false,
      });
    });
  });
});
