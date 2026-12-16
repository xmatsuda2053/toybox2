import { dispatchCustomEvent } from "@shared/utils";
import type { Contact } from "@/types";

/**
 * 関係者の移動方向
 */
export type ContactMoveDirection = "up" | "down";

/**
 * トースト通知バリアント
 */
export type ContactToastVariant = "success" | "warning";

const CONTACT_LABEL_TO_FIELD: Record<string, keyof Contact> = {
  所属: "div",
  氏名: "name",
  連絡先: "tel",
};

const CONTACT_LINE_PATTERN = /^\s*(所属|氏名|連絡先)\s*[:：]\s*(.*?)\s*$/;

/**
 * 値内の改行文字を半角スペースへ正規化する
 */
function normalizeSingleLineText(value: string): string {
  return value.replace(/\r?\n|\r/g, " ");
}

/**
 * 関係者データのすべての項目が空か判定する
 */
function isEmptyContact(contact: Contact): boolean {
  return (
    contact.div.trim() === "" &&
    contact.name.trim() === "" &&
    contact.tel.trim() === ""
  );
}

/**
 * 関係者1件をクリップボード用の定型テキスト形式にフォーマットする
 */
export function formatContactForClipboard(contact: Contact): string {
  const div = normalizeSingleLineText(contact.div);
  const name = normalizeSingleLineText(contact.name);
  const tel = normalizeSingleLineText(contact.tel);
  return `所属: ${div}\n氏名: ${name}\n連絡先: ${tel}`;
}

/**
 * クリップボードのテキストから定型レイアウトの関係者1件を解析する。
 * 定型フォーマットに一致しない場合は null を返す。
 */
export function parseContactFromClipboard(text: string): Contact | null {
  if (!text || text.trim() === "") {
    return null;
  }

  const parsed: Partial<Contact> = {};
  const lines = text.split(/\r?\n/);

  for (const line of lines) {
    if (line.trim() === "") {
      continue;
    }
    const match = CONTACT_LINE_PATTERN.exec(line);
    if (!match) {
      return null;
    }
    const field = CONTACT_LABEL_TO_FIELD[match[1]];
    if (!field || parsed[field] !== undefined) {
      return null;
    }
    parsed[field] = match[2];
  }

  if (
    parsed.div === undefined ||
    parsed.name === undefined ||
    parsed.tel === undefined
  ) {
    return null;
  }

  const contact: Contact = {
    div: parsed.div,
    name: parsed.name,
    tel: parsed.tel,
  };
  return isEmptyContact(contact) ? null : contact;
}

/**
 * 指定インデックスの関係者をペーストされたデータで上書きした新しい配列を返す。
 * 範囲外のインデックスが指定された場合は元の要素を保持した新しい配列を返す。
 */
export function replaceContactAtIndex(
  contacts: readonly Contact[],
  index: number,
  pasted: Contact,
): Contact[] {
  if (index < 0 || index >= contacts.length) {
    return [...contacts];
  }
  return contacts.map((contact, i) => (i === index ? { ...pasted } : contact));
}

/**
 * 関係者操作に伴うトースト通知イベントを発火する
 */
export function dispatchContactToast(
  target: EventTarget,
  message: string,
  variant: ContactToastVariant,
): void {
  dispatchCustomEvent(target, "request-toast", {
    detail: {
      message,
      variant,
      duration: 3000,
    },
    bubbles: true,
    composed: true,
  });
}

/**
 * 関係者一覧の指定インデックスの要素を上下に移動した新しい配列を返す
 */
export function moveContact(
  contacts: readonly Contact[],
  index: number,
  direction: ContactMoveDirection,
): Contact[] {
  const offset = direction === "up" ? -1 : 1;
  const targetIndex = index + offset;
  if (
    index < 0 ||
    index >= contacts.length ||
    targetIndex < 0 ||
    targetIndex >= contacts.length
  ) {
    return [...contacts];
  }

  const next = [...contacts];
  const [moved] = next.splice(index, 1);
  if (!moved) {
    return [...contacts];
  }
  next.splice(targetIndex, 0, moved);
  return next;
}

/**
 * 2件目以降の非表示対象となる関係者件数を返す
 */
export function getExtraContactsCount(contacts: readonly Contact[]): number {
  return Math.max(0, contacts.length - 1);
}

/**
 * アコーディオン開閉トグルボタンの表示ラベルを返す
 */
export function getContactsAccordionToggleLabel(
  extraCount: number,
  isExpanded: boolean,
): string {
  return isExpanded ? "2件目以降を折りたたむ" : `他 ${extraCount} 件を表示`;
}

/**
 * 関係者アコーディオンUI（開閉トグル）を表示すべきか判定する
 */
export function shouldShowContactAccordion(
  contacts: readonly Contact[],
): boolean {
  return contacts.length > 1;
}
