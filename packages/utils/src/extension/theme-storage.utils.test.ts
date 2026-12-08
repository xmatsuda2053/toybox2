import { describe, it, expect, vi } from "vitest";
import {
  applyInitialThemeFromCache,
  applyThemeToRoot,
  createThemeStorage,
  getSyncThemeCacheKey,
  resolveEffectiveTheme,
  type StorageAreaLike,
  type SyncStorageLike,
  type ThemeRootLike,
} from "./theme-storage.utils";

/**
 * 【theme-storage.utils 仕様（拡張機能共通テーマ永続化・適用ユーティリティ）】
 *
 * 1. ストレージ永続化（createThemeStorage）
 *    - 1-1. 指定したストレージキーで saveTheme / loadTheme が読み書きできること
 *    - 1-2. 未保存または不正値・例外発生時はデフォルト "system" を返すこと
 *
 * 2. 実効テーマ解決・ルート要素適用（resolveEffectiveTheme / applyThemeToRoot）
 *    - 2-1. system モード時は prefersDark に応じて dark / light を解決すること
 *    - 2-2. applyThemeToRoot が dark / light に応じて wa-dark / wa-light クラスおよび data-theme 属性を正しく切り替えること
 *
 * 3. 初期テーマ同期キャッシュ（saveTheme 同期ミラー / applyInitialThemeFromCache）
 *    - 3-1. saveTheme 時に同期キャッシュへテーマ値が書き込まれ、applyInitialThemeFromCache で即座に適用できること
 *    - 3-2. キャッシュ未保存時はシステム設定（prefersDark）に従って初期テーマが適用されること
 */

describe("theme-storage.utils", () => {
  it("1-1. 指定したストレージキーで saveTheme / loadTheme が読み書きできること", async () => {
    const store: Record<string, unknown> = {};
    const area: StorageAreaLike = {
      get: vi.fn(async (key: string) => ({ [key]: store[key] })),
      set: vi.fn(async (items: Record<string, unknown>) => {
        Object.assign(store, items);
      }),
    };

    const storage = createThemeStorage("custom_app_theme");
    await storage.saveTheme("dark", area);
    expect(store["custom_app_theme"]).toBe("dark");
    await expect(storage.loadTheme(area)).resolves.toBe("dark");
  });

  it("1-2. 未保存または不正値・例外発生時はデフォルト system を返すこと", async () => {
    const storage = createThemeStorage("custom_app_theme");
    const emptyArea: StorageAreaLike = {
      get: vi.fn(async () => ({})),
      set: vi.fn(async () => {}),
    };
    await expect(storage.loadTheme(emptyArea)).resolves.toBe("system");

    const invalidArea: StorageAreaLike = {
      get: vi.fn(async () => ({ custom_app_theme: "invalid" })),
      set: vi.fn(async () => {}),
    };
    await expect(storage.loadTheme(invalidArea)).resolves.toBe("system");

    const errorArea: StorageAreaLike = {
      get: vi.fn(async () => {
        throw new Error("read error");
      }),
      set: vi.fn(async () => {}),
    };
    await expect(storage.loadTheme(errorArea)).resolves.toBe("system");
  });

  it("2-1. system モード時は prefersDark に応じて dark / light を解決すること", () => {
    expect(resolveEffectiveTheme("system", true)).toBe("dark");
    expect(resolveEffectiveTheme("system", false)).toBe("light");
    expect(resolveEffectiveTheme("dark", false)).toBe("dark");
    expect(resolveEffectiveTheme("light", true)).toBe("light");
  });

  it("2-2. applyThemeToRoot が dark / light に応じて wa-dark / wa-light クラスおよび data-theme 属性を正しく切り替えること", () => {
    const add = vi.fn();
    const remove = vi.fn();
    const setAttribute = vi.fn();
    const root: ThemeRootLike = {
      classList: { add, remove },
      setAttribute,
    };

    applyThemeToRoot("dark", root, false);
    expect(remove).toHaveBeenCalledWith("wa-light");
    expect(add).toHaveBeenCalledWith("wa-dark");
    expect(setAttribute).toHaveBeenCalledWith("data-theme", "dark");

    applyThemeToRoot("light", root, true);
    expect(remove).toHaveBeenCalledWith("wa-dark");
    expect(add).toHaveBeenCalledWith("wa-light");
    expect(setAttribute).toHaveBeenCalledWith("data-theme", "light");
  });

  it("3-1. saveTheme で同期キャッシュが更新され、applyInitialThemeFromCache で同期適用できること", async () => {
    const store: Record<string, unknown> = {};
    const area: StorageAreaLike = {
      get: vi.fn(async (key: string) => ({ [key]: store[key] })),
      set: vi.fn(async (items: Record<string, unknown>) => {
        Object.assign(store, items);
      }),
    };
    const syncStore = new Map<string, string>();
    const syncCache: SyncStorageLike = {
      getItem: (k) => syncStore.get(k) ?? null,
      setItem: (k, v) => {
        syncStore.set(k, v);
      },
    };
    const root: ThemeRootLike = {
      classList: { add: vi.fn(), remove: vi.fn() },
      setAttribute: vi.fn(),
    };

    const storage = createThemeStorage("hubaddress_theme", {
      syncStorage: syncCache,
    });
    await storage.saveTheme("dark", area);
    expect(syncStore.get(getSyncThemeCacheKey("hubaddress_theme"))).toBe(
      "dark",
    );

    const applied = applyInitialThemeFromCache(
      "hubaddress_theme",
      root,
      syncCache,
      false,
    );
    expect(applied).toBe("dark");
    expect(root.classList.add).toHaveBeenCalledWith("wa-dark");
    expect(root.setAttribute).toHaveBeenCalledWith("data-theme", "dark");
  });

  it("3-2. 同期キャッシュ未保存時は prefersDark に従って初期テーマを適用すること", () => {
    const emptyCache: SyncStorageLike = {
      getItem: () => null,
      setItem: () => {},
    };
    const root: ThemeRootLike = {
      classList: { add: vi.fn(), remove: vi.fn() },
      setAttribute: vi.fn(),
    };

    const applied = applyInitialThemeFromCache(
      "huboffice_theme",
      root,
      emptyCache,
      true,
    );
    expect(applied).toBe("system");
    expect(root.classList.add).toHaveBeenCalledWith("wa-dark");
    expect(root.setAttribute).toHaveBeenCalledWith("data-theme", "dark");
  });
});
