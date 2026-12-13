import { describe, it, expect } from "vitest";
import {
  TOAST_DURATION_MS,
  createToastRequest,
  getToastIconName,
  normalizeToastVariant,
} from "./toast.utils";

/**
 * テスト仕様: トースト通知ユーティリティ (toast.utils.ts)
 *
 * - 仕様1: normalizeToastVariant は有効な variant をそのまま返し、未指定または不正値時は "brand" を返すこと
 * - 仕様2: getToastIconName は各 variant に応じた @shared/icons アイコン識別名を返すこと
 * - 仕様3: createToastRequest は正規化した variant・アイコン名・既定表示時間 (2200ms) を含むリクエストを生成すること
 */
describe("toast.utils 仕様", () => {
  it("normalizeToastVariant は有効な variant を返し、未指定・不正値は brand へフォールバックすること", () => {
    expect(normalizeToastVariant("success")).toBe("success");
    expect(normalizeToastVariant("warning")).toBe("warning");
    expect(normalizeToastVariant("danger")).toBe("danger");
    expect(normalizeToastVariant("neutral")).toBe("neutral");
    expect(normalizeToastVariant("brand")).toBe("brand");
    expect(normalizeToastVariant(undefined)).toBe("brand");
    expect(normalizeToastVariant("invalid" as never)).toBe("brand");
  });

  it("getToastIconName は variant ごとに適切なアイコン名を返すこと", () => {
    expect(getToastIconName("success")).toBe("circle-check-solid-full");
    expect(getToastIconName("warning")).toBe("triangle-exclamation-solid-full");
    expect(getToastIconName("danger")).toBe("circle-exclamation-solid-full");
    expect(getToastIconName("brand")).toBe("circle-info-solid-full");
    expect(getToastIconName("neutral")).toBe("circle-info-solid-full");
  });

  it("createToastRequest は variant・アイコン・2200ms 表示時間を含むリクエストを生成すること", () => {
    expect(TOAST_DURATION_MS).toBe(2200);
    expect(createToastRequest("保存しました", "success")).toEqual({
      message: "保存しました",
      variant: "success",
      duration: 2200,
      icon: "circle-check-solid-full",
    });
    expect(createToastRequest("案内メッセージ")).toEqual({
      message: "案内メッセージ",
      variant: "brand",
      duration: 2200,
      icon: "circle-info-solid-full",
    });
  });
});
