import { describe, it, expect, vi } from "vitest";
import type { ReactiveControllerHost } from "lit";
import { HubOfficeController } from "./huboffice.controller";
import {
  LAST_VIEW_STORAGE_KEY,
  PINNED_TOOLS_STORAGE_KEY,
} from "../storage/office-storage";
import {
  QR_READER_SETTINGS_STORAGE_KEY,
  QR_READ_LOGS_STORAGE_KEY,
} from "../storage/qr-reader-storage";
import {
  THEME_STORAGE_KEY,
  type StorageAreaLike,
} from "../storage/theme-storage";

function createMockHost(): ReactiveControllerHost {
  return {
    addController: vi.fn(),
    removeController: vi.fn(),
    requestUpdate: vi.fn(),
    updateComplete: Promise.resolve(true),
  };
}

function createMemoryStorage(
  initial: Record<string, unknown> = {},
): StorageAreaLike {
  const store = { ...initial };
  return {
    get: vi.fn(async (key: string) =>
      key in store ? { [key]: store[key] } : {},
    ),
    set: vi.fn(async (items: Record<string, unknown>) => {
      Object.assign(store, items);
    }),
  };
}

/**
 * テスト仕様: HubOffice 状態管理コントローラー (huboffice.controller.ts)
 *
 * - 仕様1: 起動時初期化で前回の表示画面・ピン留め一覧・テーマ設定をストレージから復元すること
 * - 仕様2: openTool と goHome で画面遷移し、前回表示画面として永続化すること
 * - 仕様3: toggleSettings / openSettings / closeSettings で activeView や lastView を変えず isSettingsOpen を開閉できること
 * - 仕様4: togglePin でツールのピン留めを切り替え、ホーム一覧の上部固定と永続化に反映すること
 * - 仕様5: setFilterQuery で表示ツール一覧を絞り込めること
 * - 仕様6: setThemeMode でテーマ設定を更新・永続化できること
 * - 仕様7: 初期化時に QR 読取ログ保持件数を復元し、setQrLogMaxCount で更新・永続化・超過ログ切り詰めを行うこと
 * - 仕様8: showToast / copyText で onToast コールバックへ種別（success / danger / brand）・アイコン・2200ms を含む通知リクエストを渡すこと
 */
describe("HubOffice Controller Tests", () => {
  it("初期化時に前回画面・ピン留め・テーマをストレージから復元すること", async () => {
    const host = createMockHost();
    const storage = createMemoryStorage({
      [THEME_STORAGE_KEY]: "dark",
      [PINNED_TOOLS_STORAGE_KEY]: ["qr-generator"],
      [LAST_VIEW_STORAGE_KEY]: "wareki-converter",
    });

    const controller = new HubOfficeController(host, { storageArea: storage });
    await controller.initialize();

    expect(controller.themeMode).toBe("dark");
    expect(controller.pinnedToolIds).toEqual(["qr-generator"]);
    expect(controller.activeView).toBe("wareki-converter");
    expect(controller.visibleTools[0]?.id).toBe("qr-generator");
  });

  it("openTool と goHome で遷移しつつ前回画面を永続化すること", async () => {
    const host = createMockHost();
    const storage = createMemoryStorage();
    const controller = new HubOfficeController(host, { storageArea: storage });

    await controller.openTool("qr-generator");
    expect(controller.activeView).toBe("qr-generator");
    expect(storage.set).toHaveBeenCalledWith({
      [LAST_VIEW_STORAGE_KEY]: "qr-generator",
    });

    await controller.goHome();
    expect(controller.activeView).toBe("home");
    expect(storage.set).toHaveBeenCalledWith({
      [LAST_VIEW_STORAGE_KEY]: "home",
    });
  });

  it("toggleSettings で activeView を維持したまま設定 Drawer を開閉できること", async () => {
    const host = createMockHost();
    const storage = createMemoryStorage();
    const controller = new HubOfficeController(host, { storageArea: storage });

    await controller.openTool("wareki-converter");
    expect(controller.isSettingsOpen).toBe(false);

    controller.toggleSettings();
    expect(controller.isSettingsOpen).toBe(true);
    expect(controller.activeView).toBe("wareki-converter");

    controller.toggleSettings();
    expect(controller.isSettingsOpen).toBe(false);
    expect(controller.activeView).toBe("wareki-converter");

    controller.openSettings();
    expect(controller.isSettingsOpen).toBe(true);
    controller.closeSettings();
    expect(controller.isSettingsOpen).toBe(false);
  });

  it("旧バージョンで保存された lastView='settings' を初期化時に home へフォールバックすること", async () => {
    const host = createMockHost();
    const storage = createMemoryStorage({
      [LAST_VIEW_STORAGE_KEY]: "settings",
    });

    const controller = new HubOfficeController(host, { storageArea: storage });
    await controller.initialize();

    expect(controller.activeView).toBe("home");
    expect(controller.isSettingsOpen).toBe(false);
  });

  it("togglePin でピン留めをトグルし永続化・並び順に反映すること", async () => {
    const host = createMockHost();
    const storage = createMemoryStorage();
    const controller = new HubOfficeController(host, { storageArea: storage });

    await controller.togglePin("qr-generator");
    expect(controller.isPinned("qr-generator")).toBe(true);
    expect(controller.visibleTools[0]?.id).toBe("qr-generator");
    expect(storage.set).toHaveBeenCalledWith({
      [PINNED_TOOLS_STORAGE_KEY]: ["qr-generator"],
    });

    await controller.togglePin("qr-generator");
    expect(controller.isPinned("qr-generator")).toBe(false);
  });

  it("setFilterQuery で表示ツール一覧を絞り込み、setThemeMode でテーマを保存すること", async () => {
    const host = createMockHost();
    const storage = createMemoryStorage();
    const controller = new HubOfficeController(host, { storageArea: storage });

    controller.setFilterQuery("QR");
    expect(controller.visibleTools.map((t) => t.id)).toEqual([
      "qr-generator",
      "qr-reader",
    ]);

    await controller.setThemeMode("light");
    expect(controller.themeMode).toBe("light");
    expect(storage.set).toHaveBeenCalledWith({ [THEME_STORAGE_KEY]: "light" });
  });

  it("初期化時に QR 読取ログ保持件数を復元し、setQrLogMaxCount で保存とログ切り詰めを行うこと", async () => {
    const host = createMockHost();
    const storage = createMemoryStorage({
      [QR_READER_SETTINGS_STORAGE_KEY]: { maxLogCount: 15 },
      [QR_READ_LOGS_STORAGE_KEY]: [
        {
          id: "1",
          text: "one",
          source: "file",
          encoding: "ascii",
          createdAt: "2026-12-08T10:00:00.000Z",
        },
        {
          id: "2",
          text: "two",
          source: "file",
          encoding: "ascii",
          createdAt: "2026-12-08T10:01:00.000Z",
        },
      ],
    });

    const controller = new HubOfficeController(host, { storageArea: storage });
    await controller.initialize();
    expect(controller.qrLogMaxCount).toBe(15);

    await controller.setQrLogMaxCount(1);
    expect(controller.qrLogMaxCount).toBe(1);
    expect(storage.set).toHaveBeenCalledWith({
      [QR_READER_SETTINGS_STORAGE_KEY]: { maxLogCount: 1 },
    });
    expect(storage.set).toHaveBeenCalledWith({
      [QR_READ_LOGS_STORAGE_KEY]: [
        {
          id: "1",
          text: "one",
          source: "file",
          encoding: "ascii",
          createdAt: "2026-12-08T10:00:00.000Z",
        },
      ],
    });
  });

  it("showToast でメッセージ・variant・アイコン・2200ms を含む通知リクエストを配信すること", () => {
    const host = createMockHost();
    const onToast = vi.fn();
    const controller = new HubOfficeController(host, {
      onToast,
    } as never);

    controller.showToast("保存しました", "success");
    expect(onToast).toHaveBeenCalledWith({
      message: "保存しました",
      variant: "success",
      duration: 2200,
      icon: "circle-check-solid-full",
    });

    controller.showToast("案内です");
    expect(onToast).toHaveBeenLastCalledWith({
      message: "案内です",
      variant: "brand",
      duration: 2200,
      icon: "circle-info-solid-full",
    });
  });

  it("copyText で成功時は success・失敗時は danger の通知リクエストを配信すること", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });

    try {
      const host = createMockHost();
      const onToast = vi.fn();
      const controller = new HubOfficeController(host, {
        onToast,
      } as never);

      await controller.copyText("和暦", "令和6年");
      expect(onToast).toHaveBeenCalledWith({
        message: "和暦をコピーしました: 令和6年",
        variant: "success",
        duration: 2200,
        icon: "circle-check-solid-full",
      });

      writeText.mockRejectedValueOnce(new Error("clipboard error"));
      await controller.copyText("和暦", "令和6年");
      expect(onToast).toHaveBeenLastCalledWith({
        message: "クリップボードへのコピーに失敗しました。",
        variant: "danger",
        duration: 2200,
        icon: "circle-exclamation-solid-full",
      });
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
