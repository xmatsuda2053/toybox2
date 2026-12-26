import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it, expect } from "vitest";
import type { Rollup, UserConfig } from "vite";
import viteConfig from "./vite.config";
import contentViteConfig from "./vite.config.content";

/**
 * テスト仕様一覧:
 * - メイン Vite 設定の entryFileNames が background に対して "background.js" を返すこと
 * - メイン Vite 設定の entryFileNames が popup / sidepanel に対してハッシュなしの "assets/[name].js" を返すこと
 * - メイン Vite 設定の chunkFileNames / assetFileNames にハッシュが含まれないこと
 * - define.__APP_VERSION__ に package.json の version が設定されていること
 * - Content Script 用 Vite 設定が emptyOutDir: false かつ IIFE 単一ファイル ("content.js") 出力になっていること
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

describe("extension-anchornote vite.config.ts ビルド設定", () => {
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

  it("entryFileNames が popup / sidepanel に対してハッシュなしの assets/[name].js を返すこと", () => {
    expect(typeof output.entryFileNames).toBe("function");
    if (typeof output.entryFileNames !== "function") {
      return;
    }
    for (const entryName of ["popup", "sidepanel"]) {
      const result = output.entryFileNames(createPreRenderedChunk(entryName));
      expect(result).toBe("assets/[name].js");
      expect(result).not.toContain("[hash]");
    }
  });

  it("chunkFileNames と assetFileNames にハッシュが含まれないこと", () => {
    expect(output.chunkFileNames).toBe("assets/[name].js");
    expect(typeof output.assetFileNames).toBe("function");
    if (typeof output.assetFileNames !== "function") {
      return;
    }
    const result = output.assetFileNames(
      createPreRenderedAsset("sidepanel.css"),
    );
    expect(result).not.toContain("[hash]");
  });

  it("define.__APP_VERSION__ に package.json の version が設定されていること", () => {
    const pkgRaw = readFileSync(resolve(__dirname, "package.json"), "utf-8");
    const pkg = JSON.parse(pkgRaw) as { version: string };
    expect(viteConfig.define?.__APP_VERSION__).toBe(
      JSON.stringify(pkg.version),
    );
  });
});

describe("extension-anchornote vite.config.content.ts ビルド設定", () => {
  const contentOutput = getOutputOptions(contentViteConfig);

  it("先行ビルド成果物を消さないよう emptyOutDir が false に設定されていること", () => {
    expect(contentViteConfig.build?.emptyOutDir).toBe(false);
  });

  it("Content Script が単一ファイル content.js の IIFE 形式として出力設定されていること", () => {
    expect(contentOutput.format).toBe("iife");
    expect(contentOutput.inlineDynamicImports).toBe(true);
    expect(contentOutput.entryFileNames).toBe("content.js");
  });
});
