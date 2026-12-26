import { describe, it, expect } from "vitest";
import {
  ANCHORNOTE_MESSAGE_TYPES,
  isAnchorNoteMessage,
  isDisplayMode,
} from "./messages";

/**
 * テスト仕様一覧:
 * - isDisplayMode が許可された表示モード ("hover" | "overview" | "step" | "hidden") のみ true を返すこと
 * - isAnchorNoteMessage が有効な AnchorNote メッセージオブジェクトを正しく識別すること
 * - isAnchorNoteMessage が null、プリミティブ、未知の type、必須フィールド欠落オブジェクトを拒否すること
 */

describe("AnchorNote メッセージング契約", () => {
  it("isDisplayMode が有効な表示モードのみ true を返すこと", () => {
    expect(isDisplayMode("hover")).toBe(true);
    expect(isDisplayMode("overview")).toBe(true);
    expect(isDisplayMode("step")).toBe(true);
    expect(isDisplayMode("hidden")).toBe(true);
    expect(isDisplayMode("invalid")).toBe(false);
    expect(isDisplayMode(null)).toBe(false);
  });

  it("isAnchorNoteMessage が正当なメッセージ形式に対して true を返すこと", () => {
    expect(
      isAnchorNoteMessage({
        type: ANCHORNOTE_MESSAGE_TYPES.SET_DISPLAY_MODE,
        mode: "overview",
      }),
    ).toBe(true);
    expect(
      isAnchorNoteMessage({
        type: ANCHORNOTE_MESSAGE_TYPES.TOGGLE_OVERLAY,
      }),
    ).toBe(true);
    expect(
      isAnchorNoteMessage({
        type: ANCHORNOTE_MESSAGE_TYPES.PICKER_SELECTED,
        selector: "#submit-btn",
        fallbacks: ["button[name='submit']"],
      }),
    ).toBe(true);
  });

  it("isAnchorNoteMessage が不正なペイロードや未知の type を拒否すること", () => {
    expect(isAnchorNoteMessage(null)).toBe(false);
    expect(isAnchorNoteMessage("ping")).toBe(false);
    expect(isAnchorNoteMessage({ type: "UNKNOWN_TYPE" })).toBe(false);
    expect(
      isAnchorNoteMessage({
        type: ANCHORNOTE_MESSAGE_TYPES.SET_DISPLAY_MODE,
        mode: "broken",
      }),
    ).toBe(false);
    expect(
      isAnchorNoteMessage({
        type: ANCHORNOTE_MESSAGE_TYPES.PICKER_SELECTED,
        selector: 123,
      }),
    ).toBe(false);
  });
});
