import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import * as sass from "sass-embedded";
import { describe, it, expect, vi } from "vitest";
import { flattenTemplate } from "@shared/utils";
import {
  renderDragOverlayCard,
  renderReminderListView,
} from "./reminder-list-view";
import { renderSettingsView } from "./settings-view";
import { DEFAULT_REMINDER_SETTINGS } from "../models/reminder.model";

/**
 * 【Reminder UI Views 仕様 (独自タブ カンバンボード / Settings)】
 *
 * 1. カンバンペイン内一覧ビュー（renderReminderListView / renderDragOverlayCard）
 *    - 1-1. 説明の1行目をタイトルとして表示し、2行目以降の概要と日時を表示し、ドラッグ中元カードにプレースホルダー用クラスが付与されること
 *    - 1-2. 予定ペインは「編集」「完了にする」、通知済ペインは「スヌーズ」「編集」「完了にする」、完了ペインは「完了から復元」「完全に削除する」のアイコンボタン（すべて size="s" / appearance="outlined" / variant="neutral"）が統一された並び順・ツールチップ（trigger="hover"）・hover時のみ移動先ペイン色または危険色（完全削除）の高コントラスト配色になるボタンクラスで描画されること
 *
 * 2. 設定ビュー（renderSettingsView）
 *    - 2-1. スヌーズ時間（分）・自動完了までの日数・完全削除までの日数・テーマ切替が表示されること
 *    - 2-2. OS通知表示（setting-os-notification）および操作するまで閉じない通知ポップアップ表示（setting-persistent-popup）の wa-switch が描画されること
 *
 * 3. SCSS 規約（カラー直値・!important・@extend・深いネスト禁止）
 *    - 3-1. 拡張機能内の全 SCSS ファイルで !important / @extend / Hex・RGBカラー直値が 0 件であること
 *    - 3-2. reminder-app.scss に 3階層以上の深いセレクタネストが存在しないこと
 *
 * 4. 登録・編集ダイアログおよび3ペインカンバンボード・D&D（ReminderApp）
 *    - 4-1. 初期状態（isEditorOpen=false）ではダイアログ内容がDOMへ露出せず、編集開始後のみキャンセル・登録ボタン（trigger="hover"付き）が描画されること
 *    - 4-2. タブ切り替えを廃止し、画面内に「予定」「通知済」「完了」の3ペインが横並びで同時表示され、件数バッジがブランドカラー（variant="brand"）で描画されること
 *    - 4-3. ドラッグ中（draggingId / dropTargetStatus）にカードとドロップ先ペインへ状態クラスが付与され、設定は画面切り替えではなく wa-drawer（placement="end" / light-dismiss）として開閉しカンバンボードとヘッダが維持されること
 *    - 4-4. 編集ダイアログ展開時の datepicker-input に enable-time, default-now が付与され required が外れており、未定義要素露出防止スタイルが定義されていること
 *    - 4-5. 通常ヘッダバーの高さ（54px）・左右余白と設定ドロワー用スタイル（--size・--spacing・FOUC ガード）が定義され、旧全画面設定用クラスが除去されていること
 *    - 4-6. 管理画面の通常表示ヘッダーにタイトル「Re:Minder」が表示され、設定画面のアプリ名表記・タブタイトル・マニフェスト名は「Reminder」で維持されること
 *    - 4-7. カンバンカード内のタイトル・概要プレビュー・日時の文字サイズがそれぞれ m / s / s に設定され、スヌーズ回数タグ（size="s"）が維持されること
 *    - 4-8. カンバン各ペインのヘッダアイコンに状態別クラス（scheduled / notified / deleted）が付与され、brand / warning / success の色が定義されていること
 *    - 4-9. 予定ペインに日時未設定カードが含まれる場合は「未設定（上）」「期日あり（下）」のグループに分けて表示され、未設定が0件の場合はグループ見出しを表示しないこと
 *    - 4-10. カード内アクションボタンが size="s" へ統一され、ペイン・ボード・通知ポップアップにテーマ調和型カスタムスクロールバーが適用されていること
 *    - 4-11. 編集・登録ダイアログにクラス reminder-shell__editor-dialog（--width: 640px）と説明欄 rows="6" が設定されていること
 *
 * 5. 常駐通知ポップアップ画面（NotificationPopupApp）
 *    - 5-1. 通知ヘッダー・すべて閉じるボタン・各通知カード操作ボタン（スヌーズ/編集/閉じる）が統一スタイル（size="s"/outlined/neutral/trigger="hover"）とhover時の移動先ペイン準拠背景色（予定: brand / 通知済: warning）で描画され、完了にするボタンが廃止されていること
 *    - 5-2. 通知ポップアップのヘッダー行上下余白（var(--wa-space-xs)）およびカード下部アクション行の上部余白（var(--wa-space-s)）が適用されていること
 *    - 5-3. 通知ポップアップの各カードに管理ボードの編集画面を開く「編集」ボタン（pen-to-square-solid-full / trigger="hover"）が描画されること
 *
 * 6. 不要インポート排除（@shared/components サブパス参照 & 未使用 Web Awesome 排除） & アイコン最適化
 *    - 6-1. バレル @shared/components を使用せずサブパスのみを参照していること
 *    - 6-2. webawesome.ts から未使用の Web Awesome コンポーネント（button-group 含む）が排除されていること
 *    - 6-3. buildReminderIcons で編集・完了アイコン（pen-to-square / circle-check）の viewBox が実パス領域へ最適化されていること
 *
 * 7. 高速化（遅延ロード・初期テーマ/シェル）
 *    - 7-1. datepicker-input / wa-dialog / wa-drawer / extension-settings が動的インポート化され、初期テーマスクリプトと初期シェルが備わっていること
 */

describe("Reminder UI Views", () => {
  it("1-1 / 1-2. 一覧ビューで説明の1行目をタイトルとして表示し、各ペインの操作ボタンとドラッグ中のプレースホルダー/オーバーレイが描画されること", () => {
    const sampleRecord = {
      id: "r1",
      description: "タイトル1行目\n2行目の詳細メモ",
      scheduledAt: new Date(2026, 11, 3, 14, 0).getTime(),
      notifiedAt: null,
      snoozedCount: 1,
      createdAt: 1,
      updatedAt: 1,
      deletedAt: null,
      status: "scheduled" as const,
    };

    const scheduledHtml = flattenTemplate(
      renderReminderListView({
        status: "scheduled",
        items: [sampleRecord],
        snoozeMinutes: 10,
        draggingId: "r1",
        onCardPointerDown: vi.fn(),
        onEdit: vi.fn(),
        onSnooze: vi.fn(),
        onDelete: vi.fn(),
        onRestore: vi.fn(),
        onPurge: vi.fn(),
      }),
    );

    expect(scheduledHtml).toContain("タイトル1行目");
    expect(scheduledHtml).toContain("2行目の詳細メモ");
    expect(scheduledHtml).toContain("スヌーズ 1回");
    expect(scheduledHtml).toContain("reminder-card--dragging");
    expect(scheduledHtml).not.toMatch(/aria-label=["']?スヌーズ["']?/);
    expect(scheduledHtml).toMatch(/aria-label=["']?編集["']?/);
    expect(scheduledHtml).toMatch(/aria-label=["']?完了にする["']?/);
    expect(scheduledHtml).toMatch(/name=["']?pen-to-square-solid-full["']?/);
    expect(scheduledHtml).toMatch(/name=["']?calendar-check-solid-full["']?/);
    expect(scheduledHtml).not.toMatch(/name=["']?circle-check-solid-full["']?/);
    expect(scheduledHtml).toMatch(
      /<wa-button[^>]*id=["']?delete-r1["']?[^>]*class=["']?reminder-action-btn--deleted["']?[^>]*>/,
    );
    expect(scheduledHtml).not.toMatch(/reminder-action-icon--/);
    expect(scheduledHtml).not.toMatch(
      /class=["']?reminder-action-btn--scheduled["']?/,
    );
    expect(scheduledHtml).not.toMatch(
      /class=["']?reminder-action-btn--notified["']?/,
    );
    expect(scheduledHtml).toContain("完了にする");
    expect(scheduledHtml).not.toContain("完了へ移動");
    expect(scheduledHtml).not.toContain("ゴミ箱へ移動");
    expect(scheduledHtml.search(/id=["']?edit-r1["']?/)).toBeLessThan(
      scheduledHtml.search(/id=["']?delete-r1["']?/),
    );

    const overlayHtml = flattenTemplate(
      renderDragOverlayCard({
        record: sampleRecord,
        status: "scheduled",
        snoozeMinutes: 10,
        left: 100,
        top: 200,
        width: 320,
        dx: 24,
        dy: 12,
      }),
    );
    expect(overlayHtml).toContain("reminder-card-overlay");
    expect(overlayHtml).toContain("タイトル1行目");
    expect(overlayHtml).toContain("translate3d(24px, 12px, 0)");

    const tooltips = scheduledHtml.match(/<wa-tooltip[^>]*>/g) || [];
    expect(tooltips.length).toBeGreaterThan(0);
    for (const tag of tooltips) {
      expect(tag).toMatch(/trigger=["']hover["']/);
    }

    const notifiedHtml = flattenTemplate(
      renderReminderListView({
        status: "notified",
        items: [
          {
            id: "r1n",
            description: "通知済タスク",
            scheduledAt: new Date(2026, 11, 3, 12, 0).getTime(),
            notifiedAt: new Date(2026, 11, 3, 12, 0).getTime(),
            snoozedCount: 0,
            createdAt: 1,
            updatedAt: 1,
            deletedAt: null,
            status: "notified",
          },
        ],
        snoozeMinutes: 10,
        onEdit: vi.fn(),
        onSnooze: vi.fn(),
        onDelete: vi.fn(),
        onRestore: vi.fn(),
        onPurge: vi.fn(),
      }),
    );
    expect(notifiedHtml).toMatch(/aria-label=["']?スヌーズ["']?/);
    expect(notifiedHtml).toMatch(/aria-label=["']?編集["']?/);
    expect(notifiedHtml).toMatch(/aria-label=["']?完了にする["']?/);
    expect(notifiedHtml).toMatch(
      /<wa-button[^>]*id=["']?snooze-r1n["']?[^>]*class=["']?reminder-action-btn--scheduled["']?[^>]*>/,
    );
    expect(notifiedHtml).toMatch(
      /<wa-button[^>]*id=["']?delete-r1n["']?[^>]*class=["']?reminder-action-btn--deleted["']?[^>]*>/,
    );
    expect(notifiedHtml).not.toMatch(/reminder-action-icon--/);
    expect(notifiedHtml).not.toMatch(
      /class=["']?reminder-action-btn--notified["']?/,
    );
    expect(notifiedHtml).toContain("10分後にスヌーズ");
    expect(notifiedHtml.search(/id=["']?snooze-r1n["']?/)).toBeLessThan(
      notifiedHtml.search(/id=["']?edit-r1n["']?/),
    );
    expect(notifiedHtml.search(/id=["']?edit-r1n["']?/)).toBeLessThan(
      notifiedHtml.search(/id=["']?delete-r1n["']?/),
    );

    const deletedHtml = flattenTemplate(
      renderReminderListView({
        status: "deleted",
        items: [
          {
            id: "r2",
            description: "完了済み項目",
            scheduledAt: 1000,
            notifiedAt: null,
            snoozedCount: 0,
            createdAt: 1,
            updatedAt: 1,
            deletedAt: new Date(2026, 11, 3, 15, 0).getTime(),
            status: "deleted",
          },
        ],
        snoozeMinutes: 10,
        onEdit: vi.fn(),
        onSnooze: vi.fn(),
        onDelete: vi.fn(),
        onRestore: vi.fn(),
        onPurge: vi.fn(),
      }),
    );
    expect(deletedHtml).toContain("完了:");
    expect(deletedHtml).toMatch(/aria-label=["']?完了から復元["']?/);
    expect(deletedHtml).toContain("完了から復元");
    expect(deletedHtml).toMatch(/aria-label=["']?完全に削除する["']?/);
    expect(deletedHtml).toContain("完全に削除する");
    expect(deletedHtml).toMatch(/name=["']?rotate-left-solid-full["']?/);
    expect(deletedHtml).toMatch(/name=["']?trash-solid-full["']?/);
    expect(deletedHtml).not.toMatch(/reminder-action-icon--/);
    expect(deletedHtml).toMatch(
      /<wa-button[^>]*id=["']?purge-r2["']?[^>]*class=["']?reminder-action-btn--danger["']?[^>]*variant=["']?neutral["']?[^>]*>/,
    );
    expect(deletedHtml).not.toMatch(/variant=["']?danger["']?/);
    expect(deletedHtml).not.toMatch(
      /class=["']?reminder-action-btn--(scheduled|notified|deleted)["']?/,
    );
    expect(deletedHtml.search(/id=["']?restore-r2["']?/)).toBeLessThan(
      deletedHtml.search(/id=["']?purge-r2["']?/),
    );
    const deletedTooltips = deletedHtml.match(/<wa-tooltip[^>]*>/g) || [];
    expect(deletedTooltips.length).toBeGreaterThan(0);
    for (const tag of deletedTooltips) {
      expect(tag).toMatch(/trigger=["']hover["']/);
    }

    const emptyCompletedHtml = flattenTemplate(
      renderReminderListView({
        status: "deleted",
        items: [],
        snoozeMinutes: 10,
        onEdit: vi.fn(),
        onSnooze: vi.fn(),
        onDelete: vi.fn(),
        onRestore: vi.fn(),
        onPurge: vi.fn(),
      }),
    );
    expect(emptyCompletedHtml).toContain("完了したリマインダーはありません。");
  });

  it("2-1. 設定ビューにスヌーズ・保持日数・テーマ設定が表示され、ショートカット案内属性が設定されないこと", () => {
    const htmlStr = flattenTemplate(
      renderSettingsView({
        settings: DEFAULT_REMINDER_SETTINGS,
        themeMode: "system",
        appVersion: "0.1.0",
        onSaveSettings: vi.fn(),
        onChangeTheme: vi.fn(),
      }),
    );

    expect(htmlStr).toContain("スヌーズ時間");
    expect(htmlStr).toContain("通知後の自動完了までの日数（日）");
    expect(htmlStr).toContain("完了後の自動完全削除までの日数（日）");
    expect(htmlStr).not.toContain('class="settings-view"');
    expect(htmlStr).not.toContain("shortcut-key");
    expect(htmlStr).not.toContain("shortcut-mode");
    expect(htmlStr).not.toContain("Alt+Shift+R");
  });

  it("2-2. OS通知および操作するまで閉じない通知ポップアップ表示の wa-switch が描画されること", () => {
    const htmlStr = flattenTemplate(
      renderSettingsView({
        settings: DEFAULT_REMINDER_SETTINGS,
        themeMode: "system",
        appVersion: "0.1.0",
        onSaveSettings: vi.fn(),
        onChangeTheme: vi.fn(),
      }),
    );

    expect(htmlStr).toContain("<wa-switch");
    expect(htmlStr).toContain("setting-os-notification");
    expect(htmlStr).toContain("OS通知を表示");
    expect(htmlStr).toContain("setting-persistent-popup");
    expect(htmlStr).toContain("操作するまで閉じない通知ウィンドウを表示");
  });

  it("3-1. 拡張機能内の全 SCSS ファイルで !important / @extend / カラー直値が存在しないこと", () => {
    const scssFiles = [
      new URL("../reminder-app.scss", import.meta.url),
      new URL("./settings-view.scss", import.meta.url),
      new URL("../notification-popup-app.scss", import.meta.url),
      new URL("../styles/mixins.scss", import.meta.url),
    ];

    for (const fileUrl of scssFiles) {
      expect(fs.existsSync(fileUrl)).toBe(true);
      const content = fs.readFileSync(fileUrl, "utf-8");
      expect(content).not.toMatch(/!important/);
      expect(content).not.toMatch(/@extend\b/);
      expect(content).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(content).not.toMatch(/rgba?\(/);
    }
  });

  it("3-2. reminder-app.scss に 3階層以上の深いセレクタネストが存在しないこと", () => {
    const scssPath = new URL("../reminder-app.scss", import.meta.url);
    const scssContent = fs.readFileSync(scssPath, "utf-8");
    const lines = scssContent.split("\n");
    let currentNesting = 0;
    let maxNestingOnSelector = 0;
    for (const line of lines) {
      const trimmed = line.trim();
      if (
        trimmed.startsWith("//") ||
        trimmed.startsWith("/*") ||
        trimmed.startsWith("*")
      ) {
        continue;
      }
      const openBraces = (line.match(/\{/g) || []).length;
      const closeBraces = (line.match(/\}/g) || []).length;
      currentNesting += openBraces - closeBraces;
      if (openBraces > 0 && currentNesting > maxNestingOnSelector) {
        maxNestingOnSelector = currentNesting;
      }
    }
    expect(maxNestingOnSelector).toBeLessThanOrEqual(2);
  });

  it("4-1. 初期状態ではダイアログが露出せず、編集開始後にキャンセル・登録ボタン（trigger=hover）が描画されること", async () => {
    const { ReminderApp } = await import("../reminder-app");
    const app = new ReminderApp();
    const initialHtml = flattenTemplate(app.render());
    expect(initialHtml).not.toContain("<wa-dialog");
    expect(initialHtml).not.toContain("reminder-editor-cancel-btn");

    app.controller.openCreateEditor();
    const htmlStr = flattenTemplate(app.render());

    expect(htmlStr).toContain("<wa-dialog");
    expect(htmlStr).toContain("reminder-editor-cancel-btn");
    expect(htmlStr).toContain("reminder-editor-submit-btn");
    expect(htmlStr).toContain('name="xmark-solid-full"');
    expect(htmlStr).toContain('name="floppy-disk-solid-full"');
    const tooltips = htmlStr.match(/<wa-tooltip[^>]*>/g) || [];
    expect(tooltips.length).toBeGreaterThan(0);
    for (const tag of tooltips) {
      expect(tag).toMatch(/trigger=["']hover["']/);
    }
  });

  it("4-2. タブ切り替えを廃止し、予定・通知済・完了の3ペインカンバンボード、brand件数バッジ、検索・新規登録・設定ボタンが描画されること", async () => {
    const { ReminderApp } = await import("../reminder-app");
    const app = new ReminderApp();
    const htmlStr = flattenTemplate(app.render());

    expect(htmlStr).not.toContain("<wa-button-group");
    expect(htmlStr).toContain('class="reminder-shell__title-group"');
    expect(htmlStr).toContain('class="reminder-shell__app-icon"');
    expect(htmlStr).toContain('src="icons/icon-48.png"');
    expect(htmlStr).toContain('class="reminder-board"');
    expect(htmlStr).toMatch(/data-status=["']?scheduled["']?/);
    expect(htmlStr).toMatch(/data-status=["']?notified["']?/);
    expect(htmlStr).toMatch(/data-status=["']?deleted["']?/);
    expect(htmlStr).toContain("予定");
    expect(htmlStr).toContain("通知済");
    expect(htmlStr).toContain("完了");
    expect(htmlStr).not.toContain("ゴミ箱");
    expect(htmlStr).toContain("calendar-solid-full");
    expect(htmlStr).toContain("bell-solid-full");
    expect(htmlStr).toContain("calendar-check-solid-full");
    expect(htmlStr).not.toContain("circle-check-solid-full");
    expect(htmlStr).toContain("reminder-add-btn");
    expect(htmlStr).toContain("reminder-settings-btn");
    expect(htmlStr).toContain("<search-input");
    const badges = htmlStr.match(/<wa-badge[^>]*>/g) || [];
    expect(badges).toHaveLength(3);
    for (const badge of badges) {
      expect(badge).toMatch(/variant=["']brand["']/);
    }
  });

  it("4-3. ドラッグ中のドロップ先ペインへ状態クラスが付与され、設定は wa-drawer として開閉しつつカンバンとヘッダが維持されること", async () => {
    const { ReminderApp } = await import("../reminder-app");
    const app = new ReminderApp();
    app.controller.reminders = [
      {
        id: "r-drag",
        description: "ドラッグ対象",
        scheduledAt: new Date(2026, 11, 3, 14, 0).getTime(),
        notifiedAt: null,
        snoozedCount: 0,
        createdAt: 1,
        updatedAt: 1,
        deletedAt: null,
        status: "scheduled",
      },
    ];

    app.controller.startDragging("r-drag", "scheduled");
    app.controller.setDragOverlay({
      record: app.controller.reminders[0],
      status: "scheduled",
      left: 10,
      top: 20,
      width: 300,
      dx: 15,
      dy: 25,
    });
    app.controller.setDropTarget("notified");
    const draggingHtml = flattenTemplate(app.render());

    expect(draggingHtml).toContain("reminder-shell--dragging");
    expect(draggingHtml).toContain("reminder-card--dragging");
    expect(draggingHtml).toContain("reminder-card-overlay");
    expect(draggingHtml).toContain("kanban-column--drop-target");

    // 同一ペイン（scheduled）へは drop-target を付与しないこと
    app.controller.setDropTarget("scheduled");
    const samePaneHtml = flattenTemplate(app.render());
    expect(samePaneHtml).not.toContain("kanban-column--drop-target");

    app.controller.endDragging();
    const endedHtml = flattenTemplate(app.render());
    expect(endedHtml).not.toContain("reminder-card--dragging");
    expect(endedHtml).not.toContain("reminder-card-overlay");
    expect(endedHtml).not.toContain("<wa-drawer");

    app.controller.toggleSettings();
    const settingsHtml = flattenTemplate(app.render());
    expect(settingsHtml).toContain("<wa-drawer");
    expect(settingsHtml).toContain('class="reminder-shell__settings-drawer"');
    expect(settingsHtml).toContain('placement="end"');
    expect(settingsHtml).toContain("light-dismiss");
    expect(settingsHtml).toContain("<extension-settings-view");
    expect(settingsHtml).toContain("reminder-add-btn");
    expect(settingsHtml).toContain('class="reminder-board"');
    expect(settingsHtml).toMatch(/aria-pressed=["']?true["']?/);
  });

  it("4-4. 編集ダイアログ展開時の datepicker-input に enable-time, default-now が付与され required が外れており、未定義要素非表示ガードがあること", async () => {
    const { ReminderApp } = await import("../reminder-app");
    const app = new ReminderApp();
    expect(flattenTemplate(app.render())).not.toContain("<datepicker-input");

    app.controller.openCreateEditor();
    const htmlStr = flattenTemplate(app.render());

    expect(htmlStr).toMatch(/<datepicker-input[^>]*enable-time/);
    expect(htmlStr).not.toMatch(/<datepicker-input[^>]*\srequired\b/);
    expect(htmlStr).toMatch(/<datepicker-input[^>]*default-now/);

    const appScss = fs.readFileSync(
      new URL("../reminder-app.scss", import.meta.url),
      "utf-8",
    );
    expect(appScss).toMatch(/wa-dialog:not\(:defined\)[^}]*display:\s*none/s);
  });

  it("4-5. ヘッダバーの高さ（54px）・左右余白と設定ドロワー用スタイル（--size・--spacing・FOUC ガード）が定義されていること", () => {
    const scssPath = fileURLToPath(
      new URL("../reminder-app.scss", import.meta.url),
    );
    const compiled = sass.compile(scssPath).css;

    const barMatch = compiled.match(/\.reminder-shell__bar\s*\{([^}]+)\}/);
    expect(barMatch).not.toBeNull();

    const barRule = barMatch![1];
    expect(barRule).toMatch(/box-sizing:\s*content-box/);
    expect(barRule).toMatch(/height:\s*54px/);
    expect(barRule).toMatch(/padding:\s*0\s+var\(--wa-space-s\)/);
    expect(barRule).toMatch(/align-items:\s*center/);

    const appScss = fs.readFileSync(scssPath, "utf-8");
    expect(appScss).not.toContain("reminder-shell__body--settings");
    expect(appScss).not.toContain("reminder-shell__settings-container");
    expect(compiled).toMatch(
      /\.reminder-shell__settings-drawer\s*\{[^}]*--size:\s*min\(440px,\s*100%\)/s,
    );
    expect(compiled).toMatch(
      /\.reminder-shell__settings-drawer\s*\{[^}]*--spacing:\s*var\(--wa-space-m\)/s,
    );
    expect(appScss).toMatch(/wa-drawer:not\(:defined\)[^}]*display:\s*none/s);
  });

  it("4-6. 管理画面の通常表示ヘッダーにタイトル「Re:Minder」が表示され、設定画面のアプリ名表記・タブタイトル・マニフェスト名は「Reminder」で維持されること", async () => {
    const { ReminderApp } = await import("../reminder-app");
    const app = new ReminderApp();
    const htmlStr = flattenTemplate(app.render());
    expect(htmlStr).toContain(
      '<span class="reminder-shell__title">Re:Minder</span>',
    );

    const settingsHtml = flattenTemplate(
      renderSettingsView({
        settings: { ...DEFAULT_REMINDER_SETTINGS },
        themeMode: "system",
        appVersion: "0.2.1",
        onSaveSettings: vi.fn(),
        onChangeTheme: vi.fn(),
      }),
    );
    expect(settingsHtml).toContain('app-name="Reminder"');

    const extRoot = fileURLToPath(new URL("../..", import.meta.url));
    const boardHtml = fs.readFileSync(
      path.resolve(extRoot, "board.html"),
      "utf-8",
    );
    expect(boardHtml).toContain("<title>Reminder</title>");

    const manifestJson = JSON.parse(
      fs.readFileSync(path.resolve(extRoot, "public/manifest.json"), "utf-8"),
    ) as { name?: string };
    expect(manifestJson.name).toBe("Reminder");
  });

  it('4-7. カンバンカード内のタイトル・概要プレビュー・日時の文字サイズがそれぞれ m / s / s に設定され、スヌーズ回数タグ（size="s"）が維持されること', () => {
    const scssPath = fileURLToPath(
      new URL("../reminder-app.scss", import.meta.url),
    );
    const compiled = sass.compile(scssPath).css;

    const titleMatch = compiled.match(/\.reminder-card__title\s*\{([^}]+)\}/);
    expect(titleMatch).not.toBeNull();
    expect(titleMatch![1]).toMatch(/font-size:\s*var\(--wa-font-size-m\)/);

    const previewMatch = compiled.match(
      /\.reminder-card__preview\s*\{([^}]+)\}/,
    );
    expect(previewMatch).not.toBeNull();
    expect(previewMatch![1]).toMatch(/font-size:\s*var\(--wa-font-size-s\)/);

    const dateMatch = compiled.match(/\.reminder-card__date\s*\{([^}]+)\}/);
    expect(dateMatch).not.toBeNull();
    expect(dateMatch![1]).toMatch(/font-size:\s*var\(--wa-font-size-s\)/);

    const scheduledHtml = flattenTemplate(
      renderReminderListView({
        status: "scheduled",
        items: [
          {
            id: "r-font-check",
            description: "フォントサイズ確認\n概要テキスト",
            scheduledAt: new Date(2026, 11, 3, 14, 0).getTime(),
            notifiedAt: null,
            snoozedCount: 1,
            createdAt: 1,
            updatedAt: 1,
            deletedAt: null,
            status: "scheduled",
          },
        ],
        snoozeMinutes: 10,
        onEdit: vi.fn(),
        onSnooze: vi.fn(),
        onDelete: vi.fn(),
        onRestore: vi.fn(),
        onPurge: vi.fn(),
      }),
    );
    expect(scheduledHtml).toMatch(
      /<wa-tag[^>]*size=["']s["'][^>]*variant=["']warning["']/,
    );
  });

  it("4-8. カンバン各ペインのヘッダアイコンに状態別クラス（scheduled / notified / deleted）が付与され、brand / warning / success の色が定義されていること", async () => {
    const { ReminderApp } = await import("../reminder-app");
    const app = new ReminderApp();
    const htmlStr = flattenTemplate(app.render());

    expect(htmlStr).toContain(
      "kanban-column__icon kanban-column__icon--scheduled",
    );
    expect(htmlStr).toContain(
      "kanban-column__icon kanban-column__icon--notified",
    );
    expect(htmlStr).toContain(
      "kanban-column__icon kanban-column__icon--deleted",
    );

    const scssPath = fileURLToPath(
      new URL("../reminder-app.scss", import.meta.url),
    );
    const compiled = sass.compile(scssPath).css;

    const scheduledIconMatch = compiled.match(
      /\.kanban-column__icon--scheduled\s*\{([^}]+)\}/,
    );
    expect(scheduledIconMatch).not.toBeNull();
    expect(scheduledIconMatch![1]).toMatch(
      /color:\s*var\(--wa-color-brand-fill-loud\)/,
    );

    const notifiedIconMatch = compiled.match(
      /\.kanban-column__icon--notified\s*\{([^}]+)\}/,
    );
    expect(notifiedIconMatch).not.toBeNull();
    expect(notifiedIconMatch![1]).toMatch(
      /color:\s*var\(--wa-color-warning-fill-loud\)/,
    );

    const deletedIconMatch = compiled.match(
      /\.kanban-column__icon--deleted\s*\{([^}]+)\}/,
    );
    expect(deletedIconMatch).not.toBeNull();
    expect(deletedIconMatch![1]).toMatch(
      /color:\s*var\(--wa-color-success-fill-loud\)/,
    );

    const popupScssPath = fileURLToPath(
      new URL("../notification-popup-app.scss", import.meta.url),
    );
    const compiledPopup = sass.compile(popupScssPath).css;
    for (const cssText of [compiled, compiledPopup]) {
      expect(cssText).not.toMatch(/\.reminder-action-icon--/);
      expect(cssText).toMatch(
        /\.reminder-action-btn--scheduled:not\(\[disabled\]\):hover::part\(base\)\s*\{[^}]*background-color:\s*var\(--wa-color-brand-fill-loud\)[^}]*border-color:\s*var\(--wa-color-brand-fill-loud\)[^}]*color:\s*var\(--wa-color-brand-on-loud\)/s,
      );
      expect(cssText).toMatch(
        /\.reminder-action-btn--notified:not\(\[disabled\]\):hover::part\(base\)\s*\{[^}]*background-color:\s*var\(--wa-color-warning-fill-loud\)[^}]*border-color:\s*var\(--wa-color-warning-fill-loud\)[^}]*color:\s*var\(--wa-color-warning-on-loud\)/s,
      );
      expect(cssText).toMatch(
        /\.reminder-action-btn--deleted:not\(\[disabled\]\):hover::part\(base\)\s*\{[^}]*background-color:\s*var\(--wa-color-success-fill-loud\)[^}]*border-color:\s*var\(--wa-color-success-fill-loud\)[^}]*color:\s*var\(--wa-color-success-on-loud\)/s,
      );
      expect(cssText).toMatch(
        /\.reminder-action-btn--danger:not\(\[disabled\]\):hover::part\(base\)\s*\{[^}]*background-color:\s*var\(--wa-color-danger-fill-loud\)[^}]*border-color:\s*var\(--wa-color-danger-fill-loud\)[^}]*color:\s*var\(--wa-color-danger-on-loud\)/s,
      );
    }
  });

  it("4-9. 予定ペインに日時未設定カードが含まれる場合は「未設定（上）」「期日あり（下）」のグループに分けて表示され、未設定が0件の場合はグループ見出しを表示しないこと", () => {
    const baseCallbacks = {
      snoozeMinutes: 10,
      onEdit: vi.fn(),
      onSnooze: vi.fn(),
      onDelete: vi.fn(),
      onRestore: vi.fn(),
      onPurge: vi.fn(),
    };

    const datedOnlyHtml = flattenTemplate(
      renderReminderListView({
        ...baseCallbacks,
        status: "scheduled",
        items: [
          {
            id: "d-1",
            description: "期日ありのみ",
            scheduledAt: new Date(2026, 11, 5, 10, 0).getTime(),
            notifiedAt: null,
            snoozedCount: 0,
            createdAt: 1,
            updatedAt: 1,
            deletedAt: null,
            status: "scheduled",
          },
        ],
      }),
    );
    expect(datedOnlyHtml).not.toContain("reminder-list__group-title");
    expect(datedOnlyHtml).not.toContain("日時未設定");

    const mixedHtml = flattenTemplate(
      renderReminderListView({
        ...baseCallbacks,
        status: "scheduled",
        items: [
          {
            id: "p-1",
            description: "保留メモカード",
            scheduledAt: null,
            notifiedAt: null,
            snoozedCount: 0,
            createdAt: 1,
            updatedAt: 1,
            deletedAt: null,
            status: "scheduled",
          },
          {
            id: "d-2",
            description: "期日ありカード",
            scheduledAt: new Date(2026, 11, 5, 10, 0).getTime(),
            notifiedAt: null,
            snoozedCount: 0,
            createdAt: 2,
            updatedAt: 2,
            deletedAt: null,
            status: "scheduled",
          },
        ],
      }),
    );

    expect(mixedHtml).toContain("reminder-list__group-title");
    expect(mixedHtml).toContain("未設定");
    expect(mixedHtml).toContain("期日あり");
    expect(mixedHtml).toContain("日時未設定");

    const pendingIdx = mixedHtml.indexOf("未設定");
    const pendingCardIdx = mixedHtml.indexOf("保留メモカード");
    const datedIdx = mixedHtml.indexOf("期日あり");
    const datedCardIdx = mixedHtml.indexOf("期日ありカード");
    expect(pendingIdx).toBeGreaterThan(-1);
    expect(pendingCardIdx).toBeGreaterThan(pendingIdx);
    expect(datedIdx).toBeGreaterThan(pendingCardIdx);
    expect(datedCardIdx).toBeGreaterThan(datedIdx);
  });

  it('4-10. カード内アクションボタンが size="s" へ統一され、ペイン・ボード・通知ポップアップにテーマ調和型カスタムスクロールバーが適用されていること', () => {
    const baseCallbacks = {
      snoozeMinutes: 10,
      onEdit: vi.fn(),
      onSnooze: vi.fn(),
      onDelete: vi.fn(),
      onRestore: vi.fn(),
      onPurge: vi.fn(),
    };
    const sampleItem = {
      id: "btn-size-1",
      description: "ボタンサイズ確認",
      scheduledAt: new Date(2026, 11, 5, 10, 0).getTime(),
      notifiedAt: new Date(2026, 11, 5, 10, 0).getTime(),
      snoozedCount: 0,
      createdAt: 1,
      updatedAt: 1,
      deletedAt: new Date(2026, 11, 5, 11, 0).getTime(),
    };

    for (const status of ["scheduled", "notified", "deleted"] as const) {
      const htmlStr = flattenTemplate(
        renderReminderListView({
          ...baseCallbacks,
          status,
          items: [{ ...sampleItem, status }],
        }),
      );
      const buttons = htmlStr.match(/<wa-button[^>]*>/g) || [];
      expect(buttons.length).toBeGreaterThan(0);
      for (const btn of buttons) {
        expect(btn).toMatch(/size=["']s["']/);
        expect(btn).not.toMatch(/size=["']xs["']/);
      }
    }

    const appScssPath = fileURLToPath(
      new URL("../reminder-app.scss", import.meta.url),
    );
    const compiledApp = sass.compile(appScssPath).css;
    const boardMatch = compiledApp.match(/\.reminder-board\s*\{([^}]+)\}/);
    expect(boardMatch).not.toBeNull();
    expect(boardMatch![1]).toMatch(/scrollbar-width:\s*thin/);
    expect(boardMatch![1]).toMatch(
      /scrollbar-color:\s*var\(--scrollbar-thumb-color\)\s+var\(--scrollbar-track-color\)/,
    );

    const bodyMatch = compiledApp.match(/\.kanban-column__body\s*\{([^}]+)\}/);
    expect(bodyMatch).not.toBeNull();
    expect(bodyMatch![1]).toMatch(/scrollbar-width:\s*thin/);
    expect(bodyMatch![1]).toMatch(
      /scrollbar-color:\s*var\(--scrollbar-thumb-color\)\s+var\(--scrollbar-track-color\)/,
    );

    const popupScssPath = fileURLToPath(
      new URL("../notification-popup-app.scss", import.meta.url),
    );
    const compiledPopup = sass.compile(popupScssPath).css;
    const popupListMatch = compiledPopup.match(
      /\.notification-popup__list\s*\{([^}]+)\}/,
    );
    expect(popupListMatch).not.toBeNull();
    expect(popupListMatch![1]).toMatch(/scrollbar-width:\s*thin/);
    expect(popupListMatch![1]).toMatch(
      /scrollbar-color:\s*var\(--scrollbar-thumb-color\)\s+var\(--scrollbar-track-color\)/,
    );
  });

  it('4-11. 編集・登録ダイアログに reminder-shell__editor-dialog（--width: 640px）と説明欄 rows="6" が設定されていること', async () => {
    const { ReminderApp } = await import("../reminder-app");
    const app = new ReminderApp();
    app.controller.openCreateEditor();
    const htmlStr = flattenTemplate(app.render());

    expect(htmlStr).toMatch(
      /<wa-dialog[^>]*class="reminder-shell__editor-dialog"/,
    );
    expect(htmlStr).toMatch(/<wa-textarea[^>]*rows="6"/);

    const scssPath = fileURLToPath(
      new URL("../reminder-app.scss", import.meta.url),
    );
    const compiled = sass.compile(scssPath).css;
    expect(compiled).toMatch(
      /\.reminder-shell__editor-dialog\s*\{[^}]*--width:\s*640px/s,
    );
  });

  it("5-1. 常駐通知ポップアップ画面でヘッダー・すべて閉じる・カード操作ボタンが描画され trigger=hover が指定されていること", async () => {
    const { NotificationPopupApp } = await import("../notification-popup-app");
    const popup = new NotificationPopupApp();
    popup.controller.settings = { ...DEFAULT_REMINDER_SETTINGS };
    popup.controller.items = [
      {
        id: "pop-1",
        description: "定例会議\n資料を準備する",
        scheduledAt: new Date(2026, 11, 5, 14, 30).getTime(),
        notifiedAt: new Date(2026, 11, 5, 14, 30).getTime(),
        snoozedCount: 1,
        createdAt: 1,
        updatedAt: 1,
        deletedAt: null,
        status: "notified",
      },
    ];

    const htmlStr = flattenTemplate(popup.render());
    expect(htmlStr).toContain("リマインダー通知");
    expect(htmlStr).toContain("定例会議");
    expect(htmlStr).toContain("資料を準備する");
    expect(htmlStr).toContain("popup-dismiss-all-btn");
    expect(htmlStr).toContain("popup-snooze-pop-1");
    expect(htmlStr).toContain("popup-edit-pop-1");
    expect(htmlStr).toContain("popup-dismiss-pop-1");
    expect(htmlStr).not.toContain("popup-delete-pop-1");
    expect(htmlStr).not.toMatch(/name=["']?check-solid-full["']?/);
    expect(htmlStr).not.toMatch(/name=["']?calendar-check-solid-full["']?/);
    expect(htmlStr).not.toContain("10分スヌーズ");
    expect(htmlStr).not.toContain("確認して閉じる");
    expect(htmlStr).not.toContain("完了にする");
    expect(htmlStr).not.toContain("完了へ移動");
    expect(htmlStr).not.toContain("ゴミ箱へ移動");
    expect(htmlStr).toMatch(
      /<wa-button[\s\S]*?id=["']?popup-dismiss-all-btn["']?[\s\S]*?class=["']?reminder-action-btn--notified["']?[\s\S]*?aria-label=["']?すべて閉じる["']?[\s\S]*?>\s*<wa-icon name=["']?xmark-solid-full["']?><\/wa-icon>\s*<\/wa-button>/,
    );
    expect(htmlStr).toMatch(
      /<wa-button[\s\S]*?id=["']?popup-snooze-pop-1["']?[\s\S]*?class=["']?reminder-action-btn--scheduled["']?[\s\S]*?appearance=["']?outlined["']?[\s\S]*?variant=["']?neutral["']?[\s\S]*?aria-label=["']?スヌーズ["']?[\s\S]*?>\s*<wa-icon name=["']?clock-rotate-left-solid-full["']?><\/wa-icon>\s*<\/wa-button>/,
    );
    expect(htmlStr).toMatch(
      /<wa-button[\s\S]*?id=["']?popup-dismiss-pop-1["']?[\s\S]*?class=["']?reminder-action-btn--notified["']?[\s\S]*?appearance=["']?outlined["']?[\s\S]*?variant=["']?neutral["']?[\s\S]*?aria-label=["']?閉じる["']?[\s\S]*?>\s*<wa-icon name=["']?xmark-solid-full["']?><\/wa-icon>\s*<\/wa-button>/,
    );
    expect(htmlStr).not.toMatch(/reminder-action-icon--/);
    expect(htmlStr).not.toMatch(/class=["']?reminder-action-btn--deleted["']?/);
    expect(htmlStr).toContain("10分後にスヌーズ");
    expect(htmlStr).toMatch(
      /<wa-tooltip for=["']?popup-dismiss-pop-1["']? trigger=["']hover["']>閉じる<\/wa-tooltip>/,
    );
    expect(htmlStr.search(/id=["']?popup-snooze-pop-1["']?/)).toBeLessThan(
      htmlStr.search(/id=["']?popup-edit-pop-1["']?/),
    );
    expect(htmlStr.search(/id=["']?popup-edit-pop-1["']?/)).toBeLessThan(
      htmlStr.search(/id=["']?popup-dismiss-pop-1["']?/),
    );

    const buttons = htmlStr.match(/<wa-button[^>]*>/g) || [];
    expect(buttons).toHaveLength(4);
    for (const btn of buttons) {
      expect(btn).toMatch(/size=["']?s["']?/);
      expect(btn).toMatch(/appearance=["']?outlined["']?/);
      expect(btn).toMatch(/variant=["']?neutral["']?/);
    }

    const tooltips = htmlStr.match(/<wa-tooltip[^>]*>/g) || [];
    expect(tooltips.length).toBeGreaterThan(0);
    for (const tag of tooltips) {
      expect(tag).toMatch(/trigger=["']hover["']/);
    }
  });

  it("5-2. 通知ポップアップのヘッダー行上下余白とカードアクション行上部余白が適切に定義されていること", () => {
    const scssPath = fileURLToPath(
      new URL("../notification-popup-app.scss", import.meta.url),
    );
    const compiled = sass.compile(scssPath).css;

    const barMatch = compiled.match(/\.notification-popup__bar\s*\{([^}]+)\}/);
    expect(barMatch).not.toBeNull();
    expect(barMatch![1]).toMatch(/height:\s*auto/);
    expect(barMatch![1]).toMatch(
      /padding:\s*var\(--wa-space-xs\)\s+var\(--wa-space-m\)/,
    );

    const actionsMatch = compiled.match(
      /\.notification-card__actions\s*\{([^}]+)\}/,
    );
    expect(actionsMatch).not.toBeNull();
    expect(actionsMatch![1]).toMatch(/padding-top:\s*var\(--wa-space-s\)/);
  });

  it("5-3. 通知ポップアップの各カードに編集ボタン（pen-to-square-solid-full / trigger=hover）が描画されること", async () => {
    const { NotificationPopupApp } = await import("../notification-popup-app");
    const popup = new NotificationPopupApp();
    popup.controller.settings = { ...DEFAULT_REMINDER_SETTINGS };
    popup.controller.items = [
      {
        id: "pop-1",
        description: "定例会議\n資料を準備する",
        scheduledAt: new Date(2026, 11, 5, 14, 30).getTime(),
        notifiedAt: new Date(2026, 11, 5, 14, 30).getTime(),
        snoozedCount: 1,
        createdAt: 1,
        updatedAt: 1,
        deletedAt: null,
        status: "notified",
      },
    ];

    const htmlStr = flattenTemplate(popup.render());
    expect(htmlStr).toContain("popup-edit-pop-1");
    expect(htmlStr).not.toContain("popup-reschedule-pop-1");
    expect(htmlStr).not.toMatch(/name=["']?calendar-solid-full["']?/);
    expect(htmlStr).not.toContain("日時を指定して再通知");
    expect(htmlStr).toMatch(
      /<wa-button[\s\S]*?id=["']?popup-edit-pop-1["']?[\s\S]*?appearance=["']?outlined["']?[\s\S]*?variant=["']?neutral["']?[\s\S]*?aria-label=["']?編集["']?[\s\S]*?>\s*<wa-icon name=["']?pen-to-square-solid-full["']?><\/wa-icon>\s*<\/wa-button>/,
    );
    expect(htmlStr).toContain("編集");
    expect(htmlStr).not.toContain("<datepicker-input");

    const tooltips = htmlStr.match(/<wa-tooltip[^>]*>/g) || [];
    expect(tooltips.length).toBeGreaterThan(0);
    for (const tag of tooltips) {
      expect(tag).toMatch(/trigger=["']hover["']/);
    }
  });

  it("6-1 / 6-2. バレル @shared/components を使わずサブパスのみを参照し、webawesome.ts に未使用コンポーネントが含まれないこと", () => {
    const srcRoot = fileURLToPath(new URL("..", import.meta.url));
    const collectFiles = (dir: string): string[] => {
      const files: string[] = [];
      for (const entry of fs.readdirSync(dir)) {
        const fullPath = path.resolve(dir, entry);
        if (fs.statSync(fullPath).isDirectory()) {
          files.push(...collectFiles(fullPath));
        } else if (entry.endsWith(".ts") && !entry.endsWith(".test.ts")) {
          files.push(fullPath);
        }
      }
      return files;
    };

    for (const filePath of collectFiles(srcRoot)) {
      const source = fs.readFileSync(filePath, "utf-8");
      expect(source).not.toMatch(/from\s+["']@shared\/components["']/);
      expect(source).not.toMatch(/import\s+["']@shared\/components["']/);
    }

    const webawesomeSource = fs.readFileSync(
      path.resolve(srcRoot, "webawesome.ts"),
      "utf-8",
    );
    for (const unused of [
      "button-group",
      "divider",
      "input",
      "popover",
      "tab",
      "tab-group",
      "tab-panel",
      "time-input",
    ]) {
      expect(webawesomeSource).not.toContain(`/${unused}.js`);
    }
  });

  it("6-3. buildReminderIcons で編集・完了アイコンの viewBox が余白を詰めた実パス領域へ最適化されていること", async () => {
    const { buildReminderIcons } = await import("../reminder-icons");
    const repoRoot = fileURLToPath(new URL("../../../..", import.meta.url));
    const iconDir = path.resolve(repoRoot, "packages/icons/src/assets/icons");
    const merged = buildReminderIcons({
      "circle-check-solid-full": fs.readFileSync(
        path.join(iconDir, "circle-check-solid-full.svg"),
        "utf-8",
      ),
      "pen-to-square-solid-full": fs.readFileSync(
        path.join(iconDir, "pen-to-square-solid-full.svg"),
        "utf-8",
      ),
      "clock-rotate-left-solid-full": fs.readFileSync(
        path.join(iconDir, "clock-rotate-left-solid-full.svg"),
        "utf-8",
      ),
      "calendar-check-solid-full": fs.readFileSync(
        path.join(iconDir, "calendar-check-solid-full.svg"),
        "utf-8",
      ),
      "calendar-solid-full": fs.readFileSync(
        path.join(iconDir, "calendar-solid-full.svg"),
        "utf-8",
      ),
    });

    expect(merged["circle-check-solid-full"]).toContain(
      'viewBox="64 64 512 512"',
    );
    expect(merged["circle-check-solid-full"]).not.toContain(
      'viewBox="0 0 640 640"',
    );
    expect(merged["calendar-check-solid-full"]).toContain(
      'viewBox="96 64 448 480"',
    );
    expect(merged["calendar-check-solid-full"]).not.toContain(
      'viewBox="0 0 640 640"',
    );
    expect(merged["calendar-solid-full"]).toContain('viewBox="96 64 448 480"');
    expect(merged["calendar-solid-full"]).not.toContain(
      'viewBox="0 0 640 640"',
    );
    expect(merged["bell-solid-full"]).toContain('viewBox="0 0 448 512"');
    expect(merged["pen-to-square-solid-full"]).toContain(
      'viewBox="64 63 513 513"',
    );
    expect(merged["pen-to-square-solid-full"]).not.toContain(
      'viewBox="0 0 640 640"',
    );
    expect(merged["clock-rotate-left-solid-full"]).toContain(
      'viewBox="48 64 528 512"',
    );
    expect(merged["rotate-left-solid-full"]).toContain('viewBox="0 0 512 512"');

    const webawesomeSource = fs.readFileSync(
      fileURLToPath(new URL("../webawesome.ts", import.meta.url)),
      "utf-8",
    );
    expect(webawesomeSource).toContain("buildReminderIcons(icons)");
  });

  it("7-1. datepicker-input / wa-dialog / wa-drawer / extension-settings が動的インポート化され、初期テーマスクリプトと初期シェルが備わっていること", () => {
    const srcRoot = fileURLToPath(new URL("..", import.meta.url));
    const webawesomeSource = fs.readFileSync(
      path.resolve(srcRoot, "webawesome.ts"),
      "utf-8",
    );
    expect(webawesomeSource).not.toContain("/dialog.js");
    expect(webawesomeSource).not.toContain("/drawer.js");
    expect(webawesomeSource).not.toContain(
      "@shared/components/datepicker-input",
    );

    const appSource = fs.readFileSync(
      path.resolve(srcRoot, "reminder-app.ts"),
      "utf-8",
    );
    expect(appSource).toContain(
      'import("@awesome.me/webawesome/dist/components/dialog/dialog.js")',
    );
    expect(appSource).toContain(
      'import("@shared/components/datepicker-input")',
    );

    const settingsSource = fs.readFileSync(
      path.resolve(srcRoot, "components/settings-view.ts"),
      "utf-8",
    );
    expect(settingsSource).not.toMatch(
      /^\s*import\s+["']@shared\/components\/extension-settings["']/m,
    );
    expect(settingsSource).not.toMatch(
      /^\s*import\s+["']@awesome\.me\/webawesome\/dist\/components\/drawer\/drawer\.js["']/m,
    );
    expect(settingsSource).toContain(
      'import("@awesome.me/webawesome/dist/components/drawer/drawer.js")',
    );
    expect(settingsSource).toContain(
      'import("@shared/components/extension-settings")',
    );

    const extRoot = path.resolve(srcRoot, "..");
    const boardHtml = fs.readFileSync(
      path.resolve(extRoot, "board.html"),
      "utf-8",
    );
    expect(boardHtml).toContain('data-theme-key="reminder_theme"');
    expect(boardHtml).toContain('<script src="/theme-init.js"></script>');
    expect(boardHtml).toContain("board-boot");

    const notificationHtml = fs.readFileSync(
      path.resolve(extRoot, "notification.html"),
      "utf-8",
    );
    expect(notificationHtml).toContain('data-theme-key="reminder_theme"');
    expect(notificationHtml).toContain(
      '<script src="/theme-init.js"></script>',
    );
    expect(fs.existsSync(path.resolve(extRoot, "public/theme-init.js"))).toBe(
      true,
    );
  });
});
