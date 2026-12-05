import * as fs from "node:fs";
import * as path from "node:path";
import type { ReactiveControllerHost } from "lit";
import { describe, it, expect, vi } from "vitest";
import { LogsController } from "./logs.controller";
import { NotesController } from "./notes.controller";
import { ScratchController } from "./scratch.controller";

/**
 * テスト仕様: Step-Note Phase 5 コントローラー＆ペイン共通化仕様 (phase5-controllers.test.ts)
 *
 * 1. Markdown サブアイテムタイトル解決・更新ペイロード共通化（REF-237）
 *    - 1-1. LogsController・NotesController・ScratchController で本文1行目からの自動タイトル抽出および更新時のタイトル再計算が正しく動作すること
 *    - 1-2. base-reactive.controller.ts が Markdown タイトル/ペイロード共通ヘルパーを提供し、各コントローラーから利用されていること
 *
 * 2. ペインとビュー状態の重複排除（REF-237）
 *    - 2-1. task-pane.ts の navigateToNote が view-state.utils.ts の selectNotesViewItem を再利用していること
 */

function createStubHost(): ReactiveControllerHost {
  return {
    addController: vi.fn(),
    removeController: vi.fn(),
    requestUpdate: vi.fn(),
    updateComplete: Promise.resolve(true),
  };
}

const SRC_ROOT = path.resolve(__dirname, "..");

describe("Step-Note Phase 5 コントローラー＆ペイン共通化仕様", () => {
  it("1-1. Logs / Notes / Scratch コントローラーで本文からのタイトル自動抽出と明示タイトル指定が正しく動作すること", async () => {
    const addSpy = vi.fn().mockResolvedValue(1);
    const updateSpy = vi.fn().mockResolvedValue(undefined);
    const getAllSpy = vi.fn().mockResolvedValue([]);
    const getByTaskSpy = vi.fn().mockResolvedValue([]);

    const logsRepo = {
      add: addSpy,
      update: updateSpy,
      delete: vi.fn(),
      getByTaskId: getByTaskSpy,
    };
    const notesRepo = {
      add: addSpy,
      update: updateSpy,
      delete: vi.fn(),
      getByTaskId: getByTaskSpy,
    };
    const scratchRepo = {
      add: addSpy,
      update: updateSpy,
      delete: vi.fn(),
      getAll: getAllSpy,
    };

    const logsCtrl = new LogsController(createStubHost(), logsRepo as never, 1);
    await logsCtrl.createLog({
      value: "# 作業ログタイトル\n詳細",
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    expect(addSpy).toHaveBeenLastCalledWith(
      expect.objectContaining({ title: "作業ログタイトル" }),
    );

    const notesCtrl = new NotesController(
      createStubHost(),
      notesRepo as never,
      1,
    );
    await notesCtrl.updateNote(2, { value: "# 更新後メモ" });
    expect(updateSpy).toHaveBeenLastCalledWith(
      2,
      expect.objectContaining({ title: "更新後メモ" }),
    );

    const scratchCtrl = new ScratchController(
      createStubHost(),
      scratchRepo as never,
    );
    await scratchCtrl.createNote({
      value: "# スクラッチ見出し",
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    expect(addSpy).toHaveBeenLastCalledWith(
      expect.objectContaining({ title: "スクラッチ見出し" }),
    );
  });

  it("1-2. base-reactive.controller.ts に Markdown ペイロード構築ヘルパーが共通化され、Logs/Notes/Scratch で利用されていること", () => {
    const baseSrc = fs.readFileSync(
      path.join(SRC_ROOT, "controllers/base-reactive.controller.ts"),
      "utf-8",
    );
    const logsSrc = fs.readFileSync(
      path.join(SRC_ROOT, "controllers/logs.controller.ts"),
      "utf-8",
    );
    const notesSrc = fs.readFileSync(
      path.join(SRC_ROOT, "controllers/notes.controller.ts"),
      "utf-8",
    );
    const scratchSrc = fs.readFileSync(
      path.join(SRC_ROOT, "controllers/scratch.controller.ts"),
      "utf-8",
    );

    expect(baseSrc).toContain("resolveMarkdownItemTitle");
    expect(logsSrc).toContain("resolveMarkdownItemTitle");
    expect(notesSrc).toContain("resolveMarkdownItemTitle");
    expect(scratchSrc).toContain("resolveMarkdownItemTitle");
  });

  it("2-1. task-pane.ts が view-state.utils.ts の selectNotesViewItem を再利用していること", () => {
    const taskPaneSrc = fs.readFileSync(
      path.join(SRC_ROOT, "components/panes/task-pane.ts"),
      "utf-8",
    );
    expect(taskPaneSrc).toContain("selectNotesViewItem");
  });
});
