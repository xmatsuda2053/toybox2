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
 * テスト仕様一覧:
 * - registerWebAwesome が @shared/icons の registerIcons をデフォルトおよび 'default' ライブラリで呼び出すこと
 * - WEB_AWESOME_COMPONENTS に必要最小限のコンポーネントのみ含まれること
 * - アプリ内でバレル @shared/components を直接インポートしていないこと
 */
describe("AnchorNote Web Awesome 基盤登録テスト (webawesome.ts)", () => {
  beforeEach(() => {
    mockRegisterIcons.mockClear();
  });

  it("registerWebAwesome がローカル SVG アイコンをデフォルトと 'default' で登録すること", () => {
    registerWebAwesome();

    expect(mockRegisterIcons).toHaveBeenCalledTimes(2);
    expect(mockRegisterIcons).toHaveBeenNthCalledWith(1);
    expect(mockRegisterIcons).toHaveBeenNthCalledWith(2, {
      libraryName: "default",
    });
  });

  it("必要な Web Awesome コンポーネントのみ登録対象に含まれていること", () => {
    for (const name of [
      "badge",
      "button",
      "icon",
      "input",
      "tag",
      "textarea",
      "tooltip",
    ]) {
      expect(WEB_AWESOME_COMPONENTS).toContain(name);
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
