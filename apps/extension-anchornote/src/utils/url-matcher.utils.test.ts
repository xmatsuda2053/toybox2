import { describe, it, expect } from "vitest";
import {
  matchesUrlRule,
  findMatchingScenarios,
  extractOriginPattern,
  isOriginBlocked,
} from "./url-matcher.utils";
import type { GuideScenario, UrlRule } from "../models/guide.model";

/**
 * テスト仕様一覧:
 * - exact ルールがクエリ/ハッシュの無視オプション込みで一致判定できること
 * - prefix ルールが指定プレフィックスに一致する URL を判定できること
 * - wildcard ルール (* 任意文字列) がパスパターンに一致判定できること
 * - regex ルールが有効な正規表現で判定でき、不正な正規表現時は false を返すこと
 * - extractOriginPattern が http/https URL からオリジンパターンを抽出し、chrome:// 等には null を返すこと
 * - findMatchingScenarios が有効なシナリオのみを抽出し、isOriginBlocked がブロック対象を判定できること
 */

function createScenario(
  id: string,
  urlRule: UrlRule,
  enabled = true,
): GuideScenario {
  return {
    id,
    title: `Scenario ${id}`,
    description: "",
    enabled,
    urlRule,
    defaultDisplayMode: "hover",
    autoShowOnLoad: true,
    steps: [],
    createdAt: "2026-12-26T00:00:00.000Z",
    updatedAt: "2026-12-26T00:00:00.000Z",
  };
}

describe("URL マッチングユーティリティ", () => {
  it("exact ルールで一致判定および ignoreQuery / ignoreHash が機能すること", () => {
    const strictRule: UrlRule = {
      type: "exact",
      pattern: "https://app.example.com/form",
    };
    expect(matchesUrlRule("https://app.example.com/form", strictRule)).toBe(
      true,
    );
    expect(
      matchesUrlRule("https://app.example.com/form?id=1#top", strictRule),
    ).toBe(false);

    const ignoreBothRule: UrlRule = {
      type: "exact",
      pattern: "https://app.example.com/form?draft=1#sec",
      ignoreQuery: true,
      ignoreHash: true,
    };
    expect(
      matchesUrlRule(
        "https://app.example.com/form?id=99#other",
        ignoreBothRule,
      ),
    ).toBe(true);
  });

  it("prefix ルールが前方一致で判定できること", () => {
    const rule: UrlRule = {
      type: "prefix",
      pattern: "https://app.example.com/orders/",
    };
    expect(
      matchesUrlRule("https://app.example.com/orders/123/edit", rule),
    ).toBe(true);
    expect(matchesUrlRule("https://app.example.com/users/123", rule)).toBe(
      false,
    );
  });

  it("wildcard ルールがワイルドカード (*) を含めて安全に判定できること", () => {
    const rule: UrlRule = {
      type: "wildcard",
      pattern: "https://*.example.com/orders/*/edit",
      ignoreQuery: true,
    };
    expect(
      matchesUrlRule("https://erp.example.com/orders/456/edit?v=2", rule),
    ).toBe(true);
    expect(
      matchesUrlRule("https://erp.example.com/orders/456/view", rule),
    ).toBe(false);
  });

  it("regex ルールが正規表現を判定し、不正構文では例外を投げず false を返すこと", () => {
    expect(
      matchesUrlRule("https://app.example.com/items/1234", {
        type: "regex",
        pattern: "^https://app\\.example\\.com/items/\\d+$",
      }),
    ).toBe(true);

    expect(
      matchesUrlRule("https://app.example.com/items/1234", {
        type: "regex",
        pattern: "[invalid(",
      }),
    ).toBe(false);
  });

  it("extractOriginPattern が http/https オリジンを抽出し非対象スキームには null を返すこと", () => {
    expect(extractOriginPattern("https://app.example.com:8443/path?a=1")).toBe(
      "https://app.example.com:8443/*",
    );
    expect(extractOriginPattern("http://localhost:3000/dashboard")).toBe(
      "http://localhost:3000/*",
    );
    expect(extractOriginPattern("chrome://extensions")).toBeNull();
    expect(extractOriginPattern("not-a-url")).toBeNull();
  });

  it("findMatchingScenarios と isOriginBlocked が有効状態とブロック対象を正しく判定すること", () => {
    const scenarios = [
      createScenario("s1", {
        type: "prefix",
        pattern: "https://app.example.com/",
      }),
      createScenario(
        "s2",
        { type: "prefix", pattern: "https://app.example.com/" },
        false,
      ),
      createScenario("s3", {
        type: "prefix",
        pattern: "https://other.example.com/",
      }),
    ];

    const matched = findMatchingScenarios(
      "https://app.example.com/home",
      scenarios,
    );
    expect(matched.map((s) => s.id)).toEqual(["s1"]);

    const matchedAll = findMatchingScenarios(
      "https://app.example.com/home",
      scenarios,
      true,
    );
    expect(matchedAll.map((s) => s.id)).toEqual(["s1", "s2"]);

    expect(
      isOriginBlocked("https://auth.example.com/login", [
        "https://auth.example.com/*",
      ]),
    ).toBe(true);
    expect(
      isOriginBlocked("https://app.example.com/home", [
        "https://auth.example.com/*",
      ]),
    ).toBe(false);
  });
});
