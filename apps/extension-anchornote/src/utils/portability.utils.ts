import type {
  AllowedAssetMimeType,
  AnchorNoteExportEnvelope,
  ExportedAsset,
  GuideScenario,
} from "../models/guide.model";

export const ANCHORNOTE_EXPORT_SCHEMA_VERSION = 1 as const;

export type ImportMergeStrategy = "overwrite" | "skip" | "duplicate";

export interface ExportEnvelopeOptions {
  readonly scenarioIds?: readonly string[];
  readonly assets?: readonly ExportedAsset[];
  readonly exportedAt?: string;
}

export type ImportValidationResult =
  | { readonly ok: true; readonly envelope: AnchorNoteExportEnvelope }
  | { readonly ok: false; readonly error: string };

export interface MergeScenariosResult {
  readonly merged: GuideScenario[];
  readonly addedCount: number;
  readonly updatedCount: number;
  readonly skippedCount: number;
}

const ALLOWED_MIME_TYPES: readonly AllowedAssetMimeType[] = [
  "image/png",
  "image/jpeg",
  "image/webp",
];

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidScenarioLike(value: unknown): value is GuideScenario {
  if (!isPlainRecord(value)) {
    return false;
  }
  return (
    typeof value.id === "string" &&
    value.id.length > 0 &&
    typeof value.title === "string" &&
    typeof value.enabled === "boolean" &&
    isPlainRecord(value.urlRule) &&
    typeof value.urlRule.pattern === "string" &&
    Array.isArray(value.steps)
  );
}

function isValidAssetLike(value: unknown): value is ExportedAsset {
  if (!isPlainRecord(value)) {
    return false;
  }
  return (
    typeof value.id === "string" &&
    value.id.length > 0 &&
    typeof value.mimeType === "string" &&
    (ALLOWED_MIME_TYPES as readonly string[]).includes(value.mimeType) &&
    typeof value.sha256 === "string" &&
    value.encoding === "base64" &&
    typeof value.data === "string"
  );
}

/**
 * シナリオ群から参照されている画像アセット ID の集合を抽出する
 */
export function collectReferencedAssetIds(
  scenarios: readonly GuideScenario[],
): Set<string> {
  const ids = new Set<string>();
  for (const scenario of scenarios) {
    for (const step of scenario.steps) {
      for (const attachment of step.attachments ?? []) {
        if (attachment.assetId) {
          ids.add(attachment.assetId);
        }
      }
    }
  }
  return ids;
}

/**
 * 指定シナリオ群と関連アセットのみを含むエクスポート用 JSON エンベロープを構築する
 */
export function createExportEnvelope(
  scenarios: readonly GuideScenario[],
  options?: ExportEnvelopeOptions,
): AnchorNoteExportEnvelope {
  const targetScenarios = options?.scenarioIds
    ? scenarios.filter((s) => options.scenarioIds?.includes(s.id))
    : [...scenarios];

  const referencedIds = collectReferencedAssetIds(targetScenarios);
  const filteredAssets = (options?.assets ?? []).filter((asset) =>
    referencedIds.has(asset.id),
  );

  return {
    schemaVersion: ANCHORNOTE_EXPORT_SCHEMA_VERSION,
    app: "AnchorNote",
    exportedAt: options?.exportedAt ?? new Date().toISOString(),
    scenarios: targetScenarios,
    assets: filteredAssets,
  };
}

/**
 * インポートされた JSON 文字列を解析・検証し、危険な MIME 型や非対応スキーマを拒否する
 */
export function parseAndValidateImportJson(
  rawJson: string,
): ImportValidationResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: "JSON の構文解析に失敗しました。" };
  }

  if (!isPlainRecord(parsed)) {
    return { ok: false, error: "設定データのルート形式が不正です。" };
  }
  if (
    parsed.app !== "AnchorNote" ||
    parsed.schemaVersion !== ANCHORNOTE_EXPORT_SCHEMA_VERSION
  ) {
    return {
      ok: false,
      error: "非対応のアプリ形式またはスキーマバージョンです。",
    };
  }
  if (
    !Array.isArray(parsed.scenarios) ||
    !parsed.scenarios.every(isValidScenarioLike)
  ) {
    return { ok: false, error: "シナリオ配列の形式が不正です。" };
  }
  const assetsRaw = parsed.assets ?? [];
  if (!Array.isArray(assetsRaw) || !assetsRaw.every(isValidAssetLike)) {
    return {
      ok: false,
      error: "許可されていない形式のアセットが含まれています。",
    };
  }

  return {
    ok: true,
    envelope: {
      schemaVersion: ANCHORNOTE_EXPORT_SCHEMA_VERSION,
      app: "AnchorNote",
      exportedAt:
        typeof parsed.exportedAt === "string"
          ? parsed.exportedAt
          : new Date().toISOString(),
      scenarios: parsed.scenarios,
      assets: assetsRaw,
    },
  };
}

function createUniqueScenarioId(
  baseId: string,
  usedIds: ReadonlySet<string>,
): string {
  let index = 1;
  let candidate = `${baseId}-copy-${index}`;
  while (usedIds.has(candidate)) {
    index += 1;
    candidate = `${baseId}-copy-${index}`;
  }
  return candidate;
}

/**
 * 既存シナリオへインポートシナリオを衝突解決戦略（overwrite / skip / duplicate）に従って統合する
 */
export function mergeScenarios(
  existing: readonly GuideScenario[],
  incoming: readonly GuideScenario[],
  strategy: ImportMergeStrategy,
): MergeScenariosResult {
  const merged = [...existing];
  const indexById = new Map(merged.map((s, idx) => [s.id, idx]));
  const usedIds = new Set(merged.map((s) => s.id));

  let addedCount = 0;
  let updatedCount = 0;
  let skippedCount = 0;

  for (const item of incoming) {
    const existingIndex = indexById.get(item.id);
    if (existingIndex === undefined) {
      merged.push(item);
      indexById.set(item.id, merged.length - 1);
      usedIds.add(item.id);
      addedCount += 1;
      continue;
    }

    if (strategy === "skip") {
      skippedCount += 1;
      continue;
    }

    if (strategy === "overwrite") {
      merged[existingIndex] = item;
      updatedCount += 1;
      continue;
    }

    const newId = createUniqueScenarioId(item.id, usedIds);
    merged.push({ ...item, id: newId });
    indexById.set(newId, merged.length - 1);
    usedIds.add(newId);
    addedCount += 1;
  }

  return { merged, addedCount, updatedCount, skippedCount };
}
