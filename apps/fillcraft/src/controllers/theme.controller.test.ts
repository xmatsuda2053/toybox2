import { describe, it, expect, vi, beforeEach } from "vitest";
import { ThemeController, type ThemeMode } from "./theme.controller";

/**
 * テスト仕様一覧:
 * 1. 初期化・ストレージ復元:
 *    - ストレージ未保存時はデフォルトモード "system" として初期化されること
 *    - ストレージに "dark" / "light" / "system" が保存されている場合、そのモードを復元すること
 *    - 不正な値が保存されている場合は "system" にフォールバックすること
 * 2. テーマ切替と永続化:
 *    - setTheme 呼び出しでテーマモード更新・ストレージ保存・DOMクラス(wa-light/wa-dark)・data-theme属性が反映されること
 *    - 同じテーマを再設定した場合は不要な通知を発行しないこと
 * 3. OS テーマ連動:
 *    - theme === "system" の状態で OS の prefers-color-scheme が変化した場合、resolvedTheme と DOM 属性が自動追従し通知されること
 *    - theme === "light" または "dark" のときは OS テーマ変化の影響を受けないこと
 * 4. クリーンアップ:
 *    - hostDisconnected 呼び出し時にメディアクエリのイベントリスナーを解除すること
 */

function createMockHost() {
  return {
    addController: vi.fn(),
    removeController: vi.fn(),
    requestUpdate: vi.fn(),
    updateComplete: Promise.resolve(true),
  };
}

describe("ThemeController", () => {
  let store: Map<string, string>;
  let mediaMatches: boolean;
  let mediaListeners: Set<(e: { matches: boolean }) => void>;
  let classes: Set<string>;
  let attrs: Map<string, string>;

  const createOptions = () => ({
    storageKey: "fillcraft_theme",
    storage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
    },
    matchMedia: (_query: string) => ({
      matches: mediaMatches,
      addEventListener: (
        _type: string,
        listener: (e: { matches: boolean }) => void,
      ) => {
        mediaListeners.add(listener);
      },
      removeEventListener: (
        _type: string,
        listener: (e: { matches: boolean }) => void,
      ) => {
        mediaListeners.delete(listener);
      },
    }),
    targetElement: {
      classList: {
        add: (...tokens: string[]) => tokens.forEach((t) => classes.add(t)),
        remove: (...tokens: string[]) =>
          tokens.forEach((t) => classes.delete(t)),
      },
      setAttribute: (name: string, value: string) => {
        attrs.set(name, value);
      },
    },
  });

  beforeEach(() => {
    store = new Map();
    mediaMatches = false;
    mediaListeners = new Set();
    classes = new Set();
    attrs = new Map();
  });

  it("ストレージ未保存時は system モードで初期化し、保存値がある場合は復元すること", () => {
    const controller1 = new ThemeController(createMockHost(), createOptions());
    expect(controller1.theme).toBe("system");
    expect(controller1.resolvedTheme).toBe("light");
    expect(classes.has("wa-light")).toBe(true);

    store.set("fillcraft_theme", "dark");
    const controller2 = new ThemeController(createMockHost(), createOptions());
    expect(controller2.theme).toBe("dark");
    expect(controller2.resolvedTheme).toBe("dark");
    expect(classes.has("wa-dark")).toBe(true);
    expect(attrs.get("data-theme")).toBe("dark");

    store.set("fillcraft_theme", "invalid");
    const controller3 = new ThemeController(createMockHost(), createOptions());
    expect(controller3.theme).toBe("system");
  });

  it("setTheme 呼び出しでストレージ保存・DOM反映・購読通知が行われること", () => {
    const host = createMockHost();
    const controller = new ThemeController(host, createOptions());
    const listener = vi.fn();
    controller.subscribe(listener);

    controller.setTheme("dark");
    expect(store.get("fillcraft_theme")).toBe("dark");
    expect(classes.has("wa-dark")).toBe(true);
    expect(classes.has("wa-light")).toBe(false);
    expect(attrs.get("data-theme")).toBe("dark");
    expect(listener).toHaveBeenCalledTimes(1);

    controller.setTheme("dark" as ThemeMode);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("system モード時は OS メディアクエリ変更に追従し、明示指定時は追従しないこと", () => {
    const controller = new ThemeController(createMockHost(), createOptions());
    const listener = vi.fn();
    controller.subscribe(listener);

    mediaMatches = true;
    for (const cb of mediaListeners) cb({ matches: true });
    expect(controller.resolvedTheme).toBe("dark");
    expect(attrs.get("data-theme")).toBe("dark");
    expect(listener).toHaveBeenCalledTimes(1);

    controller.setTheme("light");
    mediaMatches = true;
    for (const cb of mediaListeners) cb({ matches: true });
    expect(controller.resolvedTheme).toBe("light");
  });

  it("hostDisconnected でメディアクエリのリスナーを解除すること", () => {
    const controller = new ThemeController(createMockHost(), createOptions());
    expect(mediaListeners.size).toBe(1);
    controller.hostDisconnected();
    expect(mediaListeners.size).toBe(0);
  });

  it("ホスト要素が classList/setAttribute を持つ場合、targetElement と同期してテーマクラスと data-theme を反映すること", () => {
    const hostClasses = new Set<string>();
    const hostAttrs = new Map<string, string>();
    const domHost = {
      ...createMockHost(),
      classList: {
        add: (...tokens: string[]) => tokens.forEach((t) => hostClasses.add(t)),
        remove: (...tokens: string[]) =>
          tokens.forEach((t) => hostClasses.delete(t)),
      },
      setAttribute: (name: string, value: string) => {
        hostAttrs.set(name, value);
      },
    };

    const controller = new ThemeController(domHost, createOptions());
    expect(hostClasses.has("wa-light")).toBe(true);
    expect(hostAttrs.get("data-theme")).toBe("light");

    controller.setTheme("dark");
    expect(hostClasses.has("wa-dark")).toBe(true);
    expect(hostClasses.has("wa-light")).toBe(false);
    expect(hostAttrs.get("data-theme")).toBe("dark");
  });
});
