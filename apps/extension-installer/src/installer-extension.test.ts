import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  deployExtensionPackageToDirectory,
  parseInstallerPackageJson,
} from "../public/installer.js";

/**
 * テスト仕様一覧:
 * - 専用インストーラ拡張機能の最小構成4ファイル（manifest.json, background.js, installer.html, installer.js）が存在すること
 * - manifest.json が MV3 仕様であり不要なホスト権限や外部参照を含まないこと
 * - installer.html が JSON ファイル選択およびテキスト直接貼り付け欄を持ち、インラインスクリプトや外部CDN参照を含まないこと
 * - parseInstallerPackageJson が有効な配布用 JSON を検証し、不正パスや不正形式を拒否すること
 * - deployExtensionPackageToDirectory がモック FileSystemDirectoryHandle 上にサブフォルダ構成ごと UTF-8 / Base64 ファイルを生成し、SHA-256 改ざんを検出すること
 */

interface MockWritable {
  write: (data: Uint8Array) => Promise<void>;
  close: () => Promise<void>;
}

class MockFileHandle {
  constructor(
    public readonly name: string,
    private readonly store: Map<string, Uint8Array>,
    private readonly fullPath: string,
  ) {}

  async createWritable(): Promise<MockWritable> {
    let buffered = new Uint8Array();
    return {
      write: async (data: Uint8Array) => {
        buffered = new Uint8Array(data);
      },
      close: async () => {
        this.store.set(this.fullPath, buffered);
      },
    };
  }
}

class MockDirectoryHandle {
  public readonly children = new Map<string, MockDirectoryHandle>();

  constructor(
    public readonly name: string,
    private readonly store = new Map<string, Uint8Array>(),
    private readonly prefix = "",
  ) {}

  async getDirectoryHandle(
    name: string,
    options?: { create?: boolean },
  ): Promise<MockDirectoryHandle> {
    const existing = this.children.get(name);
    if (existing) {
      return existing;
    }
    if (!options?.create) {
      throw new Error(`Directory not found: ${name}`);
    }
    const nextPrefix = this.prefix ? `${this.prefix}/${name}` : name;
    const child = new MockDirectoryHandle(name, this.store, nextPrefix);
    this.children.set(name, child);
    return child;
  }

  async getFileHandle(
    name: string,
    options?: { create?: boolean },
  ): Promise<MockFileHandle> {
    if (!options?.create) {
      throw new Error(`File not found: ${name}`);
    }
    const fullPath = this.prefix ? `${this.prefix}/${name}` : name;
    return new MockFileHandle(name, this.store, fullPath);
  }

  getWrittenFiles(): Map<string, Uint8Array> {
    return this.store;
  }
}

function sha256Hex(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

describe("extension-installer", () => {
  const publicDir = resolve(__dirname, "../public");

  it("最小構成4ファイル（manifest.json, background.js, installer.html, installer.js）が存在すること", () => {
    expect(existsSync(resolve(publicDir, "manifest.json"))).toBe(true);
    expect(existsSync(resolve(publicDir, "background.js"))).toBe(true);
    expect(existsSync(resolve(publicDir, "installer.html"))).toBe(true);
    expect(existsSync(resolve(publicDir, "installer.js"))).toBe(true);
  });

  it("manifest.json が MV3 かつ最小権限であること", () => {
    const raw = readFileSync(resolve(publicDir, "manifest.json"), "utf-8");
    const manifest = JSON.parse(raw) as {
      manifest_version?: number;
      name?: string;
      version?: string;
      background?: { service_worker?: string };
      action?: { default_title?: string };
      permissions?: string[];
    };

    expect(manifest.manifest_version).toBe(3);
    expect(manifest.name).toBeTruthy();
    expect(manifest.version).toBeTruthy();
    expect(manifest.background?.service_worker).toBe("background.js");
    expect(manifest.action?.default_title).toBeTruthy();
    expect(manifest.permissions ?? []).toEqual([]);
  });

  it("installer.html がファイル選択・JSONテキスト貼り付け・展開ボタンを持ち、外部参照やインラインscriptを含まないこと", () => {
    const html = readFileSync(resolve(publicDir, "installer.html"), "utf-8");

    expect(html).not.toMatch(/https?:\/\//i);
    expect(html).not.toMatch(/<script(?![^>]*\bsrc=)[^>]*>/i);
    expect(html).toContain('src="installer.js"');
    expect(html).toContain('type="file"');
    expect(html).toContain("<textarea");
    expect(html).toContain('id="deploy-btn"');
  });

  it("parseInstallerPackageJson が不正なパスやスキーマを拒否すること", () => {
    expect(() => parseInstallerPackageJson("{not-json")).toThrow();
    expect(() =>
      parseInstallerPackageJson(
        JSON.stringify({
          schemaVersion: 2,
          appName: "Test",
          version: "1.0.0",
          files: [],
        }),
      ),
    ).toThrow();
    expect(() =>
      parseInstallerPackageJson(
        JSON.stringify({
          schemaVersion: 1,
          appName: "Test",
          version: "1.0.0",
          totalFiles: 1,
          totalBytes: 2,
          files: [
            {
              path: "../escape.js",
              encoding: "utf8",
              content: "{}",
              byteLength: 2,
              sha256: "a".repeat(64),
            },
          ],
        }),
      ),
    ).toThrow();
  });

  it("deployExtensionPackageToDirectory がサブフォルダ構成を含めて全ファイルを正しく書き出すこと", async () => {
    const manifestBytes = new TextEncoder().encode('{"manifest_version":3}');
    const boardBytes = new TextEncoder().encode("export const x = 1;\n");
    const iconBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47]);

    const jsonText = JSON.stringify({
      schemaVersion: 1,
      appName: "Reminder",
      version: "1.0.0",
      totalFiles: 3,
      totalBytes: manifestBytes.length + boardBytes.length + iconBytes.length,
      files: [
        {
          path: "manifest.json",
          encoding: "utf8",
          content: '{"manifest_version":3}',
          byteLength: manifestBytes.length,
          sha256: sha256Hex(manifestBytes),
        },
        {
          path: "assets/board.js",
          encoding: "utf8",
          content: "export const x = 1;\n",
          byteLength: boardBytes.length,
          sha256: sha256Hex(boardBytes),
        },
        {
          path: "icons/icon-16.png",
          encoding: "base64",
          content: Buffer.from(iconBytes).toString("base64"),
          byteLength: iconBytes.length,
          sha256: sha256Hex(iconBytes),
        },
      ],
    });

    const parsed = parseInstallerPackageJson(jsonText);
    const rootDir = new MockDirectoryHandle("target-folder");

    const result = await deployExtensionPackageToDirectory(parsed, rootDir);
    const written = rootDir.getWrittenFiles();

    expect(result.writtenCount).toBe(3);
    expect(written.get("manifest.json")).toEqual(manifestBytes);
    expect(written.get("assets/board.js")).toEqual(boardBytes);
    expect(written.get("icons/icon-16.png")).toEqual(iconBytes);
  });

  it("SHA-256が一致しない改ざんファイルを検出してエラーを送出すること", async () => {
    const manifestBytes = new TextEncoder().encode('{"manifest_version":3}');
    const tamperedJson = JSON.stringify({
      schemaVersion: 1,
      appName: "Reminder",
      version: "1.0.0",
      totalFiles: 1,
      totalBytes: manifestBytes.length,
      files: [
        {
          path: "manifest.json",
          encoding: "utf8",
          content: '{"manifest_version":3}',
          byteLength: manifestBytes.length,
          sha256: "0".repeat(64),
        },
      ],
    });

    const parsed = parseInstallerPackageJson(tamperedJson);
    const rootDir = new MockDirectoryHandle("target-folder");

    await expect(
      deployExtensionPackageToDirectory(parsed, rootDir),
    ).rejects.toThrow(/SHA-256/i);
  });
});
