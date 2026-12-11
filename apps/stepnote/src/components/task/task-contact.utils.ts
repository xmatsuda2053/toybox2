import type { Contact } from "@/types";

/**
 * 関係者の移動方向
 */
export type ContactMoveDirection = "up" | "down";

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
