import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it, expect } from "vitest";

/**
 * テスト仕様一覧:
 * - manifest_version が 3 であり、アプリ名が AnchorNote であること
 * - permissions に storage, tabs, scripting, sidePanel, contextMenus が含まれること
 * - optional_host_permissions に HTTPS/HTTP ワイルドカードパターンが含まれ、常時 host_permissions (<all_urls>) を要求しないこと
 * - action.default_popup と side_panel.default_path が正しく設定されていること
 * - background.service_worker が background.js (type: module) に設定されていること
 * - manifest 内で参照しているアイコン画像ファイルがすべて public/ 配下に実在すること
 */

interface ManifestLike {
  manifest_version?: number;
  name?: string;
  version?: string;
  permissions?: string[];
  host_permissions?: string[];
  optional_host_permissions?: string[];
  action?: {
    default_popup?: string;
    default_icon?: Record<string, string>;
  };
  side_panel?: {
    default_path?: string;
  };
  background?: {
    service_worker?: string;
    type?: string;
  };
  icons?: Record<string, string>;
  commands?: Record<string, unknown>;
}

const PUBLIC_DIR = resolve(__dirname, "../public");
const MANIFEST_PATH = resolve(PUBLIC_DIR, "manifest.json");

function loadManifest(): ManifestLike {
  const raw = readFileSync(MANIFEST_PATH, "utf-8");
  return JSON.parse(raw) as ManifestLike;
}

describe("extension-anchornote public/manifest.json 検証", () => {
  it("MV3 かつアプリ名が AnchorNote で定義されていること", () => {
    expect(existsSync(MANIFEST_PATH)).toBe(true);
    const manifest = loadManifest();
    expect(manifest.manifest_version).toBe(3);
    expect(manifest.name).toBe("AnchorNote");
  });

  it("必要な permissions とサイト単位許可用の optional_host_permissions を持つこと", () => {
    const manifest = loadManifest();
    expect(manifest.permissions).toEqual(
      expect.arrayContaining([
        "storage",
        "tabs",
        "scripting",
        "sidePanel",
        "contextMenus",
      ]),
    );
    expect(manifest.optional_host_permissions).toEqual(
      expect.arrayContaining(["https://*/*", "http://*/*"]),
    );
    expect(manifest.host_permissions ?? []).not.toContain("<all_urls>");
  });

  it("Popup・Side Panel・Service Worker のエントリーポイントが正しく設定されていること", () => {
    const manifest = loadManifest();
    expect(manifest.action?.default_popup).toBe("popup.html");
    expect(manifest.side_panel?.default_path).toBe("sidepanel.html");
    expect(manifest.background?.service_worker).toBe("background.js");
    expect(manifest.background?.type).toBe("module");
  });

  it("icons および action.default_icon で参照されるファイルがすべて実在すること", () => {
    const manifest = loadManifest();
    const iconPaths = [
      ...Object.values(manifest.icons ?? {}),
      ...Object.values(manifest.action?.default_icon ?? {}),
    ];
    expect(iconPaths.length).toBeGreaterThan(0);
    for (const relPath of iconPaths) {
      expect(existsSync(resolve(PUBLIC_DIR, relPath))).toBe(true);
    }
  });
});
