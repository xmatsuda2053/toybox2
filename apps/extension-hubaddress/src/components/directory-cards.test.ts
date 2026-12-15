import * as fs from "node:fs";
import * as path from "node:path";
import { describe, it, expect, vi } from "vitest";
import { flattenTemplate } from "@shared/utils";
import {
  renderOrganizationCard,
  renderOtherCard,
  renderStaffCard,
} from "./directory-cards";
import type {
  OrganizationRecord,
  OtherRecord,
  StaffRecord,
} from "../models/directory.model";

/**
 * テスト仕様: HubAddress DirectoryCards コンポーネント & SCSS 共通 Mixin (directory-cards.test.ts)
 *
 * 1. 職員カード描画（renderStaffCard）
 *    - 1-1. 職員番号が5桁ゼロ埋め表示され、氏名・フリガナ・所属部署・メール/内線コピーチップが描画されること
 *    - 1-2. メールアドレス展開トグル（isEmailsExpanded）に応じてメール数が切り替わり、展開ボタンが描画されること
 *
 * 2. 組織カード描画（renderOrganizationCard）
 *    - 2-1. 部署名・役職タグ・連絡先（電話/メール）・場所/備考が描画され、編集・削除メニューが含まれること
 *
 * 3. 分割および SCSS 共通 Mixin 規約（REF-233, SCSS-028）
 *    - 3-1. apps/extension-hubaddress/src/styles/mixins.scss が存在し、カードアイコンボタン・チップ・インラインテキスト用の共通 Mixin が定義されていること
 *    - 3-2. directory-cards.scss が共通 styles/mixins.scss を @use し、@include で重複スタイルを削減していること
 *
 * 4. その他カード描画（renderOtherCard）
 *    - 4-1. 担当者名（見出し）・会社名（サブ）・所属・役職・電話番号・FAX番号（任意）・メールアドレス（常時表示）・編集削除メニューが描画されること
 *    - 4-2. 担当者名が未入力の場合はフォールバック見出しが表示され、会社名が未入力の場合はサブボタンが省略されること
 */

const BASE_STAFF: StaffRecord = {
  id: 1,
  name: "山田 太郎",
  furigana: "ヤマダ タロウ",
  staffId: "42",
  department: "企画課",
  title: "主査",
  emails: ["taro1@example.jp", "taro2@example.jp"],
};

const BASE_ORG: OrganizationRecord = {
  id: 10,
  department: "総務課",
  title: "代表窓口",
  phoneNumber: "03-5555-0000",
  extensionNumber: "2000",
  faxNumber: "03-5555-0001",
  location: "本庁舎3F",
  extra: "北側",
  notes: "受付9:00-17:00",
};

describe("DirectoryCards 描画および分割・SCSS Mixin 仕様", () => {
  it("1-1. 職員カードに5桁ゼロ埋め職員番号・フリガナ・所属部署・連絡先コピーボタンが描画されること", () => {
    const htmlStr = flattenTemplate(
      renderStaffCard(BASE_STAFF, 0, {
        isEmailsExpanded: false,
        onToggleEmails: vi.fn(),
        onJumpToDepartment: vi.fn(),
        onCopy: vi.fn(),
        onCopyRecord: vi.fn(),
        onEdit: vi.fn(),
        onDelete: vi.fn(),
      }),
    );

    expect(htmlStr).toContain("00042");
    expect(htmlStr).toContain("山田 太郎");
    expect(htmlStr).toContain("ヤマダ タロウ");
    expect(htmlStr).toContain("企画課");
    expect(htmlStr).toContain("主査");
    expect(htmlStr).toContain("メールを表示 (2)");
    expect(htmlStr).toContain("編集");
    expect(htmlStr).toContain("削除");
  });

  it("1-2. 複数メールがある職員カードで折りたたみ時トグルのみ・展開時全件のメールボタンが描画されること", () => {
    const collapsedHtml = flattenTemplate(
      renderStaffCard(BASE_STAFF, 0, {
        isEmailsExpanded: false,
        onToggleEmails: vi.fn(),
        onJumpToDepartment: vi.fn(),
        onCopy: vi.fn(),
      }),
    );
    expect(collapsedHtml).toContain("メールを表示 (2)");
    expect(collapsedHtml).not.toContain("taro1@example.jp");
    expect(collapsedHtml).not.toContain("taro2@example.jp");

    const expandedHtml = flattenTemplate(
      renderStaffCard(BASE_STAFF, 0, {
        isEmailsExpanded: true,
        onToggleEmails: vi.fn(),
        onJumpToDepartment: vi.fn(),
        onCopy: vi.fn(),
      }),
    );
    expect(expandedHtml).toContain("メールを隠す");
    expect(expandedHtml).toContain("taro1@example.jp");
    expect(expandedHtml).toContain("taro2@example.jp");
  });

  it("2-1. 組織カードに部署名・役職タグ・連絡先・場所および備考が描画されること", () => {
    const htmlStr = flattenTemplate(
      renderOrganizationCard(BASE_ORG, 0, {
        onCopy: vi.fn(),
        onCopyRecord: vi.fn(),
        onEdit: vi.fn(),
        onDelete: vi.fn(),
      }),
    );

    expect(htmlStr).toContain("総務課");
    expect(htmlStr).toContain("代表窓口");
    expect(htmlStr).toContain("03-5555-0000");
    expect(htmlStr).toContain("本庁舎3F / 北側");
    expect(htmlStr).toContain("受付9:00-17:00");
  });

  it("3-1. styles/mixins.scss が存在し、カードアイコンボタン・チップ・インラインリンクの共通 Mixin が定義されていること", () => {
    const mixinsPath = path.resolve(__dirname, "../styles/mixins.scss");
    expect(fs.existsSync(mixinsPath)).toBe(true);
    const mixinsContent = fs.readFileSync(mixinsPath, "utf-8");
    expect(mixinsContent).toContain("@mixin card-icon-btn");
    expect(mixinsContent).toContain("@mixin card-chip");
    expect(mixinsContent).toContain("@mixin inline-text-link");
  });

  it("3-2. directory-cards.scss が styles/mixins.scss を @use し、@include で共通スタイルを適用していること", () => {
    const scssPath = path.resolve(__dirname, "directory-cards.scss");
    const scssContent = fs.readFileSync(scssPath, "utf-8");
    expect(scssContent).toMatch(/@use\s+["']\.\.\/styles\/mixins\.scss["']/);
    expect(scssContent).toContain("@include ");
  });

  it("4-1. その他カードに担当者名（見出し）・会社名（サブ）・所属・役職・電話・FAX・常時表示のメール・編集削除メニューが描画されること", () => {
    const baseOther: OtherRecord = {
      id: 20,
      companyName: "株式会社外部業者",
      contactName: "佐藤 三郎",
      department: "保守サービス部",
      title: "主任",
      phoneNumber: "03-8888-1111",
      faxNumber: "03-8888-1112",
      emails: ["sato@vendor.example.com", "support@vendor.example.com"],
    };

    const htmlStr = flattenTemplate(
      renderOtherCard(baseOther, 0, {
        onCopy: vi.fn(),
        onCopyRecord: vi.fn(),
        onEdit: vi.fn(),
        onDelete: vi.fn(),
      }),
    );

    expect(htmlStr).toContain("株式会社外部業者");
    expect(htmlStr).toContain("佐藤 三郎");
    expect(htmlStr).toContain("title=担当者名をコピー");
    expect(htmlStr).toContain("title=株式会社外部業者（会社名をコピー）");
    expect(htmlStr.indexOf("佐藤 三郎")).toBeLessThan(
      htmlStr.indexOf("株式会社外部業者"),
    );
    expect(htmlStr).toContain("保守サービス部");
    expect(htmlStr).toContain("主任");
    expect(htmlStr).toContain("03-8888-1111");
    expect(htmlStr).toContain("03-8888-1112");
    expect(htmlStr).toContain("sato@vendor.example.com");
    expect(htmlStr).toContain("support@vendor.example.com");
    expect(htmlStr).not.toContain("メールを表示");
    expect(htmlStr).toContain("編集");
    expect(htmlStr).toContain("削除");
    expect(htmlStr).toContain("directory-card__dept-group--other");
    expect(htmlStr).toContain("directory-card__sub--inline");
    expect(htmlStr).toContain("directory-card__inline-copy-btn--center");

    const cardScss = fs.readFileSync(
      path.resolve(__dirname, "directory-cards.scss"),
      "utf-8",
    );
    expect(cardScss).toMatch(
      /\.directory-card__sub--inline\s*\{[^}]*align-self:\s*center/s,
    );
    expect(cardScss).toMatch(
      /\.directory-card__inline-copy-btn--center\s*\{[^}]*align-self:\s*center/s,
    );
  });

  it("4-2. その他カードで担当者名が未設定の場合にフォールバック表示となり、会社名が空の場合はサブ行が省略されること", () => {
    const emptyOther: OtherRecord = {
      id: 21,
      companyName: "   ",
      contactName: "   ",
      department: "",
      title: "",
      phoneNumber: "",
      faxNumber: "",
      emails: [],
    };

    const htmlStr = flattenTemplate(
      renderOtherCard(emptyOther, 0, {
        onCopy: vi.fn(),
      }),
    );

    expect(htmlStr).toContain("（担当者名未設定）");
    expect(htmlStr).not.toContain("（会社名未設定）");
    expect(htmlStr).not.toContain("directory-card__sub");
  });
});
