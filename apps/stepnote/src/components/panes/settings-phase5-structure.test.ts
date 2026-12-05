import * as fs from "node:fs";
import * as path from "node:path";
import { describe, it, expect } from "vitest";

/**
 * テスト仕様: Step-Note Phase 5 リポジトリ＆設定画面構造分離・共通化仕様 (settings-phase5-structure.test.ts)
 *
 * 1. リポジトリ共通基盤（REF-236）
 *    - 1-1. repositories/base.repository.ts が NamedResourceRepository を提供し、TagsRepository・TagSetsRepository が継承していること
 *
 * 2. 設定画面共通テンプレートおよび肥大ビュー分割（REF-236）
 *    - 2-1. settings-master-detail.templates.ts が存在し、settings-tags-view.ts と settings-tag-sets-view.ts で利用されていること
 *    - 2-2. settings-templates-view.templates.ts が存在し、settings-templates-view.ts が 450 行以内に分離されていること
 */

const SRC_ROOT = path.resolve(__dirname, "../..");

describe("Step-Note Phase 5 リポジトリ＆設定画面構造仕様", () => {
  it("1-1. base.repository.ts が NamedResourceRepository を提供し、TagsRepository・TagSetsRepository が利用していること", () => {
    const baseRepo = fs.readFileSync(
      path.join(SRC_ROOT, "repositories/base.repository.ts"),
      "utf-8",
    );
    const tagsRepo = fs.readFileSync(
      path.join(SRC_ROOT, "repositories/tags.repository.ts"),
      "utf-8",
    );
    const tagSetsRepo = fs.readFileSync(
      path.join(SRC_ROOT, "repositories/tag-sets.repository.ts"),
      "utf-8",
    );

    expect(baseRepo).toContain("class NamedResourceRepository");
    expect(tagsRepo).toContain("NamedResourceRepository");
    expect(tagSetsRepo).toContain("NamedResourceRepository");
  });

  it("2-1. settings-master-detail.templates.ts が存在し、タグ設定・タグセット設定ビュー間で利用されていること", () => {
    const sharedTplPath = path.join(
      SRC_ROOT,
      "components/panes/settings-master-detail.templates.ts",
    );
    expect(fs.existsSync(sharedTplPath)).toBe(true);

    const tagsView = fs.readFileSync(
      path.join(SRC_ROOT, "components/panes/settings-tags-view.ts"),
      "utf-8",
    );
    const tagSetsView = fs.readFileSync(
      path.join(SRC_ROOT, "components/panes/settings-tag-sets-view.ts"),
      "utf-8",
    );
    expect(tagsView).toContain("settings-master-detail.templates");
    expect(tagSetsView).toContain("settings-master-detail.templates");
  });

  it("2-2. settings-templates-view.ts の描画責務が settings-templates-view.templates.ts へ分離され 450 行以内に収まっていること", () => {
    const tplPath = path.join(
      SRC_ROOT,
      "components/panes/settings-templates-view.templates.ts",
    );
    expect(fs.existsSync(tplPath)).toBe(true);

    const viewLines = fs
      .readFileSync(
        path.join(SRC_ROOT, "components/panes/settings-templates-view.ts"),
        "utf-8",
      )
      .split("\n").length;
    expect(viewLines).toBeLessThanOrEqual(450);
  });
});
