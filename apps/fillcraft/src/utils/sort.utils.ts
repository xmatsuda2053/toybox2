import type {
  ListSetRecord,
  TagRecord,
  TemplateRecord,
} from "../db/models/index";

/**
 * 日本語ロケールと数値の自然順（例: "2" < "10"）で文字列を昇順比較する
 */
export function compareJaNames(a: string, b: string): number {
  return a.localeCompare(b, "ja", { numeric: true });
}

function sortByNameAndId<T extends { id?: number; name: string }>(
  items: readonly T[],
): T[] {
  return [...items].sort(
    (a, b) => compareJaNames(a.name, b.name) || (a.id ?? 0) - (b.id ?? 0),
  );
}

/**
 * タグ一覧をタグ名昇順・ID昇順でソートした新しい配列を返す
 */
export function sortTagsByName(tags: readonly TagRecord[]): TagRecord[] {
  return sortByNameAndId(tags);
}

/**
 * リストセット一覧をリストセット名昇順・ID昇順でソートした新しい配列を返す
 */
export function sortListSetsByName(
  listSets: readonly ListSetRecord[],
): ListSetRecord[] {
  return sortByNameAndId(listSets);
}

function getFirstTagName(
  template: TemplateRecord,
  tagNameMap: ReadonlyMap<number, string>,
): string | null {
  const firstTagId = template.tagIds[0];
  if (firstTagId === undefined) return null;
  return tagNameMap.get(firstTagId) ?? null;
}

function compareTemplatesByFirstTagAndTitle(
  a: TemplateRecord,
  b: TemplateRecord,
  tagNameMap: ReadonlyMap<number, string>,
): number {
  const tagNameA = getFirstTagName(a, tagNameMap);
  const tagNameB = getFirstTagName(b, tagNameMap);

  if (tagNameA === null && tagNameB !== null) return -1;
  if (tagNameA !== null && tagNameB === null) return 1;
  if (tagNameA !== null && tagNameB !== null) {
    const tagCompare = compareJaNames(tagNameA, tagNameB);
    if (tagCompare !== 0) return tagCompare;
  }

  return compareJaNames(a.title, b.title) || (a.id ?? 0) - (b.id ?? 0);
}

/**
 * テンプレート一覧を「未分類先頭」→「第1タグ（tagIds[0]）名昇順」→「テンプレート名昇順」→「ID昇順」でソートする
 */
export function sortTemplatesByFirstTagAndTitle(
  templates: readonly TemplateRecord[],
  tags: readonly TagRecord[],
): TemplateRecord[] {
  const tagNameMap = new Map<number, string>();
  for (const tag of tags) {
    if (tag.id !== undefined) {
      tagNameMap.set(tag.id, tag.name);
    }
  }
  return [...templates].sort((a, b) =>
    compareTemplatesByFirstTagAndTitle(a, b, tagNameMap),
  );
}
