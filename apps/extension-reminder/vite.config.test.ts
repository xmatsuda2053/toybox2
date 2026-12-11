import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it, expect } from "vitest";
import type { Rollup, UserConfig } from "vite";
import viteConfig from "./vite.config";

/**
 * テスト仕様一覧:
 * - entryFileNames が background チャンクに対して固定名 "background.js" を返すこと
 * - entryFileNames が board エントリーに対してハッシュを含まない "assets/[name].js" を返すこと
 * - chunkFileNames がハッシュを含まない固定名 "assets/[name].js" に設定されていること
 * - assetFileNames が board.css に対して固定ファイル名を返すこと
 * - rollupOptions.input に board.html が設定され sidepanel が除外されていること
 * - public/manifest.json から sidePanel 権限・side_panel が除外され open-reminder-board コマンドが定義されていること
 * - define.__APP_VERSION__ に package.json の version が設定されていること
 */

function getOutputOptions(config: UserConfig): Rollup.OutputOptions {
  const output = config.build?.rollupOptions?.output;
  if (!output || Array.isArray(output)) {
    throw new Error(
      "rollupOptions.output は単一の OutputOptions である必要があります",
    );
  }
  return output;
}

function createPreRenderedChunk(name: string): Rollup.PreRenderedChunk {
  return {
    name,
    exports: [],
    facadeModuleId: null,
    isDynamicEntry: false,
    isEntry: true,
    isImplicitEntry: false,
    moduleIds: [],
    type: "chunk",
  };
}

function createPreRenderedAsset(name: string): Rollup.PreRenderedAsset {
  return {
    name,
    names: [name],
    originalFileNames: [],
    source: "",
    type: "asset",
  };
}

describe("extension-reminder vite.config.ts ビルド出力ファイル名設定", () => {
  const output = getOutputOptions(viteConfig);

  it("entryFileNames が background チャンクに対して background.js を返すこと", () => {
    expect(typeof output.entryFileNames).toBe("function");
    if (typeof output.entryFileNames !== "function") {
      return;
    }
    expect(output.entryFileNames(createPreRenderedChunk("background"))).toBe(
      "background.js",
    );
  });

  it("entryFileNames が board エントリーに対してハッシュなしの assets/[name].js を返すこと", () => {
    expect(typeof output.entryFileNames).toBe("function");
    if (typeof output.entryFileNames !== "function") {
      return;
    }
    expect(output.entryFileNames(createPreRenderedChunk("board"))).toBe(
      "assets/[name].js",
    );
  });

  it("chunkFileNames がハッシュなしの assets/[name].js であること", () => {
    expect(output.chunkFileNames).toBe("assets/[name].js");
  });

  it("assetFileNames が board.css に対して固定名を返すこと", () => {
    expect(typeof output.assetFileNames).toBe("function");
    if (typeof output.assetFileNames !== "function") {
      return;
    }
    expect(output.assetFileNames(createPreRenderedAsset("board.css"))).toBe(
      "assets/board-styles.css",
    );
  });

  it("rollupOptions.input に board.html が含まれ sidepanel が除外されていること", () => {
    const input = viteConfig.build?.rollupOptions?.input as
      Record<string, string> | undefined;
    expect(input).toBeDefined();
    expect(input?.board).toBe(resolve(__dirname, "board.html"));
    expect(input?.sidepanel).toBeUndefined();
  });

  it("public/manifest.json から sidePanel 関連設定が除外され独自タブコマンドが定義されていること", () => {
    const manifestRaw = readFileSync(
      resolve(__dirname, "public/manifest.json"),
      "utf-8",
    );
    const manifest = JSON.parse(manifestRaw) as {
      permissions?: string[];
      side_panel?: unknown;
      commands?: Record<string, unknown>;
    };
    expect(manifest.permissions).not.toContain("sidePanel");
    expect(manifest.side_panel).toBeUndefined();
    expect(manifest.commands?.["open-reminder-board"]).toBeDefined();
    expect(manifest.commands?.["open-reminder-sidepanel"]).toBeUndefined();
  });

  it("define.__APP_VERSION__ に package.json の version が設定されていること", () => {
    const pkgRaw = readFileSync(resolve(__dirname, "package.json"), "utf-8");
    const pkg = JSON.parse(pkgRaw) as { version: string };
    expect(viteConfig.define?.__APP_VERSION__).toBe(
      JSON.stringify(pkg.version),
    );
  });
});
