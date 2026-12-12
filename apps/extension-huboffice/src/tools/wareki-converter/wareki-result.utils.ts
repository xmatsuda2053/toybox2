import { getJapaneseWeekday } from "@shared/utils";
import {
  TRANSITION_MONTH_NOTES,
  TRANSITION_YEAR_NOTES,
  buildFiscalYearLabel,
  buildFiscalYearParts,
  findEraByYear,
  findEraByYm,
  findEraByYmd,
  formatWarekiLabel,
  getShortEraKanji,
  isValidCalendarDate,
  pad2,
  toYmNum,
  toYmdNum,
  type CopyFormatGroup,
  type CopyFormatItem,
  type EraDefinition,
  type WarekiConversionResult,
  type WarekiConversionValue,
} from "./wareki-era.utils";

function formatActualLabel(
  actual: EraDefinition | undefined,
  year: number,
  month?: number,
  day?: number,
): string | null {
  if (!actual) return null;
  return formatWarekiLabel(actual, year - actual.startYear + 1, month, day)
    .full;
}

function evaluateDayBoundaryWarning(
  era: EraDefinition,
  year: number,
  month: number,
  day: number,
): string | undefined {
  const current = toYmdNum(year, month, day);
  const start = toYmdNum(era.startYear, era.startMonth, era.startDay);
  const end =
    era.endYear !== undefined &&
    era.endMonth !== undefined &&
    era.endDay !== undefined
      ? toYmdNum(era.endYear, era.endMonth, era.endDay)
      : undefined;

  if (current < start) {
    const label = formatActualLabel(
      findEraByYmd(year, month, day),
      year,
      month,
      day,
    );
    return label
      ? `改元前の日付です（正しくは${label}）`
      : "明治以前の日付です";
  }

  if (end !== undefined && current > end) {
    const label = formatActualLabel(
      findEraByYmd(year, month, day),
      year,
      month,
      day,
    );
    return label ? `改元後の日付です（正しくは${label}）` : "改元後の日付です";
  }

  return undefined;
}

function evaluateMonthBoundaryInfo(
  era: EraDefinition,
  year: number,
  month: number,
): { warning?: string; note?: string } {
  const current = toYmNum(year, month);
  const start = toYmNum(era.startYear, era.startMonth);
  const end =
    era.endYear !== undefined && era.endMonth !== undefined
      ? toYmNum(era.endYear, era.endMonth)
      : undefined;

  if (current < start || (end !== undefined && current > end)) {
    const direction = current < start ? "改元前の月です" : "改元後の月です";
    const label =
      formatActualLabel(findEraByYm(year, month), year, month) ??
      `${year}年${month}月`;
    return { warning: `${direction}（正しくは${label}）` };
  }

  return { note: TRANSITION_MONTH_NOTES[`${year}-${pad2(month)}`] };
}

function evaluateYearBoundaryInfo(
  era: EraDefinition,
  year: number,
): { warning?: string; note?: string } {
  if (era.endYear !== undefined && year > era.endYear) {
    const label = formatActualLabel(findEraByYear(year), year) ?? `${year}年`;
    return { warning: `改元後の年です（正しくは${label}）` };
  }

  return { note: TRANSITION_YEAR_NOTES[year] };
}

export function createDayConversionValue(
  era: EraDefinition,
  eraYear: number,
  year: number,
  month: number,
  day: number,
  warning?: string,
): WarekiConversionValue {
  const labels = formatWarekiLabel(era, eraYear, month, day);
  const dateObj = new Date(year, month - 1, day);
  return {
    precision: "day",
    year,
    month,
    day,
    isoDate: `${year}-${pad2(month)}-${pad2(day)}`,
    eraCode: era.code,
    eraKanji: era.kanji,
    eraYear,
    warekiFull: labels.full,
    warekiShort: labels.short,
    weekdayShort: getJapaneseWeekday(dateObj, "short"),
    fiscalYearLabel: buildFiscalYearLabel(year, month),
    ...(warning !== undefined ? { warning } : {}),
  };
}

export function buildParsedDayResult(
  era: EraDefinition,
  eraYear: number,
  year: number,
  month: number,
  day: number,
): WarekiConversionResult {
  if (!isValidCalendarDate(year, month, day)) {
    return { ok: false, error: "存在しない日付です。" };
  }
  return {
    ok: true,
    value: createDayConversionValue(
      era,
      eraYear,
      year,
      month,
      day,
      evaluateDayBoundaryWarning(era, year, month, day),
    ),
  };
}

export function buildParsedMonthResult(
  era: EraDefinition,
  eraYear: number,
  year: number,
  month: number,
): WarekiConversionResult {
  if (month < 1 || month > 12) {
    return { ok: false, error: "月は 1〜12 の範囲で入力してください。" };
  }
  const labels = formatWarekiLabel(era, eraYear, month);
  const boundary = evaluateMonthBoundaryInfo(era, year, month);
  return {
    ok: true,
    value: {
      precision: "month",
      year,
      month,
      eraCode: era.code,
      eraKanji: era.kanji,
      eraYear,
      warekiFull: labels.full,
      warekiShort: labels.short,
      fiscalYearLabel: buildFiscalYearLabel(year, month),
      warning: boundary.warning,
      note: boundary.note,
    },
  };
}

export function buildParsedYearResult(
  era: EraDefinition,
  eraYear: number,
  year: number,
): WarekiConversionResult {
  const labels = formatWarekiLabel(era, eraYear);
  const boundary = evaluateYearBoundaryInfo(era, year);
  return {
    ok: true,
    value: {
      precision: "year",
      year,
      eraCode: era.code,
      eraKanji: era.kanji,
      eraYear,
      warekiFull: labels.full,
      warekiShort: labels.short,
      warning: boundary.warning,
      note: boundary.note,
    },
  };
}

export function buildSeirekiDayResult(
  year: number,
  month: number,
  day: number,
): WarekiConversionResult {
  if (!isValidCalendarDate(year, month, day)) {
    return { ok: false, error: "存在しない日付です。" };
  }
  const era = findEraByYmd(year, month, day);
  if (!era) {
    return {
      ok: false,
      error: "明治（1868年9月8日）以降の日付を指定してください。",
    };
  }
  return {
    ok: true,
    value: createDayConversionValue(
      era,
      year - era.startYear + 1,
      year,
      month,
      day,
    ),
  };
}

export function buildSeirekiMonthResult(
  year: number,
  month: number,
): WarekiConversionResult {
  if (month < 1 || month > 12) {
    return { ok: false, error: "月は 1〜12 の範囲で入力してください。" };
  }
  const era = findEraByYm(year, month);
  if (!era) {
    return {
      ok: false,
      error: "明治（1868年9月）以降の年月を指定してください。",
    };
  }
  return buildParsedMonthResult(era, year - era.startYear + 1, year, month);
}

export function buildSeirekiYearResult(year: number): WarekiConversionResult {
  const era = findEraByYear(year);
  if (!era) {
    return {
      ok: false,
      error: "明治（1868年）以降の年を指定してください。",
    };
  }
  return buildParsedYearResult(era, year - era.startYear + 1, year);
}

function buildYearCopyGroups(value: WarekiConversionValue): CopyFormatGroup[] {
  const yy = pad2(value.eraYear);
  const shortKanji = getShortEraKanji(value.eraCode);

  return [
    {
      id: "seireki",
      title: "西暦",
      items: [
        { label: "日本語", value: `${value.year}年` },
        { label: "数値", value: `${value.year}` },
      ],
    },
    {
      id: "wareki",
      title: "和暦",
      items: [
        { label: "日本語", value: value.warekiFull },
        { label: "日本語（0埋め）", value: `${value.eraKanji}${yy}年` },
        { label: "英字略記", value: value.warekiShort },
        { label: "英字（0埋め）", value: `${value.eraCode}${yy}` },
        { label: "漢字1文字略記", value: `${shortKanji}${value.eraYear}年` },
      ],
    },
  ];
}

function buildMonthSeirekiItems(
  value: WarekiConversionValue,
  month: number,
  mm: string,
  fiscalSeireki: string,
): CopyFormatItem[] {
  return [
    { label: "スラッシュ（0埋め）", value: `${value.year}/${mm}` },
    { label: "スラッシュ（0なし）", value: `${value.year}/${month}` },
    { label: "ハイフン", value: `${value.year}-${mm}` },
    { label: "ドット", value: `${value.year}.${mm}` },
    { label: "6桁数値", value: `${value.year}${mm}` },
    { label: "日本語", value: `${value.year}年${month}月` },
    { label: "年度", value: fiscalSeireki },
  ];
}

function buildMonthWarekiItems(
  value: WarekiConversionValue,
  month: number,
  mm: string,
  fiscalWareki?: string,
): CopyFormatItem[] {
  const yy = pad2(value.eraYear);
  const shortKanji = getShortEraKanji(value.eraCode);
  const items: CopyFormatItem[] = [
    { label: "日本語", value: value.warekiFull },
    { label: "日本語（0埋め）", value: `${value.eraKanji}${yy}年${mm}月` },
    { label: "英字略記（ドット）", value: value.warekiShort },
    { label: "英字（スラッシュ）", value: `${value.eraCode}${yy}/${mm}` },
    { label: "英字4桁", value: `${value.eraCode}${yy}${mm}` },
    { label: "漢字1文字略記", value: `${shortKanji}${value.eraYear}.${month}` },
  ];
  if (fiscalWareki) {
    items.push({ label: "年度", value: fiscalWareki });
  }
  return items;
}

function buildMonthCopyGroups(value: WarekiConversionValue): CopyFormatGroup[] {
  const month = value.month ?? 1;
  const mm = pad2(month);
  const fy = buildFiscalYearParts(value.year, month);

  return [
    {
      id: "seireki",
      title: "西暦",
      items: buildMonthSeirekiItems(value, month, mm, fy.seireki),
    },
    {
      id: "wareki",
      title: "和暦",
      items: buildMonthWarekiItems(value, month, mm, fy.wareki),
    },
  ];
}

function buildDaySeirekiItems(
  value: WarekiConversionValue,
  month: number,
  day: number,
  fiscalSeireki: string,
): CopyFormatItem[] {
  const mm = pad2(month);
  const dd = pad2(day);
  const wd = value.weekdayShort ? `(${value.weekdayShort})` : "";
  return [
    { label: "スラッシュ（0埋め）", value: `${value.year}/${mm}/${dd}` },
    { label: "スラッシュ（0なし）", value: `${value.year}/${month}/${day}` },
    { label: "ハイフン（ISO）", value: `${value.year}-${mm}-${dd}` },
    { label: "ドット", value: `${value.year}.${mm}.${dd}` },
    { label: "8桁数値", value: `${value.year}${mm}${dd}` },
    {
      label: "日本語（曜日あり）",
      value: `${value.year}年${month}月${day}日${wd}`,
    },
    { label: "日本語（曜日なし）", value: `${value.year}年${month}月${day}日` },
    { label: "年度", value: fiscalSeireki },
  ];
}

function buildDayWarekiItems(
  value: WarekiConversionValue,
  month: number,
  day: number,
  fiscalWareki?: string,
): CopyFormatItem[] {
  const mm = pad2(month);
  const dd = pad2(day);
  const yy = pad2(value.eraYear);
  const wd = value.weekdayShort ? `(${value.weekdayShort})` : "";
  const shortKanji = getShortEraKanji(value.eraCode);
  const items: CopyFormatItem[] = [
    { label: "日本語（曜日あり）", value: `${value.warekiFull}${wd}` },
    { label: "日本語（曜日なし）", value: value.warekiFull },
    {
      label: "日本語（0埋め）",
      value: `${value.eraKanji}${yy}年${mm}月${dd}日`,
    },
    { label: "英字略記（ドット）", value: value.warekiShort },
    { label: "英字（スラッシュ）", value: `${value.eraCode}${yy}/${mm}/${dd}` },
    { label: "英字（ハイフン）", value: `${value.eraCode}${yy}-${mm}-${dd}` },
    { label: "英字6桁", value: `${value.eraCode}${yy}${mm}${dd}` },
    {
      label: "漢字1文字略記",
      value: `${shortKanji}${value.eraYear}.${month}.${day}`,
    },
  ];
  if (fiscalWareki) {
    items.push({ label: "年度", value: fiscalWareki });
  }
  return items;
}

function buildDayCopyGroups(value: WarekiConversionValue): CopyFormatGroup[] {
  const month = value.month ?? 1;
  const day = value.day ?? 1;
  const fy = buildFiscalYearParts(value.year, month);

  return [
    {
      id: "seireki",
      title: "西暦",
      items: buildDaySeirekiItems(value, month, day, fy.seireki),
    },
    {
      id: "wareki",
      title: "和暦",
      items: buildDayWarekiItems(value, month, day, fy.wareki),
    },
  ];
}

/**
 * 変換結果から西暦・和暦グループ別の1クリックコピー用フォーマット一覧を生成する
 */
export function buildCopyFormatGroups(
  value: WarekiConversionValue,
): CopyFormatGroup[] {
  if (value.precision === "year" || value.month === undefined) {
    return buildYearCopyGroups(value);
  }
  if (value.precision === "month" || value.day === undefined) {
    return buildMonthCopyGroups(value);
  }
  return buildDayCopyGroups(value);
}
