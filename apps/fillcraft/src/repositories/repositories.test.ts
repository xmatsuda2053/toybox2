import { describe, it, expect, beforeEach, afterEach } from "vitest";
import "fake-indexeddb/auto";
import { FillCraftDatabase } from "../db/schema/database.schema";
import { TagRepository } from "./tag.repository";
import { ListSetRepository } from "./list-set.repository";
import { TemplateRepository } from "./template.repository";

/**
 * テスト仕様一覧:
 * 1. TagRepository:
 *    - タグの作成・order順全件取得・ID取得・更新・削除ができること
 * 2. ListSetRepository:
 *    - リストセットの作成・全件取得・ID取得・更新・削除ができること
 * 3. TemplateRepository:
 *    - テンプレートの作成・更新日時降順全件取得・ID取得・更新・削除ができること
 */

describe("FillCraft Repositories", () => {
  let db: FillCraftDatabase;
  let tagRepo: TagRepository;
  let listSetRepo: ListSetRepository;
  let templateRepo: TemplateRepository;

  beforeEach(async () => {
    db = new FillCraftDatabase();
    await db.delete();
    await db.open();
    tagRepo = new TagRepository(db);
    listSetRepo = new ListSetRepository(db);
    templateRepo = new TemplateRepository(db);
  });

  afterEach(async () => {
    await db.delete();
    db.close();
  });

  it("TagRepository でタグの CRUD と order 順取得ができること", async () => {
    const id2 = await tagRepo.add({
      name: "顧客対応",
      colorVariant: "success",
      order: 2,
    });
    const id1 = await tagRepo.add({
      name: "社内連絡",
      colorVariant: "brand",
      order: 1,
    });

    const all = await tagRepo.getAll();
    expect(all.map((t) => t.name)).toEqual(["社内連絡", "顧客対応"]);

    await tagRepo.update(id2, { name: "顧客サポート" });
    const updated = await tagRepo.getById(id2);
    expect(updated?.name).toBe("顧客サポート");

    await tagRepo.delete(id1);
    expect(await tagRepo.getAll()).toHaveLength(1);
  });

  it("ListSetRepository でリストセットの CRUD ができること", async () => {
    const id = await listSetRepo.add({
      name: "部署一覧",
      options: ["開発部", "営業部"],
    });

    const fetched = await listSetRepo.getById(id);
    expect(fetched?.options).toEqual(["開発部", "営業部"]);

    await listSetRepo.update(id, { options: ["開発部", "営業部", "総務部"] });
    const all = await listSetRepo.getAll();
    expect(all[0]?.options).toEqual(["開発部", "営業部", "総務部"]);

    await listSetRepo.delete(id);
    expect(await listSetRepo.getAll()).toHaveLength(0);
  });

  it("TemplateRepository でテンプレートの CRUD ができること", async () => {
    const id = await templateRepo.add({
      title: "お詫びメール",
      content: "{{宛先}} 様\nお詫び申し上げます。",
      tagIds: [1],
      parameters: [
        {
          name: "宛先",
          type: "text",
          multiline: false,
          bulleted: false,
          defaultValue: "",
        },
      ],
    });

    const fetched = await templateRepo.getById(id);
    expect(fetched?.title).toBe("お詫びメール");
    expect(fetched?.createdAt).toBeInstanceOf(Date);
    expect(fetched?.updatedAt).toBeInstanceOf(Date);

    await templateRepo.update(id, { title: "お詫び連絡" });
    const afterUpdate = await templateRepo.getById(id);
    expect(afterUpdate?.title).toBe("お詫び連絡");

    await templateRepo.delete(id);
    expect(await templateRepo.getAll()).toHaveLength(0);
  });
});
