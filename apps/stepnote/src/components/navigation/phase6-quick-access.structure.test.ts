import * as fs from "node:fs";
import * as path from "node:path";
import { describe, it, expect, vi } from "vitest";
import { flattenTemplate } from "@shared/utils";

/**
 * テスト仕様: Step-Note Phase 6 NavigationQuickAccess 軽量化・テンプレート分離仕様 (phase6-quick-access.structure.test.ts)
 *
 * 1. コンポーネント整理とテンプレート分離（REF-238）
 *    - 1-1. WithQuickAccessController が定義・利用され、navigation-quick-access.templates.ts 分離により本体が 350 行以内であること
 *    - 1-2. navigation-quick-access.templates.ts の描画関数（renderQuickAccessHeader / renderQuickAccessContent）が期待どおり描画されること
 */

const SRC_ROOT = path.resolve(__dirname, "../..");

describe("NavigationQuickAccess Phase 6 分割構造仕様", () => {
  it("1-1. WithQuickAccessController 利用およびテンプレート分離により 350 行以内であること", () => {
    const mixinPath = path.join(
      SRC_ROOT,
      "utils/controller-consumers.mixin.ts",
    );
    const tplPath = path.join(
      __dirname,
      "navigation-quick-access.templates.ts",
    );
    const tsPath = path.join(__dirname, "navigation-quick-access.ts");

    expect(fs.readFileSync(mixinPath, "utf-8")).toContain(
      "WithQuickAccessController",
    );
    expect(fs.existsSync(tplPath)).toBe(true);

    const tsContent = fs.readFileSync(tsPath, "utf-8");
    expect(tsContent).toContain("WithQuickAccessController");
    expect(tsContent.split("\n").length).toBeLessThanOrEqual(350);
  });

  it("1-2. navigation-quick-access.templates.ts がヘッダーとフィルター群を正しく描画すること", async () => {
    const mod = await import("./navigation-quick-access.templates.js");
    const headerHtml = flattenTemplate(
      mod.renderQuickAccessHeader({
        isOpen: true,
        toggleLabel: "Close",
        onToggle: vi.fn(),
      }),
    );
    expect(headerHtml).toContain("quick-access__header");
    expect(headerHtml).toContain("QUICK ACCESS");
    expect(headerHtml).toContain('trigger="hover"');

    const contentHtml = flattenTemplate(
      mod.renderQuickAccessContent({
        isOpen: true,
        qaState: {
          isBookmarkSelected: true,
          isUncategorizedSelected: false,
          isOverdueSelected: false,
          isAsapSelected: false,
          isUpcomingSelected: false,
          isDoneSelected: false,
          isProgressSelected: false,
          isPendingSelected: false,
        },
        taskCounts: {
          bookmark: 2,
          uncategorized: 1,
          overdue: 0,
          asap: 3,
          upcoming: 4,
        },
        handlers: {
          bookmark: vi.fn(),
          uncategorized: vi.fn(),
          overdue: vi.fn(),
          asap: vi.fn(),
          upcoming: vi.fn(),
          done: vi.fn(),
          progress: vi.fn(),
          pending: vi.fn(),
        },
      }),
    );
    expect(contentHtml).toContain("quick-access__content");
    expect(contentHtml).toContain("ブックマーク");
    expect(contentHtml).toContain("未分類");
  });
});
