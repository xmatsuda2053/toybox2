import { describe, it, expect, beforeEach, afterEach } from "vitest";
import "fake-indexeddb/auto";
import { FillCraftDatabase } from "../db/schema/database.schema";
import type {
  FullExportPayload,
  SingleTemplateExportPayload,
} from "../types/domain/transfer.type";
import { importFullBackup, importSingleTemplate } from "./transfer.service";

/**
 * テスト仕様一覧:
 * 1. importFullBackup:
 *    - 既存データを洗い替えし、タグ ID を再マッピングして全量インポートすること
 * 2. importSingleTemplate:
 *    - 既存データを保持したまま定型文1本を追加インポートし、tagIds を空配列（タグ未付与）にすること
 */

describe("transfer.service", () => {
  let db: FillCraftDatabase;

  beforeEach(async () => {
    db = new FillCraftDatabase();
    await db.delete();
    await db.open();
  });

  afterEach(async () => {
    await db.delete();
    db.close();
  });

  it("importFullBackup で既存データを全量置換し、タグ・テンプレートの紐づけを再構築すること", async () => {
    const oldTagId = await db.tags.add({
      name: "旧タグ",
      colorVariant: "neutral",
      order: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    await db.templates.add({
      title: "旧テンプレート",
      content: "旧本文",
      tagIds: [oldTagId],
      parameters: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const payload: FullExportPayload = {
      kind: "fillcraft-full",
      version: 1,
      exportedAt: "2026-12-06T00:00:00.000Z",
      tags: [{ id: 99, name: "重要", colorVariant: "danger", order: 1 }],
      listSets: [{ id: 88, name: "状態", options: ["未着手", "完了"] }],
      templates: [
        {
          title: "新規インポート定型文",
          content: "{{状態}}",
          tagIds: [99],
          parameters: [
            {
              name: "状態",
              type: "radio",
              inlineOptions: ["未着手", "完了"],
              defaultValue: "未着手",
            },
          ],
        },
      ],
    };

    await importFullBackup(db, payload);

    const savedTags = await db.tags.toArray();
    const savedListSets = await db.listSets.toArray();
    const savedTemplates = await db.templates.toArray();

    expect(savedTags).toHaveLength(1);
    expect(savedTags[0]?.name).toBe("重要");
    expect(savedListSets).toHaveLength(1);
    expect(savedTemplates).toHaveLength(1);
    expect(savedTemplates[0]?.title).toBe("新規インポート定型文");
    expect(savedTemplates[0]?.tagIds).toEqual([savedTags[0]?.id]);
  });

  it("importSingleTemplate で既存テンプレートを残したまま、タグ未付与で1本追加すること", async () => {
    await db.templates.add({
      title: "既存テンプレート",
      content: "既存",
      tagIds: [],
      parameters: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const singlePayload: SingleTemplateExportPayload = {
      kind: "fillcraft-template",
      version: 1,
      exportedAt: "2026-12-06T00:00:00.000Z",
      template: {
        title: "配布テンプレート",
        content: "{{宛先}}様",
        parameters: [
          {
            name: "宛先",
            type: "text",
            multiline: false,
            bulleted: false,
            defaultValue: "各位",
          },
        ],
      },
    };

    const newId = await importSingleTemplate(db, singlePayload);
    expect(newId).toBeDefined();

    const templates = await db.templates.toArray();
    expect(templates).toHaveLength(2);
    const added = templates.find((t) => t.id === newId);
    expect(added?.title).toBe("配布テンプレート");
    expect(added?.tagIds).toEqual([]);
  });
});
