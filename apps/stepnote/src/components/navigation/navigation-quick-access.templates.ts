import { html, nothing, type HTMLTemplateResult } from "lit";
import "@shared/components";
import type { QuickAccessRecord } from "@/db/models/navigation.model.js";
import type { QuickAccessTaskCounts } from "@/types/view/navigation-view.type.js";

/** QuickAccess ハンドラー種別キー */
export type QuickAccessActionKey =
  | "bookmark"
  | "uncategorized"
  | "overdue"
  | "asap"
  | "upcoming"
  | "done"
  | "progress"
  | "pending";

/** Quick Access ボタン構成項目 */
export interface QuickAccessButtonItem {
  readonly id: QuickAccessActionKey;
  readonly label: string;
  readonly icon: string;
  readonly stateKey: keyof QuickAccessRecord;
  readonly countKey?: keyof QuickAccessTaskCounts;
  readonly hasEyeToggle?: boolean;
}

/** Quick Access ボタングループ定義 */
export const QUICK_ACCESS_BUTTON_GROUPS: readonly QuickAccessButtonItem[][] = [
  [
    {
      id: "bookmark",
      label: "ブックマーク",
      icon: "bookmark-solid-full",
      stateKey: "isBookmarkSelected",
      countKey: "bookmark",
    },
    {
      id: "uncategorized",
      label: "未分類",
      icon: "question-solid-full",
      stateKey: "isUncategorizedSelected",
      countKey: "uncategorized",
    },
  ],
  [
    {
      id: "overdue",
      label: "期限切れ",
      icon: "fire-solid-full",
      stateKey: "isOverdueSelected",
      countKey: "overdue",
    },
    {
      id: "asap",
      label: "期限当日",
      icon: "triangle-exclamation-solid-full",
      stateKey: "isAsapSelected",
      countKey: "asap",
    },
    {
      id: "upcoming",
      label: "期限間近",
      icon: "calendar-solid-full",
      stateKey: "isUpcomingSelected",
      countKey: "upcoming",
    },
  ],
  [
    {
      id: "done",
      label: "完了",
      icon: "circle-check-solid-full",
      stateKey: "isDoneSelected",
      hasEyeToggle: true,
    },
    {
      id: "progress",
      label: "対応中",
      icon: "circle-play-solid-full",
      stateKey: "isProgressSelected",
      hasEyeToggle: true,
    },
    {
      id: "pending",
      label: "開始待ち",
      icon: "circle-stop-solid-full",
      stateKey: "isPendingSelected",
      hasEyeToggle: true,
    },
  ],
] as const;

/** QuickAccess ヘッダー描画パラメーター */
export interface QuickAccessHeaderOptions {
  isOpen: boolean;
  toggleLabel: string;
  onToggle: () => void;
}

/**
 * QUICK ACCESS ヘッダー部を描画する
 */
export function renderQuickAccessHeader(
  options: QuickAccessHeaderOptions,
): HTMLTemplateResult {
  const { isOpen, toggleLabel, onToggle } = options;

  return html`
    <header class="section-header quick-access__header">
      <span class="section-title quick-access__title">QUICK ACCESS</span>
      <wa-tooltip
        for="quick-access-toggle-btn"
        placement="bottom"
        trigger="hover"
      >
        ${toggleLabel}
      </wa-tooltip>
      <wa-button
        id="quick-access-toggle-btn"
        class="btn-toggle-section quick-access__toggle-btn"
        variant="neutral"
        appearance="plain"
        size="s"
        @click=${onToggle}
      >
        <wa-icon
          library="my-icons"
          name="chevron-right"
          class="icon-toggle-section quick-access__toggle-icon ${
            isOpen ? "is-open" : "is-closed"
          }"
        ></wa-icon>
      </wa-button>
    </header>
  `;
}

/** ボタン末尾スロット描画 */
function renderEndSlot(
  item: QuickAccessButtonItem,
  isActive: boolean,
  taskCounts: QuickAccessTaskCounts,
): HTMLTemplateResult | typeof nothing {
  if (item.hasEyeToggle) {
    return html`
      <wa-icon
        slot="end"
        library="my-icons"
        name=${isActive ? "eye-solid-full" : "eye-slash-solid-full"}
        class="quick-access__btn-icon"
      ></wa-icon>
    `;
  }

  if (item.countKey !== undefined) {
    const count = taskCounts[item.countKey];
    if (typeof count === "number" && count > 0) {
      return html`
        <span slot="end" class="quick-access__counter">${count}</span>
      `;
    }
  }

  return nothing;
}

/** フィルターボタン1件描画 */
function renderFilterButton(
  item: QuickAccessButtonItem,
  isActive: boolean,
  taskCounts: QuickAccessTaskCounts,
  onClick: () => void,
): HTMLTemplateResult {
  return html`
    <wa-button
      id=${item.id}
      class="quick-access__btn ${isActive ? "is-active" : ""}"
      variant="neutral"
      appearance=${isActive ? "filled" : "plain"}
      size="s"
      @click=${onClick}
    >
      <wa-icon
        slot="start"
        library="my-icons"
        name=${item.icon}
        class="quick-access__btn-icon type-${item.id}"
      ></wa-icon>
      ${
        isActive
          ? html`
              <wa-icon
                slot="start"
                library="my-icons"
                name="caret-right-solid-full"
                class="quick-access__btn-icon type-caret"
              ></wa-icon>
            `
          : nothing
      }
      ${item.label} ${renderEndSlot(item, isActive, taskCounts)}
    </wa-button>
  `;
}

/** QuickAccess コンテンツ描画パラメーター */
export interface QuickAccessContentOptions {
  isOpen: boolean;
  qaState: QuickAccessRecord | undefined;
  taskCounts: QuickAccessTaskCounts;
  handlers: Record<QuickAccessActionKey, () => void>;
}

/**
 * QUICK ACCESS コンテンツ部を描画する
 */
export function renderQuickAccessContent(
  options: QuickAccessContentOptions,
): HTMLTemplateResult {
  const { isOpen, qaState, taskCounts, handlers } = options;

  return html`
    <div
      class="quick-access__content-wrapper ${isOpen ? "is-open" : "is-closed"}"
    >
      <div class="quick-access__content">
        ${QUICK_ACCESS_BUTTON_GROUPS.map(
          (group, groupIndex) => html`
            ${
              groupIndex > 0
                ? html`<wa-divider class="quick-access__divider"></wa-divider>`
                : nothing
            }
            ${group.map((item) =>
              renderFilterButton(
                item,
                Boolean(qaState?.[item.stateKey]),
                taskCounts,
                handlers[item.id],
              ),
            )}
          `,
        )}
      </div>
    </div>
  `;
}
