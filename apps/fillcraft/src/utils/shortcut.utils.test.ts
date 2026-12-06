import { describe, it, expect } from "vitest";
import { FILLCRAFT_SHORTCUTS, resolveShortcutAction } from "./shortcut.utils";

/**
 * テスト仕様一覧:
 * 1. FILLCRAFT_SHORTCUTS:
 *    - ブラウザ予約ショートカット（Ctrl+N/T/W/D/H/J）を含まないこと
 * 2. resolveShortcutAction:
 *    - Ctrl+K / Cmd+K で全体検索、Alt+N で新規作成、Alt+C でコピー、Alt+R でリセットを返すこと
 *    - ? キーは入力欄フォーカス外のみショートカットヘルプを返し、入力欄内では null を返すこと
 *    - Escape キーで開いているダイアログ等を閉じるアクションを返すこと
 */

describe("shortcut.utils", () => {
  it("ブラウザ予約キー（Ctrl+N/T/W/D/H/J）と競合する定義を含まないこと", () => {
    const keys = FILLCRAFT_SHORTCUTS.map((s) => s.keys.toLowerCase());
    for (const reserved of [
      "ctrl+n",
      "ctrl+t",
      "ctrl+w",
      "ctrl+d",
      "ctrl+h",
      "ctrl+j",
    ]) {
      expect(keys.some((k) => k.includes(reserved))).toBe(false);
    }
  });

  it("安全なショートカット入力に対して意図したアクションを解決すること", () => {
    expect(
      resolveShortcutAction({
        key: "k",
        ctrlKey: true,
        metaKey: false,
        altKey: false,
        shiftKey: false,
        isEditableTarget: false,
      }),
    ).toBe("open-search");

    expect(
      resolveShortcutAction({
        key: "n",
        ctrlKey: false,
        metaKey: false,
        altKey: true,
        shiftKey: false,
        isEditableTarget: false,
      }),
    ).toBe("create-template");

    expect(
      resolveShortcutAction({
        key: "c",
        ctrlKey: false,
        metaKey: false,
        altKey: true,
        shiftKey: false,
        isEditableTarget: false,
      }),
    ).toBe("copy-output");

    expect(
      resolveShortcutAction({
        key: "r",
        ctrlKey: false,
        metaKey: false,
        altKey: true,
        shiftKey: false,
        isEditableTarget: false,
      }),
    ).toBe("reset-params");

    expect(
      resolveShortcutAction({
        key: "?",
        ctrlKey: false,
        metaKey: false,
        altKey: false,
        shiftKey: true,
        isEditableTarget: false,
      }),
    ).toBe("open-help");

    expect(
      resolveShortcutAction({
        key: "?",
        ctrlKey: false,
        metaKey: false,
        altKey: false,
        shiftKey: true,
        isEditableTarget: true,
      }),
    ).toBeNull();

    expect(
      resolveShortcutAction({
        key: "Escape",
        ctrlKey: false,
        metaKey: false,
        altKey: false,
        shiftKey: false,
        isEditableTarget: false,
      }),
    ).toBe("close-overlay");
  });
});
