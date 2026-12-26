import { describe, it, expect, vi } from "vitest";
import {
  isLikelyDynamicId,
  buildSelectorCandidates,
  resolveAnchorElement,
  type ElementSnapshotLike,
} from "./selector.utils";

/**
 * テスト仕様一覧:
 * - isLikelyDynamicId が UUID や末尾長桁数値などの動的生成 ID を判定できること
 * - buildSelectorCandidates が安定した id を最優先の primary に選び、属性や階層パスを fallbacks に含めること
 * - buildSelectorCandidates が動的 ID をスキップし data-testid / name / aria-label 等を優先すること
 * - resolveAnchorElement が primary 優先で解決し、見つからない場合や不正セレクタ例外時に fallbacks へフォールバックすること
 */

describe("セレクタ生成・解決ユーティリティ", () => {
  it("isLikelyDynamicId が安定した ID と動的 ID 候補を判別できること", () => {
    expect(isLikelyDynamicId("submit-order-btn")).toBe(false);
    expect(isLikelyDynamicId("user_email")).toBe(false);
    expect(isLikelyDynamicId("550e8400-e29b-41d4-a716-446655440000")).toBe(
      true,
    );
    expect(isLikelyDynamicId("radix-:r1a:")).toBe(true);
    expect(isLikelyDynamicId("el-9876543210")).toBe(true);
  });

  it("buildSelectorCandidates が安定 id を primary に、属性・パス候補を fallbacks に生成すること", () => {
    const snapshot: ElementSnapshotLike = {
      tagName: "BUTTON",
      id: "save-btn",
      attributes: {
        "data-testid": "order-save",
        name: "saveOrder",
      },
      nthPath: "main > form > div:nth-of-type(2) > button:nth-of-type(1)",
      textContent: "保存する",
    };

    const anchor = buildSelectorCandidates(snapshot);
    expect(anchor.primary).toBe("#save-btn");
    expect(anchor.fallbacks).toContain('[data-testid="order-save"]');
    expect(anchor.fallbacks).toContain('button[name="saveOrder"]');
    expect(anchor.fallbacks).toContain(snapshot.nthPath);
    expect(anchor.textHint).toBe("保存する");
  });

  it("動的 ID の場合は data-testid / name を primary に昇格させること", () => {
    const snapshot: ElementSnapshotLike = {
      tagName: "INPUT",
      id: "input-1735190001234",
      attributes: {
        "data-testid": "customer-name",
        "aria-label": "顧客名",
      },
      nthPath: "form > input:nth-of-type(1)",
    };

    const anchor = buildSelectorCandidates(snapshot);
    expect(anchor.primary).toBe('[data-testid="customer-name"]');
    expect(anchor.fallbacks).toContain('input[aria-label="顧客名"]');
    expect(anchor.fallbacks).not.toContain("#input-1735190001234");
  });

  it("resolveAnchorElement が不正セレクタ例外を握りつぶして fallback で要素を解決できること", () => {
    const target = { id: "found-node" };
    const querySelector = vi.fn((selector: string) => {
      if (selector === "invalid[[[") {
        throw new Error("SyntaxError");
      }
      if (selector === '[data-testid="fallback-target"]') {
        return target;
      }
      return null;
    });

    const result = resolveAnchorElement(
      {
        primary: "invalid[[[",
        fallbacks: ["#missing", '[data-testid="fallback-target"]'],
      },
      { querySelector },
    );

    expect(result.element).toBe(target);
    expect(result.matchedSelector).toBe('[data-testid="fallback-target"]');
  });
});
