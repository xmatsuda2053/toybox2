import * as fs from "node:fs";
import * as path from "node:path";
import { describe, it, expect } from "vitest";

/**
 * テスト仕様: Reminder SCSS 共通 Mixin およびモジュール分割仕様 (mixins.test.ts)
 *
 * 1. SCSS 共通 Mixin 適用（SCSS-028）
 *    - 1-1. reminder-app.scss および notification-popup-app.scss が styles/mixins.scss の shell-host / shell-bar / custom-scrollbar を @include していること
 *    - 1-2. 拡張アプリ配下の全 SCSS で !important / @extend / カラー直値（Hex / RGB）が 0 件であること
 *
 * 2. Background モジュール分離（REF-235）
 *    - 2-1. background-notifications.ts が通知・ポップアップ制御モジュールとして分離され、background.ts が 400 行以内に整理されていること
 */

const SRC_DIR = path.resolve(__dirname, "..");

describe("Reminder SCSS Mixins & Background 分割仕様", () => {
  it("1-1. reminder-app.scss が @include mixins.shell-host を利用してホスト定義の重複を解消していること", () => {
    const reminderScss = fs.readFileSync(
      path.join(SRC_DIR, "reminder-app.scss"),
      "utf-8",
    );
    const popupScss = fs.readFileSync(
      path.join(SRC_DIR, "notification-popup-app.scss"),
      "utf-8",
    );

    expect(reminderScss).toContain("@include mixins.shell-host");
    expect(reminderScss).toContain("@include mixins.custom-scrollbar");
    expect(popupScss).toContain("@include mixins.shell-host");
    expect(popupScss).toContain("@include mixins.custom-scrollbar");
  });

  it("1-2. Reminder 配下の SCSS で !important / @extend / カラー直値が 0 件であること", () => {
    const files = [
      path.join(SRC_DIR, "styles", "mixins.scss"),
      path.join(SRC_DIR, "reminder-app.scss"),
      path.join(SRC_DIR, "notification-popup-app.scss"),
      path.join(SRC_DIR, "components", "settings-view.scss"),
    ].filter((filePath) => fs.existsSync(filePath));

    expect(files.length).toBeGreaterThanOrEqual(4);
    for (const filePath of files) {
      const content = fs.readFileSync(filePath, "utf-8");
      expect(content).not.toMatch(/!important/);
      expect(content).not.toMatch(/@extend\b/);
      expect(content).not.toMatch(/(#[0-9a-fA-F]{3,8}\b|rgba?\s*\()/);
    }
  });

  it("2-1. background.ts から通知・ポップアップ制御が background-notifications.ts へ分離されていること", () => {
    const notifModulePath = path.join(SRC_DIR, "background-notifications.ts");
    expect(fs.existsSync(notifModulePath)).toBe(true);

    const bgLineCount = fs
      .readFileSync(path.join(SRC_DIR, "background.ts"), "utf-8")
      .split("\n").length;
    expect(bgLineCount).toBeLessThanOrEqual(400);
  });
});
