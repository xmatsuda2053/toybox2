import { describe, it, expect } from "vitest";
import type { Contact } from "@/types";
import {
  moveContact,
  getExtraContactsCount,
  getContactsAccordionToggleLabel,
  shouldShowContactAccordion,
} from "./task-contact.utils.js";

/**
 * 【task-contact.utils 仕様】
 *
 * 1. moveContact
 *    - 1-1. 指定インデックスの関係者を上へ移動（up）した場合、1つ前の要素と入れ替わった新しい配列を返すこと
 *    - 1-2. 指定インデックスの関係者を下へ移動（down）した場合、1つ後の要素と入れ替わった新しい配列を返すこと
 *    - 1-3. 先頭（index: 0）を上へ移動しようとした場合、順序を変えずに新しい配列を返すこと
 *    - 1-4. 末尾（index: length - 1）を下へ移動しようとした場合、順序を変えずに新しい配列を返すこと
 *    - 1-5. 範囲外のインデックスや空配列が渡された場合、元の配列を変更せず新しい配列を返すこと
 *
 * 2. getExtraContactsCount
 *    - 2-1. 0件または1件の場合、0を返すこと
 *    - 2-2. 2件以上の場合、2件目以降の件数（length - 1）を返すこと
 *
 * 3. getContactsAccordionToggleLabel
 *    - 3-1. 折りたたみ状態（isExpanded: false）の場合、「他 N 件を表示」を返すこと
 *    - 3-2. 展開状態（isExpanded: true）の場合、「2件目以降を折りたたむ」を返すこと
 *
 * 4. shouldShowContactAccordion
 *    - 4-1. 0件または1件の場合は false、2件以上の場合は true を返すこと
 */
describe("task-contact.utils", () => {
  const contacts: Contact[] = [
    { div: "開発部", name: "山田太郎", tel: "03-1111-1111" },
    { div: "営業部", name: "佐藤花子", tel: "03-2222-2222" },
    { div: "総務部", name: "鈴木次郎", tel: "03-3333-3333" },
  ];

  describe("1. moveContact", () => {
    it("1-1. 指定インデックスの関係者を上へ移動（up）した場合、1つ前の要素と入れ替わった新しい配列を返すこと", () => {
      const result = moveContact(contacts, 1, "up");
      expect(result.map((c) => c.name)).toEqual([
        "佐藤花子",
        "山田太郎",
        "鈴木次郎",
      ]);
      expect(contacts.map((c) => c.name)).toEqual([
        "山田太郎",
        "佐藤花子",
        "鈴木次郎",
      ]);
    });

    it("1-2. 指定インデックスの関係者を下へ移動（down）した場合、1つ後の要素と入れ替わった新しい配列を返すこと", () => {
      const result = moveContact(contacts, 1, "down");
      expect(result.map((c) => c.name)).toEqual([
        "山田太郎",
        "鈴木次郎",
        "佐藤花子",
      ]);
    });

    it("1-3. 先頭（index: 0）を上へ移動しようとした場合、順序を変えずに新しい配列を返すこと", () => {
      const result = moveContact(contacts, 0, "up");
      expect(result).toEqual(contacts);
      expect(result).not.toBe(contacts);
    });

    it("1-4. 末尾（index: length - 1）を下へ移動しようとした場合、順序を変えずに新しい配列を返すこと", () => {
      const result = moveContact(contacts, 2, "down");
      expect(result).toEqual(contacts);
      expect(result).not.toBe(contacts);
    });

    it("1-5. 範囲外のインデックスや空配列が渡された場合、元の配列を変更せず新しい配列を返すこと", () => {
      expect(moveContact([], 0, "up")).toEqual([]);
      expect(moveContact(contacts, -1, "down")).toEqual(contacts);
      expect(moveContact(contacts, 5, "up")).toEqual(contacts);
    });
  });

  describe("2. getExtraContactsCount", () => {
    it("2-1. 0件または1件の場合、0を返すこと", () => {
      expect(getExtraContactsCount([])).toBe(0);
      expect(getExtraContactsCount([contacts[0]])).toBe(0);
    });

    it("2-2. 2件以上の場合、2件目以降の件数（length - 1）を返すこと", () => {
      expect(getExtraContactsCount(contacts.slice(0, 2))).toBe(1);
      expect(getExtraContactsCount(contacts)).toBe(2);
    });
  });

  describe("3. getContactsAccordionToggleLabel", () => {
    it("3-1. 折りたたみ状態（isExpanded: false）の場合、「他 N 件を表示」を返すこと", () => {
      expect(getContactsAccordionToggleLabel(2, false)).toBe("他 2 件を表示");
    });

    it("3-2. 展開状態（isExpanded: true）の場合、「2件目以降を折りたたむ」を返すこと", () => {
      expect(getContactsAccordionToggleLabel(2, true)).toBe(
        "2件目以降を折りたたむ",
      );
    });
  });

  describe("4. shouldShowContactAccordion", () => {
    it("4-1. 0件または1件の場合は false、2件以上の場合は true を返すこと", () => {
      expect(shouldShowContactAccordion([])).toBe(false);
      expect(shouldShowContactAccordion([contacts[0]])).toBe(false);
      expect(shouldShowContactAccordion(contacts.slice(0, 2))).toBe(true);
    });
  });
});
