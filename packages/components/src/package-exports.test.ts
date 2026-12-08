import * as fs from "node:fs";
import * as path from "node:path";
import { describe, it, expect } from "vitest";

/**
 * 【packages/components サブパスエクスポート & 自己完結性仕様】
 *
 * 1. package.json の exports 定義
 *    - 1-1. ./search-input, ./datepicker-input, ./extension-settings, ./markdown のサブパスが定義されていること
 *
 * 2. 共有コンポーネントの自己完結性と重量依存の非混入
 *    - 2-1. search-input.ts が利用する Web Awesome 要素（input, spinner, icon）を自己完結インポートしていること
 *    - 2-2. search-input / datepicker-input / extension-settings-view が codemirror / unified / remark / rehype に依存しないこと
 */
describe("packages/components サブパスエクスポート & 自己完結性", () => {
  const pkgRoot = path.resolve(__dirname, "..");

  it("package.json に search-input / datepicker-input / extension-settings / markdown のサブパスが定義されていること", () => {
    const pkgJson = JSON.parse(
      fs.readFileSync(path.resolve(pkgRoot, "package.json"), "utf-8"),
    ) as { exports?: Record<string, unknown> };

    expect(pkgJson.exports?.["./search-input"]).toBeDefined();
    expect(pkgJson.exports?.["./datepicker-input"]).toBeDefined();
    expect(pkgJson.exports?.["./extension-settings"]).toBeDefined();
    expect(pkgJson.exports?.["./markdown"]).toBeDefined();
  });

  it("search-input.ts が利用する Web Awesome 要素を自己完結インポートしていること", () => {
    const source = fs.readFileSync(
      path.resolve(__dirname, "search-input/search-input.ts"),
      "utf-8",
    );

    expect(source).toContain(
      "@awesome.me/webawesome/dist/components/input/input.js",
    );
    expect(source).toContain(
      "@awesome.me/webawesome/dist/components/spinner/spinner.js",
    );
    expect(source).toContain(
      "@awesome.me/webawesome/dist/components/icon/icon.js",
    );
  });

  it("軽量共有コンポーネントが Markdown / CodeMirror 系モジュールを参照していないこと", () => {
    const targetFiles = [
      path.resolve(__dirname, "search-input/search-input.ts"),
      path.resolve(__dirname, "datepicker-input/datepicker-input.ts"),
      path.resolve(__dirname, "extension-settings/extension-settings-view.ts"),
    ];
    const forbiddenPattern = /codemirror|unified|remark|rehype|github-markdown/;

    for (const filePath of targetFiles) {
      const source = fs.readFileSync(filePath, "utf-8");
      expect(source).not.toMatch(forbiddenPattern);
    }
  });
});
