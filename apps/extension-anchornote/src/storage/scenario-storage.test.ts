import { describe, it, expect } from "vitest";
import {
  SCENARIOS_STORAGE_KEY,
  SETTINGS_STORAGE_KEY,
  loadScenarios,
  saveScenarios,
  upsertScenario,
  deleteScenario,
  loadSettings,
  saveSettings,
} from "./scenario-storage";
import type { StorageAreaLike } from "@shared/utils";
import type { GuideScenario } from "../models/guide.model";

/**
 * テスト仕様一覧:
 * - loadScenarios / saveScenarios が chrome.storage.local 互換領域へ配列を永続化できること
 * - upsertScenario が既存シナリオの更新および新規追加を行えること
 * - deleteScenario が指定 ID のシナリオを削除すること
 * - loadSettings / saveSettings がデフォルト値フォールバック付きで設定を永続化できること
 */

function createMemoryStorageArea(): StorageAreaLike {
  const store = new Map<string, unknown>();
  return {
    get: async (key: string) =>
      store.has(key) ? { [key]: store.get(key) } : {},
    set: async (items: Record<string, unknown>) => {
      for (const [k, v] of Object.entries(items)) {
        store.set(k, v);
      }
    },
  };
}

function makeScenario(id: string, title: string): GuideScenario {
  return {
    id,
    title,
    description: "",
    enabled: true,
    urlRule: { type: "prefix", pattern: "https://example.com/" },
    defaultDisplayMode: "hover",
    autoShowOnLoad: true,
    steps: [],
    createdAt: "2026-12-26T00:00:00.000Z",
    updatedAt: "2026-12-26T00:00:00.000Z",
  };
}

describe("シナリオ・設定ストレージ", () => {
  it("loadScenarios / saveScenarios / upsertScenario / deleteScenario が正しく動作すること", async () => {
    const area = createMemoryStorageArea();
    expect(await loadScenarios(area)).toEqual([]);

    await saveScenarios([makeScenario("s1", "初期")], area);
    expect((await loadScenarios(area)).map((s) => s.title)).toEqual(["初期"]);

    await upsertScenario(makeScenario("s1", "更新後"), area);
    await upsertScenario(makeScenario("s2", "追加"), area);
    expect(await loadScenarios(area)).toHaveLength(2);
    expect((await loadScenarios(area))[0]?.title).toBe("更新後");

    await deleteScenario("s1", area);
    const remaining = await loadScenarios(area);
    expect(remaining.map((s) => s.id)).toEqual(["s2"]);
  });

  it("loadSettings / saveSettings がデフォルト値補完と保存を行えること", async () => {
    const area = createMemoryStorageArea();
    const initial = await loadSettings(area);
    expect(initial.autoShowOnLoad).toBe(true);
    expect(initial.defaultDisplayMode).toBe("hover");
    expect(initial.blockedOrigins).toEqual([]);

    await saveSettings(
      {
        autoShowOnLoad: false,
        defaultDisplayMode: "overview",
        blockedOrigins: ["https://secret.example.com/*"],
      },
      area,
    );

    const reloaded = await loadSettings(area);
    expect(reloaded).toEqual({
      autoShowOnLoad: false,
      defaultDisplayMode: "overview",
      blockedOrigins: ["https://secret.example.com/*"],
    });
    expect(SCENARIOS_STORAGE_KEY).toBe("anchornote_scenarios");
    expect(SETTINGS_STORAGE_KEY).toBe("anchornote_settings");
  });
});
