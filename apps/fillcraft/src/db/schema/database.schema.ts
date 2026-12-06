import Dexie, { type Table } from "dexie";
import type { ListSetRecord, TagRecord, TemplateRecord } from "../models/index";

/**
 * FillCraft 用 IndexedDB（Dexie）データベースクラス
 */
export class FillCraftDatabase extends Dexie {
  public templates!: Table<TemplateRecord, number>;
  public tags!: Table<TagRecord, number>;
  public listSets!: Table<ListSetRecord, number>;

  constructor(databaseName: string = "FillCraftDB") {
    super(databaseName);
    this.version(1).stores({
      templates: "++id, title, *tagIds, updatedAt",
      tags: "++id, name, order",
      listSets: "++id, name, updatedAt",
    });
  }
}

export const db = new FillCraftDatabase();
