import { type Table, type UpdateSpec } from "dexie";

/**
 * 単一Dexieテーブルに対する基本CRUD操作を提供する基底リポジトリ
 *
 * @export
 * @class BaseRepository
 * @template TRecord レコード型（id?: number を持つこと）
 */
export class BaseRepository<TRecord extends { id?: number }> {
  /**
   * コンストラクタ
   * @param {Table<TRecord, number>} table Dexieテーブルインスタンス
   */
  constructor(protected readonly table: Table<TRecord, number>) {}

  /**
   * DBからすべてのレコードを取得する
   *
   * @return {*} {Promise<TRecord[]>}
   * @memberof BaseRepository
   */
  public getAll = async (): Promise<TRecord[]> => {
    return await this.table.toArray();
  };

  /**
   * 指定したIDのレコードを取得する
   *
   * @param {number} id
   * @return {*} {Promise<TRecord | undefined>}
   * @memberof BaseRepository
   */
  public getById = async (id: number): Promise<TRecord | undefined> => {
    return await this.table.get(id);
  };

  /**
   * 新規レコードを追加する
   *
   * @param {Omit<TRecord, "id">} data
   * @return {*} {Promise<number>} 自動採番されたレコードID
   * @memberof BaseRepository
   */
  public add = async (data: Omit<TRecord, "id">): Promise<number> => {
    return (await this.table.add({ ...data } as unknown as TRecord)) as number;
  };

  /**
   * 複数のレコードを一括追加する
   *
   * @param {Array<Omit<TRecord, "id">>} items
   * @return {*} {Promise<number[]>} 自動採番されたレコードID配列
   * @memberof BaseRepository
   */
  public bulkAdd = async (
    items: Array<Omit<TRecord, "id">>,
  ): Promise<number[]> => {
    return (await this.table.bulkAdd(
      items.map((item) => ({ ...item })) as unknown as TRecord[],
      { allKeys: true },
    )) as number[];
  };

  /**
   * 指定したIDのレコードを部分更新する
   *
   * @param {number} id
   * @param {Partial<Omit<TRecord, "id">>} partial
   * @return {*} {Promise<void>}
   * @memberof BaseRepository
   */
  public update = async (
    id: number,
    partial: Partial<Omit<TRecord, "id">>,
  ): Promise<void> => {
    await this.table.update(id, partial as unknown as UpdateSpec<TRecord>);
  };

  /**
   * 指定したIDのレコードを削除する
   *
   * @param {number} id
   * @return {*} {Promise<void>}
   * @memberof BaseRepository
   */
  public delete = async (id: number): Promise<void> => {
    await this.table.delete(id);
  };
}

/**
 * 名前付きマスタリポジトリの設定オプション
 */
export interface NamedResourceConfig<TRecord> {
  label: string;
  normalizeName: (rawName: string) => string;
  sortRecords: (records: TRecord[]) => TRecord[];
}

/**
 * 一意な name を持つマスタレコードの検索・ソート・重複検証を提供する共通基底リポジトリ
 */
export class NamedResourceRepository<
  TRecord extends { id?: number; name: string },
> extends BaseRepository<TRecord> {
  constructor(
    table: Table<TRecord, number>,
    protected readonly resourceConfig: NamedResourceConfig<TRecord>,
  ) {
    super(table);
  }

  /**
   * 定義されたソート規則で全レコードを取得する。
   */
  public getAllSorted = async (): Promise<TRecord[]> => {
    const records = await this.getAll();
    return this.resourceConfig.sortRecords(records);
  };

  /**
   * 大文字小文字を区別せずに名前からレコードを検索する。
   */
  public findByNameIgnoreCase = async (
    name: string,
  ): Promise<TRecord | undefined> => {
    const normalized = this.resourceConfig.normalizeName(name).toLowerCase();
    if (!normalized) {
      return undefined;
    }
    const records = await this.getAll();
    return records.find((record) => record.name.toLowerCase() === normalized);
  };

  /**
   * 重複しない名前であることを検証し、正規化済み名称を返す。
   */
  protected async validateUniqueName(
    rawName: string,
    excludeId?: number,
  ): Promise<string> {
    const normalized = this.resourceConfig.normalizeName(rawName);
    if (!normalized) {
      throw new Error(`${this.resourceConfig.label}名を入力してください`);
    }

    const existing = await this.findByNameIgnoreCase(normalized);
    if (existing && existing.id !== excludeId) {
      throw new Error(
        `同名の${this.resourceConfig.label}「${normalized}」は既に存在します`,
      );
    }
    return normalized;
  }

  /**
   * 名前と説明文の正規化・重複検証を行った共通更新ペイロードを構築する。
   */
  protected async buildNamedUpdatePayload(
    id: number,
    partial: Partial<Omit<TRecord, "id">> & { description?: string },
  ): Promise<Partial<Omit<TRecord, "id">>> {
    const updatePayload: Partial<Omit<TRecord, "id">> & {
      description?: string;
      updatedAt?: Date;
    } = {
      ...partial,
      updatedAt: new Date(),
    };

    if (partial.name !== undefined) {
      updatePayload.name = await this.validateUniqueName(partial.name, id);
    }
    if (partial.description !== undefined) {
      updatePayload.description = partial.description.trim();
    }

    return updatePayload;
  }
}
