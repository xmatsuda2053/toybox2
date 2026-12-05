import { LitElement } from "lit";
import { property } from "lit/decorators.js";
import { consume } from "@lit/context";
import {
  labelsContext,
  quickAccessContext,
  taskContext,
  taskListContext,
  taskTableContext,
  issuesContext,
  notesContext,
  logsContext,
  layoutUIContext,
  scratchContext,
  taskTemplateContext,
  autoExportContext,
  taskHistoryContext,
  tagsContext,
  tagSetsContext,
} from "@/contexts/index.js";
import type { LabelsController } from "@/controllers/labels.controller";
import type { QuickAccessController } from "@/controllers/quick-access.controller";
import type { TagsController } from "@/controllers/tags.controller";
import type { TagSetsController } from "@/controllers/tag-sets.controller";
import type { TaskController } from "@/controllers/task.controller";
import type { TaskListController } from "@/controllers/task-list.controller";
import type { TaskTableController } from "@/controllers/task-table.controller";
import type { IssuesController } from "@/controllers/issues.controller";
import type { NotesController } from "@/controllers/notes.controller";
import type { LogsController } from "@/controllers/logs.controller";
import type { LayoutUIController } from "@/controllers/layout-ui.controller";
import type { ScratchController } from "@/controllers/scratch.controller";
import type { TaskTemplateController } from "@/controllers/task-template.controller";
import type { AutoExportController } from "@/controllers/auto-export.controller";
import type { TaskHistoryController } from "@/controllers/task-history.controller";
import { ControllerSubscriber } from "./controller-subscriber.js";

/**
 * Mixin 適用対象のコンストラクタ型定義。
 * ※ TypeScript の Mixin 言語仕様（TS2545: A mixin class must have a constructor with a single rest parameter of type 'any[]'）
 * に準拠するため、引数型には any[] が必須となります。
 */
export type LitElementConstructor<T = SubscriberElement> = new (
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ...args: any[]
) => T;

/**
 * ControllerSubscriber を内包し、コントローラー購読ライフサイクルを一元管理する基底 LitElement クラス。
 *
 * @export
 * @class SubscriberElement
 * @extends {LitElement}
 */
export class SubscriberElement extends LitElement {
  public subscriber: ControllerSubscriber = new ControllerSubscriber(this);
}

/**
 * LabelsController を Lit Context 経由で受信・購読する Mixin。
 * コンポーネントにおける labelsController のプロパティ定義と購読ボイラープレートを集約する。
 *
 * @export
 * @template T
 * @param {T} Base 適用対象の SubscriberElement 派生クラス
 * @return {*}
 */
export function WithLabelsController<T extends LitElementConstructor>(Base: T) {
  class LabelsConsumerClass extends Base {
    private _labelsController?: LabelsController;

    /** ラベル管理コントローラー */
    public get labelsController(): LabelsController | undefined {
      return this._labelsController;
    }

    @consume({ context: labelsContext, subscribe: true })
    @property({ attribute: false })
    public set labelsController(controller: LabelsController | undefined) {
      this._labelsController = this.subscriber.bind(
        "labels",
        this._labelsController,
        controller,
      );
    }
  }
  return LabelsConsumerClass;
}

/**
 * TaskController を Lit Context 経由で受信・購読する Mixin。
 * コンポーネントにおける taskController のプロパティ定義と購読ボイラープレートを集約する。
 *
 * @export
 * @template T
 * @param {T} Base 適用対象の SubscriberElement 派生クラス
 * @return {*}
 */
export function WithTaskController<T extends LitElementConstructor>(Base: T) {
  class TaskConsumerClass extends Base {
    private _taskController?: TaskController;

    /** タスク管理コントローラー */
    public get taskController(): TaskController | undefined {
      return this._taskController;
    }

    @consume({ context: taskContext, subscribe: true })
    @property({ attribute: false })
    public set taskController(controller: TaskController | undefined) {
      this._taskController = this.subscriber.bind(
        "task",
        this._taskController,
        controller,
      );
    }
  }
  return TaskConsumerClass;
}

/**
 * TaskTableController を Lit Context 経由で受信・購読する Mixin。
 */
export function WithTaskTableController<T extends LitElementConstructor>(
  Base: T,
) {
  class TaskTableConsumerClass extends Base {
    private _taskTableController?: TaskTableController;

    /** タスク一覧テーブル管理コントローラー */
    public get taskTableController(): TaskTableController | undefined {
      return this._taskTableController;
    }

    @consume({ context: taskTableContext, subscribe: true })
    @property({ attribute: false })
    public set taskTableController(
      controller: TaskTableController | undefined,
    ) {
      this._taskTableController = this.subscriber.bind(
        "taskTable",
        this._taskTableController,
        controller,
      );
    }
  }
  return TaskTableConsumerClass;
}

/**
 * IssuesController を Lit Context 経由で受信・購読する Mixin。
 * コンポーネントにおける issuesController のプロパティ定義と購読ボイラープレートを集約する。
 *
 * @export
 * @template T
 * @param {T} Base 適用対象の SubscriberElement 派生クラス
 * @return {*}
 */
export function WithIssuesController<T extends LitElementConstructor>(Base: T) {
  class IssuesConsumerClass extends Base {
    private _issuesController?: IssuesController;

    /** 課題（サブタスク）管理コントローラー */
    public get issuesController(): IssuesController | undefined {
      return this._issuesController;
    }

    @consume({ context: issuesContext, subscribe: true })
    @property({ attribute: false })
    public set issuesController(controller: IssuesController | undefined) {
      this._issuesController = this.subscriber.bind(
        "issues",
        this._issuesController,
        controller,
      );
    }
  }
  return IssuesConsumerClass;
}

/**
 * NotesController を Lit Context 経由で受信・購読する Mixin。
 * コンポーネントにおける notesController のプロパティ定義と購読ボイラープレートを集約する。
 *
 * @export
 * @template T
 * @param {T} Base 適用対象の SubscriberElement 派生クラス
 * @return {*}
 */
export function WithNotesController<T extends LitElementConstructor>(Base: T) {
  class NotesConsumerClass extends Base {
    private _notesController?: NotesController;

    /** メモ管理コントローラー */
    public get notesController(): NotesController | undefined {
      return this._notesController;
    }

    @consume({ context: notesContext, subscribe: true })
    @property({ attribute: false })
    public set notesController(controller: NotesController | undefined) {
      this._notesController = this.subscriber.bind(
        "notes",
        this._notesController,
        controller,
      );
    }
  }
  return NotesConsumerClass;
}

/**
 * LogsController を Lit Context 経由で受信・購読する Mixin。
 * コンポーネントにおける logsController のプロパティ定義と購読ボイラープレートを集約する。
 *
 * @export
 * @template T
 * @param {T} Base 適用対象の SubscriberElement 派生クラス
 * @return {*}
 */
export function WithLogsController<T extends LitElementConstructor>(Base: T) {
  class LogsConsumerClass extends Base {
    private _logsController?: LogsController;

    /** 作業ログ管理コントローラー */
    public get logsController(): LogsController | undefined {
      return this._logsController;
    }

    @consume({ context: logsContext, subscribe: true })
    @property({ attribute: false })
    public set logsController(controller: LogsController | undefined) {
      this._logsController = this.subscriber.bind(
        "logs",
        this._logsController,
        controller,
      );
    }
  }
  return LogsConsumerClass;
}

/**
 * LayoutUIController を Lit Context 経由で受信・購読する Mixin。
 * コンポーネントにおける layoutUIController のプロパティ定義と購読ボイラープレートを集約する。
 *
 * @export
 * @template T
 * @param {T} Base 適用対象の SubscriberElement 派生クラス
 * @return {*}
 */
export function WithLayoutUIController<T extends LitElementConstructor>(
  Base: T,
) {
  class LayoutUIConsumerClass extends Base {
    private _layoutUIController?: LayoutUIController;

    /** レイアウト管理コントローラー */
    public get layoutUIController(): LayoutUIController | undefined {
      return this._layoutUIController;
    }

    @consume({ context: layoutUIContext, subscribe: true })
    @property({ attribute: false })
    public set layoutUIController(controller: LayoutUIController | undefined) {
      this._layoutUIController = this.subscriber.bind(
        "layoutUI",
        this._layoutUIController,
        controller,
      );
    }
  }
  return LayoutUIConsumerClass;
}

/**
 * ScratchController を Lit Context 経由で受信・購読する Mixin。
 * コンポーネントにおける scratchController のプロパティ定義と購読ボイラープレートを集約する。
 *
 * @export
 * @template T
 * @param {T} Base 適用対象の SubscriberElement 派生クラス
 * @return {*}
 */
export function WithScratchController<T extends LitElementConstructor>(
  Base: T,
) {
  class ScratchConsumerClass extends Base {
    private _scratchController?: ScratchController;

    /** スクラッチ管理コントローラー */
    public get scratchController(): ScratchController | undefined {
      return this._scratchController;
    }

    @consume({ context: scratchContext, subscribe: true })
    @property({ attribute: false })
    public set scratchController(controller: ScratchController | undefined) {
      this._scratchController = this.subscriber.bind(
        "scratch",
        this._scratchController,
        controller,
      );
    }
  }
  return ScratchConsumerClass;
}

/**
 * TaskListController を Lit Context 経由で受信・購読する Mixin。
 * コンポーネントにおける taskListController のプロパティ定義と購読ボイラープレートを集約する。
 *
 * @export
 * @template T
 * @param {T} Base 適用対象の SubscriberElement 派生クラス
 * @return {*}
 */
export function WithTaskListController<T extends LitElementConstructor>(
  Base: T,
) {
  class TaskListConsumerClass extends Base {
    private _taskListController?: TaskListController;

    /** タスク一覧管理コントローラー */
    public get taskListController(): TaskListController | undefined {
      return this._taskListController;
    }

    @consume({ context: taskListContext, subscribe: true })
    @property({ attribute: false })
    public set taskListController(controller: TaskListController | undefined) {
      this._taskListController = this.subscriber.bind(
        "taskList",
        this._taskListController,
        controller,
      );
    }
  }
  return TaskListConsumerClass;
}

/**
 * TaskTemplateController を Lit Context 経由で受信・購読する Mixin。
 * コンポーネントにおける taskTemplateController のプロパティ定義と購読ボイラープレートを集約する。
 *
 * @export
 * @template T
 * @param {T} Base 適用対象の SubscriberElement 派生クラス
 * @return {*}
 */
export function WithTaskTemplateController<T extends LitElementConstructor>(
  Base: T,
) {
  class TaskTemplateConsumerClass extends Base {
    private _taskTemplateController?: TaskTemplateController;

    /** タスクテンプレート管理コントローラー */
    public get taskTemplateController(): TaskTemplateController | undefined {
      return this._taskTemplateController;
    }

    @consume({ context: taskTemplateContext, subscribe: true })
    @property({ attribute: false })
    public set taskTemplateController(
      controller: TaskTemplateController | undefined,
    ) {
      this._taskTemplateController = this.subscriber.bind(
        "taskTemplate",
        this._taskTemplateController,
        controller,
      );
    }
  }
  return TaskTemplateConsumerClass;
}

/**
 * AutoExportController を Lit Context 経由で受信・購読する Mixin。
 * コンポーネントにおける autoExportController のプロパティ定義と購読ボイラープレートを集約する。
 *
 * @export
 * @template T
 * @param {T} Base 適用対象の SubscriberElement 派生クラス
 * @return {*}
 */
export function WithAutoExportController<T extends LitElementConstructor>(
  Base: T,
) {
  class AutoExportConsumerClass extends Base {
    private _autoExportController?: AutoExportController;

    /** 自動エクスポート管理コントローラー */
    public get autoExportController(): AutoExportController | undefined {
      return this._autoExportController;
    }

    @consume({ context: autoExportContext, subscribe: true })
    @property({ attribute: false })
    public set autoExportController(
      controller: AutoExportController | undefined,
    ) {
      this._autoExportController = this.subscriber.bind(
        "autoExport",
        this._autoExportController,
        controller,
      );
    }
  }
  return AutoExportConsumerClass;
}

/**
 * TaskHistoryController を Lit Context 経由で受信・購読する Mixin。
 * コンポーネントにおける taskHistoryController のプロパティ定義と購読ボイラープレートを集約する。
 *
 * @export
 * @template T
 * @param {T} Base 適用対象の SubscriberElement 派生クラス
 * @return {*}
 */
export function WithTaskHistoryController<T extends LitElementConstructor>(
  Base: T,
) {
  class TaskHistoryConsumerClass extends Base {
    private _taskHistoryController?: TaskHistoryController;

    /** タスク閲覧履歴管理コントローラー */
    public get taskHistoryController(): TaskHistoryController | undefined {
      return this._taskHistoryController;
    }

    @consume({ context: taskHistoryContext, subscribe: true })
    @property({ attribute: false })
    public set taskHistoryController(
      controller: TaskHistoryController | undefined,
    ) {
      this._taskHistoryController = this.subscriber.bind(
        "taskHistory",
        this._taskHistoryController,
        controller,
      );
    }
  }
  return TaskHistoryConsumerClass;
}

/**
 * TagsController を Lit Context 経由で受信・購読する Mixin。
 * コンポーネントにおける tagsController のプロパティ定義と購読ボイラープレートを集約する。
 *
 * @export
 * @template T
 * @param {T} Base 適用対象の SubscriberElement 派生クラス
 * @return {*}
 */
export function WithTagsController<T extends LitElementConstructor>(Base: T) {
  class TagsConsumerClass extends Base {
    private _tagsController?: TagsController;

    /** タグ管理コントローラー */
    public get tagsController(): TagsController | undefined {
      return this._tagsController;
    }

    @consume({ context: tagsContext, subscribe: true })
    @property({ attribute: false })
    public set tagsController(controller: TagsController | undefined) {
      this._tagsController = this.subscriber.bind(
        "tags",
        this._tagsController,
        controller,
      );
    }
  }
  return TagsConsumerClass;
}

/**
 * TagSetsController を Lit Context 経由で受信・購読する Mixin。
 */
export function WithTagSetsController<T extends LitElementConstructor>(
  Base: T,
) {
  class TagSetsConsumerClass extends Base {
    private _tagSetsController?: TagSetsController;

    /** タグセット管理コントローラー */
    public get tagSetsController(): TagSetsController | undefined {
      return this._tagSetsController;
    }

    @consume({ context: tagSetsContext, subscribe: true })
    @property({ attribute: false })
    public set tagSetsController(controller: TagSetsController | undefined) {
      this._tagSetsController = this.subscriber.bind(
        "tagSets",
        this._tagSetsController,
        controller,
      );
    }
  }
  return TagSetsConsumerClass;
}

/**
 * QuickAccessController を Lit Context 経由で受信・購読する Mixin。
 */
export function WithQuickAccessController<T extends LitElementConstructor>(
  Base: T,
) {
  class QuickAccessConsumerClass extends Base {
    private _quickAccessController?: QuickAccessController;

    /** クイックアクセスフィルター管理コントローラー */
    public get quickAccessController(): QuickAccessController | undefined {
      return this._quickAccessController;
    }

    @consume({ context: quickAccessContext, subscribe: true })
    @property({ attribute: false })
    public set quickAccessController(
      controller: QuickAccessController | undefined,
    ) {
      this._quickAccessController = this.subscriber.bind(
        "quickAccess",
        this._quickAccessController,
        controller,
      );
    }
  }
  return QuickAccessConsumerClass;
}
