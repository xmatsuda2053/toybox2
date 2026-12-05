import * as fs from "node:fs";
import * as path from "node:path";
import { html } from "lit";
import { describe, it, expect, vi } from "vitest";
import { flattenTemplate } from "@shared/utils";

/**
 * テスト仕様: Step-Note Phase 6 TaskTagBar テンプレート分離・軽量化仕様 (phase6-task-tag-bar.structure.test.ts)
 *
 * 1. コンポーネント分割構造と描画仕様（REF-238）
 *    - 1-1. task-tag-bar.templates.ts が存在し、task-tag-bar.ts が 400 行以内に収まっていること
 *    - 1-2. task-tag-bar.templates.ts の主要テンプレート関数（renderTagChip / renderTagBarAddControl / renderTagBarMeasureLayer）が正常に描画されること
 */

describe("TaskTagBar Phase 6 分割構造仕様", () => {
  it("1-1. task-tag-bar.templates.ts が存在し、task-tag-bar.ts が 400 行以内であること", () => {
    const tplPath = path.join(__dirname, "task-tag-bar.templates.ts");
    const tsPath = path.join(__dirname, "task-tag-bar.ts");
    expect(fs.existsSync(tplPath)).toBe(true);

    const lines = fs.readFileSync(tsPath, "utf-8").split("\n").length;
    expect(lines).toBeLessThanOrEqual(400);
  });

  it("1-2. task-tag-bar.templates.ts がチップ・追加ポップオーバー・計測レイヤー描画を提供すること", async () => {
    const mod = await import("./task-tag-bar.templates.js");
    const tag = {
      id: 1,
      name: "重要",
      description: "高優先",
      variant: "danger" as const,
    };

    const chipHtml = flattenTemplate(mod.renderTagChip(tag, vi.fn()));
    expect(chipHtml).toContain("task-tag-bar__tag");
    expect(chipHtml).toContain("重要");

    const measureHtml = flattenTemplate(mod.renderTagBarMeasureLayer([tag]));
    expect(measureHtml).toContain("task-tag-bar__measure");
    expect(measureHtml).toContain("task-tag-bar__measure-item");

    const addHtml = flattenTemplate(
      mod.renderTagBarAddControl({
        onAfterHide: vi.fn(),
        checklistContent: html`<div>list</div>`,
        createSectionContent: html``,
        tagSetSectionContent: html``,
        searchInputContent: html``,
      }),
    );
    expect(addHtml).toContain("task-tag-bar__btn-add");
    expect(addHtml).toContain('trigger="hover"');
  });
});
