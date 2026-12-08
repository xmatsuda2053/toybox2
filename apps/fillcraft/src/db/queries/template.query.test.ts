import { describe, it, expect, beforeEach, afterEach } from "vitest";
import "fake-indexeddb/auto";
import { FillCraftDatabase } from "../schema/database.schema";
import { TemplateQuery } from "./template.query";

/**
 * テスト仕様一覧:
 * 1. TemplateQuery.findByFilter:
 *    - 指定されたタグIDのいずれかに紐づくテンプレートを絞り込むこと（複数タグ選択時は全選択タグを含む AND 絞り込み）
 *    - uncategorizedOnly=true の場合、tagIds が空の未分類テンプレートのみ返すこと
 *    - keyword 指定時、タイトル・本文・パラメータ名に対する大文字小文字無視の部分一致で絞り込むこと
 *    - 結果を未分類先頭・第1タグ名昇順・テンプレート名昇順でソートして返すこと
 * 2. TemplateQuery.deleteTagAndDetachFromTemplates:
 *    - タグを削除し、そのタグIDを参照している全テンプレートの tagIds から該当IDを除去すること
 * 3. TemplateQuery.deleteListSetAndFallbackParameters:
 *    - リストセット削除時、参照中パラメータを inline モードへ切り替え選択肢を保持して欠損を防ぐこと
 */

describe("TemplateQuery", () => {
  let db: FillCraftDatabase;
  let query: TemplateQuery;

  beforeEach(async () => {
    db = new FillCraftDatabase();
    await db.delete();
    await db.open();
    query = new TemplateQuery(db);
  });

  afterEach(async () => {
    await db.delete();
    db.close();
  });

  it("タグ絞り込み・未分類・キーワード検索の複合フィルタが正しく動作すること", async () => {
    const now = new Date();
    await db.templates.bulkAdd([
      {
        title: "障害報告テンプレート",
        content: "影響範囲: {{影響}}",
        tagIds: [1, 2],
        parameters: [
          {
            name: "影響",
            type: "text",
            multiline: false,
            bulleted: false,
            defaultValue: "",
          },
        ],
        createdAt: now,
        updatedAt: now,
      },
      {
        title: "定例会議案内",
        content: "議題を確認してください",
        tagIds: [1],
        parameters: [],
        createdAt: now,
        updatedAt: now,
      },
      {
        title: "下書きメモ",
        content: "未分類メモ {{メモ}}",
        tagIds: [],
        parameters: [],
        createdAt: now,
        updatedAt: now,
      },
    ]);

    const byMultiTags = await query.findByFilter({ tagIds: [1, 2] });
    expect(byMultiTags.map((t) => t.title)).toEqual(["障害報告テンプレート"]);

    const uncategorized = await query.findByFilter({ uncategorizedOnly: true });
    expect(uncategorized.map((t) => t.title)).toEqual(["下書きメモ"]);

    const byKeyword = await query.findByFilter({ keyword: "影響" });
    expect(byKeyword.map((t) => t.title)).toEqual(["障害報告テンプレート"]);
  });

  it("findByFilter が未分類先頭・第1タグ名昇順・テンプレート名昇順で結果を返すこと", async () => {
    const now = new Date();
    const tagB = await db.tags.add({
      name: "Bタグ",
      colorVariant: "brand",
      order: 1,
      createdAt: now,
      updatedAt: now,
    });
    const tagA = await db.tags.add({
      name: "Aタグ",
      colorVariant: "success",
      order: 2,
      createdAt: now,
      updatedAt: now,
    });
    await db.templates.bulkAdd([
      {
        title: "未分類_1",
        content: "",
        tagIds: [],
        parameters: [],
        createdAt: new Date(now.getTime() + 100),
        updatedAt: new Date(now.getTime() + 100),
      },
      {
        title: "未分類_2",
        content: "",
        tagIds: [],
        parameters: [],
        createdAt: new Date(now.getTime() + 200),
        updatedAt: new Date(now.getTime() + 200),
      },
      {
        title: "A_1",
        content: "",
        tagIds: [tagA],
        parameters: [],
        createdAt: new Date(now.getTime() + 300),
        updatedAt: new Date(now.getTime() + 300),
      },
      {
        title: "B_1",
        content: "",
        tagIds: [tagB, tagA],
        parameters: [],
        createdAt: new Date(now.getTime() + 400),
        updatedAt: new Date(now.getTime() + 400),
      },
      {
        title: "B_2",
        content: "",
        tagIds: [tagB],
        parameters: [],
        createdAt: new Date(now.getTime() + 500),
        updatedAt: new Date(now.getTime() + 500),
      },
    ]);

    const all = await query.findByFilter();
    expect(all.map((t) => t.title)).toEqual([
      "未分類_1",
      "未分類_2",
      "A_1",
      "B_1",
      "B_2",
    ]);
  });

  it("タグ削除時に全テンプレートの tagIds から対象タグを安全に切り離すこと", async () => {
    const now = new Date();
    const tagId = await db.tags.add({
      name: "緊急",
      colorVariant: "danger",
      order: 1,
      createdAt: now,
      updatedAt: now,
    });
    const templateId = await db.templates.add({
      title: "緊急連絡",
      content: "内容",
      tagIds: [tagId, 99],
      parameters: [],
      createdAt: now,
      updatedAt: now,
    });

    await query.deleteTagAndDetachFromTemplates(tagId);

    expect(await db.tags.get(tagId)).toBeUndefined();
    const updated = await db.templates.get(templateId);
    expect(updated?.tagIds).toEqual([99]);
  });

  it("リストセット削除時に参照中パラメータを inline 選択肢へ自動展開すること", async () => {
    const now = new Date();
    const listSetId = await db.listSets.add({
      name: "優先度",
      options: ["高", "中", "低"],
      createdAt: now,
      updatedAt: now,
    });
    const templateId = await db.templates.add({
      title: "依頼連絡",
      content: "優先度: {{優先度}}",
      tagIds: [],
      parameters: [
        {
          name: "優先度",
          type: "radio",
          listSetId,
          inlineOptions: ["最優先"],
          defaultValue: "中",
        },
      ],
      createdAt: now,
      updatedAt: now,
    });

    await query.deleteListSetAndFallbackParameters(listSetId);

    expect(await db.listSets.get(listSetId)).toBeUndefined();
    const updated = await db.templates.get(templateId);
    expect(updated?.parameters[0]).toEqual({
      name: "優先度",
      type: "radio",
      listSetId: undefined,
      inlineOptions: ["高", "中", "低", "最優先"],
      defaultValue: "中",
    });
  });
});
