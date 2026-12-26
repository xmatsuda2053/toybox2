import type { AnchorSelector } from "../models/guide.model";

export interface ElementSnapshotLike {
  readonly tagName: string;
  readonly id?: string;
  readonly attributes?: Readonly<Record<string, string>>;
  readonly nthPath?: string;
  readonly textContent?: string;
}

export interface QueryRootLike<T> {
  querySelector: (selector: string) => T | null;
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const RADIX_REACT_ID_PATTERN = /:r[0-9a-z]+:/i;
const LONG_DIGITS_PATTERN = /\d{6,}/;

function escapeCssIdent(value: string): string {
  return value.replace(/([^\w-])/g, "\\$1");
}

function escapeAttrValue(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

function normalizeHint(text: string | undefined): string | undefined {
  if (!text) {
    return undefined;
  }
  const trimmed = text.replace(/\s+/g, " ").trim();
  return trimmed.length > 0 ? trimmed.slice(0, 60) : undefined;
}

function collectAttributeCandidates(
  tag: string,
  attrs: Readonly<Record<string, string>>,
): string[] {
  const candidates: string[] = [];
  const testId = attrs["data-testid"];
  if (testId) {
    candidates.push(`[data-testid="${escapeAttrValue(testId)}"]`);
  }
  const name = attrs["name"];
  if (name) {
    candidates.push(`${tag}[name="${escapeAttrValue(name)}"]`);
  }
  const ariaLabel = attrs["aria-label"];
  if (ariaLabel) {
    candidates.push(`${tag}[aria-label="${escapeAttrValue(ariaLabel)}"]`);
  }
  return candidates;
}

/**
 * フレームワーク自動生成やタイムスタンプ等に由来する不安定な動的 ID か判定する
 */
export function isLikelyDynamicId(id: string): boolean {
  const trimmed = id.trim();
  if (!trimmed) {
    return true;
  }
  return (
    UUID_PATTERN.test(trimmed) ||
    RADIX_REACT_ID_PATTERN.test(trimmed) ||
    LONG_DIGITS_PATTERN.test(trimmed)
  );
}

/**
 * 要素スナップショットから優先度付きの primary / fallbacks アンカー候補を生成する
 */
export function buildSelectorCandidates(
  snapshot: ElementSnapshotLike,
): AnchorSelector {
  const tag = snapshot.tagName.toLowerCase();
  const candidates: string[] = [];

  if (snapshot.id && !isLikelyDynamicId(snapshot.id)) {
    candidates.push(`#${escapeCssIdent(snapshot.id)}`);
  }

  if (snapshot.attributes) {
    candidates.push(...collectAttributeCandidates(tag, snapshot.attributes));
  }

  if (snapshot.nthPath) {
    candidates.push(snapshot.nthPath);
  }

  const unique = Array.from(new Set(candidates)).filter((c) => c.length > 0);
  const primary = unique[0] ?? tag;
  const fallbacks = unique.slice(1);

  return {
    primary,
    fallbacks,
    textHint: normalizeHint(snapshot.textContent),
  };
}

/**
 * primary および fallbacks を順に評価し、最初に一致した要素を返す
 */
export function resolveAnchorElement<T>(
  anchor: AnchorSelector,
  root: QueryRootLike<T>,
): { element: T | null; matchedSelector: string | null } {
  const candidates = [anchor.primary, ...anchor.fallbacks];
  for (const selector of candidates) {
    if (!selector) {
      continue;
    }
    try {
      const found = root.querySelector(selector);
      if (found) {
        return { element: found, matchedSelector: selector };
      }
    } catch {
      // 不正なセレクタ構文時は次のフォールバック候補を試行
    }
  }
  return { element: null, matchedSelector: null };
}
