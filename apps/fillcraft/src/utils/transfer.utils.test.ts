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
 *    - date / datetime の dateOutputFormat・includeWeekday・bulleted・範囲指定設定（rangeEnabled / rangeDays / rangeHours）を正しく保持し、未指定・不正値時は既定値へ正規化すること
 *    - text の文字列編集オプション（textCaseMode / commaSeparated / autoWrap / leadingSpace）をインポート時に保持・正規化すること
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
      inlineOptions: ["高", "中", "低"],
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

  it("date / datetime の dateOutputFormat および bulleted をインポート時に保持・正規化すること", () => {
    const rawPayload = {
      kind: "fillcraft-template",
      version: 1,
      exportedAt: now.toISOString(),
      template: {
        title: "日付形式テスト",
        content: "{{d1}} {{d2}} {{d3}}",
        parameters: [
          {
            name: "d1",
            type: "date",
            dateDefaultMode: "today",
            dateOutputFormat: "japanese",
            bulleted: true,
          },
          {
            name: "d2",
            type: "datetime",
            dateDefaultMode: "empty",
            dateOutputFormat: "compact",
            bulleted: "invalid",
          },
          {
            name: "d3",
            type: "date",
            dateDefaultMode: "today",
            dateOutputFormat: "invalid",
          },
        ],
      },
    };
    const parsed = parseTransferImportJson(JSON.stringify(rawPayload));
    expect(parsed.kind).toBe("fillcraft-template");
    if (parsed.kind === "fillcraft-template") {
      expect(parsed.template.parameters).toEqual([
        {
          name: "d1",
          type: "date",
          dateDefaultMode: "today",
          dateOutputFormat: "japanese",
          bulleted: true,
        },
        {
          name: "d2",
          type: "datetime",
          dateDefaultMode: "empty",
          dateOutputFormat: "compact",
        },
        {
          name: "d3",
          type: "date",
          dateDefaultMode: "today",
          dateOutputFormat: "western",
        },
      ]);
    }
  });

  it("date / datetime の範囲指定設定（rangeEnabled / rangeDays / rangeHours）をインポート時に保持し不正値を正規化すること", () => {
    const rawPayload = {
      kind: "fillcraft-template",
      version: 1,
      exportedAt: now.toISOString(),
      template: {
        title: "日付範囲テスト",
        content: "{{r1}} {{r2}}",
        parameters: [
          {
            name: "r1",
            type: "datetime",
            dateDefaultMode: "today",
            dateOutputFormat: "western",
            rangeEnabled: true,
            rangeDays: 1,
            rangeHours: 2,
          },
          {
            name: "r2",
            type: "date",
            dateDefaultMode: "empty",
            dateOutputFormat: "western",
            rangeEnabled: "yes",
            rangeDays: -1,
            rangeHours: 1.5,
          },
        ],
      },
    };
    const parsed = parseTransferImportJson(JSON.stringify(rawPayload));
    expect(parsed.kind).toBe("fillcraft-template");
    if (parsed.kind === "fillcraft-template") {
      expect(parsed.template.parameters).toEqual([
        {
          name: "r1",
          type: "datetime",
          dateDefaultMode: "today",
          dateOutputFormat: "western",
          rangeEnabled: true,
          rangeDays: 1,
          rangeHours: 2,
        },
        {
          name: "r2",
          type: "date",
          dateDefaultMode: "empty",
          dateOutputFormat: "western",
        },
      ]);
    }
  });

  it("date / datetime の includeWeekday=false をインポート時に保持し、true や不正値は既定値（曜日あり）へ正規化すること", () => {
    const rawPayload = {
      kind: "fillcraft-template",
      version: 1,
      exportedAt: now.toISOString(),
      template: {
        title: "曜日有無テスト",
        content: "{{w1}} {{w2}} {{w3}}",
        parameters: [
          {
            name: "w1",
            type: "datetime",
            dateDefaultMode: "today",
            dateOutputFormat: "western",
            includeWeekday: false,
          },
          {
            name: "w2",
            type: "date",
            dateDefaultMode: "today",
            dateOutputFormat: "japanese",
            includeWeekday: true,
          },
          {
            name: "w3",
            type: "datetime",
            dateDefaultMode: "empty",
            dateOutputFormat: "western",
            includeWeekday: "no",
          },
        ],
      },
    };
    const parsed = parseTransferImportJson(JSON.stringify(rawPayload));
    expect(parsed.kind).toBe("fillcraft-template");
    if (parsed.kind === "fillcraft-template") {
      expect(parsed.template.parameters).toEqual([
        {
          name: "w1",
          type: "datetime",
          dateDefaultMode: "today",
          dateOutputFormat: "western",
          includeWeekday: false,
        },
        {
          name: "w2",
          type: "date",
          dateDefaultMode: "today",
          dateOutputFormat: "japanese",
        },
        {
          name: "w3",
          type: "datetime",
          dateDefaultMode: "empty",
          dateOutputFormat: "western",
        },
      ]);
    }
  });

  it("text の文字列編集オプションをインポート時に保持し、不正値は安全な既定値へ正規化すること", () => {
    const rawPayload = {
      kind: "fillcraft-template",
      version: 1,
      exportedAt: now.toISOString(),
      template: {
        title: "文字列編集オプションテスト",
        content: "{{t1}} {{t2}}",
        parameters: [
          {
            name: "t1",
            type: "text",
            multiline: true,
            bulleted: true,
            defaultValue: "",
            textCaseMode: "fullwidth",
            commaSeparated: true,
            autoWrapEnabled: true,
            autoWrapLength: 20,
            leadingSpaceEnabled: true,
            leadingSpaceLength: 2,
          },
          {
            name: "t2",
            type: "text",
            multiline: false,
            bulleted: false,
            defaultValue: "",
            textCaseMode: "invalid",
            commaSeparated: "yes",
            autoWrapEnabled: true,
            autoWrapLength: -5,
            leadingSpaceEnabled: true,
            leadingSpaceLength: 0,
          },
        ],
      },
    };

    const parsed = parseTransferImportJson(JSON.stringify(rawPayload));
    expect(parsed.kind).toBe("fillcraft-template");
    if (parsed.kind === "fillcraft-template") {
      expect(parsed.template.parameters).toEqual([
        {
          name: "t1",
          type: "text",
          multiline: true,
          bulleted: true,
          defaultValue: "",
          textCaseMode: "fullwidth",
          commaSeparated: true,
          autoWrapEnabled: true,
          autoWrapLength: 20,
          leadingSpaceEnabled: true,
          leadingSpaceLength: 2,
        },
        {
          name: "t2",
          type: "text",
          multiline: false,
          bulleted: false,
          defaultValue: "",
          textCaseMode: "default",
          commaSeparated: false,
          autoWrapEnabled: false,
          leadingSpaceEnabled: false,
        },
      ]);
    }
  });

  it("normalizeImportedParameters で外部リストセット参照を inlineOptions へ自己完結展開すること", () => {
    const normalized = normalizeImportedParameters(
      template.parameters,
      listSets,
    );
    expect(normalized[0]).toEqual({
      name: "優先度",
      type: "select",
      inlineOptions: ["高", "中", "低"],
      defaultValue: "中",
    });
  });

  it("parseTransferImportJson で fiscalYear パラメータの設定を保持し不正値を既定値へ正規化すること", () => {
    const rawPayload = {
      kind: "fillcraft-template",
      version: 1,
      exportedAt: now.toISOString(),
      template: {
        title: "年度テンプレート",
        content: "{{年度A}} {{年度B}}",
        parameters: [
          {
            name: "年度A",
            type: "fiscalYear",
            fiscalYearOutputFormat: "japaneseShort",
            fullwidth: true,
          },
          {
            name: "年度B",
            type: "fiscalYear",
            fiscalYearOutputFormat: "invalid",
            fullwidth: "yes",
          },
        ],
      },
    };

    const parsed = parseTransferImportJson(JSON.stringify(rawPayload));
    expect(parsed.kind).toBe("fillcraft-template");
    if (parsed.kind === "fillcraft-template") {
      expect(parsed.template.parameters).toEqual([
        {
          name: "年度A",
          type: "fiscalYear",
          fiscalYearOutputFormat: "japaneseShort",
          fullwidth: true,
        },
        {
          name: "年度B",
          type: "fiscalYear",
          fiscalYearOutputFormat: "western",
          fullwidth: false,
        },
      ]);
    }
  });
});
