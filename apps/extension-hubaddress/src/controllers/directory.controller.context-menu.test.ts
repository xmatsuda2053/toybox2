import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import "fake-indexeddb/auto";
import type { ReactiveControllerHost } from "lit";
import { directoryDb } from "../db/directory-db";
import { DirectoryController } from "./directory.controller";
import type { StorageAreaLike } from "../storage/theme-storage";
import {
  PENDING_SEARCH_STORAGE_KEY,
  type SessionStorageAreaLike,
  type StorageChangeRecord,
  type StorageOnChangedLike,
} from "../storage/pending-search-storage";

function createMockHost(): ReactiveControllerHost & {
  requestUpdate: ReturnType<typeof vi.fn<() => void>>;
} {
  return {
    addController: vi.fn(),
    removeController: vi.fn(),
    requestUpdate: vi.fn<() => void>(),
    updateComplete: Promise.resolve(true),
  };
}

function createMemoryStorage(): StorageAreaLike {
  const store: Record<string, unknown> = {};
  return {
    get: vi.fn(async (key: string) => ({ [key]: store[key] })),
    set: vi.fn(async (items: Record<string, unknown>) => {
      Object.assign(store, items);
    }),
  };
}

function createMemorySessionStorage(
  initial: Record<string, unknown> = {},
): SessionStorageAreaLike & { store: Record<string, unknown> } {
  const store: Record<string, unknown> = { ...initial };
  return {
    store,
    get: vi.fn(async (key: string) => ({ [key]: store[key] })),
    set: vi.fn(async (items: Record<string, unknown>) => {
      Object.assign(store, items);
    }),
    remove: vi.fn(async (key: string) => {
      delete store[key];
    }),
  };
}

function createMockStorageEvents(): StorageOnChangedLike & {
  emit: (
    changes: Record<string, StorageChangeRecord>,
    areaName: string,
  ) => void;
  listenerCount: () => number;
} {
  const listeners = new Set<
    (changes: Record<string, StorageChangeRecord>, areaName: string) => void
  >();

  return {
    addListener: (cb) => {
      listeners.add(cb);
    },
    removeListener: (cb) => {
      listeners.delete(cb);
    },
    emit: (changes, areaName) => {
      for (const cb of listeners) {
        cb(changes, areaName);
      }
    },
    listenerCount: () => listeners.size,
  };
}

/**
 * テスト仕様: HubAddress 右クリック検索連携 (DirectoryController + manifest.json)
 *
 * - 仕様1: applyExternalSearchQuery が前後空白・改行を整理して適用し、職員・組織の両方にヒットする場合は両検索欄に残して職員タブを表示すること
 * - 仕様2: 職員に 1 件以上ヒットし組織が 0 件の場合（職員氏名検索など）、職員タブを表示し、組織タブの検索条件がクリアされること
 * - 仕様3: 職員が 0 件かつ組織に 1 件以上ヒットする場合、自動で組織タブへ切り替わり、職員タブの検索条件がクリアされること
 * - 仕様4: 職員・組織ともに 0 件の場合は職員タブを表示し、両検索欄にクエリが残ること
 * - 仕様5: 設定タブ表示中に呼び出された場合も、職員タブ（組織のみヒット時は組織タブ）へ切り替わり、片側のみヒット時は反対側の検索条件がクリアされること
 * - 仕様6: 予約中の検索デバウンスがある場合でもキャンセルして新しいクエリで即座に上書き反映すること
 * - 仕様7: loadInitialData 完了時に保留検索が sessionStorage にあればデータ読み込み完了後に自動適用・消費されること
 * - 仕様8: パネル接続中（hostConnected）にストレージ変更イベントを受信すると即座に検索が反映され、hostDisconnected で購読解除されること
 * - 仕様9: public/manifest.json に contextMenus 権限が宣言されていること
 * - 仕様10: applyExternalSearchQuery でその他のみヒット時は others タブへ切り替わり、職員・組織の検索条件がクリアされること
 */
describe("DirectoryController Context Menu Search Tests", () => {
  beforeEach(async () => {
    await directoryDb.delete();
    await directoryDb.open();
    await directoryDb.bulkReplaceAll(
      [
        {
          staffId: "0010001",
          name: "田中 太郎",
          department: "総務部 総務課",
          title: "課長",
          emails: ["tanaka@example.com"],
        },
        {
          staffId: "0020001",
          name: "鈴木 一郎",
          department: "営業推進部 第一営業課",
          title: "係長",
          emails: ["suzuki@example.com"],
        },
      ],
      [
        {
          department: "総務部 総務課",
          extra: "本庁舎 3階",
          location: "3F-A",
          title: "課長席",
          extensionNumber: "2101",
          phoneNumber: "03-1234-2101",
          faxNumber: "03-1234-2109",
          notes: "代表窓口",
        },
        {
          department: "企画部 広報室",
          extra: "別館 5階",
          location: "5F-B",
          title: "広報担当",
          extensionNumber: "5501",
          phoneNumber: "03-1234-5501",
          faxNumber: "",
          notes: "プレス対応",
        },
      ],
    );
  });

  it("職員・組織の両方にヒットする場合は両検索欄にセットし、職員タブを表示すること", async () => {
    const host = createMockHost();
    const controller = new DirectoryController(host, {
      storage: createMemoryStorage(),
      sessionStorage: createMemorySessionStorage(),
    });
    await controller.loadInitialData();
    controller.setActiveTab("organizations");

    controller.applyExternalSearchQuery("  総務課 \n ");

    expect(controller.activeTab).toBe("staff");
    expect(controller.staffSearchQuery).toBe("総務課");
    expect(controller.organizationSearchQuery).toBe("総務課");
    expect(controller.filteredStaff).toHaveLength(1);
    expect(controller.filteredOrganizations).toHaveLength(1);
  });

  it("職員にヒットし組織が 0 件の場合は職員タブを表示し、組織タブの検索条件をクリアすること", async () => {
    const host = createMockHost();
    const controller = new DirectoryController(host, {
      storage: createMemoryStorage(),
      sessionStorage: createMemorySessionStorage(),
    });
    await controller.loadInitialData();
    controller.setOrganizationSearchQuery("広報室");

    controller.applyExternalSearchQuery("  田中 太郎\n ");

    expect(controller.activeTab).toBe("staff");
    expect(controller.staffSearchQuery).toBe("田中 太郎");
    expect(controller.filteredStaff).toHaveLength(1);
    expect(controller.filteredStaff[0]?.name).toBe("田中 太郎");
    expect(controller.organizationSearchQuery).toBe("");
    expect(controller.filteredOrganizations).toHaveLength(2);
  });

  it("職員が 0 件かつ組織にヒットする場合は組織タブへ自動切替し、職員タブの検索条件をクリアすること", async () => {
    const host = createMockHost();
    const controller = new DirectoryController(host, {
      storage: createMemoryStorage(),
      sessionStorage: createMemorySessionStorage(),
    });
    await controller.loadInitialData();
    controller.setStaffSearchQuery("田中");

    controller.applyExternalSearchQuery("  広報室\n ");

    expect(controller.activeTab).toBe("organizations");
    expect(controller.organizationSearchQuery).toBe("広報室");
    expect(controller.filteredOrganizations).toHaveLength(1);
    expect(controller.filteredOrganizations[0]?.department).toBe(
      "企画部 広報室",
    );
    expect(controller.staffSearchQuery).toBe("");
    expect(controller.filteredStaff).toHaveLength(2);
  });

  it("職員・組織ともに 0 件の場合は職員タブを表示し、両検索欄にクエリが残ること", async () => {
    const host = createMockHost();
    const controller = new DirectoryController(host, {
      storage: createMemoryStorage(),
      sessionStorage: createMemorySessionStorage(),
    });
    await controller.loadInitialData();
    controller.setActiveTab("organizations");

    controller.applyExternalSearchQuery("該当なしキーワード");

    expect(controller.activeTab).toBe("staff");
    expect(controller.staffSearchQuery).toBe("該当なしキーワード");
    expect(controller.organizationSearchQuery).toBe("該当なしキーワード");
    expect(controller.filteredStaff).toHaveLength(0);
    expect(controller.filteredOrganizations).toHaveLength(0);
  });

  it("設定タブ表示中に呼び出された場合も適切な一覧タブへ切り替わること", async () => {
    const host = createMockHost();
    const controller = new DirectoryController(host, {
      storage: createMemoryStorage(),
      sessionStorage: createMemorySessionStorage(),
    });
    await controller.loadInitialData();
    controller.setActiveTab("settings");

    controller.applyExternalSearchQuery("鈴木");
    expect(controller.activeTab).toBe("staff");
    expect(controller.organizationSearchQuery).toBe("");

    controller.setActiveTab("settings");
    controller.applyExternalSearchQuery("5501");
    expect(controller.activeTab).toBe("organizations");
    expect(controller.staffSearchQuery).toBe("");
  });

  it("予約中の検索デバウンスをキャンセルして新しいクエリで即座に上書き反映すること", async () => {
    const host = createMockHost();
    const controller = new DirectoryController(host, {
      storage: createMemoryStorage(),
      sessionStorage: createMemorySessionStorage(),
    });
    await controller.loadInitialData();

    vi.useFakeTimers();
    try {
      controller.scheduleStaffSearchQuery("古いクエリ", 300);
      controller.applyExternalSearchQuery("田中");

      expect(controller.staffSearchQuery).toBe("田中");
      expect(controller.filteredStaff).toHaveLength(1);

      vi.advanceTimersByTime(500);
      expect(controller.staffSearchQuery).toBe("田中");
      expect(controller.filteredStaff).toHaveLength(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it("loadInitialData 完了後に保留検索があれば自動適用しストレージから消費すること", async () => {
    const host = createMockHost();
    const sessionStorage = createMemorySessionStorage({
      [PENDING_SEARCH_STORAGE_KEY]: {
        query: "広報室",
        requestedAt: Date.now(),
      },
    });
    const controller = new DirectoryController(host, {
      storage: createMemoryStorage(),
      sessionStorage,
    });

    await controller.loadInitialData();

    expect(controller.activeTab).toBe("organizations");
    expect(controller.organizationSearchQuery).toBe("広報室");
    expect(controller.staffSearchQuery).toBe("");
    expect(sessionStorage.remove).toHaveBeenCalledWith(
      PENDING_SEARCH_STORAGE_KEY,
    );
  });

  it("パネル接続中にストレージ変更イベントを受信すると即座に反映し、切断後は購読解除すること", async () => {
    const host = createMockHost();
    const sessionStorage = createMemorySessionStorage();
    const storageEvents = createMockStorageEvents();
    const controller = new DirectoryController(host, {
      storage: createMemoryStorage(),
      sessionStorage,
      storageOnChanged: storageEvents,
    });

    controller.hostConnected();
    await controller.loadInitialData();
    expect(storageEvents.listenerCount()).toBe(1);

    sessionStorage.store[PENDING_SEARCH_STORAGE_KEY] = {
      query: "鈴木",
      requestedAt: 100,
    };
    storageEvents.emit(
      {
        [PENDING_SEARCH_STORAGE_KEY]: {
          newValue: { query: "鈴木", requestedAt: 100 },
        },
      },
      "session",
    );

    await Promise.resolve();
    expect(controller.activeTab).toBe("staff");
    expect(controller.staffSearchQuery).toBe("鈴木");
    expect(controller.filteredStaff).toHaveLength(1);

    controller.hostDisconnected();
    expect(storageEvents.listenerCount()).toBe(0);
  });

  it("public/manifest.json に contextMenus 権限が宣言されていること", () => {
    const manifestPath = resolve(
      process.cwd(),
      "apps/extension-hubaddress/public/manifest.json",
    );
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as {
      permissions?: string[];
    };
    expect(manifest.permissions).toContain("contextMenus");
  });

  it("その他のみヒット時は others タブへ自動切替し、職員・組織の検索条件をクリアすること", async () => {
    await directoryDb.bulkReplaceOthers([
      {
        companyName: "株式会社テストベンダー",
        contactName: "高橋 三郎",
        department: "保守課",
        title: "主任",
        phoneNumber: "03-9999-1111",
        faxNumber: "",
        emails: ["takahashi@vendor.example.com"],
      },
    ]);

    const host = createMockHost();
    const controller = new DirectoryController(host, {
      storage: createMemoryStorage(),
      sessionStorage: createMemorySessionStorage(),
    });
    await controller.loadInitialData();
    controller.setStaffSearchQuery("田中");
    controller.setOrganizationSearchQuery("総務");

    controller.applyExternalSearchQuery("テストベンダー");

    expect(controller.activeTab).toBe("others");
    expect(controller.otherSearchQuery).toBe("テストベンダー");
    expect(controller.filteredOthers).toHaveLength(1);
    expect(controller.staffSearchQuery).toBe("");
    expect(controller.organizationSearchQuery).toBe("");
  });
});
