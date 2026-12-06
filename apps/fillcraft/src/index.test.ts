import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * テスト仕様一覧:
 * 1. apps/fillcraft/index.html のルート言語属性（lang="ja"）が定義されていること
 * 2. head 内に type="image/svg+xml" かつ data:image/svg+xml Data URI 形式の Favicon が定義されていること
 * 3. Favicon SVG 内に wand-magic-sparkles アイコン形状および prefers-color-scheme: dark 対応スタイルが含まれていること
 * 4. apps/fillcraft/CHANGELOG.md が存在し、v0.1.0 のエントリが含まれていること
 */

describe("FillCraft index.html / リリース基盤仕様", () => {
  const indexPath = resolve(__dirname, "../index.html");
  const htmlContent = readFileSync(indexPath, "utf-8");

  it('html 要素に lang="ja" が指定されていること', () => {
    expect(htmlContent).toMatch(/<html\s+[^>]*lang=["']ja["'][^>]*>/i);
  });

  it('head 内に type="image/svg+xml" かつ data:image/svg+xml の Favicon が定義されていること', () => {
    const linkMatch = htmlContent.match(/<link\s+[^>]*rel=["']icon["'][^>]*>/i);
    expect(linkMatch).not.toBeNull();
    expect(linkMatch![0]).toMatch(/type=["']image\/svg\+xml["']/i);
    expect(linkMatch![0]).toMatch(/href=["']data:image\/svg\+xml[^"']*["']/i);
  });

  it("Favicon SVG 内に wand-magic-sparkles アイコン形状と prefers-color-scheme: dark スタイルが含まれていること", () => {
    const linkMatch = htmlContent.match(/<link\s+[^>]*rel=["']icon["'][^>]*>/i);
    expect(linkMatch).not.toBeNull();
    const decodedHref = decodeURIComponent(linkMatch![0]);
    expect(decodedHref).toMatch(/295\.4\s+37/);
    expect(decodedHref).toMatch(/prefers-color-scheme:\s*dark/);
  });

  it("CHANGELOG.md が存在し、初期バージョン v0.1.0 の記載が含まれていること", () => {
    const changelogPath = resolve(__dirname, "../CHANGELOG.md");
    expect(existsSync(changelogPath)).toBe(true);
    const changelog = readFileSync(changelogPath, "utf-8");
    expect(changelog).toContain("## [v0.1.0]");
  });
});
