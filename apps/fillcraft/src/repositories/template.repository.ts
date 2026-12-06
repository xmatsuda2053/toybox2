import type { FillCraftDatabase } from "../db/schema/database.schema";
import type { CreateTemplateInput, TemplateRecord } from "../db/models/index";

/**
 * 定型文テンプレートテーブル（templates）の単一テーブル CRUD を担当するリポジトリ
 */
export class TemplateRepository {
  constructor(private readonly db: FillCraftDatabase) {}

  /** 全テンプレートを更新日時降順で取得する */
  public async getAll(): Promise<TemplateRecord[]> {
    return this.db.templates.orderBy("updatedAt").reverse().toArray();
  }

  /** ID 指定でテンプレートを取得する */
  public async getById(id: number): Promise<TemplateRecord | undefined> {
    return this.db.templates.get(id);
  }

  /** テンプレートを新規追加し、採番された ID を返す */
  public async add(input: CreateTemplateInput): Promise<number> {
    const now = new Date();
    return this.db.templates.add({
      title: input.title,
      content: input.content,
      tagIds: [...input.tagIds],
      parameters: structuredClone(input.parameters),
      createdAt: now,
      updatedAt: now,
    });
  }

  /** 指定 ID のテンプレートを部分更新する */
  public async update(
    id: number,
    changes: Partial<CreateTemplateInput>,
  ): Promise<number> {
    const payload: Partial<TemplateRecord> = {
      ...changes,
      updatedAt: new Date(),
    };
    if (changes.tagIds) {
      payload.tagIds = [...changes.tagIds];
    }
    if (changes.parameters) {
      payload.parameters = structuredClone(changes.parameters);
    }
    return this.db.templates.update(id, payload);
  }

  /** 指定 ID のテンプレートを削除する */
  public async delete(id: number): Promise<void> {
    await this.db.templates.delete(id);
  }
}
