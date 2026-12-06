import { html, unsafeCSS, type HTMLTemplateResult } from "lit";
import { customElement, state } from "lit/decorators.js";
import type { ListSetRecord, TagRecord } from "../../db/models/index";
import type { TagColorVariant } from "../../types/domain/template.type";
import type { SettingsTab } from "../../types/view/ui.types";
import {
  SubscriberElement,
  WithFillCraftController,
  WithLayoutUiController,
} from "../../utils/controller-consumers.mixin";
import {
  renderListSetsSettingsPanel,
  renderTagsSettingsPanel,
  type ListSetTabCallbacks,
  type TagTabCallbacks,
} from "./settings-view.templates";
import styles from "./settings-view.scss?inline";

type DeleteTarget =
  { kind: "tag"; item: TagRecord } | { kind: "listSet"; item: ListSetRecord };

/**
 * 設定画面コンポーネント（タグ設定／リストセット設定）
 */
@customElement("settings-view")
export class SettingsView extends WithFillCraftController(
  WithLayoutUiController(SubscriberElement),
) {
  public static override styles = unsafeCSS(styles);

  @state()
  private draftTagName = "";

  @state()
  private draftTagColor: TagColorVariant = "brand";

  @state()
  private draftListSetName = "";

  @state()
  private deleteTarget: DeleteTarget | null = null;

  private readonly tagCallbacks: TagTabCallbacks = {
    onChangeDraftName: (name) => {
      this.draftTagName = name;
    },
    onChangeDraftColor: (color) => {
      this.draftTagColor = color;
    },
    onCreateTag: () => void this.handleCreateTag(),
    onUpdateTag: (id, patch) =>
      void this.fillCraftController?.updateTag(id, patch),
    onMoveTag: (id, dir) => void this.fillCraftController?.moveTag(id, dir),
    onRequestDeleteTag: (tag) => {
      this.deleteTarget = { kind: "tag", item: tag };
    },
  };

  private readonly listSetCallbacks: ListSetTabCallbacks = {
    onChangeDraftName: (name) => {
      this.draftListSetName = name;
    },
    onCreateListSet: () => void this.handleCreateListSet(),
    onUpdateListSetName: (id, name) =>
      void this.fillCraftController?.updateListSet(id, { name }),
    onAddOptionToSet: (ls, label) => void this.handleAddOptionToSet(ls, label),
    onMoveOptionInSet: (ls, idx, dir) =>
      void this.handleMoveOptionInSet(ls, idx, dir),
    onRemoveOptionFromSet: (ls, idx) =>
      void this.handleRemoveOptionFromSet(ls, idx),
    onRequestDeleteListSet: (ls) => {
      this.deleteTarget = { kind: "listSet", item: ls };
    },
  };

  private handleBackToWorkspace = (): void => {
    this.layoutUiController?.openWorkspace();
  };

  private handleCreateTag = async (): Promise<void> => {
    const name = this.draftTagName.trim();
    if (!name) return;
    await this.fillCraftController?.createTag({
      name,
      colorVariant: this.draftTagColor,
    });
    this.draftTagName = "";
  };

  private handleCreateListSet = async (): Promise<void> => {
    const name = this.draftListSetName.trim();
    if (!name) return;
    await this.fillCraftController?.createListSet({
      name,
      options: [],
    });
    this.draftListSetName = "";
  };

  private async handleAddOptionToSet(
    listSet: ListSetRecord,
    rawLabel: string,
  ): Promise<void> {
    const label = rawLabel.trim();
    if (!label || listSet.id === undefined || listSet.options.includes(label)) {
      return;
    }
    await this.fillCraftController?.updateListSet(listSet.id, {
      options: [...listSet.options, label],
    });
  }

  private async handleMoveOptionInSet(
    listSet: ListSetRecord,
    index: number,
    direction: -1 | 1,
  ): Promise<void> {
    if (listSet.id === undefined) return;
    const target = index + direction;
    if (target < 0 || target >= listSet.options.length) return;
    const next = [...listSet.options];
    const [moved] = next.splice(index, 1);
    if (moved === undefined) return;
    next.splice(target, 0, moved);
    await this.fillCraftController?.updateListSet(listSet.id, {
      options: next,
    });
  }

  private async handleRemoveOptionFromSet(
    listSet: ListSetRecord,
    index: number,
  ): Promise<void> {
    if (listSet.id === undefined) return;
    await this.fillCraftController?.updateListSet(listSet.id, {
      options: listSet.options.filter((_, i) => i !== index),
    });
  }

  private handleCancelDelete = (): void => {
    this.deleteTarget = null;
  };

  private handleConfirmDelete = async (): Promise<void> => {
    const target = this.deleteTarget;
    this.deleteTarget = null;
    if (!target || target.item.id === undefined) return;
    if (target.kind === "tag") {
      await this.fillCraftController?.deleteTag(target.item.id);
      return;
    }
    await this.fillCraftController?.deleteListSet(target.item.id);
  };

  private renderHeader(): HTMLTemplateResult {
    return html`
      <header class="settings-view__header">
        <span class="settings-view__title">設定（タグ・リストセット）</span>
        <wa-button
          id="btn-settings-back"
          variant="neutral"
          size="s"
          appearance="plain"
          aria-label="ワークスペースへ戻る"
          @click=${this.handleBackToWorkspace}
        >
          <wa-icon
            class="settings-view__header-icon"
            name="xmark-solid-full"
          ></wa-icon>
        </wa-button>
        <wa-tooltip for="btn-settings-back" trigger="hover">
          ワークスペースへ戻る
        </wa-tooltip>
      </header>
    `;
  }

  private renderDeleteDialog(): HTMLTemplateResult {
    const targetName = this.deleteTarget?.item.name ?? "";
    const targetType =
      this.deleteTarget?.kind === "tag" ? "タグ" : "リストセット";
    return html`
      <wa-dialog
        class="settings-view__dialog"
        label="${targetType}の削除"
        ?open=${this.deleteTarget !== null}
        @wa-after-hide=${this.handleCancelDelete}
      >
        <p>「${targetName}」を削除しますか？</p>
        <wa-button
          slot="footer"
          variant="neutral"
          @click=${this.handleCancelDelete}
        >
          キャンセル
        </wa-button>
        <wa-button
          slot="footer"
          variant="danger"
          @click=${() => void this.handleConfirmDelete()}
        >
          削除
        </wa-button>
      </wa-dialog>
    `;
  }

  private renderTabGroup(): HTMLTemplateResult {
    const state = this.fillCraftController?.state;
    const activeTab = this.layoutUiController?.state.settingsTab ?? "tags";

    return html`
      <wa-tab-group
        class="settings-view__tabs"
        placement="start"
        .active=${activeTab}
        @wa-tab-show=${(e: CustomEvent<{ name: string }>) => {
          const name = e.detail?.name as SettingsTab | undefined;
          if (name === "tags" || name === "listSets") {
            this.layoutUiController?.openSettings(name);
          }
        }}
      >
        <wa-tab slot="nav" panel="tags">タグ設定</wa-tab>
        <wa-tab slot="nav" panel="listSets">リストセット設定</wa-tab>
        <wa-tab-panel
          class="settings-view__tab-panel"
          name="tags"
          ?active=${activeTab === "tags"}
        >
          ${renderTagsSettingsPanel(
            state?.tags ?? [],
            this.draftTagName,
            this.draftTagColor,
            this.tagCallbacks,
          )}
        </wa-tab-panel>
        <wa-tab-panel
          class="settings-view__tab-panel"
          name="listSets"
          ?active=${activeTab === "listSets"}
        >
          ${renderListSetsSettingsPanel(
            state?.listSets ?? [],
            this.draftListSetName,
            this.listSetCallbacks,
          )}
        </wa-tab-panel>
      </wa-tab-group>
    `;
  }

  public override render(): HTMLTemplateResult {
    return html`
      <div class="settings-view">
        ${this.renderHeader()}
        <div class="settings-view__body">${this.renderTabGroup()}</div>
      </div>
      ${this.renderDeleteDialog()}
    `;
  }
}
