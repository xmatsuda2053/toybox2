import {
  html,
  nothing,
  unsafeCSS,
  LitElement,
  type HTMLTemplateResult,
  type PropertyValues,
} from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { dispatchCustomEvent } from "@shared/utils";
import type { Contact } from "@/types";
import {
  moveContact,
  getExtraContactsCount,
  getContactsAccordionToggleLabel,
  shouldShowContactAccordion,
  formatContactForClipboard,
  parseContactFromClipboard,
  replaceContactAtIndex,
  dispatchContactToast,
  type ContactMoveDirection,
} from "./task-contact.utils.js";
import styles from "./task-contact.scss?inline";

/**
 * contacts-change カスタムイベントの詳細情報
 */
export interface ContactsChangeEventDetail {
  contacts: Contact[];
  action: "add" | "remove" | "update" | "reorder";
  index?: number;
}

/**
 * expanded-change カスタムイベントの詳細情報
 */
export interface ContactsExpandedChangeEventDetail {
  expanded: boolean;
}

/**
 * 関係者行の操作ボタン定義
 */
interface ContactRowAction {
  id: string;
  className: string;
  iconName: string;
  label: string;
  disabled?: boolean;
  onClick: () => void;
}
/**
 * 入力フィールドに対応するアイコン名マッピング
 */
const CONTACT_FIELD_ICONS: Record<keyof Contact, string> = {
  div: "building-solid-full",
  name: "user-solid-full",
  tel: "phone-solid-full",
};

const ACCORDION_COLLAPSE_DURATION_MS = 260;

/**
 * 関係者一覧・動的追加入力サブコンポーネント (TaskContact)
 *
 * @export
 * @class TaskContact
 * @extends {LitElement}
 */
@customElement("task-contact")
export class TaskContact extends LitElement {
  public static styles = unsafeCSS(styles);

  /**
   * 関係者一覧データ
   */
  @property({ type: Array })
  public contacts: Contact[] = [];

  /**
   * 2件目以降のアコーディオン展開状態
   */
  @property({ type: Boolean })
  public expanded: boolean = false;

  /**
   * 親タスクID（変更時に開閉状態をリセットする）
   */
  @property({ type: Number })
  public taskId?: number;

  /**
   * 折りたたみアニメーション実行中フラグ
   */
  @state()
  public isCollapsing: boolean = false;

  private collapseTimer: ReturnType<typeof setTimeout> | null = null;

  public override willUpdate(changedProperties: PropertyValues): void {
    super.willUpdate(changedProperties);
    if (
      changedProperties.has("taskId") &&
      changedProperties.get("taskId") !== undefined
    ) {
      this.resetAccordionState();
      return;
    }
    if (changedProperties.has("expanded") && this.expanded) {
      this.clearCollapseTimer();
      this.isCollapsing = false;
    }
  }

  public override disconnectedCallback(): void {
    this.clearCollapseTimer();
    super.disconnectedCallback();
  }

  /**
   * 新規行追加ハンドラー
   */
  public handleAdd = (): void => {
    const nextContacts: Contact[] = [
      ...this.contacts,
      { div: "", name: "", tel: "" },
    ];
    dispatchCustomEvent<ContactsChangeEventDetail>(this, "contacts-change", {
      detail: {
        contacts: nextContacts,
        action: "add",
      },
    });
  };

  /**
   * 行削除ハンドラー
   */
  public handleRemove = (index: number): void => {
    const nextContacts = this.contacts.filter((_, i) => i !== index);
    if (nextContacts.length <= 1) {
      this.resetAccordionState();
      this.dispatchExpandedChange(false);
    }
    dispatchCustomEvent<ContactsChangeEventDetail>(this, "contacts-change", {
      detail: {
        contacts: nextContacts,
        action: "remove",
        index,
      },
    });
  };

  /**
   * 行順序変更ハンドラー
   */
  public handleMove = (
    index: number,
    direction: ContactMoveDirection,
  ): void => {
    if (!this.expanded) {
      return;
    }
    const nextContacts = moveContact(this.contacts, index, direction);
    dispatchCustomEvent<ContactsChangeEventDetail>(this, "contacts-change", {
      detail: {
        contacts: nextContacts,
        action: "reorder",
        index,
      },
    });
  };

  /**
   * アコーディオン開閉トグルハンドラー
   */
  public handleToggleExpand = (): void => {
    if (!this.expanded) {
      this.clearCollapseTimer();
      this.isCollapsing = false;
      this.expanded = true;
      this.dispatchExpandedChange(true);
      return;
    }

    this.expanded = false;
    this.startCollapsing();
    this.dispatchExpandedChange(false);
  };

  /**
   * 折りたたみアニメーション完了ハンドラー
   */
  public handleExtraAnimationEnd = (): void => {
    if (!this.isCollapsing) {
      return;
    }
    this.clearCollapseTimer();
    this.isCollapsing = false;
  };

  /**
   * 行コピーハンドラー
   */
  public handleCopy = async (index: number): Promise<void> => {
    const contact = this.contacts[index];
    if (!contact) {
      return;
    }
    if (!navigator.clipboard?.writeText) {
      dispatchContactToast(
        this,
        "クリップボードへのコピーに対応していません",
        "warning",
      );
      return;
    }
    try {
      const text = formatContactForClipboard(contact);
      await navigator.clipboard.writeText(text);
      dispatchContactToast(
        this,
        "関係者をクリップボードにコピーしました",
        "success",
      );
    } catch {
      dispatchContactToast(
        this,
        "クリップボードへのコピーに失敗しました",
        "warning",
      );
    }
  };

  /**
   * 行ペーストハンドラー（クリップボードの定型データで指定行を上書き）
   */
  public handlePaste = async (index: number): Promise<void> => {
    if (index < 0 || index >= this.contacts.length) {
      return;
    }
    if (!navigator.clipboard?.readText) {
      dispatchContactToast(
        this,
        "クリップボードの読み取りに対応していません",
        "warning",
      );
      return;
    }

    let clipboardText: string;
    try {
      clipboardText = await navigator.clipboard.readText();
    } catch {
      dispatchContactToast(
        this,
        "クリップボードの読み取りに失敗しました",
        "warning",
      );
      return;
    }

    const parsed = parseContactFromClipboard(clipboardText);
    if (!parsed) {
      dispatchContactToast(
        this,
        "クリップボードに関係者の定型データが見つかりませんでした",
        "warning",
      );
      return;
    }

    const nextContacts = replaceContactAtIndex(this.contacts, index, parsed);
    dispatchCustomEvent<ContactsChangeEventDetail>(this, "contacts-change", {
      detail: {
        contacts: nextContacts,
        action: "update",
        index,
      },
    });
    dispatchContactToast(this, "関係者を貼り付けました", "success");
  };

  /**
   * 入力変更ハンドラー
   */
  public handleInputChange = (
    index: number,
    field: keyof Contact,
    value: string,
  ): void => {
    const nextContacts = this.contacts.map((contact, i) => {
      if (i !== index) {
        return contact;
      }
      return {
        ...contact,
        [field]: value,
      };
    });
    dispatchCustomEvent<ContactsChangeEventDetail>(this, "contacts-change", {
      detail: {
        contacts: nextContacts,
        action: "update",
        index,
      },
    });
  };

  private resetAccordionState(): void {
    this.clearCollapseTimer();
    this.expanded = false;
    this.isCollapsing = false;
  }

  private startCollapsing(): void {
    this.clearCollapseTimer();
    this.isCollapsing = true;
    this.collapseTimer = setTimeout(() => {
      this.collapseTimer = null;
      this.isCollapsing = false;
    }, ACCORDION_COLLAPSE_DURATION_MS);
  }

  private clearCollapseTimer(): void {
    if (this.collapseTimer) {
      clearTimeout(this.collapseTimer);
      this.collapseTimer = null;
    }
  }

  private dispatchExpandedChange(expanded: boolean): void {
    dispatchCustomEvent<ContactsExpandedChangeEventDetail>(
      this,
      "expanded-change",
      {
        detail: { expanded },
      },
    );
  }

  /**
   * 単一入力フィールドの描画
   */
  private renderInputField(
    field: keyof Contact,
    value: string,
    placeholder: string,
    index: number,
  ): HTMLTemplateResult {
    const iconName = CONTACT_FIELD_ICONS[field];
    return html`
      <div class="task-contact__field">
        <wa-input
          class="task-contact__input task-contact__input--${field}"
          size="s"
          placeholder=${placeholder}
          .title=${value}
          .value=${value}
          @input=${(e: Event) =>
            this.handleInputChange(
              index,
              field,
              (e.target as HTMLInputElement).value,
            )}
        >
          <wa-icon
            slot="start"
            class="task-contact__input-icon"
            library="my-icons"
            name=${iconName}
          ></wa-icon>
        </wa-input>
      </div>
    `;
  }

  /**
   * 空状態テンプレートの描画
   */
  private renderEmptyState(): HTMLTemplateResult {
    return html`
      <div class="task-contact__empty">
        <span class="task-contact__empty-text">関係者は未登録です</span>
      </div>
    `;
  }

  /**
   * 行の操作ボタン定義一覧を生成する
   */
  private buildRowActions(index: number): ContactRowAction[] {
    const moveActions: ContactRowAction[] = shouldShowContactAccordion(
      this.contacts,
    )
      ? [
          {
            id: `task-contact-btn-move-up-${index}`,
            className: "task-contact__btn-move task-contact__btn-move--up",
            iconName: "angle-up-solid-full",
            label: "上へ移動",
            disabled: !this.expanded || index === 0,
            onClick: () => this.handleMove(index, "up"),
          },
          {
            id: `task-contact-btn-move-down-${index}`,
            className: "task-contact__btn-move task-contact__btn-move--down",
            iconName: "angle-down-solid-full",
            label: "下へ移動",
            disabled: !this.expanded || index === this.contacts.length - 1,
            onClick: () => this.handleMove(index, "down"),
          },
        ]
      : [];

    return [
      {
        id: `task-contact-btn-copy-${index}`,
        className: "task-contact__btn-copy",
        iconName: "copy-solid-full",
        label: "この関係者をコピー",
        onClick: () => void this.handleCopy(index),
      },
      {
        id: `task-contact-btn-paste-${index}`,
        className: "task-contact__btn-paste",
        iconName: "paste-regular-full",
        label: "この行に貼り付け",
        onClick: () => void this.handlePaste(index),
      },
      ...moveActions,
      {
        id: `task-contact-btn-remove-${index}`,
        className: "task-contact__btn-remove",
        iconName: "circle-xmark-solid-full",
        label: "削除",
        onClick: () => this.handleRemove(index),
      },
    ];
  }

  /**
   * グループ内の単一操作ボタンを描画する
   */
  private renderActionButton(action: ContactRowAction): HTMLTemplateResult {
    return html`
      <wa-button
        id="${action.id}"
        class="${action.className}"
        variant="neutral"
        appearance="plain"
        size="s"
        aria-label="${action.label}"
        ?disabled=${Boolean(action.disabled)}
        @click=${action.onClick}
      >
        <wa-icon
          library="my-icons"
          name="${action.iconName}"
          label="${action.label}"
        ></wa-icon>
      </wa-button>
    `;
  }

  /**
   * 操作ボタンに対応するホバーツールチップを描画する
   */
  private renderActionTooltip(action: ContactRowAction): HTMLTemplateResult {
    return html`
      <wa-tooltip for="${action.id}" trigger="hover">
        ${action.label}
      </wa-tooltip>
    `;
  }

  /**
   * 行の操作ボタングループおよびツールチップを描画する
   */
  private renderContactActions(index: number): HTMLTemplateResult {
    const actions = this.buildRowActions(index);
    return html`
      <div class="task-contact__actions">
        <wa-button-group class="task-contact__action-group" label="関係者操作">
          ${actions.map((action) => this.renderActionButton(action))}
        </wa-button-group>
        ${actions.map((action) => this.renderActionTooltip(action))}
      </div>
    `;
  }

  /**
   * 単一関係者行テンプレートの描画
   */
  private renderContactRow(
    contact: Contact,
    index: number,
  ): HTMLTemplateResult {
    return html`
      <div class="task-contact__row">
        ${this.renderInputField("div", contact.div, "所属", index)}
        ${this.renderInputField("name", contact.name, "氏名", index)}
        ${this.renderInputField("tel", contact.tel, "連絡先", index)}
        ${this.renderContactActions(index)}
      </div>
    `;
  }

  /**
   * 2件目以降開閉トグルボタンの描画
   */
  private renderAccordionToggle(): HTMLTemplateResult {
    const extraCount = getExtraContactsCount(this.contacts);
    const toggleLabel = getContactsAccordionToggleLabel(
      extraCount,
      this.expanded,
    );
    const toggleClass = this.expanded
      ? "task-contact__toggle task-contact__toggle--expanded"
      : "task-contact__toggle";

    return html`
      <button
        type="button"
        class=${toggleClass}
        aria-expanded=${this.expanded ? "true" : "false"}
        @click=${this.handleToggleExpand}
      >
        <wa-icon
          class="task-contact__toggle-icon"
          library="my-icons"
          name="angle-right-solid-full"
        ></wa-icon>
        <span class="task-contact__toggle-text">${toggleLabel}</span>
      </button>
    `;
  }

  /**
   * 2件目以降の関係者リスト領域（アコーディオン展開部）の描画
   */
  private renderExtraContacts(): HTMLTemplateResult | typeof nothing {
    if (!this.expanded && !this.isCollapsing) {
      return nothing;
    }

    const containerClass = this.isCollapsing
      ? "task-contact__extra-container task-contact__extra-container--collapsing"
      : "task-contact__extra-container";

    return html`
      <div
        class=${containerClass}
        @animationend=${this.handleExtraAnimationEnd}
      >
        <div class="task-contact__extra-list">
          ${this.contacts
            .slice(1)
            .map((c, offset) => this.renderContactRow(c, offset + 1))}
        </div>
      </div>
    `;
  }

  /**
   * 関係者一覧テンプレートの描画
   */
  private renderContactList(): HTMLTemplateResult {
    const firstRow = this.renderContactRow(this.contacts[0], 0);
    if (!shouldShowContactAccordion(this.contacts)) {
      return html`<div class="task-contact__list">${firstRow}</div>`;
    }

    return html`
      <div class="task-contact__list">
        ${firstRow} ${this.renderAccordionToggle()}
        ${this.renderExtraContacts()}
      </div>
    `;
  }

  /**
   * メインレンダリング
   */
  public render(): HTMLTemplateResult {
    if (this.contacts.length === 0) {
      return html`<div class="task-contact">${this.renderEmptyState()}</div>`;
    }

    return html`<div class="task-contact">${this.renderContactList()}</div>`;
  }
}
