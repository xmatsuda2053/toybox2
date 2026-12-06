import { describe, it, expect, beforeEach, afterEach } from "vitest";
import "fake-indexeddb/auto";
import { FillCraftDatabase } from "./database.schema";

/**
 * テスト仕様一覧:
 * 1. FillCraftDatabase スキーマ定義:
 *    - templates テーブルへ複数タグ（tagIds）とパラメータ定義を含むレコードを保存・取得できること
 *    - tags テーブルへタグレコードを保存・取得できること
 *    - listSets テーブルへリストセットレコードを保存・取得できること
 *    - MultiEntry インデックス（*tagIds）により特定タグを含むテンプレートを検索できること
 */

describe("FillCraftDatabase Schema", () => {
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

  it("templates / tags / listSets テーブルへレコードを保存・取得できること", async () => {
    const now = new Date();
    const tagId = await db.tags.add({
      name: "業務連絡",
      colorVariant: "brand",
      order: 1,
      createdAt: now,
      updatedAt: now,
    });

    const listSetId = await db.listSets.add({
      name: "挨拶区分",
      options: ["いつもお世話になっております。", "お疲れ様です。"],
      createdAt: now,
      updatedAt: now,
    });

    const templateId = await db.templates.add({
      title: "定例案内",
      content: "{{挨拶}}\n日時: {{開催日時}}",
      tagIds: [tagId],
      parameters: [
        {
          name: "挨拶",
          type: "select",
          optionSource: "listSet",
          listSetId,
          inlineOptions: [],
          defaultValue: "",
        },
        {
          name: "開催日時",
          type: "datetime",
          dateDefaultMode: "today",
        },
      ],
      createdAt: now,
      updatedAt: now,
    });

    const savedTemplate = await db.templates.get(templateId);
    const savedTag = await db.tags.get(tagId);
    const savedListSet = await db.listSets.get(listSetId);

    expect(savedTemplate?.title).toBe("定例案内");
    expect(savedTemplate?.tagIds).toEqual([tagId]);
    expect(savedTag?.name).toBe("業務連絡");
    expect(savedListSet?.options).toHaveLength(2);
  });

  it("*tagIds インデックスで複数タグを持つテンプレートを絞り込み検索できること", async () => {
    const now = new Date();
    await db.templates.bulkAdd([
      {
        title: "テンプレートA",
        content: "A",
        tagIds: [1, 2],
        parameters: [],
        createdAt: now,
        updatedAt: now,
      },
      {
        title: "テンプレートB",
        content: "B",
        tagIds: [2, 3],
        parameters: [],
        createdAt: now,
        updatedAt: now,
      },
    ]);

    const matchedByTag1 = await db.templates
      .where("tagIds")
      .equals(1)
      .toArray();
    const matchedByTag2 = await db.templates
      .where("tagIds")
      .equals(2)
      .toArray();

    expect(matchedByTag1.map((t) => t.title)).toEqual(["テンプレートA"]);
    expect(matchedByTag2.map((t) => t.title)).toEqual([
      "テンプレートA",
      "テンプレートB",
    ]);
  });
});
