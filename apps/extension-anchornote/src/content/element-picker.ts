import type { ElementSnapshotLike } from "../utils/selector.utils";

export const ANCHORNOTE_OVERLAY_HOST_ID = "anchornote-overlay-host";

export interface PickerDomNodeLike {
  readonly tagName: string;
  readonly id: string;
  readonly textContent: string | null;
  readonly parentElement: PickerDomNodeLike | null;
  getAttribute: (name: string) => string | null;
  getNthOfTypeIndex: () => number;
  hasSameTagSiblings: () => boolean;
}

const EXCLUDED_ROOT_TAGS = new Set(["HTML", "BODY", "HEAD", "SCRIPT", "STYLE"]);
const PICKED_ATTRIBUTE_NAMES = ["data-testid", "name", "aria-label"] as const;

/**
 * 指定要素が Element Picker の選択対象として妥当か判定する（オーバーレイ自身・ルート要素を除外）
 */
export function isPickableTarget(node: PickerDomNodeLike | null): boolean {
  if (!node) {
    return false;
  }

  if (EXCLUDED_ROOT_TAGS.has(node.tagName.toUpperCase())) {
    return false;
  }

  let cursor: PickerDomNodeLike | null = node;
  while (cursor) {
    if (cursor.id === ANCHORNOTE_OVERLAY_HOST_ID) {
      return false;
    }
    cursor = cursor.parentElement;
  }

  return true;
}

function buildNthPath(node: PickerDomNodeLike): string {
  const segments: string[] = [];
  let cursor: PickerDomNodeLike | null = node;
  let depth = 0;

  while (cursor && depth < 5) {
    const tag = cursor.tagName.toLowerCase();
    if (tag === "body" || tag === "html") {
      break;
    }
    const segment = cursor.hasSameTagSiblings()
      ? `${tag}:nth-of-type(${cursor.getNthOfTypeIndex()})`
      : tag;
    segments.unshift(segment);
    cursor = cursor.parentElement;
    depth += 1;
  }

  return segments.join(" > ");
}

/**
 * Picker で選択された要素からセレクタ生成用のスナップショットを抽出する
 */
export function extractElementSnapshot(
  node: PickerDomNodeLike,
): ElementSnapshotLike {
  const attributes: Record<string, string> = {};
  for (const attr of PICKED_ATTRIBUTE_NAMES) {
    const val = node.getAttribute(attr);
    if (val) {
      attributes[attr] = val;
    }
  }

  return {
    tagName: node.tagName,
    id: node.id || undefined,
    attributes,
    nthPath: buildNthPath(node),
    textContent: node.textContent ?? undefined,
  };
}

/**
 * 実ブラウザ Element を PickerDomNodeLike へ変換する
 */
export function createPickerDomNodeAdapter(el: Element): PickerDomNodeLike {
  return {
    tagName: el.tagName,
    id: el.id,
    textContent: el.textContent,
    get parentElement() {
      return el.parentElement
        ? createPickerDomNodeAdapter(el.parentElement)
        : null;
    },
    getAttribute: (name: string) => el.getAttribute(name),
    getNthOfTypeIndex: () => {
      let index = 1;
      let sibling = el.previousElementSibling;
      while (sibling) {
        if (sibling.tagName === el.tagName) {
          index += 1;
        }
        sibling = sibling.previousElementSibling;
      }
      return index;
    },
    hasSameTagSiblings: () => {
      const parent = el.parentElement;
      if (!parent) {
        return false;
      }
      let count = 0;
      for (const child of Array.from(parent.children)) {
        if (child.tagName === el.tagName) {
          count += 1;
          if (count > 1) {
            return true;
          }
        }
      }
      return false;
    },
  };
}
