import { describe, it, expect } from "vitest";
import type {
  ListSetRecord,
  TagRecord,
  TemplateRecord,
} from "../db/models/index";
import {
  buildFullExportPayload,
  buildSingleTemplateExportPayload,
  normalizeImportedParameters,
  parseTransferImportJson,
} from "./transfer.utils";

/**
 * テスト仕様一覧:
 * 1. buildFullExportPayload:
 *    - 全タグ・リストセット・テンプレートを含む fillcraft-full ペイロードを生成すること
 * 2. buildSingleTemplateExportPayload:
 *    - タグ（tagIds）を含めず、外部 listSetId 参照を inlineOptions へ自己完結展開した fillcraft-template ペイロードを生成すること
 * 3. parseTransferImportJson:
 *    - fillcraft-full および fillcraft-template JSON を正しく検証・パースすること
 *    - 不正な JSON・未知の kind・必須項目欠落時に日本語エラーをスローすること
 * 4. normalizeImportedParameters:
 *    - 1本単位インポート時に参照先の listSet 選択肢を inlineOptions へ重複なく展開し listSetId を除去すること
 */

describe("transfer.utils", () => {
  const now = new Date("2026-12-06T00:00:00.000Z");

  const tags: TagRecord[] = [
    {
      id: 10,
      name: "業務",
      colorVariant: "brand",
      order: 1,
      createdAt: now,
      updatedAt: now,
    },
  ];

  const listSets: ListSetRecord[] = [
    {
      id: 20,
      name: "優先度",
      options: ["高", "中", "低"],
      createdAt: now,
      updatedAt: now,
    },
  ];

  const template: TemplateRecord = {
    id: 30,
    title: "連絡テンプレート",
    content: "{{優先度}} {{件名}}",
    tagIds: [10],
    parameters: [
      {
        name: "優先度",
        type: "select",
        listSetId: 20,
        inlineOptions: ["最優先"],
        defaultValue: "中",
      },
      {
        name: "件名",
        type: "text",
        multiline: false,
        bulleted: false,
        defaultValue: "定例",
      },
    ],
    createdAt: now,
    updatedAt: now,
  };

  it("buildFullExportPayload で全量エクスポート用 JSON 構造を生成すること", () => {
    const payload = buildFullExportPayload(tags, listSets, [template], now);
    expect(payload.kind).toBe("fillcraft-full");
    expect(payload.version).toBe(1);
    expect(payload.tags).toHaveLength(1);
    expect(payload.listSets).toHaveLength(1);
    expect(payload.templates[0]?.tagIds).toEqual([10]);
  });

  it("buildSingleTemplateExportPayload でタグを除外しリストセット参照を自己完結展開すること", () => {
    const payload = buildSingleTemplateExportPayload(template, listSets, now);
    expect(payload.kind).toBe("fillcraft-template");
    expect("tagIds" in payload.template).toBe(false);
    expect(payload.template.parameters[0]).toEqual({
      name: "優先度",
      type: "select",
      inlineOptions: ["高", "中", "低", "最優先"],
      defaultValue: "中",
    });
  });

  it("parseTransferImportJson で正常データを受理し不正データを拒否すること", () => {
    const fullJson = JSON.stringify(
      buildFullExportPayload(tags, listSets, [template], now),
    );
    const parsedFull = parseTransferImportJson(fullJson);
    expect(parsedFull.kind).toBe("fillcraft-full");

    const singleJson = JSON.stringify(
      buildSingleTemplateExportPayload(template, listSets, now),
    );
    const parsedSingle = parseTransferImportJson(singleJson);
    expect(parsedSingle.kind).toBe("fillcraft-template");

    expect(() => parseTransferImportJson("{invalid")).toThrow();
    expect(() =>
      parseTransferImportJson(JSON.stringify({ kind: "unknown", version: 1 })),
    ).toThrow();
  });

  it("normalizeImportedParameters で外部リストセット参照を inlineOptions へ自己完結展開すること", () => {
    const normalized = normalizeImportedParameters(
      template.parameters,
      listSets,
    );
    expect(normalized[0]).toEqual({
      name: "優先度",
      type: "select",
      inlineOptions: ["高", "中", "低", "最優先"],
      defaultValue: "中",
    });
  });
});
