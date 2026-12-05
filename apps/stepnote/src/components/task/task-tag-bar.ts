import {
  html,
  unsafeCSS,
  type HTMLTemplateResult,
  type PropertyValues,
} from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { dispatchCustomEvent } from "@shared/utils";
import "@shared/components";
import { DEFAULT_TAG_VARIANT } from "@/constants/tag.constants.js";
import type { TagRecord, TagVariant } from "@/db/models/tag.model.js";
import {
  SubscriberElement,
  WithTagsController,
  WithTagSetsController,
  WithTaskController,
} from "@/utils/controller-consumers.mixin.js";
import {
  mergeTagIds,
  normalizeTagIds,
  normalizeTagName,
} from "@/utils/tag.utils.js";
import {
  canCreateNewTag,
  computeVisibleTagCount,
  filterTagsByKeyword,
} from "./task-tag-bar.utils.js";
import {
  renderAddSearchInput,
  renderCreateTagSection,
  renderTagBarAddControl,
  renderTagBarMeasureLayer,
  renderTagBarOverflowControl,
  renderTagChecklist,
  renderTagChip,
  renderTagSetSection,
} from "./task-tag-bar.templates.js";
import styles from "./task-tag-bar.scss?inline";

const ADD_BTN_RESERVED_WIDTH = 40;
const OVERFLOW_BTN_WIDTH = 38;
const TAG_LIST_GAP = 4;

/**
 * タスクペインヘッダー用タグ管理バー (TaskTagBar)
 *
 * タスクへ付与されたタグのチップ表示、横幅超過時の +N 省略＆ポップオーバー展開、
 * タグの付け外しおよび新規タグの作成＋即時付与を提供する。
 */
@customElement("task-tag-bar")
export class TaskTagBar extends WithTagSetsController(
  WithTagsController(WithTaskController(SubscriberElement)),
) {
  public static override styles = unsafeCSS(styles);

  /** 表示可能なタグ件数（undefined 時は自動計測または全件表示） */
  @property({ type: Number })
  public visibleTagCount?: number;

  /** 外部タスク指定時の対象タスクID（一覧テーブル等の汎用利用向け） */
  @property({ type: Number })
  public targetTaskId?: number;

  /** 外部タスク指定時のタグID配列 */
  @property({ type: Array })
  public targetTagIds?: readonly number[];

  /** 一覧テーブル等のセル向けコンパクト左寄せモード */
  @property({ type: Boolean, reflect: true })
  public compact: boolean = false;

  /** ポップオーバー内検索／新規作成キーワード */
  @state()
  public searchKeyword: string = "";

  /** 新規作成タグの色バリアント */
  @state()
  public newTagVariant: TagVariant = DEFAULT_TAG_VARIANT;

  /** 新規作成タグの説明文 */
  @state()
  public newTagDescription: string = "";

  /** 選択中のタグセットID（文字列、未選択時は空文字） */
  @state()
  public selectedTagSetId: string = "";

  @state()
  private measuredVisibleCount?: number;

  private resizeObserver?: ResizeObserver;

  override connectedCallback(): void {
    super.connectedCallback();
    if (typeof ResizeObserver !== "undefined") {
      this.resizeObserver = new ResizeObserver(() => {
        this.recalculateVisibleCount();
      });
      this.resizeObserver.observe(this);
    }
  }

  override disconnectedCallback(): void {
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    super.disconnectedCallback();
  }

  override updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);
    if (this.visibleTagCount === undefined) {
      this.recalculateVisibleCount();
    }
  }

  private get effectiveTagIds(): readonly number[] {
    if (this.targetTaskId !== undefined) {
      return this.targetTagIds ?? [];
    }
    return this.taskController?.state?.tagIds ?? [];
  }

  /**
   * 現在選択中タスクに付与されたタグ一覧を取得する
   */
  public get assignedTags(): TagRecord[] {
    const tagIds = this.effectiveTagIds;
    if (!this.tagsController || !Array.isArray(tagIds) || tagIds.length === 0) {
      return [];
    }
    return this.tagsController.getTagsByIds(tagIds);
  }

  /**
   * コンテナ幅と隠し計測領域の各タグ幅から表示可能件数を再計算する
   */
  public recalculateVisibleCount = (): void => {
    if (this.visibleTagCount !== undefined || !this.renderRoot) {
      return;
    }
    const container =
      this.renderRoot.querySelector<HTMLElement>(".task-tag-bar");
    const measureItems = this.renderRoot.querySelectorAll<HTMLElement>(
      ".task-tag-bar__measure-item",
    );
    if (!container || container.clientWidth <= 0) {
      return;
    }
    const widths = Array.from(measureItems).map((el) => el.offsetWidth);
    const maxListWidth = Math.max(
      0,
      container.clientWidth - ADD_BTN_RESERVED_WIDTH,
    );
    const nextCount = computeVisibleTagCount(
      widths,
      maxListWidth,
      TAG_LIST_GAP,
      OVERFLOW_BTN_WIDTH,
    );
    if (this.measuredVisibleCount !== nextCount) {
      this.measuredVisibleCount = nextCount;
    }
  };

  private emitExternalTagIds(nextIds: readonly number[]): void {
    if (this.targetTaskId === undefined) return;
    dispatchCustomEvent(this, "task-tag-ids-change", {
      detail: { taskId: this.targetTaskId, tagIds: normalizeTagIds(nextIds) },
    });
  }

  private async applyAddTag(tagId: number): Promise<void> {
    if (this.targetTaskId !== undefined) {
      const currentIds = normalizeTagIds(this.effectiveTagIds);
      if (!currentIds.includes(tagId)) {
        this.emitExternalTagIds([...currentIds, tagId]);
      }
      return;
    }
    await this.taskController?.addTag(tagId);
  }

  private async applyAddTags(tagIds: readonly number[]): Promise<void> {
    if (this.targetTaskId !== undefined) {
      const currentIds = normalizeTagIds(this.effectiveTagIds);
      const merged = mergeTagIds(currentIds, tagIds);
      if (merged.length !== currentIds.length) {
        this.emitExternalTagIds(merged);
      }
      return;
    }
    await this.taskController?.addTags(tagIds);
  }

  /**
   * タスクからタグを削除するハンドラー
   */
  public handleRemoveTag = async (tagId?: number): Promise<void> => {
    if (tagId === undefined) return;
    if (this.targetTaskId !== undefined) {
      const currentIds = normalizeTagIds(this.effectiveTagIds);
      if (currentIds.includes(tagId)) {
        this.emitExternalTagIds(currentIds.filter((id) => id !== tagId));
      }
      return;
    }
    if (!this.taskController) return;
    await this.taskController.removeTag(tagId);
  };

  /**
   * チェックボックス／項目操作でタグの付与・解除をトグルするハンドラー
   */
  public handleToggleTag = async (tagId?: number): Promise<void> => {
    if (tagId === undefined) return;
    if (this.targetTaskId === undefined && !this.taskController) return;

    const currentIds = this.effectiveTagIds;
    if (currentIds.includes(tagId)) {
      await this.handleRemoveTag(tagId);
    } else {
      await this.applyAddTag(tagId);
    }
  };

  /**
   * 新規タグを作成して現在のタスクへ即座に付与するハンドラー
   */
  public handleCreateAndAttachTag = async (): Promise<void> => {
    const normalizedName = normalizeTagName(this.searchKeyword);
    const allTags = this.tagsController?.state ?? [];
    if (!this.tagsController || !canCreateNewTag(allTags, normalizedName)) {
      return;
    }

    const newTagId = await this.tagsController.createTag({
      name: normalizedName,
      variant: this.newTagVariant,
      description: this.newTagDescription.trim(),
    });
    await this.applyAddTag(newTagId);
    this.resetCreateForm();
  };

  /** タグ追加ポップオーバーを閉じる */
  private closeAddPopover(): void {
    const popover = this.renderRoot?.querySelector<
      HTMLElement & { open?: boolean; hide?: () => Promise<void> | void }
    >(".task-tag-bar__add-popover");
    if (!popover) return;
    if (typeof popover.hide === "function") {
      void popover.hide();
    } else {
      popover.open = false;
    }
  }

  /** 選択されたタグセット内の全タグを現在のタスクへマージ付与する */
  public handleApplyTagSet = async (): Promise<void> => {
    const setId = Number(this.selectedTagSetId);
    if (
      !this.selectedTagSetId ||
      !Number.isFinite(setId) ||
      !this.tagSetsController ||
      (this.targetTaskId === undefined && !this.taskController)
    ) {
      return;
    }
    const tagSet = this.tagSetsController.getTagSetById(setId);
    if (!tagSet) return;
    const tagIdsToApply = [...tagSet.tagIds];
    this.selectedTagSetId = "";
    this.closeAddPopover();
    await this.applyAddTags(tagIdsToApply);
  };

  /** ポップオーバー内の入力状態をリセットする */
  public resetCreateForm = (): void => {
    this.searchKeyword = "";
    this.newTagVariant = DEFAULT_TAG_VARIANT;
    this.newTagDescription = "";
    this.selectedTagSetId = "";
  };

  /** タグ追加ポップオーバー自身の閉鎖完了時のみ入力状態をリセットする */
  public handleAddPopoverAfterHide = (e: Event): void => {
    if (e.target === e.currentTarget) {
      this.resetCreateForm();
    }
  };

  /** 子要素の開閉系カスタムイベントの親ポップオーバー伝播を抑止する */
  private stopChildPopupEvent = (e: Event): void => {
    e.stopPropagation();
  };

  /** 表示対象と省略対象のタグ数を算出する */
  private resolveDisplaySlice(tags: readonly TagRecord[]): {
    visibleTags: readonly TagRecord[];
    hiddenCount: number;
  } {
    const limit = this.visibleTagCount ?? this.measuredVisibleCount;
    if (limit === undefined || limit >= tags.length) {
      return { visibleTags: tags, hiddenCount: 0 };
    }
    const clamped = Math.max(0, limit);
    return {
      visibleTags: tags.slice(0, clamped),
      hiddenCount: tags.length - clamped,
    };
  }

  private renderAddControl(): HTMLTemplateResult {
    const allTags = this.tagsController?.state ?? [];
    const assignedIdSet = new Set(this.effectiveTagIds);
    const filteredTags = filterTagsByKeyword(allTags, this.searchKeyword);

    return renderTagBarAddControl({
      onAfterHide: this.handleAddPopoverAfterHide,
      tagSetSectionContent: renderTagSetSection({
        tagSets: this.tagSetsController?.state ?? [],
        selectedTagSetId: this.selectedTagSetId,
        onStopPopupEvent: this.stopChildPopupEvent,
        onSelectTagSet: (id) => {
          this.selectedTagSetId = id;
        },
        onApplyTagSet: this.handleApplyTagSet,
      }),
      searchInputContent: renderAddSearchInput(
        this.searchKeyword,
        (keyword) => {
          this.searchKeyword = keyword;
        },
        this.handleCreateAndAttachTag,
      ),
      checklistContent: renderTagChecklist(
        filteredTags,
        assignedIdSet,
        this.handleToggleTag,
      ),
      createSectionContent: renderCreateTagSection({
        allTags,
        searchKeyword: this.searchKeyword,
        newTagDescription: this.newTagDescription,
        newTagVariant: this.newTagVariant,
        onStopPopupEvent: this.stopChildPopupEvent,
        onDescriptionInput: (value) => {
          this.newTagDescription = value;
        },
        onVariantChange: (variant) => {
          this.newTagVariant = variant;
        },
        onCreateAndAttach: this.handleCreateAndAttachTag,
      }),
    });
  }

  override render(): HTMLTemplateResult {
    const assigned = this.assignedTags;
    const { visibleTags, hiddenCount } = this.resolveDisplaySlice(assigned);

    return html`
      <div class="task-tag-bar">
        ${renderTagBarMeasureLayer(assigned, this.visibleTagCount !== undefined)}
        ${this.renderAddControl()}
        <div class="task-tag-bar__list">
          ${visibleTags.map((tag) => renderTagChip(tag, this.handleRemoveTag))}
        </div>
        ${renderTagBarOverflowControl(
          assigned,
          hiddenCount,
          this.handleRemoveTag,
        )}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "task-tag-bar": TaskTagBar;
  }
}
