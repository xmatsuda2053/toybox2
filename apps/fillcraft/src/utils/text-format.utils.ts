import {
  BULLET_CONTINUATION_FULLWIDTH_SPACE,
  BULLET_CONTINUATION_SPACES,
  DEFAULT_BULLET_PREFIX,
} from "../constants/template.constants";
import type {
  TextCaseMode,
  TextParameterDefinition,
} from "../types/domain/template.type";

const KANA_VOICED_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ["ガ", "ｶﾞ"],
  ["ギ", "ｷﾞ"],
  ["グ", "ｸﾞ"],
  ["ゲ", "ｹﾞ"],
  ["ゴ", "ｺﾞ"],
  ["ザ", "ｻﾞ"],
  ["ジ", "ｼﾞ"],
  ["ズ", "ｽﾞ"],
  ["ゼ", "ｾﾞ"],
  ["ゾ", "ｿﾞ"],
  ["ダ", "ﾀﾞ"],
  ["ヂ", "ﾁﾞ"],
  ["ヅ", "ﾂﾞ"],
  ["デ", "ﾃﾞ"],
  ["ド", "ﾄﾞ"],
  ["バ", "ﾊﾞ"],
  ["ビ", "ﾋﾞ"],
  ["ブ", "ﾌﾞ"],
  ["ベ", "ﾍﾞ"],
  ["ボ", "ﾎﾞ"],
  ["パ", "ﾊﾟ"],
  ["ピ", "ﾋﾟ"],
  ["プ", "ﾌﾟ"],
  ["ペ", "ﾍﾟ"],
  ["ポ", "ﾎﾟ"],
  ["ヴ", "ｳﾞ"],
  ["ヷ", "ﾜﾞ"],
  ["ヺ", "ｦﾞ"],
];

const KANA_SINGLE_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ["。", "｡"],
  ["「", "｢"],
  ["」", "｣"],
  ["、", "､"],
  ["・", "･"],
  ["ヲ", "ｦ"],
  ["ァ", "ｧ"],
  ["ィ", "ｨ"],
  ["ゥ", "ｩ"],
  ["ェ", "ｪ"],
  ["ォ", "ｫ"],
  ["ャ", "ｬ"],
  ["ュ", "ｭ"],
  ["ョ", "ｮ"],
  ["ッ", "ｯ"],
  ["ー", "ｰ"],
  ["ア", "ｱ"],
  ["イ", "ｲ"],
  ["ウ", "ｳ"],
  ["エ", "ｴ"],
  ["オ", "ｵ"],
  ["カ", "ｶ"],
  ["キ", "ｷ"],
  ["ク", "ｸ"],
  ["ケ", "ｹ"],
  ["コ", "ｺ"],
  ["サ", "ｻ"],
  ["シ", "ｼ"],
  ["ス", "ｽ"],
  ["セ", "ｾ"],
  ["ソ", "ｿ"],
  ["タ", "ﾀ"],
  ["チ", "ﾁ"],
  ["ツ", "ﾂ"],
  ["テ", "ﾃ"],
  ["ト", "ﾄ"],
  ["ナ", "ﾅ"],
  ["ニ", "ﾆ"],
  ["ヌ", "ﾇ"],
  ["ネ", "ﾈ"],
  ["ノ", "ﾉ"],
  ["ハ", "ﾊ"],
  ["ヒ", "ﾋ"],
  ["フ", "ﾌ"],
  ["ヘ", "ﾍ"],
  ["ホ", "ﾎ"],
  ["マ", "ﾏ"],
  ["ミ", "ﾐ"],
  ["ム", "ﾑ"],
  ["メ", "ﾒ"],
  ["モ", "ﾓ"],
  ["ヤ", "ﾔ"],
  ["ユ", "ﾕ"],
  ["ヨ", "ﾖ"],
  ["ラ", "ﾗ"],
  ["リ", "ﾘ"],
  ["ル", "ﾙ"],
  ["レ", "ﾚ"],
  ["ロ", "ﾛ"],
  ["ワ", "ﾜ"],
  ["ン", "ﾝ"],
  ["゛", "ﾞ"],
  ["゜", "ﾟ"],
];

const FULL_TO_HALF_KANA = new Map<string, string>([
  ...KANA_VOICED_PAIRS,
  ...KANA_SINGLE_PAIRS,
]);

const HALF_VOICED_TO_FULL = new Map<string, string>(
  KANA_VOICED_PAIRS.map(([full, half]) => [half, full]),
);

const HALF_SINGLE_TO_FULL = new Map<string, string>(
  KANA_SINGLE_PAIRS.map(([full, half]) => [half, full]),
);

function splitTextClusters(text: string): string[] {
  const chars = Array.from(text);
  const clusters: string[] = [];
  for (let i = 0; i < chars.length; i += 1) {
    const curr = chars[i] ?? "";
    const next = chars[i + 1] ?? "";
    const combined = `${curr}${next}`;
    if (next && HALF_VOICED_TO_FULL.has(combined)) {
      clusters.push(combined);
      i += 1;
      continue;
    }
    clusters.push(curr);
  }
  return clusters;
}

function convertCharToFullWidth(ch: string): string {
  if (ch === " ") return "　";
  if (ch === "\u00A5") return "\uFFE5";
  const code = ch.charCodeAt(0);
  if (code >= 0x21 && code <= 0x7e) {
    return String.fromCharCode(code + 0xfee0);
  }
  return HALF_SINGLE_TO_FULL.get(ch) ?? ch;
}

function convertCharToHalfWidth(ch: string): string {
  if (ch === "　") return " ";
  if (ch === "\uFFE5") return "\u00A5";
  const code = ch.charCodeAt(0);
  if (code >= 0xff01 && code <= 0xff5e) {
    return String.fromCharCode(code - 0xfee0);
  }
  return FULL_TO_HALF_KANA.get(ch) ?? ch;
}

/**
 * 英数字・記号・スペース・カタカナ（濁点・半濁点結合含む）をすべて全角へ変換する
 */
export function convertToFullWidth(text: string): string {
  return splitTextClusters(text)
    .map(
      (cluster) =>
        HALF_VOICED_TO_FULL.get(cluster) ?? convertCharToFullWidth(cluster),
    )
    .join("");
}

/**
 * 英数字・記号・スペース・カタカナ（濁点・半濁点分離含む）をすべて半角へ変換する
 */
export function convertToHalfWidth(text: string): string {
  return Array.from(text).map(convertCharToHalfWidth).join("");
}

function applyTextCaseMode(text: string, mode: TextCaseMode): string {
  if (mode === "fullwidth") return convertToFullWidth(text);
  if (mode === "halfwidth") return convertToHalfWidth(text);
  return text;
}

/**
 * 文字列内の数値部分（整数部）を3桁カンマ区切りに変換する（小数部は区切らない）
 */
export function formatNumberCommasInText(text: string): string {
  return text.replace(/\d+(?:\.\d+)?/g, (token) => {
    const dotIndex = token.indexOf(".");
    if (dotIndex === -1) {
      return token.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    }
    const intPart = token.slice(0, dotIndex);
    const decPart = token.slice(dotIndex);
    return `${intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}${decPart}`;
  });
}

function isPositiveInt(value: number | undefined): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

function buildLeadingSpacePrefix(length: number, mode: TextCaseMode): string {
  if (mode === "fullwidth") {
    return `${"　".repeat(Math.floor(length / 2))}${" ".repeat(length % 2)}`;
  }
  return " ".repeat(length);
}

function resolveLinePrefixes(
  hasBullet: boolean,
  leadingSpace: string,
  mode: TextCaseMode,
): { firstPrefix: string; contPrefix: string } {
  if (!hasBullet) {
    return { firstPrefix: leadingSpace, contPrefix: leadingSpace };
  }
  const bulletCont =
    mode === "fullwidth"
      ? BULLET_CONTINUATION_FULLWIDTH_SPACE
      : BULLET_CONTINUATION_SPACES;
  return {
    firstPrefix: `${leadingSpace}${DEFAULT_BULLET_PREFIX}`,
    contPrefix: `${leadingSpace}${bulletCont}`,
  };
}

function wrapLineWithPrefixes(
  body: string,
  firstPrefix: string,
  contPrefix: string,
  maxLineLength: number,
  mode: TextCaseMode,
): string[] {
  const clusters = splitTextClusters(body);
  if (clusters.length === 0) {
    return [firstPrefix];
  }
  const firstTake = Math.max(1, maxLineLength - Array.from(firstPrefix).length);
  const firstBody = applyTextCaseMode(
    clusters.slice(0, firstTake).join(""),
    mode,
  );
  const lines: string[] = [`${firstPrefix}${firstBody}`];
  const contTake = Math.max(1, maxLineLength - Array.from(contPrefix).length);

  for (let offset = firstTake; offset < clusters.length; offset += contTake) {
    const sliceText = clusters.slice(offset, offset + contTake).join("");
    lines.push(`${contPrefix}${applyTextCaseMode(sliceText, mode)}`);
  }
  return lines;
}

function formatSingleLineLayout(
  line: string,
  param: TextParameterDefinition,
): string[] {
  if (line.trim() === "") {
    return [line];
  }
  const mode = param.textCaseMode ?? "default";
  const hasBullet = param.multiline && param.bulleted;
  const body =
    hasBullet && line.startsWith(DEFAULT_BULLET_PREFIX)
      ? line.slice(DEFAULT_BULLET_PREFIX.length)
      : line;
  const leadingSpace =
    param.leadingSpaceEnabled && isPositiveInt(param.leadingSpaceLength)
      ? buildLeadingSpacePrefix(param.leadingSpaceLength, mode)
      : "";
  const { firstPrefix, contPrefix } = resolveLinePrefixes(
    hasBullet,
    leadingSpace,
    mode,
  );

  if (!param.autoWrapEnabled || !isPositiveInt(param.autoWrapLength)) {
    return [`${firstPrefix}${applyTextCaseMode(body, mode)}`];
  }
  return wrapLineWithPrefixes(
    body,
    firstPrefix,
    contPrefix,
    param.autoWrapLength,
    mode,
  );
}

/**
 * 文字列パラメータ定義の編集オプションをすべて適用した出力文字列を生成する
 * 適用順: カンマ区切り → 先頭空白（＋箇条書き） → 指定文字数で自動改行 → 全角/半角変換
 */
export function formatTextParameterValue(
  rawValue: string,
  param: TextParameterDefinition,
): string {
  if (!rawValue) return "";

  const commaResolved = param.commaSeparated
    ? formatNumberCommasInText(rawValue)
    : rawValue;

  return commaResolved
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .flatMap((line) => formatSingleLineLayout(line, param))
    .join("\n");
}
