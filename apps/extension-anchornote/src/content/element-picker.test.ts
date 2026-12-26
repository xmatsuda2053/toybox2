import { describe, it, expect } from "vitest";
import {
  ANCHORNOTE_OVERLAY_HOST_ID,
  isPickableTarget,
  extractElementSnapshot,
  type PickerDomNodeLike,
} from "./element-picker";
import { buildSelectorCandidates } from "../utils/selector.utils";

/**
 * テスト仕様一覧:
 * - isPickableTarget がオーバーレイホスト自身・その子孫・html/body ルート要素をピッキング対象外と判定すること
 * - extractElementSnapshot がタグ・ID・属性・nth-of-type 階層パスを抽出でき、buildSelectorCandidates と連携できること
 */

function makeNode(
  tagName: string,
  options?: {
    id?: string;
    attrs?: Record<string, string>;
    text?: string;
    parent?: PickerDomNodeLike | null;
    siblingsOfSameTag?: number;
    indexOfSameTag?: number;
  },
): PickerDomNodeLike {
  return {
    tagName,
    id: options?.id ?? "",
    textContent: options?.text ?? "",
    getAttribute: (name: string) => options?.attrs?.[name] ?? null,
    parentElement: options?.parent ?? null,
    getNthOfTypeIndex: () => options?.indexOfSameTag ?? 1,
    hasSameTagSiblings: () => (options?.siblingsOfSameTag ?? 1) > 1,
  };
}

describe("Element Picker ユーティリティ", () => {
  it("オーバーレイホスト内や html/body 要素をピッキング対象外として除外すること", () => {
    const body = makeNode("BODY");
    const html = makeNode("HTML");
    const host = makeNode("DIV", {
      id: ANCHORNOTE_OVERLAY_HOST_ID,
      parent: body,
    });
    const insideHost = makeNode("BUTTON", { parent: host });
    const normalBtn = makeNode("BUTTON", { id: "submit", parent: body });

    expect(isPickableTarget(html)).toBe(false);
    expect(isPickableTarget(body)).toBe(false);
    expect(isPickableTarget(host)).toBe(false);
    expect(isPickableTarget(insideHost)).toBe(false);
    expect(isPickableTarget(normalBtn)).toBe(true);
  });

  it("extractElementSnapshot が階層 nth パスと属性を抽出しセレクタ候補を生成できること", () => {
    const body = makeNode("BODY");
    const form = makeNode("FORM", { parent: body });
    const button = makeNode("BUTTON", {
      id: "save-order",
      attrs: { "data-testid": "save-btn", name: "save" },
      text: "  登録する  ",
      parent: form,
      siblingsOfSameTag: 2,
      indexOfSameTag: 2,
    });

    const snapshot = extractElementSnapshot(button);
    const anchor = buildSelectorCandidates(snapshot);

    expect(anchor.primary).toBe("#save-order");
    expect(anchor.fallbacks).toContain('[data-testid="save-btn"]');
    expect(anchor.fallbacks).toContain("form > button:nth-of-type(2)");
    expect(anchor.textHint).toBe("登録する");
  });
});
