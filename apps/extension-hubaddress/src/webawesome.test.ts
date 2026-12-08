import { readdirSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it, expect, vi, beforeEach } from "vitest";

const mockRegisterIcons = vi.fn();
vi.mock("@shared/icons", () => ({
  registerIcons: (...args: unknown[]) => mockRegisterIcons(...args),
}));

import { registerWebAwesome, WEB_AWESOME_COMPONENTS } from "./webawesome";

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
 * テスト仕様: Web Awesome およびローカル SVG アイコン登録基盤 (webawesome.ts)
 *
 * - 仕様1: registerWebAwesome を実行した際、@shared/icons の registerIcons が呼ばれ、
 *          ローカル SVG アイコンライブラリ（デフォルトおよび 'default'）が登録されること
 * - 仕様2: 拡張機能で実際に使用される Web Awesome コンポーネント群のみが定義され、未使用コンポーネントが排除されていること
 * - 仕様3: アプリ内でバレル @shared/components を直接インポートしていないこと
 */
describe("Web Awesome 基盤登録テスト (webawesome.ts)", () => {
  beforeEach(() => {
    mockRegisterIcons.mockClear();
  });

  it("registerWebAwesome を実行した際、ローカルアイコンライブラリ（デフォルトおよび 'default'）が登録されること", () => {
    registerWebAwesome();

    expect(mockRegisterIcons).toHaveBeenCalledTimes(2);
    expect(mockRegisterIcons).toHaveBeenNthCalledWith(1);
    expect(mockRegisterIcons).toHaveBeenNthCalledWith(2, {
      libraryName: "default",
    });
  });

  it("実際に利用される Web Awesome コンポーネントのみが定義され、未使用コンポーネントが排除されていること", () => {
    const required = [
      "badge",
      "button",
      "dialog",
      "divider",
      "dropdown",
      "dropdown-item",
      "icon",
      "input",
      "spinner",
      "tag",
      "textarea",
      "tooltip",
    ];
    for (const name of required) {
      expect(WEB_AWESOME_COMPONENTS).toContain(name);
    }

    const unused = [
      "button-group",
      "callout",
      "option",
      "select",
      "switch",
      "tab",
      "tab-group",
      "tab-panel",
      "toast",
    ];
    for (const name of unused) {
      expect(WEB_AWESOME_COMPONENTS).not.toContain(name);
    }
  });

  it("アプリ内ソースでバレル @shared/components を直接インポートしていないこと", () => {
    const files = collectTsFiles(resolve(__dirname));
    for (const filePath of files) {
      const source = readFileSync(filePath, "utf-8");
      expect(source).not.toMatch(/from\s+["']@shared\/components["']/);
      expect(source).not.toMatch(/import\s+["']@shared\/components["']/);
    }
  });
});
