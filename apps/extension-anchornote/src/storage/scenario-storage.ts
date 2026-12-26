import { resolveStorageArea, type StorageAreaLike } from "@shared/utils";
import type { AnchorNoteSettings, GuideScenario } from "../models/guide.model";
import { isDisplayMode } from "../messaging/messages";

export const SCENARIOS_STORAGE_KEY = "anchornote_scenarios";
export const SETTINGS_STORAGE_KEY = "anchornote_settings";

export const DEFAULT_ANCHORNOTE_SETTINGS: AnchorNoteSettings = {
  autoShowOnLoad: true,
  defaultDisplayMode: "hover",
  blockedOrigins: [],
};

/**
 * 保存済みシナリオ一覧を読み込む
 */
export async function loadScenarios(
  storageArea?: StorageAreaLike,
): Promise<GuideScenario[]> {
  const area = resolveStorageArea(storageArea);
  if (!area) {
    return [];
  }

  try {
    const result = await area.get(SCENARIOS_STORAGE_KEY);
    const raw = result[SCENARIOS_STORAGE_KEY];
    return Array.isArray(raw) ? (raw as GuideScenario[]) : [];
  } catch {
    return [];
  }
}

/**
 * シナリオ一覧を保存する
 */
export async function saveScenarios(
  scenarios: readonly GuideScenario[],
  storageArea?: StorageAreaLike,
): Promise<void> {
  const area = resolveStorageArea(storageArea);
  if (!area) {
    return;
  }
  await area.set({ [SCENARIOS_STORAGE_KEY]: [...scenarios] });
}

/**
 * シナリオを 1 件追加または更新して保存する
 */
export async function upsertScenario(
  scenario: GuideScenario,
  storageArea?: StorageAreaLike,
): Promise<GuideScenario[]> {
  const current = await loadScenarios(storageArea);
  const idx = current.findIndex((item) => item.id === scenario.id);
  const next =
    idx >= 0
      ? current.map((item, i) => (i === idx ? scenario : item))
      : [...current, scenario];
  await saveScenarios(next, storageArea);
  return next;
}

/**
 * 指定 ID のシナリオを削除する
 */
export async function deleteScenario(
  scenarioId: string,
  storageArea?: StorageAreaLike,
): Promise<GuideScenario[]> {
  const current = await loadScenarios(storageArea);
  const next = current.filter((item) => item.id !== scenarioId);
  await saveScenarios(next, storageArea);
  return next;
}

/**
 * アプリ設定を読み込み、欠損項目をデフォルト値で補完する
 */
export async function loadSettings(
  storageArea?: StorageAreaLike,
): Promise<AnchorNoteSettings> {
  const area = resolveStorageArea(storageArea);
  if (!area) {
    return { ...DEFAULT_ANCHORNOTE_SETTINGS };
  }

  try {
    const result = await area.get(SETTINGS_STORAGE_KEY);
    const raw = result[SETTINGS_STORAGE_KEY];
    if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
      return { ...DEFAULT_ANCHORNOTE_SETTINGS };
    }
    const obj = raw as Partial<AnchorNoteSettings>;
    return {
      autoShowOnLoad:
        typeof obj.autoShowOnLoad === "boolean"
          ? obj.autoShowOnLoad
          : DEFAULT_ANCHORNOTE_SETTINGS.autoShowOnLoad,
      defaultDisplayMode: isDisplayMode(obj.defaultDisplayMode)
        ? obj.defaultDisplayMode
        : DEFAULT_ANCHORNOTE_SETTINGS.defaultDisplayMode,
      blockedOrigins: Array.isArray(obj.blockedOrigins)
        ? obj.blockedOrigins.filter(
            (item): item is string => typeof item === "string",
          )
        : [],
    };
  } catch {
    return { ...DEFAULT_ANCHORNOTE_SETTINGS };
  }
}

/**
 * アプリ設定を保存する
 */
export async function saveSettings(
  settings: AnchorNoteSettings,
  storageArea?: StorageAreaLike,
): Promise<void> {
  const area = resolveStorageArea(storageArea);
  if (!area) {
    return;
  }
  await area.set({ [SETTINGS_STORAGE_KEY]: settings });
}
