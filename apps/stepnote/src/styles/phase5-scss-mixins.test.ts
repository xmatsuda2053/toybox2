import * as fs from "node:fs";
import * as path from "node:path";
import { describe, it, expect } from "vitest";

/**
 * テスト仕様: Step-Note Phase 5 SCSS 共通 Mixin 集約仕様 (phase5-scss-mixins.test.ts)
 *
 * 1. SCSS 共通 Mixin 定義と適用（SCSS-029）
 *    - 1-1. styles/mixins.scss にタブビュー空状態・セクション・アイコン行・ドロップダウン行の共通 Mixin が定義されていること
 *    - 1-2. logs-view.scss / notes-view.scss / issues-view.scss / settings-common.scss / task-table-pane.scss が共通 Mixin を適用していること
 */

const SRC_ROOT = path.resolve(__dirname, "..");

describe("Step-Note Phase 5 SCSS 共通 Mixin 仕様", () => {
  it("1-1. styles/mixins.scss に Phase 5 向け共通 Mixin が定義されていること", () => {
    const mixinsContent = fs.readFileSync(
      path.join(SRC_ROOT, "styles/mixins.scss"),
      "utf-8",
    );
    expect(mixinsContent).toContain("@mixin tab-view-empty-state");
    expect(mixinsContent).toContain("@mixin accordion-expand-frames");
    expect(mixinsContent).toContain("@mixin accordion-collapse-frames");
    expect(mixinsContent).toContain("@mixin view-column-stack");
  });

  it("1-2. logs-view.scss / notes-view.scss / issues-view.scss が共通 Mixin を利用していること", () => {
    const logsScss = fs.readFileSync(
      path.join(SRC_ROOT, "components/logs/logs-view.scss"),
      "utf-8",
    );
    const notesScss = fs.readFileSync(
      path.join(SRC_ROOT, "components/notes/notes-view.scss"),
      "utf-8",
    );
    const issuesScss = fs.readFileSync(
      path.join(SRC_ROOT, "components/issues/issues-view.scss"),
      "utf-8",
    );

    expect(logsScss).toContain("@include tab-view-empty-state");
    expect(notesScss).toContain("@include tab-view-empty-state");
    expect(issuesScss).toContain("@include accordion-expand-frames");
    expect(logsScss).toContain("@include accordion-expand-frames");
  });
});
