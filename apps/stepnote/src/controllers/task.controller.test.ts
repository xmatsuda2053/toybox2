import { describe, it, expect, vi, beforeEach } from "vitest";
import type { ReactiveControllerHost } from "lit";
import { TaskController, hasTaskChanges } from "./task.controller.js";
import type { TaskRecord, IssueRecord } from "@/db/models/task.model";
import type { TaskRepository } from "@/repositories/task.repository.js";
import type { IssuesRepository } from "@/repositories/issues.repository.js";
import type { LogsRepository } from "@/repositories/logs.repository.js";
import { SystemLogService } from "@/services/system-log.service.js";
import type { CreateTaskInput } from "@/types";

/**
 * TaskRepository の Mock
 * TaskController で使用するメソッドのみを定義
 */
class FakeTaskRepository {
  public data: TaskRecord[];

  constructor(data: TaskRecord[] = []) {
    this.data = data.map((item) => ({ ...item }));
  }

  async getById(id: number): Promise<TaskRecord | undefined> {
    const item = this.data.find((t) => t.id === id);
    return item ? { ...item } : undefined;
  }

  async getSelected(): Promise<TaskRecord | undefined> {
    const item = this.data.find((t) => t.selected === true);
    return item ? { ...item } : undefined;
  }

  async add(task: Omit<TaskRecord, "id">): Promise<number> {
    const id = this.data.length + 1;
    this.data.push({ id, ...task });
    return id;
  }

  async update(
    id: number,
    partial: Partial<Omit<TaskRecord, "id">>,
  ): Promise<void> {
    const index = this.data.findIndex((item) => item.id === id);
    if (index !== -1) {
      this.data[index] = { ...this.data[index], ...partial };
    }
  }

  async delete(id: number): Promise<void> {
    const index = this.data.findIndex((item) => item.id === id);
    if (index !== -1) {
      this.data.splice(index, 1);
    }
  }
}

/**
 * IssuesRepository の Mock
 */
class FakeIssuesRepository {
  public data: IssueRecord[];

  constructor(data: IssueRecord[] = []) {
    this.data = data.map((item) => ({ ...item }));
  }

  async getByTaskId(taskId: number): Promise<IssueRecord[]> {
    return this.data
      .filter((item) => item.taskId === taskId)
      .map((item) => ({ ...item }));
  }

  async bulkAdd(items: Array<Omit<IssueRecord, "id">>): Promise<number[]> {
    return items.map((item, idx) => {
      const id = this.data.length + idx + 1;
      this.data.push({ ...item, id });
      return id;
    });
  }
}

/**
 * モックホスト作成
 */
const createMockHost = () => {
  const requestUpdateMock = vi.fn();
  const host: ReactiveControllerHost = {
    addController: vi.fn(),
    removeController: vi.fn(),
    requestUpdate: requestUpdateMock,
    updateComplete: Promise.resolve(true),
  };
  return { host, requestUpdateMock };
};

/**
 * 【TaskController 仕様（単一タスク管理）】
 *
 * 1. 初期化・データ取得 (Initial State & Load)
 *    - [x] 1-1. taskId 指定時、初期化時に Repository から対象タスクを取得して state に保持し、host.requestUpdate() が呼ばれること
 *    - [x] 1-2. taskId 未指定時、state は undefined となり、requestUpdate() が呼ばれること
 *    - [x] 1-3. 存在しない taskId が指定された場合、state および taskId は undefined となること
 *    - [x] 1-4. hasTask ゲッターは、タスクが存在する場合に true、存在しない場合に false を返すこと
 *    - [x] 1-5. taskId 未指定で Repository 内に選択中（selected: true）のタスクが存在する場合、初期化時に自動取得されて state に保持され、taskId が設定されること
 *
 * 2. タスクID変更・リフレッシュ (Change Target Task & Refresh)
 *    - [x] 2-1. setTaskId(id) で別のタスクIDを指定した際、対象タスクが再取得されて state が更新され、requestUpdate() が呼ばれること
 *    - [x] 2-2. setTaskId(undefined) を実行した際、state および taskId が undefined にリセットされ、requestUpdate() が呼ばれること
 *    - [x] 2-3. setTaskId で存在しない taskId を指定した際、state および taskId が undefined となり、requestUpdate() が呼ばれること
 *    - [x] 2-4. refresh 実行時に Repository から最新データを再取得して state が更新され、requestUpdate() が呼ばれること
 *
 * 3. タスク新規作成 (Task Creation)
 *    - [x] 3-1. createTask 実行時に新規タスクが作成され、自身の state に反映され taskId が更新されて requestUpdate() が呼ばれること
 *    - [x] 3-2. ダイアログからの最小限入力（name, dueDate 等）で作成した際、未入力項目に安全なデフォルト値（statusCode: 0, bookmark: false, contacts: [] 等）が補完されて登録されること
 *    - [x] 3-3. 新規作成後に採番された ID が返ること
 *
 * 4. タスク更新 (Task Update)
 *    - [x] 4-1. updateTask 実行時に対象タスクが更新され、state が最新化されて requestUpdate() が呼ばれること
 *    - [x] 4-2. updateSummary を実行した際、サマリー項目のみが部分更新されること
 *    - [x] 4-3. updateProperty を実行した際、プロパティ項目のみが部分更新されること
 *    - [x] 4-4. updateStatus を実行した際、statusCode のみが更新されて requestUpdate() が呼ばれること
 *    - [x] 4-4-2. updateStatus で現在と同じステータスコードが指定された場合、更新処理を行わず早期リターンすること
 *    - [x] 4-5. taskId が undefined の状態で更新メソッドを呼んでもエラーにならず何もしないこと
 *    - [x] 4-6. updateTask 実行時に updatedAt が自動的に設定されること
 *    - [x] 4-7. updateTask で現在保持している state と同一の値が指定された場合、更新処理（repository.update）を行わず早期リターンすること
 *
 * 5. タスク削除 (Task Deletion)
 *    - [x] 5-1. deleteTask 実行時に Repository から対象タスクが削除され、state および taskId が undefined にクリアされて requestUpdate() が呼ばれること
 *    - [x] 5-2. taskId が undefined の状態で deleteTask を呼んでもエラーにならず何もしないこと
 *
 * 6. 状態購読（subscribe）の検証
 *    - [x] 6-1. subscribe で登録したリスナーが状態更新時に呼び出され、解除関数で購読解除できること
 *
 * 7. 未完了 Issue に基づくタスク完了制御 (Task Completion Control by Issues)
 *    - [ ] 7-1. issuesRepository 未指定時、canCompleteTask は true を返し、updateStatus(9) は通常通り完了に更新できること
 *    - [ ] 7-2. 未完了の Issue（statusCode !== 9）が存在する場合、canCompleteTask は false を返し、updateStatus(9) はステータスを更新せず何もしないこと
 *    - [ ] 7-3. すべての Issue が完了（statusCode === 9）または Issue が 0 件の場合、canCompleteTask は true を返し、updateStatus(9) で正常にステータス 9 に更新できること
 *    - [ ] 7-4. 未完了の Issue が存在する場合でも、完了以外のステータス（0 や 5）への更新は許可されること
 *
 * 8. hasTaskChanges 純粋関数の検証
 *    - [x] 8-1. 変更がない場合は false を返すこと
 *    - [x] 8-2. プリミティブ値、Date、連絡先リストの変更を正しく検知して true を返すこと
 */
describe("TaskController (Single Task TDD)", () => {
  let fakeRepository: FakeTaskRepository;
  let mockHost: ReturnType<typeof createMockHost>;
  let controller: TaskController;

  const testTasks: TaskRecord[] = [
    {
      id: 1,
      name: "タスク1",
      statusCode: 0,
      dueDate: new Date("2026-04-01"),
      contacts: [],
      description: "詳細1",
      fiscalYear: 2026,
      labelId: 1,
      bookmark: false,
      selected: false,
    },
    {
      id: 2,
      name: "タスク2",
      statusCode: 5,
      dueDate: new Date("2026-04-15"),
      contacts: [],
      description: "詳細2",
      fiscalYear: 2026,
      labelId: 2,
      bookmark: true,
      selected: false,
    },
  ];

  describe("1. 初期化・データ取得 (Initial State & Load)", () => {
    beforeEach(() => {
      mockHost = createMockHost();
      fakeRepository = new FakeTaskRepository(testTasks);
    });

    it("1-1. taskId 指定時、初期化時に Repository から対象タスクを取得して state に保持し、host.requestUpdate() が呼ばれること", async () => {
      controller = new TaskController(mockHost.host, fakeRepository as any, 1);
      await controller.initialized;

      expect(controller.state).toEqual(testTasks[0]);
      expect(controller.taskId).toBe(1);
      expect(mockHost.requestUpdateMock).toHaveBeenCalled();
    });

    it("1-2. taskId 未指定時、state は undefined となり、requestUpdate() が呼ばれること", async () => {
      controller = new TaskController(mockHost.host, fakeRepository as any);
      await controller.initialized;

      expect(controller.state).toBeUndefined();
      expect(controller.taskId).toBeUndefined();
      expect(mockHost.requestUpdateMock).toHaveBeenCalled();
    });

    it("1-3. 存在しない taskId が指定された場合、state および taskId は undefined となること", async () => {
      controller = new TaskController(
        mockHost.host,
        fakeRepository as any,
        999,
      );
      await controller.initialized;

      expect(controller.state).toBeUndefined();
      expect(controller.taskId).toBeUndefined();
    });

    it("1-4. hasTask ゲッターは、タスクが存在する場合に true、存在しない場合に false を返すこと", async () => {
      controller = new TaskController(mockHost.host, fakeRepository as any, 1);
      await controller.initialized;
      expect(controller.hasTask).toBe(true);

      const emptyController = new TaskController(
        mockHost.host,
        fakeRepository as any,
      );
      await emptyController.initialized;
      expect(emptyController.hasTask).toBe(false);
    });

    it("1-5. taskId 未指定で Repository 内に選択中（selected: true）のタスクが存在する場合、初期化時に自動取得されて state に保持され、taskId が設定されること", async () => {
      const repoWithSelected = new FakeTaskRepository([
        { ...testTasks[0], selected: false },
        { ...testTasks[1], selected: true },
      ]);
      controller = new TaskController(
        mockHost.host,
        repoWithSelected as unknown as TaskRepository,
      );
      await controller.initialized;

      expect(controller.state).toEqual({ ...testTasks[1], selected: true });
      expect(controller.taskId).toBe(2);
      expect(mockHost.requestUpdateMock).toHaveBeenCalled();
    });
  });

  describe("2. タスクID変更・リフレッシュ (Change Target Task & Refresh)", () => {
    beforeEach(async () => {
      mockHost = createMockHost();
      fakeRepository = new FakeTaskRepository(testTasks);
      controller = new TaskController(mockHost.host, fakeRepository as any, 1);
      await controller.initialized;
      mockHost.requestUpdateMock.mockClear();
    });

    it("2-1. setTaskId(id) で別のタスクIDを指定した際、対象タスクが再取得されて state が更新され、requestUpdate() が呼ばれること", async () => {
      await controller.setTaskId(2);

      expect(controller.taskId).toBe(2);
      expect(controller.state).toEqual(testTasks[1]);
      expect(mockHost.requestUpdateMock).toHaveBeenCalled();
    });

    it("2-2. setTaskId(undefined) を実行した際、state および taskId が undefined にリセットされ、requestUpdate() が呼ばれること", async () => {
      await controller.setTaskId(undefined);

      expect(controller.taskId).toBeUndefined();
      expect(controller.state).toBeUndefined();
      expect(mockHost.requestUpdateMock).toHaveBeenCalled();
    });

    it("2-3. setTaskId で存在しない taskId を指定した際、state および taskId が undefined となり、requestUpdate() が呼ばれること", async () => {
      await controller.setTaskId(999);

      expect(controller.taskId).toBeUndefined();
      expect(controller.state).toBeUndefined();
      expect(mockHost.requestUpdateMock).toHaveBeenCalled();
    });

    it("2-4. refresh 実行時に Repository から最新データを再取得して state が更新され、requestUpdate() が呼ばれること", async () => {
      await fakeRepository.update(1, { name: "DB直接更新タスク" });

      await controller.refresh();

      expect(controller.state?.name).toBe("DB直接更新タスク");
      expect(mockHost.requestUpdateMock).toHaveBeenCalled();
    });
  });

  describe("3. タスク新規作成 (Task Creation)", () => {
    beforeEach(async () => {
      mockHost = createMockHost();
      fakeRepository = new FakeTaskRepository(testTasks);
      controller = new TaskController(mockHost.host, fakeRepository as any);
      await controller.initialized;
      mockHost.requestUpdateMock.mockClear();
    });

    it("3-1. createTask 実行時に新規タスクが作成され、自身の state に反映され taskId が更新されて requestUpdate() が呼ばれること", async () => {
      const input: CreateTaskInput = {
        name: "新規タスク",
        dueDate: new Date("2026-05-01"),
        fiscalYear: 2026,
        labelId: 3,
        description: "タスクの説明",
      };

      const newId = await controller.createTask(input);

      expect(controller.taskId).toBe(newId);
      expect(controller.state?.id).toBe(newId);
      expect(controller.state?.name).toBe("新規タスク");
      expect(mockHost.requestUpdateMock).toHaveBeenCalled();
    });

    it("3-2. ダイアログからの最小限入力（name, dueDate 等）で作成した際、未入力項目に安全なデフォルト値（statusCode: 0, bookmark: false, contacts: [] 等）が補完されて登録されること", async () => {
      const minimalInput: CreateTaskInput = {
        name: "最小入力タスク",
        dueDate: new Date("2026-06-01"),
        fiscalYear: 2026,
        labelId: 1,
      };

      const newId = await controller.createTask(minimalInput);

      expect(controller.state).toBeDefined();
      expect(controller.state?.id).toBe(newId);
      expect(controller.state?.name).toBe("最小入力タスク");
      expect(controller.state?.dueDate).toEqual(new Date("2026-06-01"));
      expect(controller.state?.fiscalYear).toBe(2026);
      expect(controller.state?.labelId).toBe(1);
      expect(controller.state?.statusCode).toBe(0);
      expect(controller.state?.bookmark).toBe(false);
      expect(controller.state?.contacts).toEqual([]);
      expect(controller.state?.description).toBe("");
    });

    it("3-3. 新規作成後に採番された ID が返ること", async () => {
      const input: CreateTaskInput = {
        name: "採番確認タスク",
        dueDate: new Date("2026-05-01"),
        fiscalYear: 2026,
        labelId: 1,
      };

      const newId = await controller.createTask(input);

      expect(typeof newId).toBe("number");
      expect(newId).toBeGreaterThan(0);
    });

    it("3-4. selectCreatedTask: false 指定時は現在の選択タスクおよび state を切り替えずに新規タスクを登録すること", async () => {
      await controller.setTaskId(1);
      mockHost.requestUpdateMock.mockClear();

      const input: CreateTaskInput = {
        name: "昇格先タスク",
        dueDate: new Date("2026-05-10"),
        fiscalYear: 2026,
        labelId: 1,
        tagIds: [1, 2],
        description: "昇格された概要",
        selected: false,
        promotedFromIssue: { id: 7, title: "元Issue" },
      };

      const newId = await controller.createTask(input, undefined, {
        selectCreatedTask: false,
      });

      expect(newId).toBeGreaterThan(2);
      expect(controller.taskId).toBe(1);
      expect(controller.state?.id).toBe(1);
      const created = await fakeRepository.getById(newId);
      expect(created?.name).toBe("昇格先タスク");
      expect(created?.selected).toBe(false);
    });

    it("3-5. promotedFromIssue を指定して createTask を呼ぶと、作成タスクのシステムログに Issueから昇格した旨と対象Issueジャンプタグが記録されること", async () => {
      const fakeLogsRepository = {
        add: vi.fn().mockResolvedValue(1),
      };
      const realLogSvc = new SystemLogService(
        fakeLogsRepository as unknown as LogsRepository,
      );
      const ctrl = new TaskController(
        mockHost.host,
        fakeRepository as unknown as TaskRepository,
        1,
        undefined,
        realLogSvc,
      );
      await ctrl.initialized;

      const newId = await ctrl.createTask(
        {
          name: "昇格タスク",
          dueDate: new Date("2026-05-10"),
          fiscalYear: 2026,
          labelId: 1,
          promotedFromIssue: { id: 15, title: "昇格元課題" },
        },
        undefined,
        { selectCreatedTask: false },
      );

      expect(fakeLogsRepository.add).toHaveBeenCalledTimes(1);
      const addedLog = fakeLogsRepository.add.mock.calls[0][0];
      expect(addedLog.taskId).toBe(newId);
      expect(addedLog.value).toContain("Issueから昇格");
      expect(addedLog.value).toContain("#[15]{昇格元課題}");
    });
  });

  describe("4. タスク更新 (Task Update)", () => {
    beforeEach(async () => {
      mockHost = createMockHost();
      fakeRepository = new FakeTaskRepository(testTasks);
      controller = new TaskController(mockHost.host, fakeRepository as any, 1);
      await controller.initialized;
      mockHost.requestUpdateMock.mockClear();
    });

    it("4-1. updateTask 実行時に対象タスクが更新され、state が最新化されて requestUpdate() が呼ばれること", async () => {
      await controller.updateTask({
        name: "更新後のタスク名",
        statusCode: 5,
      });

      expect(controller.state?.name).toBe("更新後のタスク名");
      expect(controller.state?.statusCode).toBe(5);
      expect(mockHost.requestUpdateMock).toHaveBeenCalled();
    });

    it("4-2. updateSummary を実行した際、サマリー項目のみが部分更新されること", async () => {
      await controller.updateSummary({
        name: "サマリーのみ更新",
        description: "新しい説明文",
      });

      expect(controller.state?.name).toBe("サマリーのみ更新");
      expect(controller.state?.description).toBe("新しい説明文");
      expect(controller.state?.fiscalYear).toBe(testTasks[0].fiscalYear);
      expect(controller.state?.labelId).toBe(testTasks[0].labelId);
    });

    it("4-3. updateProperty を実行した際、プロパティ項目のみが部分更新されること", async () => {
      await controller.updateProperty({
        bookmark: true,
        labelId: 99,
      });

      expect(controller.state?.bookmark).toBe(true);
      expect(controller.state?.labelId).toBe(99);
      expect(controller.state?.name).toBe(testTasks[0].name);
      expect(mockHost.requestUpdateMock).toHaveBeenCalled();
    });

    it("4-4. updateStatus を実行した際、statusCode のみが更新されて requestUpdate() が呼ばれること", async () => {
      await controller.updateStatus(9);

      expect(controller.state?.statusCode).toBe(9);
      expect(controller.state?.name).toBe(testTasks[0].name);
      expect(mockHost.requestUpdateMock).toHaveBeenCalled();
    });

    it("4-4-2. updateStatus で現在と同じステータスコードが指定された場合、更新処理を行わず早期リターンすること", async () => {
      const updateSpy = vi.spyOn(fakeRepository, "update");
      mockHost.requestUpdateMock.mockClear();

      // 現在のステータスは 0
      expect(controller.state?.statusCode).toBe(0);

      await controller.updateStatus(0);

      expect(updateSpy).not.toHaveBeenCalled();
      expect(mockHost.requestUpdateMock).not.toHaveBeenCalled();
    });

    it("4-5. taskId が undefined の状態で更新メソッドを呼んでもエラーにならず何もしないこと", async () => {
      const emptyController = new TaskController(
        mockHost.host,
        fakeRepository as any,
      );
      await emptyController.initialized;

      await expect(
        emptyController.updateTask({ name: "テスト" }),
      ).resolves.not.toThrow();
      await expect(emptyController.updateStatus(5)).resolves.not.toThrow();
      expect(emptyController.state).toBeUndefined();
    });

    it("4-6. updateTask 実行時に updatedAt が自動的に設定されること", async () => {
      const beforeTime = new Date(Date.now() - 1000);
      await controller.updateTask({ name: "日時更新確認" });

      expect(controller.state?.updatedAt).toBeDefined();
      expect(controller.state?.updatedAt!.getTime()).toBeGreaterThanOrEqual(
        beforeTime.getTime(),
      );
    });

    it("4-7. updateTask で現在保持している state と同一の値が指定された場合、更新処理（repository.update）を行わず早期リターンすること", async () => {
      const updateSpy = vi.spyOn(fakeRepository, "update");
      mockHost.requestUpdateMock.mockClear();

      // 現在のタスク1の内容（name: "タスク1", description: "タスク1の説明"）と同一
      await controller.updateTask({
        name: testTasks[0].name,
        description: testTasks[0].description,
      });

      expect(updateSpy).not.toHaveBeenCalled();
      expect(mockHost.requestUpdateMock).not.toHaveBeenCalled();
    });
  });

  describe("5. タスク削除 (Task Deletion)", () => {
    beforeEach(async () => {
      mockHost = createMockHost();
      fakeRepository = new FakeTaskRepository(testTasks);
      controller = new TaskController(mockHost.host, fakeRepository as any, 1);
      await controller.initialized;
      mockHost.requestUpdateMock.mockClear();
    });

    it("5-1. deleteTask 実行時に Repository から対象タスクが削除され、state および taskId が undefined にクリアされて requestUpdate() が呼ばれること", async () => {
      await controller.deleteTask();

      expect(controller.taskId).toBeUndefined();
      expect(controller.state).toBeUndefined();
      expect(await fakeRepository.getById(1)).toBeUndefined();
      expect(mockHost.requestUpdateMock).toHaveBeenCalled();
    });

    it("5-2. taskId が undefined の状態で deleteTask を呼んでもエラーにならず何もしないこと", async () => {
      const emptyController = new TaskController(
        mockHost.host,
        fakeRepository as any,
      );
      await emptyController.initialized;

      await expect(emptyController.deleteTask()).resolves.not.toThrow();
    });
  });

  describe("6. 状態購読（subscribe）の検証", () => {
    it("6-1. subscribe で登録したリスナーが状態更新時に呼び出され、解除関数で購読解除できること", async () => {
      mockHost = createMockHost();
      fakeRepository = new FakeTaskRepository(testTasks);
      controller = new TaskController(mockHost.host, fakeRepository as any, 1);
      await controller.initialized;

      const listenerMock = vi.fn();
      const unsubscribe = controller.subscribe(listenerMock);
      expect(typeof unsubscribe).toBe("function");

      // 状態更新（updateSummary）でリスナーが発火すること
      await controller.updateSummary({ name: "購読テスト更新" });
      expect(listenerMock).toHaveBeenCalledTimes(1);

      // 解除関数を実行
      unsubscribe();

      // 解除後は状態変更があってもリスナーが発火しないこと
      await controller.updateSummary({ name: "購読解除後更新" });
      expect(listenerMock).toHaveBeenCalledTimes(1);
    });
  });

  describe("7. 未完了 Issue に基づくタスク完了制御 (Task Completion Control by Issues)", () => {
    let fakeIssuesRepository: FakeIssuesRepository;

    beforeEach(async () => {
      mockHost = createMockHost();
      fakeRepository = new FakeTaskRepository(testTasks);
      fakeIssuesRepository = new FakeIssuesRepository([
        {
          id: 1,
          taskId: 1,
          statusCode: 0,
          title: "サブタスク1",
          value: "内容1",
          dueDate: new Date("2026-04-10"),
        },
        {
          id: 2,
          taskId: 1,
          statusCode: 9,
          title: "サブタスク2",
          value: "内容2",
          dueDate: new Date("2026-04-12"),
        },
      ]);
      controller = new TaskController(
        mockHost.host,
        fakeRepository as any,
        1,
        fakeIssuesRepository as any,
      );
      await controller.initialized;
      mockHost.requestUpdateMock.mockClear();
    });

    it("7-1. issuesRepository 未指定時、canCompleteTask は true を返し、updateStatus(9) は通常通り完了に更新できること", async () => {
      const noIssuesController = new TaskController(
        mockHost.host,
        fakeRepository as any,
        1,
      );
      await noIssuesController.initialized;

      const canComplete = await noIssuesController.canCompleteTask();
      expect(canComplete).toBe(true);

      await noIssuesController.updateStatus(9);
      expect(noIssuesController.state?.statusCode).toBe(9);
    });

    it("7-2. 未完了の Issue（statusCode !== 9）が存在する場合、canCompleteTask は false を返し、updateStatus(9) はステータスを更新せず何もしないこと", async () => {
      const canComplete = await controller.canCompleteTask();
      expect(canComplete).toBe(false);

      await controller.updateStatus(9);
      // 未完了Issueがあるため statusCode は 0 のまま維持されること
      expect(controller.state?.statusCode).toBe(0);
      expect(mockHost.requestUpdateMock).not.toHaveBeenCalled();
    });

    it("7-3. すべての Issue が完了（statusCode === 9）または Issue が 0 件の場合、canCompleteTask は true を返し、updateStatus(9) で正常にステータス 9 に更新できること", async () => {
      // 未完了の Issue 1 を完了（9）に更新
      fakeIssuesRepository.data[0].statusCode = 9;

      const canComplete = await controller.canCompleteTask();
      expect(canComplete).toBe(true);

      await controller.updateStatus(9);
      expect(controller.state?.statusCode).toBe(9);
      expect(mockHost.requestUpdateMock).toHaveBeenCalled();
    });

    it("7-4. 未完了の Issue が存在する場合でも、完了以外のステータス（0 や 5）への更新は許可されること", async () => {
      await controller.updateStatus(5);
      expect(controller.state?.statusCode).toBe(5);
      expect(mockHost.requestUpdateMock).toHaveBeenCalled();
    });
  });

  describe("8. システムログ連携仕様", () => {
    let fakeIssuesRepository: FakeIssuesRepository;
    let fakeSystemLogService: {
      logTaskCreated: ReturnType<typeof vi.fn>;
      logTaskStatusChanged: ReturnType<typeof vi.fn>;
      logTaskDueDateChanged: ReturnType<typeof vi.fn>;
      logTaskLabelChanged: ReturnType<typeof vi.fn>;
      logTaskFiscalYearChanged: ReturnType<typeof vi.fn>;
    };

    beforeEach(() => {
      mockHost = createMockHost();
      fakeRepository = new FakeTaskRepository(testTasks);
      fakeIssuesRepository = new FakeIssuesRepository();
      fakeSystemLogService = {
        logTaskCreated: vi.fn().mockResolvedValue(undefined),
        logTaskStatusChanged: vi.fn().mockResolvedValue(undefined),
        logTaskDueDateChanged: vi.fn().mockResolvedValue(undefined),
        logTaskLabelChanged: vi.fn().mockResolvedValue(undefined),
        logTaskFiscalYearChanged: vi.fn().mockResolvedValue(undefined),
      };
      controller = new TaskController(
        mockHost.host,
        fakeRepository as unknown as TaskRepository,
        1,
        fakeIssuesRepository as any,
        fakeSystemLogService as any,
      );
    });

    it("8-1. createTask 実行時に systemLogService.logTaskCreated が呼び出されること", async () => {
      const newId = await controller.createTask({
        name: "新規ログテストタスク",
        dueDate: new Date(2026, 9, 31),
        fiscalYear: 2026,
        labelId: 1,
      });

      expect(fakeSystemLogService.logTaskCreated).toHaveBeenCalledTimes(1);
      expect(fakeSystemLogService.logTaskCreated).toHaveBeenCalledWith(
        newId,
        expect.objectContaining({
          name: "新規ログテストタスク",
          fiscalYear: 2026,
        }),
      );
    });

    it("8-1b. createTask に templateName を指定した場合、systemLogService.logTaskCreated に templateName が渡されること", async () => {
      const newId = await controller.createTask({
        name: "テンプレートタスク",
        dueDate: new Date(2026, 9, 31),
        fiscalYear: 2026,
        labelId: 1,
        templateName: "定例テンプレート",
      });

      expect(fakeSystemLogService.logTaskCreated).toHaveBeenCalledWith(
        newId,
        expect.objectContaining({
          name: "テンプレートタスク",
          templateName: "定例テンプレート",
        }),
      );
    });

    it("8-2. updateSummary でタスク名が変更された場合でも、システムログは記録されないこと", async () => {
      const fakeLogsRepository = {
        add: vi.fn().mockResolvedValue(1),
      };
      const realSystemLogService = new SystemLogService(
        fakeLogsRepository as unknown as LogsRepository,
      );
      const localController = new TaskController(
        mockHost.host,
        fakeRepository as unknown as TaskRepository,
        1,
        fakeIssuesRepository as unknown as IssuesRepository,
        realSystemLogService,
      );
      await localController.initialized;

      await localController.updateSummary({ name: "変更後タスク名" });

      expect(localController.state?.name).toBe("変更後タスク名");
      expect(fakeLogsRepository.add).not.toHaveBeenCalled();
    });

    it("8-3. updateStatus でステータスが変更された場合、logTaskStatusChanged が呼び出されること", async () => {
      await controller.initialized;
      await controller.updateStatus(5);

      expect(fakeSystemLogService.logTaskStatusChanged).toHaveBeenCalledTimes(
        1,
      );
      expect(fakeSystemLogService.logTaskStatusChanged).toHaveBeenCalledWith(
        1,
        0,
        5,
      );
    });

    it("8-3-2. updateStatus で現在と同じステータスコードが指定された場合、logTaskStatusChanged が呼び出されないこと", async () => {
      await controller.initialized;
      expect(controller.state?.statusCode).toBe(0);

      await controller.updateStatus(0);

      expect(fakeSystemLogService.logTaskStatusChanged).not.toHaveBeenCalled();
    });

    it("8-4. updateSummary で期日が変更された場合、logTaskDueDateChanged が呼び出されること", async () => {
      await controller.initialized;
      const newDate = new Date(2026, 11, 31);
      await controller.updateSummary({ dueDate: newDate });

      expect(fakeSystemLogService.logTaskDueDateChanged).toHaveBeenCalledTimes(
        1,
      );
      expect(fakeSystemLogService.logTaskDueDateChanged).toHaveBeenCalledWith(
        1,
        new Date("2026-04-01"),
        newDate,
      );
    });

    it("8-5. updateProperty でラベルが変更された場合、logTaskLabelChanged が呼び出されること", async () => {
      await controller.initialized;
      await controller.updateProperty({ labelId: 2 });

      expect(fakeSystemLogService.logTaskLabelChanged).toHaveBeenCalledTimes(1);
      expect(fakeSystemLogService.logTaskLabelChanged).toHaveBeenCalledWith(
        1,
        expect.any(String),
        expect.any(String),
        1,
        2,
      );
    });

    it("8-6. updateProperty で年度が変更された場合、logTaskFiscalYearChanged が呼び出されること", async () => {
      await controller.initialized;
      await controller.updateProperty({ fiscalYear: 2027 });

      expect(
        fakeSystemLogService.logTaskFiscalYearChanged,
      ).toHaveBeenCalledTimes(1);
      expect(
        fakeSystemLogService.logTaskFiscalYearChanged,
      ).toHaveBeenCalledWith(1, 2026, 2027);
    });

    it("8-8. 値に変更がない場合は対応するログメソッドが呼ばれないこと", async () => {
      await controller.initialized;
      await controller.updateSummary({ dueDate: new Date("2026-04-01") });
      await controller.updateProperty({ fiscalYear: 2026, labelId: 1 });

      expect(fakeSystemLogService.logTaskDueDateChanged).not.toHaveBeenCalled();
      expect(
        fakeSystemLogService.logTaskFiscalYearChanged,
      ).not.toHaveBeenCalled();
      expect(fakeSystemLogService.logTaskLabelChanged).not.toHaveBeenCalled();
    });
  });

  describe("8. hasTaskChanges 純粋関数の検証", () => {
    const base: TaskRecord = {
      id: 1,
      name: "ベースタスク",
      statusCode: 0,
      dueDate: new Date("2026-06-01T00:00:00.000Z"),
      contacts: [{ div: "開発", name: "佐藤", tel: "01" }],
      description: "説明文",
      fiscalYear: 2026,
      labelId: 10,
      bookmark: false,
      selected: true,
    };

    it("8-1. 変更がない場合は false を返すこと", () => {
      expect(hasTaskChanges(base, {})).toBe(false);
      expect(hasTaskChanges(base, { name: "ベースタスク" })).toBe(false);
      expect(
        hasTaskChanges(base, {
          dueDate: new Date("2026-06-01T00:00:00.000Z"),
          contacts: [{ div: "開発", name: "佐藤", tel: "01" }],
        }),
      ).toBe(false);
    });

    it("8-2. プリミティブ値、Date、連絡先リストの変更を正しく検知して true を返すこと", () => {
      expect(hasTaskChanges(base, { name: "新名称" })).toBe(true);
      expect(hasTaskChanges(base, { statusCode: 5 })).toBe(true);
      expect(
        hasTaskChanges(base, {
          dueDate: new Date("2026-06-02T00:00:00.000Z"),
        }),
      ).toBe(true);
      expect(
        hasTaskChanges(base, {
          contacts: [{ div: "開発", name: "鈴木", tel: "01" }],
        }),
      ).toBe(true);
      expect(
        hasTaskChanges(base, {
          contacts: [],
        }),
      ).toBe(true);
      expect(
        hasTaskChanges({ ...base, tagIds: [1, 2] }, { tagIds: [1, 2] }),
      ).toBe(false);
      expect(
        hasTaskChanges({ ...base, tagIds: [1, 2] }, { tagIds: [1, 3] }),
      ).toBe(true);
      expect(
        hasTaskChanges({ ...base, tagIds: undefined }, { tagIds: [] }),
      ).toBe(false);
    });
  });

  describe("9. タグ操作およびシステムログ非記録の検証", () => {
    it("9-1. addTag でタスクへタグが付与され、重複追加は無視され、システムログは記録されないこと", async () => {
      const fakeRepo = new FakeTaskRepository([
        {
          id: 1,
          name: "タグテストタスク",
          statusCode: 0,
          dueDate: new Date("2026-04-01"),
          contacts: [],
          description: "",
          fiscalYear: 2026,
          labelId: 1,
          bookmark: false,
          selected: true,
          tagIds: [10],
        },
      ]);
      const fakeLogsRepository = {
        add: vi.fn().mockResolvedValue(1),
      };
      const realLogSvc = new SystemLogService(
        fakeLogsRepository as unknown as LogsRepository,
      );
      const host = createMockHost();
      const ctrl = new TaskController(
        host.host,
        fakeRepo as unknown as TaskRepository,
        1,
        undefined,
        realLogSvc,
      );
      await ctrl.initialized;

      await ctrl.addTag(20);
      expect(ctrl.state?.tagIds).toEqual([10, 20]);
      expect(fakeLogsRepository.add).not.toHaveBeenCalled();

      // 重複追加はスキップされること
      await ctrl.addTag(20);
      expect(ctrl.state?.tagIds).toEqual([10, 20]);
      expect(fakeLogsRepository.add).not.toHaveBeenCalled();
    });

    it("9-2. removeTag でタスクからタグが除去され、システムログは記録されないこと", async () => {
      const fakeRepo = new FakeTaskRepository([
        {
          id: 1,
          name: "タグ削除テストタスク",
          statusCode: 0,
          dueDate: new Date("2026-04-01"),
          contacts: [],
          description: "",
          fiscalYear: 2026,
          labelId: 1,
          bookmark: false,
          selected: true,
          tagIds: [10, 20],
        },
      ]);
      const fakeLogsRepository = {
        add: vi.fn().mockResolvedValue(1),
      };
      const realLogSvc = new SystemLogService(
        fakeLogsRepository as unknown as LogsRepository,
      );
      const host = createMockHost();
      const ctrl = new TaskController(
        host.host,
        fakeRepo as unknown as TaskRepository,
        1,
        undefined,
        realLogSvc,
      );
      await ctrl.initialized;

      await ctrl.removeTag(10);
      expect(ctrl.state?.tagIds).toEqual([20]);
      expect(fakeLogsRepository.add).not.toHaveBeenCalled();

      // 存在しないIDの削除はスキップされること
      await ctrl.removeTag(999);
      expect(ctrl.state?.tagIds).toEqual([20]);
      expect(fakeLogsRepository.add).not.toHaveBeenCalled();
    });

    it("9-3. addTags で既存タグを保持しつつ未付与タグのみマージ追加され、システムログは記録されないこと", async () => {
      const fakeRepo = new FakeTaskRepository([
        {
          id: 1,
          name: "タグセット適用タスク",
          statusCode: 0,
          dueDate: new Date("2026-04-01"),
          contacts: [],
          description: "",
          fiscalYear: 2026,
          labelId: 1,
          bookmark: false,
          selected: true,
          tagIds: [10, 20],
        },
      ]);
      const updateSpy = vi.spyOn(fakeRepo, "update");
      const fakeLogsRepository = {
        add: vi.fn().mockResolvedValue(1),
      };
      const realLogSvc = new SystemLogService(
        fakeLogsRepository as unknown as LogsRepository,
      );
      const host = createMockHost();
      const ctrl = new TaskController(
        host.host,
        fakeRepo as unknown as TaskRepository,
        1,
        undefined,
        realLogSvc,
      );
      await ctrl.initialized;

      await ctrl.addTags([20, 30, 40, 30]);
      expect(ctrl.state?.tagIds).toEqual([10, 20, 30, 40]);
      expect(fakeLogsRepository.add).not.toHaveBeenCalled();

      updateSpy.mockClear();
      await ctrl.addTags([10, 20]);
      expect(updateSpy).not.toHaveBeenCalled();
    });
  });
});
