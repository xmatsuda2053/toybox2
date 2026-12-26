import { describe, it, expect } from "vitest";
import { computeArrowCurve, computePopoverPosition } from "./geometry.utils";

/**
 * テスト仕様一覧:
 * - computeArrowCurve が始点要素と終点要素の矩形から SVG ベジェ曲線パスを生成すること
 * - computePopoverPosition が下側に十分なスペースがあるとき bottom 配置を返すこと
 * - computePopoverPosition が下端付近で下側に入らない場合に top へ自動反転し、左右はみ出しをクランプすること
 */

describe("ジオメトリ・配置計算ユーティリティ", () => {
  it("computeArrowCurve が2矩形間の連結ベジェパスを生成すること", () => {
    const from = { left: 100, top: 100, width: 120, height: 40 };
    const to = { left: 320, top: 220, width: 140, height: 40 };

    const curve = computeArrowCurve(from, to);

    expect(curve.startX).toBeGreaterThanOrEqual(from.left);
    expect(curve.endX).toBeGreaterThan(curve.startX);
    expect(curve.endY).toBeGreaterThan(curve.startY);
    expect(curve.svgPath.startsWith("M ")).toBe(true);
    expect(curve.svgPath).toContain(" Q ");
  });

  it("computePopoverPosition が下側に空きがあれば bottom 配置を返すこと", () => {
    const pos = computePopoverPosition(
      { left: 200, top: 100, width: 100, height: 36 },
      { width: 240, height: 120 },
      { width: 1280, height: 800 },
    );

    expect(pos.placement).toBe("bottom");
    expect(pos.top).toBeGreaterThanOrEqual(136);
    expect(pos.left).toBeGreaterThanOrEqual(8);
  });

  it("computePopoverPosition が下端付近では top へ反転し、画面幅内にクランプすること", () => {
    const pos = computePopoverPosition(
      { left: 1180, top: 740, width: 90, height: 40 },
      { width: 260, height: 140 },
      { width: 1280, height: 800 },
    );

    expect(pos.placement).toBe("top");
    expect(pos.top + 140).toBeLessThanOrEqual(740);
    expect(pos.left + 260).toBeLessThanOrEqual(1280);
    expect(pos.left).toBeGreaterThanOrEqual(8);
  });
});
