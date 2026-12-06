import { describe, it, expect } from "vitest";
import {
  WEB_AWESOME_COMPONENTS,
  WEB_AWESOME_TAG_NAMES,
  getWebAwesomeTagName,
  isRegisteredWebAwesomeComponent,
  registerWebAwesome,
} from "./webawesome";

/**
 * テスト仕様一覧:
 * 1. WEB_AWESOME_COMPONENTS に必要な基本コンポーネント群が含まれること
 * 2. getWebAwesomeTagName が "wa-" プレフィックス付きのタグ名を返すこと
 * 3. isRegisteredWebAwesomeComponent が登録済みコンポーネントを正しく判定すること
 * 4. registerWebAwesome が例外なく呼び出せること
 */

describe("webawesome 登録基盤", () => {
  it("必要な Web Awesome コンポーネント群が登録対象に含まれていること", () => {
    expect(WEB_AWESOME_COMPONENTS).toContain("button");
    expect(WEB_AWESOME_COMPONENTS).toContain("button-group");
    expect(WEB_AWESOME_COMPONENTS).toContain("dialog");
    expect(WEB_AWESOME_COMPONENTS).toContain("input");
    expect(WEB_AWESOME_COMPONENTS).toContain("select");
    expect(WEB_AWESOME_COMPONENTS).toContain("tag");
    expect(WEB_AWESOME_COMPONENTS).toContain("textarea");
    expect(WEB_AWESOME_COMPONENTS).toContain("tooltip");
    expect(WEB_AWESOME_TAG_NAMES).toContain("wa-button");
  });

  it("getWebAwesomeTagName と isRegisteredWebAwesomeComponent が正しく動作すること", () => {
    expect(getWebAwesomeTagName("button")).toBe("wa-button");
    expect(isRegisteredWebAwesomeComponent("button")).toBe(true);
    expect(isRegisteredWebAwesomeComponent("unknown-element")).toBe(false);
    expect(() => registerWebAwesome()).not.toThrow();
  });
});
