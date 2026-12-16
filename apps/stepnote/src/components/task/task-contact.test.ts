import * as fs from "node:fs";
import * as path from "node:path";
import * as sass from "sass-embedded";
import type { PropertyValues } from "lit";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { flattenTemplate } from "@shared/utils";
import type { Contact } from "@/types";
import { TaskContact, type ContactsChangeEventDetail } from "./task-contact.js";

/**
 * 【TaskContact 仕様 (関係者一覧・動的追加入力サブコンポーネント)】
 *
 * 1. 空状態（0件）の描画
 *    - 1-1. contacts が空配列の場合、空状態メッセージ（.task-contact__empty）が表示されること
 *    - 1-2. 空状態時、「関係者は未登録です」の行（.task-contact__empty）にメッセージが出力され、追加アイコン（.task-contact__btn-add）が存在しないこと
 *    - 1-3. 空状態時に行要素（.task-contact__row）が存在しないこと
 *    - 1-4. 空状態時にフッター領域（.task-contact__footer）が出力されないこと
 *
 * 2. 一覧表示（1件表示・複数件アコーディオン表示・上下移動ボタン）の描画
 *    - 2-1. contacts が1件の場合、行（.task-contact__row）が1件レンダリングされ、アコーディオントグル（.task-contact__toggle）および上下移動ボタン（.task-contact__btn-move）が存在しないこと
 *    - 2-2. 各行に 所属（div）、氏名（name）、連絡先（tel）の入力欄が存在し、値が反映されること
 *    - 2-3. 各行に削除ボタン（wa-button.task-contact__btn-remove, appearance="plain", size="s", variant="neutral"）が存在し、内部に name="circle-xmark-solid-full" の wa-icon および trigger="hover" 指定の wa-tooltip が描画されること
 *    - 2-4. 一覧時にもフッター領域（.task-contact__footer）が出力されず、無駄な余白が排除されていること
 *    - 2-5. 要素が存在する場合、空状態メッセージ（.task-contact__empty）が存在しないこと
 *    - 2-6. 所属、氏名、連絡先のラベル（.task-contact__label）が存在せず、プレースホルダーのみで明示されていること
 *    - 2-7. 各入力欄（所属: building-solid-full、氏名: user-solid-full、連絡先: phone-solid-full）の slot="start" に対応する wa-icon が描画されること
 *    - 2-8. 各入力欄（所属、氏名、連絡先）が Web Awesome の新仕様 size="s" でレンダリングされること
 *    - 2-9. contacts が2件以上で折りたたみ時（初期状態）は、1件目の行のみ表示され、2件目以降の入力欄は非表示となり、トグルボタン（.task-contact__toggle）に件数（「他 N 件を表示」）と aria-expanded="false" が設定され、上下移動の wa-button は両方 disabled であること
 *    - 2-10. contacts が2件以上で展開時（expanded = true）は、全件の行がレンダリングされ、2件目以降が .task-contact__extra-container 内に表示され、トグルボタンに「2件目以降を折りたたむ」と aria-expanded="true" が設定されること
 *    - 2-11. contacts が2件以上で展開時、各行の削除ボタン左隣に上へ移動（.task-contact__btn-move--up, angle-up-solid-full）と下へ移動（.task-contact__btn-move--down, angle-down-solid-full）の wa-button（appearance="plain", size="s", variant="neutral"）と trigger="hover" 指定の wa-tooltip が表示され、先頭の上ボタン・末尾の下ボタンのみ disabled であること
 *    - 2-12. 各行のアクション領域にコピーボタン（wa-button.task-contact__btn-copy, appearance="plain", size="s", variant="neutral", copy-solid-full）および trigger="hover" 指定の wa-tooltip が描画されること
 *    - 2-13. 各行のアクション領域のコピーボタン右隣にペーストボタン（wa-button.task-contact__btn-paste, appearance="plain", size="s", variant="neutral", paste-regular-full）および trigger="hover" 指定の wa-tooltip が描画されること
 *    - 2-14. 各行のアクション領域に単一の wa-button-group（.task-contact__action-group, label="関係者操作"）が描画され、グループ内部には wa-button のみが配置され、wa-tooltip は wa-button-group の外側に配置されること
 *
 * 3. ユーザーインタラクションとイベント発火
 *    - 3-1. handleAdd 実行時に空行が追加された contacts 配列とともに contacts-change イベント（action: 'add'）がディスパッチされること
 *    - 3-2. handleRemove 実行時に該当行が削除された contacts 配列とともに contacts-change イベント（action: 'remove'）がディスパッチされること
 *    - 3-3. handleInputChange 実行時に所属（div）が更新された contacts 配列とともに contacts-change イベント（action: 'update'）がディスパッチされること
 *    - 3-4. handleInputChange 実行時に氏名（name）が更新された contacts 配列とともに contacts-change イベント（action: 'update'）がディスパッチされること
 *    - 3-5. handleInputChange 実行時に連絡先（tel）が更新された contacts 配列とともに contacts-change イベント（action: 'update'）がディスパッチされること
 *    - 3-6. handleToggleExpand 実行時に expanded が切り替わり expanded-change イベントが発火し、折りたたみ時はアニメーション完了（handleExtraAnimationEnd）後に2件目以降が非表示になること
 *    - 3-7. handleMove 実行時、展開中（expanded = true）は入れ替わった contacts 配列とともに contacts-change イベント（action: 'reorder'）がディスパッチされ、折りたたみ中（expanded = false）は何も起きないこと
 *    - 3-8. taskId が別タスクへ変更された場合、展開状態が折りたたみ（expanded = false）にリセットされること
 *    - 3-9. contacts が1件の状態で expanded = true が設定された後、contacts が2件に増えても展開状態が維持されること
 *    - 3-10. handleCopy 実行時に定型レイアウトでクリップボードへ書き込み、成功トースト（request-toast, variant: 'success'）を発火すること
 *    - 3-11. handleCopy 実行時にクリップボード書き込み失敗または非対応時は警告トースト（request-toast, variant: 'warning'）を発火すること
 *    - 3-12. handlePaste 実行時にクリップボードの定型データを解析し、指定行を上書きした contacts 配列とともに contacts-change イベント（action: 'update'）および成功トーストを発火すること
 *    - 3-13. handlePaste 実行時にクリップボード内容が定型外または読み取り失敗時は contacts-change を発火せず警告トースト（variant: 'warning'）を発火すること
 *
 * 4. BEM設計およびSCSSスタイルの検証
 *    - 4-1. SCSSスタイルシート（task-contact.scss）が存在し、ルートブロック .task-contact および主要BEMセレクタが定義されていること
 *    - 4-2. テーマ切替トランジション等のCSS変数指定（var(--stepnote-transition-theme) または theme-transition）が定義されていること
 *    - 4-3. task-contact.scss に !important 宣言が一切含まれていないこと
 *    - 4-4. task-contact.scss に @extend が一切含まれていないこと
 *    - 4-5. task-contact.scss 全体においてハードコードされたカラーコード（#[0-9a-fA-F]{3,8}, rgba(...)）が 0 件（完全ゼロ）であること
 *    - 4-6. task-contact.scss において .task-contact__btn-remove のホバー時トークン色（var(--quick-access-icon-overdue)）、.task-contact__action-group の極薄枠線（var(--wa-color-surface-border)）、および ::part(button) のコンパクト調整（padding-inline）が定義されていること
 *    - 4-7. task-contact.scss において .task-contact__footer および .task-contact__btn-add が存在しないこと
 *    - 4-8. task-contact.scss において .task-contact__empty が定義されていること
 *    - 4-9. task-contact.scss において .task-contact__input-icon に文字色トークンおよびサイズが定義されていること
 *    - 4-10. task-contact.scss に .task-contact__toggle、.task-contact__extra-container、.task-contact__btn-move、およびアコーディオン開閉キーフレームと prefers-reduced-motion 対応が定義されていること
 *    - 4-11. task-contact.scss に .task-contact__btn-copy が定義され、ホバー時のブランド色トークンが設定されていること
 *    - 4-12. task-contact.scss に .task-contact__btn-paste が定義され、ホバー時のブランド色トークンが設定されていること
 */
describe("TaskContact Component", () => {
  let element: TaskContact;
  const sampleContacts: Contact[] = [
    { div: "システム開発部", name: "山田太郎", tel: "03-1234-5678" },
    { div: "営業推進課", name: "佐藤花子", tel: "090-9876-5432" },
  ];

  beforeEach(() => {
    element = new TaskContact();
  });

  describe("1. 空状態（0件）の描画", () => {
    it("1-1. contacts が空配列の場合、空状態メッセージ（.task-contact__empty）が表示されること", () => {
      element.contacts = [];
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain("task-contact__empty");
      expect(htmlStr).toContain("関係者は未登録です");
    });

    it("1-2. 空状態時、「関係者が登録されていません」の行（.task-contact__empty）にメッセージが出力され、追加アイコン（.task-contact__btn-add）が存在しないこと", () => {
      element.contacts = [];
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain("関係者は未登録です");
      expect(htmlStr).not.toContain("task-contact__btn-add");
    });

    it("1-3. 空状態時に行要素（.task-contact__row）が存在しないこと", () => {
      element.contacts = [];
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).not.toContain("task-contact__row");
    });

    it("1-4. 空状態時にはフッター領域（.task-contact__footer）が出力されず、空状態行の内部にのみ追加アイコンが存在すること", () => {
      element.contacts = [];
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).not.toContain("task-contact__footer");
    });
  });

  describe("2. 一覧表示（1件表示・複数件アコーディオン表示・上下移動ボタン）の描画", () => {
    beforeEach(() => {
      element.contacts = [...sampleContacts];
    });

    it("2-1. contacts が1件の場合、行（.task-contact__row）が1件レンダリングされ、アコーディオントグルおよび上下移動ボタンが存在しないこと", () => {
      element.contacts = [sampleContacts[0]];
      const htmlStr = flattenTemplate(element.render());
      const rowMatches = htmlStr.match(/class="[^"]*task-contact__row[^"]*"/g);
      expect(rowMatches).not.toBeNull();
      expect(rowMatches?.length).toBe(1);
      expect(htmlStr).not.toContain("task-contact__toggle");
      expect(htmlStr).not.toContain("task-contact__btn-move");
    });

    it("2-2. 各行に 所属（div）、氏名（name）、連絡先（tel）の入力欄が存在し、展開時に全件の値が反映されること", () => {
      element.expanded = true;
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain("task-contact__input--div");
      expect(htmlStr).toContain("task-contact__input--name");
      expect(htmlStr).toContain("task-contact__input--tel");
      expect(htmlStr).toContain("システム開発部");
      expect(htmlStr).toContain("山田太郎");
      expect(htmlStr).toContain("03-1234-5678");
      expect(htmlStr).toContain("営業推進課");
      expect(htmlStr).toContain("佐藤花子");
      expect(htmlStr).toContain("090-9876-5432");
    });

    it('2-3. 各行に削除ボタン（wa-button.task-contact__btn-remove, appearance="plain", size="s", variant="neutral"）が存在し、name="circle-xmark-solid-full" および wa-tooltip が設定されていること', () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toMatch(
        /<wa-button[^>]*id="task-contact-btn-remove-0"[^>]*class="[^"]*task-contact__btn-remove[^"]*"[^>]*variant="neutral"[^>]*appearance="plain"[^>]*size="s"/,
      );
      expect(htmlStr).toMatch(
        /<wa-button[^>]*class="[^"]*task-contact__btn-remove[^"]*"[\s\S]*?<wa-icon[^>]*name="circle-xmark-solid-full"/,
      );
      expect(htmlStr).toMatch(
        /<wa-tooltip[^>]*for="task-contact-btn-remove-0"[^>]*trigger=["']?hover["']?[^>]*>/,
      );
    });

    it("2-4. 一覧時にもフッター領域（.task-contact__footer）が出力されず、無駄な余白が排除されていること", () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).not.toContain("task-contact__footer");
      expect(htmlStr).not.toContain("task-contact__btn-add");
    });

    it("2-5. 要素が存在する場合、空状態メッセージ（.task-contact__empty）が存在しないこと", () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).not.toContain("task-contact__empty");
    });

    it("2-6. 所属、氏名、連絡先のラベル（.task-contact__label）が存在せず、プレースホルダーのみで明示されていること", () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).not.toContain("task-contact__label");
      expect(htmlStr).toMatch(/placeholder=["']?所属["']?/);
      expect(htmlStr).toMatch(/placeholder=["']?氏名["']?/);
      expect(htmlStr).toMatch(/placeholder=["']?連絡先["']?/);
    });

    it("2-7. 各入力欄（所属: building-solid-full、氏名: user-solid-full、連絡先: phone-solid-full）の slot='start' に対応する wa-icon が描画されること", () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toMatch(
        /<wa-icon[^>]*slot=["']?start["']?[^>]*name=["']?building-solid-full["']?/,
      );
      expect(htmlStr).toMatch(
        /<wa-icon[^>]*slot=["']?start["']?[^>]*name=["']?user-solid-full["']?/,
      );
      expect(htmlStr).toMatch(
        /<wa-icon[^>]*slot=["']?start["']?[^>]*name=["']?phone-solid-full["']?/,
      );
    });

    it("2-8. 各入力欄（所属、氏名、連絡先）が Web Awesome の新仕様 size='s' でレンダリングされること", () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toMatch(
        /<wa-input[^>]*class="[^"]*task-contact__input--div[^"]*"[^>]*size="s"/,
      );
      expect(htmlStr).toMatch(
        /<wa-input[^>]*class="[^"]*task-contact__input--name[^"]*"[^>]*size="s"/,
      );
      expect(htmlStr).toMatch(
        /<wa-input[^>]*class="[^"]*task-contact__input--tel[^"]*"[^>]*size="s"/,
      );
    });

    it("2-9. contacts が2件以上で折りたたみ時（初期状態）は、1件目の行のみ表示され、2件目以降は非表示となり、トグルに「他 1 件を表示」が表示され、上下移動の wa-button は両方 disabled であること", () => {
      const htmlStr = flattenTemplate(element.render());
      const rowMatches = htmlStr.match(/class="[^"]*task-contact__row[^"]*"/g);
      expect(rowMatches?.length).toBe(1);
      expect(htmlStr).toContain("山田太郎");
      expect(htmlStr).not.toContain("佐藤花子");
      expect(htmlStr).toContain("task-contact__toggle");
      expect(htmlStr).toMatch(/aria-expanded=["']?false["']?/);
      expect(htmlStr).toContain("他 1 件を表示");
      expect(htmlStr).toMatch(
        /<wa-button[^>]*class="[^"]*task-contact__btn-move--up[^"]*"[^>]*disabled/,
      );
      expect(htmlStr).toMatch(
        /<wa-button[^>]*class="[^"]*task-contact__btn-move--down[^"]*"[^>]*disabled/,
      );
    });

    it("2-10. contacts が2件以上で展開時（expanded = true）は、全件の行がレンダリングされ、2件目以降が .task-contact__extra-container 内に表示されること", () => {
      element.expanded = true;
      const htmlStr = flattenTemplate(element.render());
      const rowMatches = htmlStr.match(/class="[^"]*task-contact__row[^"]*"/g);
      expect(rowMatches?.length).toBe(2);
      expect(htmlStr).toContain("task-contact__extra-container");
      expect(htmlStr).toMatch(/aria-expanded=["']?true["']?/);
      expect(htmlStr).toContain("2件目以降を折りたたむ");
    });

    it('2-11. contacts が2件以上で展開時、各行の削除ボタン左隣に上へ移動・下へ移動の wa-button（plain, size="s", variant="neutral"）と wa-tooltip が表示され、先頭の上ボタン・末尾の下ボタンのみ disabled であること', () => {
      element.expanded = true;
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain("task-contact__btn-move--up");
      expect(htmlStr).toContain("task-contact__btn-move--down");
      expect(htmlStr).toContain('name="angle-up-solid-full"');
      expect(htmlStr).toContain('name="angle-down-solid-full"');
      expect(htmlStr).toMatch(
        /task-contact__btn-move--up[\s\S]*task-contact__btn-move--down[\s\S]*task-contact__btn-remove/,
      );
      const upButtons =
        htmlStr.match(
          /<wa-button[^>]*class="[^"]*task-contact__btn-move--up[^"]*"[^>]*>/g,
        ) ?? [];
      const downButtons =
        htmlStr.match(
          /<wa-button[^>]*class="[^"]*task-contact__btn-move--down[^"]*"[^>]*>/g,
        ) ?? [];
      expect(upButtons.length).toBe(2);
      expect(downButtons.length).toBe(2);
      expect(upButtons[0]).toContain('appearance="plain"');
      expect(upButtons[0]).toContain('size="s"');
      expect(upButtons[0]).toContain('variant="neutral"');
      expect(upButtons[0]).toContain("disabled");
      expect(upButtons[1]).not.toContain("disabled");
      expect(downButtons[0]).not.toContain("disabled");
      expect(downButtons[1]).toContain("disabled");
      expect(htmlStr).toMatch(
        /<wa-tooltip[^>]*for="task-contact-btn-move-up-0"[^>]*trigger=["']?hover["']?[^>]*>/,
      );
      expect(htmlStr).toMatch(
        /<wa-tooltip[^>]*for="task-contact-btn-move-down-0"[^>]*trigger=["']?hover["']?[^>]*>/,
      );
    });

    it('2-12. 各行のアクション領域にコピーボタン（wa-button.task-contact__btn-copy, plain, size="s", copy-solid-full）および trigger="hover" 指定の wa-tooltip が描画されること', () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toMatch(
        /<wa-button[^>]*id="task-contact-btn-copy-0"[^>]*class="[^"]*task-contact__btn-copy[^"]*"[^>]*variant="neutral"[^>]*appearance="plain"[^>]*size="s"/,
      );
      expect(htmlStr).toContain('name="copy-solid-full"');
      expect(htmlStr).toMatch(
        /<wa-tooltip[^>]*for="task-contact-btn-copy-0"[^>]*trigger=["']?hover["']?[^>]*>/,
      );
    });

    it('2-13. 各行のアクション領域のコピーボタン右隣にペーストボタン（wa-button.task-contact__btn-paste, plain, size="s", paste-regular-full）および trigger="hover" 指定の wa-tooltip が描画されること', () => {
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toMatch(
        /<wa-button[^>]*id="task-contact-btn-paste-0"[^>]*class="[^"]*task-contact__btn-paste[^"]*"[^>]*variant="neutral"[^>]*appearance="plain"[^>]*size="s"/,
      );
      expect(htmlStr).toContain('name="paste-regular-full"');
      expect(htmlStr).toMatch(
        /task-contact__btn-copy[\s\S]*task-contact__btn-paste/,
      );
      expect(htmlStr).toMatch(
        /<wa-tooltip[^>]*for="task-contact-btn-paste-0"[^>]*trigger=["']?hover["']?[^>]*>/,
      );
    });

    it('2-14. 各行のアクション領域に単一の wa-button-group（.task-contact__action-group, label="関係者操作"）が描画され、グループ内部には wa-button のみが配置され、wa-tooltip は wa-button-group の外側に配置されること', () => {
      element.expanded = true;
      const htmlStr = flattenTemplate(element.render());
      const groupMatches = [
        ...htmlStr.matchAll(
          /<wa-button-group[^>]*class="[^"]*task-contact__action-group[^"]*"[^>]*label="関係者操作"[^>]*>([\s\S]*?)<\/wa-button-group>/g,
        ),
      ];
      expect(groupMatches.length).toBe(2);

      for (const match of groupMatches) {
        const groupInner = match[1];
        expect(groupInner).not.toContain("<wa-tooltip");
        expect(groupInner).toContain("<wa-button");
        expect(groupInner.trim()).toMatch(/^<wa-button\b/);
        expect(groupInner.trim()).toMatch(/<\/wa-button>$/);
      }

      const firstGroupEnd =
        htmlStr.indexOf("</wa-button-group>") + "</wa-button-group>".length;
      const secondRowStart = htmlStr.indexOf("task-contact-btn-copy-1");
      const afterFirstGroup = htmlStr.slice(firstGroupEnd, secondRowStart);
      expect(afterFirstGroup).toContain("<wa-tooltip");
    });
  });

  describe("3. ユーザーインタラクションとイベント発火", () => {
    it("3-1. handleAdd 実行時に空行が追加された contacts 配列とともに contacts-change イベント（action: 'add'）がディスパッチされること", () => {
      element.contacts = [...sampleContacts];
      const listener = vi.fn();
      element.addEventListener("contacts-change", listener);

      element.handleAdd();

      expect(listener).toHaveBeenCalledTimes(1);
      const event = listener.mock
        .calls[0][0] as CustomEvent<ContactsChangeEventDetail>;
      expect(event.detail.action).toBe("add");
      expect(event.detail.contacts.length).toBe(3);
      expect(event.detail.contacts[2]).toEqual({ div: "", name: "", tel: "" });
    });

    it("3-2. handleRemove 実行時に該当行が削除された contacts 配列とともに contacts-change イベント（action: 'remove'）がディスパッチされること", () => {
      element.contacts = [...sampleContacts];
      const listener = vi.fn();
      element.addEventListener("contacts-change", listener);

      element.handleRemove(0);

      expect(listener).toHaveBeenCalledTimes(1);
      const event = listener.mock
        .calls[0][0] as CustomEvent<ContactsChangeEventDetail>;
      expect(event.detail.action).toBe("remove");
      expect(event.detail.index).toBe(0);
      expect(event.detail.contacts.length).toBe(1);
      expect(event.detail.contacts[0].name).toBe("佐藤花子");
    });

    it("3-3. handleInputChange 実行時に所属（div）が更新された contacts 配列とともに contacts-change イベント（action: 'update'）がディスパッチされること", () => {
      element.contacts = [...sampleContacts];
      const listener = vi.fn();
      element.addEventListener("contacts-change", listener);

      element.handleInputChange(0, "div", "総務部");

      expect(listener).toHaveBeenCalledTimes(1);
      const event = listener.mock
        .calls[0][0] as CustomEvent<ContactsChangeEventDetail>;
      expect(event.detail.action).toBe("update");
      expect(event.detail.index).toBe(0);
      expect(event.detail.contacts[0].div).toBe("総務部");
      expect(event.detail.contacts[0].name).toBe("山田太郎");
    });

    it("3-4. handleInputChange 実行時に氏名（name）が更新された contacts 配列とともに contacts-change イベント（action: 'update'）がディスパッチされること", () => {
      element.contacts = [...sampleContacts];
      const listener = vi.fn();
      element.addEventListener("contacts-change", listener);

      element.handleInputChange(1, "name", "鈴木次郎");

      expect(listener).toHaveBeenCalledTimes(1);
      const event = listener.mock
        .calls[0][0] as CustomEvent<ContactsChangeEventDetail>;
      expect(event.detail.action).toBe("update");
      expect(event.detail.index).toBe(1);
      expect(event.detail.contacts[1].name).toBe("鈴木次郎");
      expect(event.detail.contacts[1].tel).toBe("090-9876-5432");
    });

    it("3-5. handleInputChange 実行時に連絡先（tel）が更新された contacts 配列とともに contacts-change イベント（action: 'update'）がディスパッチされること", () => {
      element.contacts = [...sampleContacts];
      const listener = vi.fn();
      element.addEventListener("contacts-change", listener);

      element.handleInputChange(0, "tel", "03-9999-8888");

      expect(listener).toHaveBeenCalledTimes(1);
      const event = listener.mock
        .calls[0][0] as CustomEvent<ContactsChangeEventDetail>;
      expect(event.detail.action).toBe("update");
      expect(event.detail.index).toBe(0);
      expect(event.detail.contacts[0].tel).toBe("03-9999-8888");
    });

    it("3-6. handleToggleExpand 実行時に expanded が切り替わり expanded-change イベントが発火し、折りたたみ時はアニメーション完了後に2件目以降が非表示になること", () => {
      element.contacts = [...sampleContacts];
      const listener = vi.fn();
      element.addEventListener("expanded-change", listener);

      element.handleToggleExpand();
      expect(element.expanded).toBe(true);
      expect(listener).toHaveBeenCalledTimes(1);
      expect(
        (listener.mock.calls[0][0] as CustomEvent<{ expanded: boolean }>).detail
          .expanded,
      ).toBe(true);

      element.handleToggleExpand();
      expect(element.expanded).toBe(false);
      expect(element.isCollapsing).toBe(true);
      expect(flattenTemplate(element.render())).toContain(
        "task-contact__extra-container--collapsing",
      );

      element.handleExtraAnimationEnd();
      expect(element.isCollapsing).toBe(false);
      expect(flattenTemplate(element.render())).not.toContain("佐藤花子");
    });

    it("3-7. handleMove 実行時、展開中（expanded = true）は入れ替わった contacts 配列とともに contacts-change イベント（action: 'reorder'）がディスパッチされ、折りたたみ中は何も起きないこと", () => {
      element.contacts = [...sampleContacts];
      const listener = vi.fn();
      element.addEventListener("contacts-change", listener);

      element.expanded = false;
      element.handleMove(0, "down");
      expect(listener).not.toHaveBeenCalled();

      element.expanded = true;
      element.handleMove(0, "down");

      expect(listener).toHaveBeenCalledTimes(1);
      const event = listener.mock
        .calls[0][0] as CustomEvent<ContactsChangeEventDetail>;
      expect(event.detail.action).toBe("reorder");
      expect(event.detail.contacts.map((c) => c.name)).toEqual([
        "佐藤花子",
        "山田太郎",
      ]);
    });

    it("3-8. taskId が別タスクへ変更された場合、展開状態が折りたたみ（expanded = false）にリセットされること", () => {
      element.contacts = [...sampleContacts];
      element.taskId = 1;
      element.expanded = true;

      element.taskId = 2;
      element.willUpdate(new Map([["taskId", 1]]) as PropertyValues);

      expect(element.expanded).toBe(false);
      expect(element.isCollapsing).toBe(false);
    });

    it("3-9. contacts が1件の状態で expanded = true が設定された後、contacts が2件に増えても展開状態が維持されること", () => {
      element.contacts = [sampleContacts[0]];
      element.expanded = true;
      element.willUpdate(new Map([["expanded", false]]) as PropertyValues);

      expect(element.expanded).toBe(true);

      element.contacts = [...sampleContacts];
      element.willUpdate(
        new Map([["contacts", [sampleContacts[0]]]]) as PropertyValues,
      );

      expect(element.expanded).toBe(true);
      const htmlStr = flattenTemplate(element.render());
      expect(htmlStr).toContain("佐藤花子");
    });

    it("3-10. handleCopy 実行時に定型レイアウトでクリップボードへ書き込み、成功トースト（request-toast, variant: 'success'）を発火すること", async () => {
      element.contacts = [...sampleContacts];
      const writeTextMock = vi.fn().mockResolvedValue(undefined);
      vi.stubGlobal("navigator", {
        clipboard: { writeText: writeTextMock },
      });
      const toastListener = vi.fn();
      element.addEventListener("request-toast", toastListener);

      await (
        element as unknown as { handleCopy: (index: number) => Promise<void> }
      ).handleCopy(0);

      expect(writeTextMock).toHaveBeenCalledWith(
        "所属: システム開発部\n氏名: 山田太郎\n連絡先: 03-1234-5678",
      );
      expect(toastListener).toHaveBeenCalledTimes(1);
      const toastEvent = toastListener.mock.calls[0][0] as CustomEvent<{
        message: string;
        variant: string;
      }>;
      expect(toastEvent.bubbles).toBe(true);
      expect(toastEvent.composed).toBe(true);
      expect(toastEvent.detail.variant).toBe("success");
      vi.unstubAllGlobals();
    });

    it("3-11. handleCopy 実行時にクリップボード書き込み失敗または非対応時は警告トースト（request-toast, variant: 'warning'）を発火すること", async () => {
      element.contacts = [...sampleContacts];
      vi.stubGlobal("navigator", {
        clipboard: {
          writeText: vi.fn().mockRejectedValue(new Error("Permission denied")),
        },
      });
      const toastListener = vi.fn();
      element.addEventListener("request-toast", toastListener);

      await (
        element as unknown as { handleCopy: (index: number) => Promise<void> }
      ).handleCopy(0);

      expect(toastListener).toHaveBeenCalledTimes(1);
      const toastEvent = toastListener.mock.calls[0][0] as CustomEvent<{
        message: string;
        variant: string;
      }>;
      expect(toastEvent.detail.variant).toBe("warning");
      vi.unstubAllGlobals();
    });

    it("3-12. handlePaste 実行時にクリップボードの定型データを解析し、指定行を上書きした contacts 配列とともに contacts-change イベント（action: 'update'）および成功トーストを発火すること", async () => {
      element.contacts = [...sampleContacts];
      vi.stubGlobal("navigator", {
        clipboard: {
          readText: vi
            .fn()
            .mockResolvedValue(
              "所属: 企画部\n氏名: 高橋一郎\n連絡先: 03-4444-4444",
            ),
        },
      });
      const changeListener = vi.fn();
      const toastListener = vi.fn();
      element.addEventListener("contacts-change", changeListener);
      element.addEventListener("request-toast", toastListener);

      await (
        element as unknown as { handlePaste: (index: number) => Promise<void> }
      ).handlePaste(1);

      expect(changeListener).toHaveBeenCalledTimes(1);
      const changeEvent = changeListener.mock
        .calls[0][0] as CustomEvent<ContactsChangeEventDetail>;
      expect(changeEvent.detail.action).toBe("update");
      expect(changeEvent.detail.index).toBe(1);
      expect(changeEvent.detail.contacts).toEqual([
        sampleContacts[0],
        { div: "企画部", name: "高橋一郎", tel: "03-4444-4444" },
      ]);
      expect(toastListener).toHaveBeenCalledTimes(1);
      expect(
        (toastListener.mock.calls[0][0] as CustomEvent<{ variant: string }>)
          .detail.variant,
      ).toBe("success");
      vi.unstubAllGlobals();
    });

    it("3-13. handlePaste 実行時にクリップボード内容が定型外または読み取り失敗時は contacts-change を発火せず警告トースト（variant: 'warning'）を発火すること", async () => {
      element.contacts = [...sampleContacts];
      const changeListener = vi.fn();
      const toastListener = vi.fn();
      element.addEventListener("contacts-change", changeListener);
      element.addEventListener("request-toast", toastListener);

      vi.stubGlobal("navigator", {
        clipboard: {
          readText: vi.fn().mockResolvedValue("定型外のテキスト"),
        },
      });
      await (
        element as unknown as { handlePaste: (index: number) => Promise<void> }
      ).handlePaste(0);

      expect(changeListener).not.toHaveBeenCalled();
      expect(toastListener).toHaveBeenCalledTimes(1);
      expect(
        (toastListener.mock.calls[0][0] as CustomEvent<{ variant: string }>)
          .detail.variant,
      ).toBe("warning");

      vi.stubGlobal("navigator", {
        clipboard: {
          readText: vi.fn().mockRejectedValue(new Error("Read denied")),
        },
      });
      await (
        element as unknown as { handlePaste: (index: number) => Promise<void> }
      ).handlePaste(0);

      expect(changeListener).not.toHaveBeenCalled();
      expect(toastListener).toHaveBeenCalledTimes(2);
      expect(
        (toastListener.mock.calls[1][0] as CustomEvent<{ variant: string }>)
          .detail.variant,
      ).toBe("warning");
      vi.unstubAllGlobals();
    });
  });

  describe("4. BEM設計およびSCSSスタイルの検証", () => {
    const scssPath = path.resolve(__dirname, "./task-contact.scss");

    it("4-1. SCSSスタイルシート（task-contact.scss）が存在し、ルートブロック .task-contact および主要BEMセレクタが定義されていること", () => {
      expect(fs.existsSync(scssPath)).toBe(true);
      const content = fs.readFileSync(scssPath, "utf-8");
      expect(content).toContain(".task-contact");
      expect(content).toContain(".task-contact__row");
      expect(content).toContain(".task-contact__empty");
    });

    it("4-2. テーマ切替トランジション等のCSS変数指定（var(--stepnote-transition-theme) または theme-transition）が定義されていること", () => {
      const content = fs.readFileSync(scssPath, "utf-8");
      const hasThemeTransition =
        content.includes("--stepnote-transition-theme") ||
        content.includes("theme-transition");
      expect(hasThemeTransition).toBe(true);
    });

    it("4-3. task-contact.scss に !important 宣言が一切含まれていないこと", () => {
      const content = fs.readFileSync(scssPath, "utf-8");
      expect(content).not.toContain("!important");
    });

    it("4-4. task-contact.scss に @extend が一切含まれていないこと", () => {
      const content = fs.readFileSync(scssPath, "utf-8");
      expect(content).not.toContain("@extend");
    });

    it("4-5. task-contact.scss 全体においてハードコードされたカラーコードが 0 件（完全ゼロ）であること", () => {
      const content = fs.readFileSync(scssPath, "utf-8");
      const hexMatches = content.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [];
      const rgbMatches = content.match(/rgba?\([^)]+\)/g) ?? [];
      expect(hexMatches.length).toBe(0);
      expect(rgbMatches.length).toBe(0);
    });

    it("4-6. task-contact.scss において .task-contact__btn-remove のホバー時トークン色、.task-contact__action-group の極薄枠線、および ::part(button) のコンパクト調整が定義されていること", () => {
      const content = fs.readFileSync(scssPath, "utf-8");
      expect(content).toContain(".task-contact__action-group");
      expect(content).toContain("::part(button)");
      const compiledCss = sass.compile(scssPath).css;
      expect(compiledCss).toMatch(
        /\.task-contact__action-group\s*\{[^}]*border:\s*1px solid var\(--wa-color-surface-border\)/,
      );
      expect(compiledCss).toContain("padding-inline");
      expect(compiledCss).toContain("var(--quick-access-icon-overdue)");
    });

    it("4-7. task-contact.scss において .task-contact__footer および .task-contact__btn-add が存在しないこと", () => {
      const content = fs.readFileSync(scssPath, "utf-8");
      expect(content).not.toContain(".task-contact__footer");
      expect(content).not.toContain(".task-contact__btn-add");
    });

    it("4-8. task-contact.scss において .task-contact__empty が定義されていること", () => {
      const content = fs.readFileSync(scssPath, "utf-8");
      expect(content).toContain(".task-contact__empty");
    });

    it("4-9. task-contact.scss において .task-contact__input-icon に文字色トークンおよびフォントサイズが定義されていること", () => {
      const content = fs.readFileSync(scssPath, "utf-8");
      expect(content).toContain(".task-contact__input-icon");
      expect(content).toMatch(
        /\.task-contact__input-icon\s*\{[^}]*color:\s*var\(--(stepnote-text-secondary|wa-color-text-quiet)/,
      );
      expect(content).toMatch(
        /\.task-contact__input-icon\s*\{[^}]*font-size:\s*var\(--wa-font-size-/,
      );
    });

    it("4-10. task-contact.scss に .task-contact__toggle、.task-contact__extra-container、.task-contact__btn-move、およびアコーディオンキーフレームと prefers-reduced-motion 対応が定義されていること", () => {
      const content = fs.readFileSync(scssPath, "utf-8");
      expect(content).toContain(".task-contact__toggle");
      expect(content).toContain(".task-contact__extra-container");
      expect(content).toContain(".task-contact__btn-move");
      expect(content).toContain("accordion-expand-frames");
      expect(content).toContain("accordion-collapse-frames");
      expect(content).toContain("prefers-reduced-motion: reduce");
    });

    it("4-11. task-contact.scss に .task-contact__btn-copy が定義され、ホバー時のブランド色トークンが設定されていること", () => {
      const compiledCss = sass.compile(scssPath).css;
      expect(compiledCss).toMatch(/\.task-contact__btn-copy/);
      expect(compiledCss).toContain("var(--wa-color-brand-60");
    });

    it("4-12. task-contact.scss に .task-contact__btn-paste が定義され、ホバー時のブランド色トークンが設定されていること", () => {
      const compiledCss = sass.compile(scssPath).css;
      expect(compiledCss).toMatch(/\.task-contact__btn-paste/);
      expect(compiledCss).toContain("var(--wa-color-brand-60");
    });
  });
});
