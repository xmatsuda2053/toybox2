import type { ReactiveControllerHost } from "lit";
import type { LogsRepository } from "@/repositories/logs.repository";
import type { LogRecord } from "@/db/models/journal.model";
import {
  BaseTaskSubItemController,
  buildMarkdownUpdatePayload,
  resolveMarkdownItemTitle,
} from "./base-reactive.controller";

/**
 * Log関連イベント・状態を管理する Reactive Controller
 *
 * @export
 * @class LogsController
 * @extends {BaseTaskSubItemController<LogRecord, LogsRepository>}
 */
export class LogsController extends BaseTaskSubItemController<
  LogRecord,
  LogsRepository
> {
  /**
   * Creates an instance of LogsController.
   * @param {ReactiveControllerHost} host
   * @param {LogsRepository} repository
   * @param {number} [taskId]
   * @memberof LogsController
   */
  constructor(
    host: ReactiveControllerHost,
    repository: LogsRepository,
    taskId?: number,
  ) {
    super(host, repository, taskId);
  }

  /** 新規Logを作成する */
  public createLog = async (
    data: Omit<LogRecord, "id" | "taskId">,
  ): Promise<number | undefined> => {
    const title = resolveMarkdownItemTitle(
      data.value,
      "(無題のログ)",
      data.title,
    );
    return this.createSubItem({ ...data, title });
  };

  /** Log内容を更新する */
  public updateLog = async (
    id: number,
    data: Partial<Omit<LogRecord, "id" | "taskId">>,
  ): Promise<void> => {
    await this.updateSubItem(
      id,
      buildMarkdownUpdatePayload(data, "(無題のログ)"),
    );
  };

  /** 指定したIDのLogを削除する */
  public deleteLog = this.deleteSubItem;
}
