import * as fs from "node:fs";
import * as path from "node:path";
import { describe, it, expect } from "vitest";

/**
 * 【preview.scss 仕様 (packages/components プレビュー画面スタイル)】
 *
 * 1. SCSS 規約
 *    - 1-1. preview.scss 内に 3階層以上の深いセレクタネストが存在しないこと
 *    - 1-2. preview.scss 内に !important および @extend が存在しないこと
 */
describe("packages/components preview.scss", () => {
  const scssPath = path.resolve(__dirname, "preview.scss");
  const scssContent = fs.readFileSync(scssPath, "utf-8");

  it("1-1. preview.scss 内に 3階層以上の深いセレクタネストが存在しないこと", () => {
    let currentNesting = 0;
    let maxNestingOnSelector = 0;
    for (const line of scssContent.split("\n")) {
      const trimmed = line.trim();
      if (
        trimmed.startsWith("//") ||
        trimmed.startsWith("/*") ||
        trimmed.startsWith("*")
      ) {
        continue;
      }
      const openBraces = (line.match(/\{/g) || []).length;
      const closeBraces = (line.match(/\}/g) || []).length;
      currentNesting += openBraces - closeBraces;
      if (openBraces > 0 && currentNesting > maxNestingOnSelector) {
        maxNestingOnSelector = currentNesting;
      }
    }
    expect(maxNestingOnSelector).toBeLessThanOrEqual(2);
  });

  it("1-2. preview.scss 内に !important および @extend が存在しないこと", () => {
    expect(scssContent).not.toMatch(/!important/);
    expect(scssContent).not.toMatch(/@extend\b/);
  });
});
