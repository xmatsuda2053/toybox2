import { describe, it, expect } from "vitest";
import {
  ANCHORNOTE_EXPORT_SCHEMA_VERSION,
  createExportEnvelope,
  parseAndValidateImportJson,
  mergeScenarios,
  collectReferencedAssetIds,
} from "./portability.utils";
import type { GuideScenario } from "../models/guide.model";

/**
 * テスト仕様一覧:
 * - createExportEnvelope が全件または選択 ID 指定でエンベロープ構造 JSON と関連アセットのみを出力すること
 * - parseAndValidateImportJson が正常 JSON を受理し、未知 schemaVersion や image/svg+xml アセットを拒否すること
 * - mergeScenarios が overwrite / skip / duplicate の各戦略で正しく統合件数を返すこと
 * - collectReferencedAssetIds がシナリオ内全ステップから参照中 assetId 集合を抽出すること
 */

function makeScenario(
  id: string,
  title: string,
  assetIds: string[] = [],
): GuideScenario {
  return {
    id,
    title,
    description: "",
    enabled: true,
    urlRule: { type: "prefix", pattern: "https://example.com/" },
    defaultDisplayMode: "hover",
    autoShowOnLoad: true,
    steps: [
      {
        id: `${id}-step-1`,
        order: 1,
        title: "Step 1",
        memoMarkdown: "メモ",
        anchor: { primary: "#btn", fallbacks: [] },
        tone: "info",
        highlightBorder: true,
        showArrowFromPrev: false,
        attachments: assetIds.map((assetId) => ({ assetId })),
      },
    ],
    createdAt: "2026-12-26T00:00:00.000Z",
    updatedAt: "2026-12-26T00:00:00.000Z",
  };
}

describe("エクスポート / インポート ユーティリティ", () => {
  it("createExportEnvelope が指定シナリオ ID と参照中の画像アセットのみを出力すること", () => {
    const s1 = makeScenario("s1", "A", ["ast_1"]);
    const s2 = makeScenario("s2", "B", ["ast_2"]);

    const envelope = createExportEnvelope([s1, s2], {
      scenarioIds: ["s1"],
      assets: [
        {
          id: "ast_1",
          mimeType: "image/png",
          sha256: "abc",
          encoding: "base64",
          data: "AAAA",
        },
        {
          id: "ast_2",
          mimeType: "image/png",
          sha256: "def",
          encoding: "base64",
          data: "BBBB",
        },
      ],
    });

    expect(envelope.schemaVersion).toBe(ANCHORNOTE_EXPORT_SCHEMA_VERSION);
    expect(envelope.app).toBe("AnchorNote");
    expect(envelope.scenarios.map((s) => s.id)).toEqual(["s1"]);
    expect(envelope.assets.map((a) => a.id)).toEqual(["ast_1"]);
  });

  it("parseAndValidateImportJson が不正 JSON・非対応バージョン・SVG アセットを拒否すること", () => {
    expect(parseAndValidateImportJson("{broken").ok).toBe(false);

    const wrongVersion = JSON.stringify({
      schemaVersion: 99,
      app: "AnchorNote",
      exportedAt: "2026-12-26T00:00:00.000Z",
      scenarios: [],
      assets: [],
    });
    expect(parseAndValidateImportJson(wrongVersion).ok).toBe(false);

    const svgAsset = JSON.stringify({
      schemaVersion: 1,
      app: "AnchorNote",
      exportedAt: "2026-12-26T00:00:00.000Z",
      scenarios: [],
      assets: [
        {
          id: "ast_svg",
          mimeType: "image/svg+xml",
          sha256: "000",
          encoding: "base64",
          data: "PHN2Zz4=",
        },
      ],
    });
    expect(parseAndValidateImportJson(svgAsset).ok).toBe(false);

    const validJson = JSON.stringify(
      createExportEnvelope([makeScenario("s1", "有効")]),
    );
    const parsed = parseAndValidateImportJson(validJson);
    expect(parsed.ok).toBe(true);
  });

  it("mergeScenarios が overwrite / skip / duplicate を正しく処理すること", () => {
    const existing = [makeScenario("s1", "既存1"), makeScenario("s2", "既存2")];
    const incoming = [makeScenario("s1", "新1"), makeScenario("s3", "新3")];

    const overwritten = mergeScenarios(existing, incoming, "overwrite");
    expect(overwritten.addedCount).toBe(1);
    expect(overwritten.updatedCount).toBe(1);
    expect(overwritten.merged.find((s) => s.id === "s1")?.title).toBe("新1");

    const skipped = mergeScenarios(existing, incoming, "skip");
    expect(skipped.skippedCount).toBe(1);
    expect(skipped.addedCount).toBe(1);
    expect(skipped.merged.find((s) => s.id === "s1")?.title).toBe("既存1");

    const duplicated = mergeScenarios(existing, incoming, "duplicate");
    expect(duplicated.merged).toHaveLength(4);
    expect(duplicated.addedCount).toBe(2);
  });

  it("collectReferencedAssetIds が全シナリオから重複なく assetId を収集すること", () => {
    const ids = collectReferencedAssetIds([
      makeScenario("s1", "A", ["ast_1", "ast_2"]),
      makeScenario("s2", "B", ["ast_2", "ast_3"]),
    ]);
    expect(Array.from(ids).sort()).toEqual(["ast_1", "ast_2", "ast_3"]);
  });
});
