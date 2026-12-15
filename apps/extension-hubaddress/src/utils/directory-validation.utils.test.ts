import { describe, it, expect } from "vitest";
import {
  normalizeStaffInput,
  normalizeOrganizationInput,
  normalizeOtherInput,
  validateStaffInput,
  validateOrganizationInput,
  validateOtherInput,
  parseEmailsInput,
} from "./directory-validation.utils";

/**
 * テスト仕様: GUI 入力フォームバリデーション・正規化 (directory-validation.utils.ts)
 *
 * - 仕様1: parseEmailsInput でカンマ・セミコロン・改行・空白区切りのメールアドレスを配列に正規化できること
 * - 仕様2: validateStaffInput で氏名未入力時にエラーを返し、有効入力時は空配列を返すこと
 * - 仕様3: validateOrganizationInput で所属未入力時にエラーを返し、有効入力時は空配列を返すこと
 * - 仕様4: normalizeStaffInput / normalizeOrganizationInput で前後余白がトリミングされること
 * - 仕様5: validateOtherInput で会社名・担当者名未入力時にそれぞれエラーを返し、両方入力時は空配列を返すこと
 * - 仕様6: normalizeOtherInput で各フィールドの余白トリミングと空メール除外ができること
 */
describe("Directory Validation Utils Tests", () => {
  it("parseEmailsInput で複数区切りのメールアドレスを正規化できること", () => {
    expect(
      parseEmailsInput(" a@example.com, b@example.com;\nc@example.com  "),
    ).toEqual(["a@example.com", "b@example.com", "c@example.com"]);
    expect(parseEmailsInput("   ")).toEqual([]);
  });

  it("validateStaffInput で氏名が空の場合にバリデーションエラーを返すこと", () => {
    expect(
      validateStaffInput({
        staffId: "001",
        name: "   ",
        department: "総務課",
        title: "",
        emails: [],
      }),
    ).toEqual(["氏名は必須です。"]);

    expect(
      validateStaffInput({
        staffId: "",
        name: "田中 太郎",
        department: "",
        title: "",
        emails: [],
      }),
    ).toEqual([]);
  });

  it("validateOrganizationInput で所属が空の場合にバリデーションエラーを返すこと", () => {
    expect(
      validateOrganizationInput({
        department: " ",
        extra: "",
        location: "",
        title: "",
        extensionNumber: "",
        phoneNumber: "",
        faxNumber: "",
        notes: "",
      }),
    ).toEqual(["所属は必須です。"]);

    expect(
      validateOrganizationInput({
        department: "総務部 総務課",
        extra: "",
        location: "",
        title: "",
        extensionNumber: "",
        phoneNumber: "",
        faxNumber: "",
        notes: "",
      }),
    ).toEqual([]);
  });

  it("normalizeStaffInput / normalizeOrganizationInput で各フィールドの余白をトリミングできること", () => {
    expect(
      normalizeStaffInput({
        staffId: " 001 ",
        name: " 田中 太郎 ",
        furigana: " たなか たろう ",
        department: " 総務課 ",
        title: " 課長 ",
        emails: [" a@example.com ", ""],
      }),
    ).toEqual({
      staffId: "001",
      name: "田中 太郎",
      furigana: "たなか たろう",
      department: "総務課",
      title: "課長",
      emails: ["a@example.com"],
    });

    expect(
      normalizeStaffInput({
        staffId: " 002 ",
        name: " 佐藤 花子 ",
        department: " 人事課 ",
        title: "",
        emails: [],
      }),
    ).toEqual({
      staffId: "002",
      name: "佐藤 花子",
      furigana: "",
      department: "人事課",
      title: "",
      emails: [],
    });

    expect(
      normalizeOrganizationInput({
        department: " 総務課 ",
        extra: " 本庁舎 ",
        location: " 3F ",
        title: " 課長席 ",
        extensionNumber: " 2101 ",
        phoneNumber: " 03-1234-2101 ",
        faxNumber: " 03-1234-2109 ",
        notes: " 代表 ",
      }),
    ).toEqual({
      department: "総務課",
      extra: "本庁舎",
      location: "3F",
      title: "課長席",
      extensionNumber: "2101",
      phoneNumber: "03-1234-2101",
      faxNumber: "03-1234-2109",
      notes: "代表",
    });
  });

  it("validateOtherInput で会社名・担当者名が空の場合にそれぞれエラーを返し、両方入力時は空配列を返すこと", () => {
    expect(
      validateOtherInput({
        companyName: "   ",
        contactName: "山田 太郎",
        department: "営業部",
        title: "担当",
        phoneNumber: "03-1111-2222",
        faxNumber: "",
        emails: [],
      }),
    ).toEqual(["会社名は必須です。"]);

    expect(
      validateOtherInput({
        companyName: "株式会社サンプル",
        contactName: "   ",
        department: "",
        title: "",
        phoneNumber: "",
        faxNumber: "",
        emails: [],
      }),
    ).toEqual(["担当者名は必須です。"]);

    expect(
      validateOtherInput({
        companyName: "",
        contactName: "",
        department: "",
        title: "",
        phoneNumber: "",
        faxNumber: "",
        emails: [],
      }),
    ).toEqual(["会社名は必須です。", "担当者名は必須です。"]);

    expect(
      validateOtherInput({
        companyName: "株式会社サンプル",
        contactName: "山田 太郎",
        department: "",
        title: "",
        phoneNumber: "",
        faxNumber: "",
        emails: [],
      }),
    ).toEqual([]);
  });

  it("normalizeOtherInput で各フィールドの余白トリミングと空メール除外ができること", () => {
    expect(
      normalizeOtherInput({
        companyName: " 株式会社テスト ",
        contactName: " 佐藤 花子 ",
        department: " 法人営業部 ",
        title: " 主任 ",
        phoneNumber: " 03-9999-0000 ",
        faxNumber: " 03-9999-0001 ",
        emails: [" info@example.com ", " ", "sales@example.com"],
      }),
    ).toEqual({
      companyName: "株式会社テスト",
      contactName: "佐藤 花子",
      department: "法人営業部",
      title: "主任",
      phoneNumber: "03-9999-0000",
      faxNumber: "03-9999-0001",
      emails: ["info@example.com", "sales@example.com"],
    });
  });
});
