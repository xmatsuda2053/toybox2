export type EraCode = "M" | "T" | "S" | "H" | "R";
export type ConversionPrecision = "day" | "month" | "year";

export interface EraDefinition {
  readonly code: EraCode;
  readonly kanji: string;
  readonly shortKanji: string;
  readonly startYear: number;
  readonly startMonth: number;
  readonly startDay: number;
  readonly endYear?: number;
  readonly endMonth?: number;
  readonly endDay?: number;
}

export interface WarekiConversionValue {
  readonly precision: ConversionPrecision;
  readonly year: number;
  readonly month?: number;
  readonly day?: number;
  readonly isoDate?: string;
  readonly eraCode: EraCode;
  readonly eraKanji: string;
  readonly eraYear: number;
  readonly warekiFull: string;
  readonly warekiShort: string;
  readonly weekdayShort?: string;
  readonly fiscalYearLabel?: string;
  readonly warning?: string;
  readonly note?: string;
}

export type WarekiConversionResult =
  | { readonly ok: true; readonly value: WarekiConversionValue }
  | { readonly ok: false; readonly error: string };

export interface CopyFormatItem {
  readonly label: string;
  readonly value: string;
}

export interface CopyFormatGroup {
  readonly id: "seireki" | "wareki";
  readonly title: string;
  readonly items: CopyFormatItem[];
}

export interface SkeletonFormatGroup {
  readonly id: "seireki" | "wareki";
  readonly title: string;
  readonly labels: readonly string[];
}

export const ERAS: readonly EraDefinition[] = [
  {
    code: "M",
    kanji: "明治",
    shortKanji: "明",
    startYear: 1868,
    startMonth: 9,
    startDay: 8,
    endYear: 1912,
    endMonth: 7,
    endDay: 29,
  },
  {
    code: "T",
    kanji: "大正",
    shortKanji: "大",
    startYear: 1912,
    startMonth: 7,
    startDay: 30,
    endYear: 1926,
    endMonth: 12,
    endDay: 24,
  },
  {
    code: "S",
    kanji: "昭和",
    shortKanji: "昭",
    startYear: 1926,
    startMonth: 12,
    startDay: 25,
    endYear: 1989,
    endMonth: 1,
    endDay: 7,
  },
  {
    code: "H",
    kanji: "平成",
    shortKanji: "平",
    startYear: 1989,
    startMonth: 1,
    startDay: 8,
    endYear: 2019,
    endMonth: 4,
    endDay: 30,
  },
  {
    code: "R",
    kanji: "令和",
    shortKanji: "令",
    startYear: 2019,
    startMonth: 5,
    startDay: 1,
  },
] as const;

export const TRANSITION_YEAR_NOTES: Readonly<Record<number, string>> = {
  1912: "1912年は改元年です（〜7/29: 明治45年 / 7/30〜: 大正元年）",
  1926: "1926年は改元年です（〜12/24: 大正15年 / 12/25〜: 昭和元年）",
  1989: "1989年は改元年です（〜1/7: 昭和64年 / 1/8〜: 平成元年）",
  2019: "2019年は改元年です（〜4/30: 平成31年 / 5/1〜: 令和元年）",
};

export const TRANSITION_MONTH_NOTES: Readonly<Record<string, string>> = {
  "1912-07":
    "1912年7月は月途中で改元があります（〜7/29: 明治45年7月 / 7/30〜: 大正元年7月）",
  "1926-12":
    "1926年12月は月途中で改元があります（〜12/24: 大正15年12月 / 12/25〜: 昭和元年12月）",
  "1989-01":
    "1989年1月は月途中で改元があります（〜1/7: 昭和64年1月 / 1/8〜: 平成元年1月）",
};

export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function toYmdNum(y: number, m: number, d: number): number {
  return y * 10000 + m * 100 + d;
}

export function toYmNum(y: number, m: number): number {
  return y * 100 + m;
}

export function formatEraYearKanji(eraYear: number): string {
  return eraYear === 1 ? "元" : String(eraYear);
}

export function isValidCalendarDate(
  year: number,
  month: number,
  day: number,
): boolean {
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }
  const dt = new Date(year, month - 1, day);
  return (
    dt.getFullYear() === year &&
    dt.getMonth() === month - 1 &&
    dt.getDate() === day
  );
}

export function findEraByYmd(
  year: number,
  month: number,
  day: number,
): EraDefinition | undefined {
  const target = toYmdNum(year, month, day);
  for (let i = ERAS.length - 1; i >= 0; i--) {
    const era = ERAS[i];
    if (target >= toYmdNum(era.startYear, era.startMonth, era.startDay)) {
      return era;
    }
  }
  return undefined;
}

export function findEraByYm(
  year: number,
  month: number,
): EraDefinition | undefined {
  const target = toYmNum(year, month);
  for (let i = ERAS.length - 1; i >= 0; i--) {
    const era = ERAS[i];
    if (target >= toYmNum(era.startYear, era.startMonth)) {
      return era;
    }
  }
  return undefined;
}

export function findEraByYear(year: number): EraDefinition | undefined {
  for (let i = ERAS.length - 1; i >= 0; i--) {
    if (year >= ERAS[i].startYear) {
      return ERAS[i];
    }
  }
  return undefined;
}

export function getShortEraKanji(eraCode: EraCode): string {
  return ERAS.find((e) => e.code === eraCode)?.shortKanji ?? "";
}

export function buildFiscalYearParts(
  year: number,
  month: number,
): { seireki: string; wareki?: string } {
  const fy = month < 4 ? year - 1 : year;
  const eraForFy = findEraByYmd(fy, 5, 1) ?? findEraByYear(fy);
  if (!eraForFy) {
    return { seireki: `${fy}年度` };
  }
  const fyEraYear = fy - eraForFy.startYear + 1;
  return {
    seireki: `${fy}年度`,
    wareki: `${eraForFy.kanji}${formatEraYearKanji(fyEraYear)}年度`,
  };
}

export function buildFiscalYearLabel(year: number, month: number): string {
  const parts = buildFiscalYearParts(year, month);
  return parts.wareki ? `${parts.seireki}（${parts.wareki}）` : parts.seireki;
}

export function formatWarekiLabel(
  era: EraDefinition,
  eraYear: number,
  month?: number,
  day?: number,
): { full: string; short: string } {
  const yearKanji = formatEraYearKanji(eraYear);
  if (month !== undefined && day !== undefined) {
    return {
      full: `${era.kanji}${yearKanji}年${month}月${day}日`,
      short: `${era.code}${eraYear}.${month}.${day}`,
    };
  }
  if (month !== undefined) {
    return {
      full: `${era.kanji}${yearKanji}年${month}月`,
      short: `${era.code}${eraYear}.${month}`,
    };
  }
  return {
    full: `${era.kanji}${yearKanji}年`,
    short: `${era.code}${eraYear}`,
  };
}
