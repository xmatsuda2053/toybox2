import { describe, it, expect, vi } from "vitest";
import { copyTextToClipboard } from "./clipboard.service";

/**
 * テスト仕様一覧:
 * 1. navigator.clipboard.writeText が利用可能な場合は書き込み成功で true を返すこと
 * 2. 書き込み失敗時または未対応環境の場合は例外を投げず false を返すこと
 */

describe("clipboard.service", () => {
  it("clipboard.writeText 成功時に true を返すこと", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    const result = await copyTextToClipboard("テスト定型文", { writeText });
    expect(writeText).toHaveBeenCalledWith("テスト定型文");
    expect(result).toBe(true);
  });

  it("clipboard.writeText 失敗時または未定義時は false を返すこと", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("denied"));
    expect(await copyTextToClipboard("abc", { writeText })).toBe(false);
    expect(await copyTextToClipboard("abc", null)).toBe(false);
  });
});
