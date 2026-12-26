import type {
  GuideScenario,
  UrlMatchType,
  UrlRule,
} from "../models/guide.model";

function normalizeUrlParts(rawUrl: string, rule: UrlRule): string {
  try {
    const parsed = new URL(rawUrl);
    if (rule.ignoreQuery) {
      parsed.search = "";
    }
    if (rule.ignoreHash) {
      parsed.hash = "";
    }
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function matchWildcard(target: string, pattern: string): boolean {
  const escaped = pattern.split("*").map(escapeRegExp).join(".*");
  return new RegExp(`^${escaped}$`).test(target);
}

function matchRegex(target: string, pattern: string): boolean {
  try {
    return new RegExp(pattern).test(target);
  } catch {
    return false;
  }
}

const MATCHERS: Record<
  UrlMatchType,
  (target: string, pattern: string) => boolean
> = {
  exact: (target, pattern) => target === pattern,
  prefix: (target, pattern) => target.startsWith(pattern),
  wildcard: matchWildcard,
  regex: matchRegex,
};

/**
 * 現在の URL が指定された UrlRule に一致するか判定する
 */
export function matchesUrlRule(currentUrl: string, rule: UrlRule): boolean {
  if (!rule.pattern) {
    return false;
  }

  const target = normalizeUrlParts(currentUrl, rule);
  const pattern =
    rule.type === "exact" || rule.type === "prefix"
      ? normalizeUrlParts(rule.pattern, rule)
      : rule.pattern;

  const matcher = MATCHERS[rule.type];
  return matcher(target, pattern);
}

/**
 * 指定 URL に一致するシナリオ一覧を抽出する
 */
export function findMatchingScenarios(
  currentUrl: string,
  scenarios: readonly GuideScenario[],
  includeDisabled = false,
): GuideScenario[] {
  return scenarios.filter(
    (scenario) =>
      (includeDisabled || scenario.enabled) &&
      matchesUrlRule(currentUrl, scenario.urlRule),
  );
}

/**
 * URL から chrome.permissions 用のオリジンパターン（scheme://host/*）を抽出する
 */
export function extractOriginPattern(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return `${parsed.origin}/*`;
  } catch {
    return null;
  }
}

/**
 * 指定 URL がブロック対象オリジンパターン一覧に一致するか判定する
 */
export function isOriginBlocked(
  url: string,
  blockedOrigins: readonly string[],
): boolean {
  const originPattern = extractOriginPattern(url);
  if (!originPattern) {
    return false;
  }
  return blockedOrigins.some(
    (blocked) =>
      blocked === originPattern ||
      matchesUrlRule(url, { type: "wildcard", pattern: blocked }),
  );
}
