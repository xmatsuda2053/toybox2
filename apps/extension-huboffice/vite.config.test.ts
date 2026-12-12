import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it, expect } from "vitest";
import type { Rollup, UserConfig } from "vite";
import viteConfig from "./vite.config";

/**
 * テスト仕様一覧:
 * - rollupOptions.input に huboffice (huboffice.html) と background が含まれ、sidepanel が含まれないこと
 * - entryFileNames が background チャンクに対して固定名 "background.js" を返すこと
 * - entryFileNames が huboffice 等の他エントリーに対してハッシュを含まない "assets/[name].js" を返すこと
 * - chunkFileNames がハッシュを含まない固定名 "assets/[name].js" に設定されていること
 * - assetFileNames が huboffice.css に対して "assets/huboffice-styles.css" を返すこと
 * - assetFileNames がその他のアセットに対してハッシュを含まない "assets/[name][extname]" を返すこと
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

describe("extension-huboffice vite.config.ts ビルド出力ファイル名設定", () => {
  const output = getOutputOptions(viteConfig);

  it("rollupOptions.input に huboffice と background が設定され sidepanel が含まれないこと", () => {
    const input = viteConfig.build?.rollupOptions?.input as
      Record<string, string> | undefined;
    expect(input).toBeDefined();
    expect(input?.huboffice).toContain("huboffice.html");
    expect(input?.background).toContain("background.ts");
    expect(input?.sidepanel).toBeUndefined();
  });

  it("entryFileNames が background チャンクに対して background.js を返すこと", () => {
    expect(typeof output.entryFileNames).toBe("function");
    if (typeof output.entryFileNames !== "function") {
      return;
    }
    expect(output.entryFileNames(createPreRenderedChunk("background"))).toBe(
      "background.js",
    );
  });

  it("entryFileNames が huboffice 等のエントリーに対してハッシュなしの assets/[name].js を返すこと", () => {
    expect(typeof output.entryFileNames).toBe("function");
    if (typeof output.entryFileNames !== "function") {
      return;
    }
    const result = output.entryFileNames(createPreRenderedChunk("huboffice"));
    expect(result).toBe("assets/[name].js");
    expect(result).not.toContain("[hash]");
  });

  it("chunkFileNames がハッシュなしの assets/[name].js であること", () => {
    expect(output.chunkFileNames).toBe("assets/[name].js");
  });

  it("assetFileNames が huboffice.css に対して assets/huboffice-styles.css を返すこと", () => {
    expect(typeof output.assetFileNames).toBe("function");
    if (typeof output.assetFileNames !== "function") {
      return;
    }
    expect(output.assetFileNames(createPreRenderedAsset("huboffice.css"))).toBe(
      "assets/huboffice-styles.css",
    );
  });

  it("assetFileNames がその他のアセットに対してハッシュなしの assets/[name][extname] を返すこと", () => {
    expect(typeof output.assetFileNames).toBe("function");
    if (typeof output.assetFileNames !== "function") {
      return;
    }
    const result = output.assetFileNames(createPreRenderedAsset("logo.svg"));
    expect(result).toBe("assets/[name][extname]");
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
