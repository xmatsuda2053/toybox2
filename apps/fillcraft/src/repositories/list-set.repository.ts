import type { FillCraftDatabase } from "../db/schema/database.schema";
import type { CreateListSetInput, ListSetRecord } from "../db/models/index";
import { sortListSetsByName } from "../utils/sort.utils";

/**
 * リストセットテーブル（listSets）の単一テーブル CRUD を担当するリポジトリ
 */
export class ListSetRepository {
  constructor(private readonly db: FillCraftDatabase) {}

  /** 全リストセットを名前昇順（数値自然順）・id 昇順で取得する */
  public async getAll(): Promise<ListSetRecord[]> {
    const rows = await this.db.listSets.toArray();
    return sortListSetsByName(rows);
  }

  /** ID 指定でリストセットを取得する */
  public async getById(id: number): Promise<ListSetRecord | undefined> {
    return this.db.listSets.get(id);
  }

  /** リストセットを新規追加し、採番された ID を返す */
  public async add(input: CreateListSetInput): Promise<number> {
    const now = new Date();
    return this.db.listSets.add({
      name: input.name,
      options: [...input.options],
      createdAt: now,
      updatedAt: now,
    });
  }

  /** 指定 ID のリストセットを部分更新する */
  public async update(
    id: number,
    changes: Partial<CreateListSetInput>,
  ): Promise<number> {
    const payload: Partial<ListSetRecord> = {
      ...changes,
      updatedAt: new Date(),
    };
    if (changes.options) {
      payload.options = [...changes.options];
    }
    return this.db.listSets.update(id, payload);
  }

  /** 指定 ID のリストセットを削除する */
  public async delete(id: number): Promise<void> {
    await this.db.listSets.delete(id);
  }
}
