import { describe, it, expect } from "vitest";
import type {
  ListSetRecord,
  TagRecord,
  TemplateRecord,
} from "../db/models/index";
import {
  compareJaNames,
  sortListSetsByName,
  sortTagsByName,
  sortTemplatesByFirstTagAndTitle,
} from "./sort.utils";

/**
 * テスト仕様一覧:
 * 1. compareJaNames:
 *    - 日本語ロケールおよび数値の自然順（"項目2" < "項目10"）で昇順比較すること
 * 2. sortTagsByName:
 *    - order 値に関わらずタグ名昇順でソートし、同名のときは id 昇順で安定化すること
 *    - 元の配列を変更せず新しい配列を返すこと
 * 3. sortListSetsByName:
 *    - リストセット名昇順（数値自然順含む）でソートし、同名のときは id 昇順で安定化すること
 * 4. sortTemplatesByFirstTagAndTitle:
 *    - 第1タグ未設定（または存在しないタグID先頭）のテンプレートをタグありより先頭に並べること
 *    - 未分類同士はテンプレート名昇順で並べること
 *    - タグあり同士は第1タグ（tagIds[0]）のタグ名昇順、同順位時はテンプレート名昇順で並べること
 *    - 第2タグ以降の名前が若くても第1タグ（tagIds[0]）を基準にソートすること
 */

function createTag(id: number, name: string, order: number = id): TagRecord {
  const now = new Date();
  return {
    id,
    name,
    colorVariant: "brand",
    order,
    createdAt: now,
    updatedAt: now,
  };
}

function createListSet(id: number, name: string): ListSetRecord {
  const now = new Date();
  return {
    id,
    name,
    options: [],
    createdAt: now,
    updatedAt: now,
  };
}

function createTemplate(
  id: number,
  title: string,
  tagIds: number[],
): TemplateRecord {
  const now = new Date();
  return {
    id,
    title,
    content: "",
    tagIds,
    parameters: [],
    createdAt: now,
    updatedAt: now,
  };
}

describe("sort.utils", () => {
  it("compareJaNames が日本語ロケールと数値の自然順で昇順比較すること", () => {
    const items = ["項目10", "項目2", "項目1", "い", "あ"];
    const sorted = [...items].sort(compareJaNames);
    expect(sorted).toEqual(["あ", "い", "項目1", "項目2", "項目10"]);
  });

  it("sortTagsByName が order に関わらずタグ名昇順・同名は id 昇順でソートすること", () => {
    const tags = [
      createTag(3, "タグ10", 1),
      createTag(2, "タグ2", 2),
      createTag(5, "あ行", 3),
      createTag(4, "タグ2", 4),
    ];
    const sorted = sortTagsByName(tags);
    expect(sorted.map((t) => t.id)).toEqual([5, 2, 4, 3]);
    expect(tags.map((t) => t.id)).toEqual([3, 2, 5, 4]);
  });

  it("sortListSetsByName がリストセット名昇順・同名は id 昇順でソートすること", () => {
    const listSets = [
      createListSet(3, "リスト10"),
      createListSet(1, "リスト2"),
      createListSet(2, "あいう"),
      createListSet(4, "リスト2"),
    ];
    const sorted = sortListSetsByName(listSets);
    expect(sorted.map((ls) => ls.id)).toEqual([2, 1, 4, 3]);
  });

  it("sortTemplatesByFirstTagAndTitle が未分類先頭・第1タグ名昇順・テンプレート名昇順でソートすること", () => {
    const tags = [
      createTag(1, "営業", 1),
      createTag(2, "開発", 2),
      createTag(3, "案内10", 3),
      createTag(4, "案内2", 4),
    ];
    const templates = [
      createTemplate(1, "テンプレートB", [2]),
      createTemplate(2, "テンプレートA", [2, 1]),
      createTemplate(3, "未分類B", []),
      createTemplate(4, "未分類A", []),
      createTemplate(5, "案内テンプレ10", [3]),
      createTemplate(6, "案内テンプレ2", [4]),
      createTemplate(7, "孤立タグテンプレ", [999]),
      createTemplate(8, "営業テンプレ", [1]),
    ];

    const sorted = sortTemplatesByFirstTagAndTitle(templates, tags);
    expect(sorted.map((t) => t.title)).toEqual([
      "孤立タグテンプレ",
      "未分類A",
      "未分類B",
      "案内テンプレ2",
      "案内テンプレ10",
      "営業テンプレ",
      "テンプレートA",
      "テンプレートB",
    ]);
  });
});
