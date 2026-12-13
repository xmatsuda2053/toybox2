import {
  ERAS,
  pad2,
  type ConversionPrecision,
  type CopyFormatGroup,
  type CopyFormatItem,
  type EraCode,
  type EraDefinition,
  type SkeletonFormatGroup,
  type WarekiConversionResult,
  type WarekiConversionValue,
} from "./wareki-era.utils";
import {
  buildCopyFormatGroups,
  buildParsedDayResult,
  buildParsedMonthResult,
  buildParsedYearResult,
  buildSeirekiDayResult,
  buildSeirekiMonthResult,
  buildSeirekiYearResult,
  buildSkeletonCopyFormatGroups,
} from "./wareki-result.utils";

export {
  ERAS,
  buildCopyFormatGroups,
  buildSkeletonCopyFormatGroups,
  type ConversionPrecision,
  type CopyFormatGroup,
  type CopyFormatItem,
  type EraCode,
  type EraDefinition,
  type SkeletonFormatGroup,
  type WarekiConversionResult,
  type WarekiConversionValue,
};

function normalizeWarekiInput(raw: string): string {
  const halfWidth = raw
    .trim()
    .replace(/[Ａ-Ｚａ-ｚ０-９．／－]/g, (ch) =>
      String.fromCharCode(ch.charCodeAt(0) - 0xfee0),
    )
    .replace(/\u3000/g, " ");

  return halfWidth
    .replace(/\s*[(\uff08]\s*[日月火水木金土](?:曜|曜日)?\s*[)\uff09]\s*$/, "")
    .trim();
}

function extractEraAndRemainder(
  normalized: string,
): { era: EraDefinition; remainder: string } | undefined {
  const match = normalized.match(
    /^(明治|大正|昭和|平成|令和|明|大|昭|平|令|[MTSHRmtshr])(.*)$/,
  );
  if (!match) {
    return undefined;
  }

  const token = match[1].toUpperCase();
  const era = ERAS.find(
    (e) => e.kanji === token || e.shortKanji === token || e.code === token,
  );
  if (!era) {
    return undefined;
  }
  return { era, remainder: match[2].trim() };
}

interface ParsedParts {
  eraYear: number;
  month?: number;
  day?: number;
}

function parseEraYearNumber(token: string): number | undefined {
  if (token === "元") {
    return 1;
  }
  const n = Number(token);
  return Number.isInteger(n) && n >= 1 ? n : undefined;
}

function parseCompactDigits(digits: string): ParsedParts | undefined {
  if (digits.length === 6) {
    return {
      eraYear: Number(digits.slice(0, 2)),
      month: Number(digits.slice(2, 4)),
      day: Number(digits.slice(4, 6)),
    };
  }
  if (digits.length === 5) {
    return {
      eraYear: Number(digits.slice(0, 1)),
      month: Number(digits.slice(1, 3)),
      day: Number(digits.slice(3, 5)),
    };
  }
  if (digits.length === 4) {
    const eraYear = Number(digits.slice(0, 2));
    const month = Number(digits.slice(2, 4));
    if (eraYear >= 1 && eraYear <= 64 && month >= 1 && month <= 12) {
      return { eraYear, month };
    }
  }
  return undefined;
}

function matchToParsedParts(
  match: RegExpMatchArray | null,
): ParsedParts | undefined {
  if (!match) {
    return undefined;
  }
  const eraYear = parseEraYearNumber(match[1]);
  if (!eraYear) {
    return undefined;
  }
  return {
    eraYear,
    month: match[2] ? Number(match[2]) : undefined,
    day: match[3] ? Number(match[3]) : undefined,
  };
}

function parseRemainder(remainder: string): ParsedParts | undefined {
  const cleaned = remainder.replace(/^\.\s*/, "");
  if (!cleaned) {
    return undefined;
  }

  const kanjiMatch = cleaned.match(
    /^(元|\d{1,2})\s*年(?:\s*(\d{1,2})\s*月(?:\s*(\d{1,2})\s*日?)?)?$/,
  );
  if (kanjiMatch) {
    return matchToParsedParts(kanjiMatch);
  }

  if (/^\d{4,6}$/.test(cleaned)) {
    const compact = parseCompactDigits(cleaned);
    return compact && compact.eraYear >= 1 ? compact : undefined;
  }

  return matchToParsedParts(
    cleaned.match(/^(元|\d{1,2})(?:[\s./-]+(\d{1,2})(?:[\s./-]+(\d{1,2}))?)?$/),
  );
}

/**
 * 和暦文字列を西暦および各種表現へ変換する
 */
export function parseWarekiInput(input: string): WarekiConversionResult {
  const normalized = normalizeWarekiInput(input);
  if (!normalized) {
    return { ok: false, error: "和暦を入力してください。" };
  }

  const extracted = extractEraAndRemainder(normalized);
  if (!extracted) {
    return {
      ok: false,
      error: "元号（明治〜令和 / M,T,S,H,R）から入力してください。",
    };
  }

  const parts = parseRemainder(extracted.remainder);
  if (!parts) {
    return {
      ok: false,
      error:
        "日付の形式を解釈できません（例: 令和8年11月27日 / R8.11.27 / R081127）。",
    };
  }

  const { era } = extracted;
  const year = era.startYear + parts.eraYear - 1;

  if (parts.month !== undefined && parts.day !== undefined) {
    return buildParsedDayResult(
      era,
      parts.eraYear,
      year,
      parts.month,
      parts.day,
    );
  }
  if (parts.month !== undefined) {
    return buildParsedMonthResult(era, parts.eraYear, year, parts.month);
  }

  return buildParsedYearResult(era, parts.eraYear, year);
}

/**
 * 西暦文字列（yyyy-MM-dd）を和暦へ変換する
 */
export function convertSeirekiToWareki(
  isoDate: string,
): WarekiConversionResult {
  const match = isoDate.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (!match) {
    return {
      ok: false,
      error: "西暦日付を yyyy-MM-dd 形式で指定してください。",
    };
  }

  return buildSeirekiDayResult(
    Number(match[1]),
    Number(match[2]),
    Number(match[3]),
  );
}

interface SeirekiParts {
  readonly year: number;
  readonly month?: number;
  readonly day?: number;
}

function extractSeirekiParts(normalized: string): SeirekiParts | undefined {
  const compact8 = normalized.match(/^(\d{4})(\d{2})(\d{2})$/);
  if (compact8) {
    return {
      year: Number(compact8[1]),
      month: Number(compact8[2]),
      day: Number(compact8[3]),
    };
  }

  const compact6 = normalized.match(/^(\d{4})(\d{2})$/);
  if (compact6) {
    return { year: Number(compact6[1]), month: Number(compact6[2]) };
  }

  const compact4 = normalized.match(/^(\d{4})$/);
  if (compact4) {
    return { year: Number(compact4[1]) };
  }

  const kanjiMatch = normalized.match(
    /^(\d{4})\s*年(?:\s*(\d{1,2})\s*月(?:\s*(\d{1,2})\s*日?)?)?$/,
  );
  if (kanjiMatch) {
    return {
      year: Number(kanjiMatch[1]),
      month: kanjiMatch[2] ? Number(kanjiMatch[2]) : undefined,
      day: kanjiMatch[3] ? Number(kanjiMatch[3]) : undefined,
    };
  }

  const sepMatch = normalized.match(
    /^(\d{4})[\s./-]+(\d{1,2})(?:[\s./-]+(\d{1,2}))?$/,
  );
  if (sepMatch) {
    return {
      year: Number(sepMatch[1]),
      month: Number(sepMatch[2]),
      day: sepMatch[3] ? Number(sepMatch[3]) : undefined,
    };
  }

  return undefined;
}

/**
 * 自由書式の西暦文字列（年月日 / 年月 / 年のみ）を和暦へ変換する
 */
export function parseSeirekiInput(input: string): WarekiConversionResult {
  const normalized = normalizeWarekiInput(input);
  if (!normalized) {
    return { ok: false, error: "西暦日付を入力してください。" };
  }

  const parts = extractSeirekiParts(normalized);
  if (!parts) {
    return {
      ok: false,
      error:
        "西暦日付の形式を解釈できません（例: 2026/11/29・2026年11月・2026）。",
    };
  }

  if (parts.month !== undefined && parts.day !== undefined) {
    return buildSeirekiDayResult(parts.year, parts.month, parts.day);
  }
  if (parts.month !== undefined) {
    return buildSeirekiMonthResult(parts.year, parts.month);
  }
  return buildSeirekiYearResult(parts.year);
}

/**
 * 選択テキストが西暦か和暦かを自動判別して相互変換する
 */
export function parseFlexibleDateInput(input: string): WarekiConversionResult {
  const trimmed = input.trim();
  const normalized = normalizeWarekiInput(trimmed);
  if (!normalized) {
    return { ok: false, error: "日付を入力してください。" };
  }

  const isWareki = extractEraAndRemainder(normalized) !== undefined;
  const result = isWareki
    ? parseWarekiInput(normalized)
    : parseSeirekiInput(normalized);

  if (result.ok) {
    return result;
  }

  return {
    ok: false,
    error: `「${trimmed}」は日付として解釈できませんでした（${result.error}）`,
  };
}

/**
 * 変換結果からワンクリックコピー用フォーマット一覧を生成する
 */
export function buildCopyFormats(
  value: WarekiConversionValue,
): CopyFormatItem[] {
  if (value.precision === "year" || value.month === undefined) {
    return [
      { label: "西暦", value: `${value.year}年` },
      { label: "和暦（日本語）", value: value.warekiFull },
      { label: "和暦（略記）", value: value.warekiShort },
    ];
  }

  const mm = pad2(value.month);
  const isDay = value.precision === "day" && value.day !== undefined;
  const dd = isDay ? pad2(value.day as number) : "";
  const wd = isDay && value.weekdayShort ? `(${value.weekdayShort})` : "";
  const items: CopyFormatItem[] = [
    {
      label: "西暦（スラッシュ）",
      value: isDay ? `${value.year}/${mm}/${dd}` : `${value.year}/${mm}`,
    },
    {
      label: "西暦（ハイフン）",
      value: isDay ? `${value.year}-${mm}-${dd}` : `${value.year}-${mm}`,
    },
    {
      label: "西暦（日本語）",
      value: isDay
        ? `${value.year}年${value.month}月${value.day}日${wd}`
        : `${value.year}年${value.month}月`,
    },
    { label: "和暦（日本語）", value: `${value.warekiFull}${wd}` },
    { label: "和暦（略記）", value: value.warekiShort },
  ];
  if (value.fiscalYearLabel) {
    items.push({ label: "年度", value: value.fiscalYearLabel });
  }
  return items;
}
