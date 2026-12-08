import { readdirSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it, expect } from "vitest";
import {
  WEB_AWESOME_COMPONENTS,
  WEB_AWESOME_TAG_NAMES,
  getWebAwesomeTagName,
  isRegisteredWebAwesomeComponent,
  registerWebAwesome,
} from "./webawesome";

function collectTsFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(dir)) {
    const fullPath = resolve(dir, entry);
    if (statSync(fullPath).isDirectory()) {
      results.push(...collectTsFiles(fullPath));
    } else if (entry.endsWith(".ts") && !entry.endsWith(".test.ts")) {
      results.push(fullPath);
    }
  }
  return results;
}

/**
 * テスト仕様一覧:
 * 1. WEB_AWESOME_COMPONENTS に必要な基本コンポーネント群が含まれること
 * 2. 未使用コンポーネント（badge, drawer, popover, spinner）が含まれないこと
 * 3. getWebAwesomeTagName が "wa-" プレフィックス付きのタグ名を返すこと
 * 4. isRegisteredWebAwesomeComponent が登録済みコンポーネントを正しく判定すること
 * 5. registerWebAwesome が例外なく呼び出せること
 * 6. アプリ内ソースでバレル @shared/components を直接インポートしていないこと
 */

describe("webawesome 登録基盤", () => {
  it("必要な Web Awesome コンポーネント群が登録対象に含まれ、未使用コンポーネントが含まれないこと", () => {
    expect(WEB_AWESOME_COMPONENTS).toContain("button");
    expect(WEB_AWESOME_COMPONENTS).toContain("button-group");
    expect(WEB_AWESOME_COMPONENTS).toContain("dialog");
    expect(WEB_AWESOME_COMPONENTS).toContain("input");
    expect(WEB_AWESOME_COMPONENTS).toContain("select");
    expect(WEB_AWESOME_COMPONENTS).toContain("tag");
    expect(WEB_AWESOME_COMPONENTS).toContain("textarea");
    expect(WEB_AWESOME_COMPONENTS).toContain("tooltip");
    expect(WEB_AWESOME_TAG_NAMES).toContain("wa-button");

    for (const unused of ["badge", "drawer", "popover", "spinner"]) {
      expect(WEB_AWESOME_COMPONENTS).not.toContain(unused);
    }
  });

  it("getWebAwesomeTagName と isRegisteredWebAwesomeComponent が正しく動作すること", () => {
    expect(getWebAwesomeTagName("button")).toBe("wa-button");
    expect(isRegisteredWebAwesomeComponent("button")).toBe(true);
    expect(isRegisteredWebAwesomeComponent("unknown-element")).toBe(false);
    expect(() => registerWebAwesome()).not.toThrow();
  });

  it("アプリ内ソースでバレル @shared/components を直接インポートしていないこと", () => {
    for (const filePath of collectTsFiles(resolve(__dirname))) {
      const source = readFileSync(filePath, "utf-8");
      expect(source).not.toMatch(/from\s+["']@shared\/components["']/);
      expect(source).not.toMatch(/import\s+["']@shared\/components["']/);
    }
  });
});
