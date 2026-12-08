import { describe, it, expect, beforeEach, afterEach } from "vitest";
import "fake-indexeddb/auto";
import { FillCraftDatabase } from "../db/schema/database.schema";
import { TagRepository } from "./tag.repository";
import { ListSetRepository } from "./list-set.repository";
import { TemplateRepository } from "./template.repository";

/**
 * テスト仕様一覧:
 * 1. TagRepository:
 *    - タグの作成・タグ名昇順（数値自然順含む）全件取得・ID取得・更新・削除ができること
 * 2. ListSetRepository:
 *    - リストセットの作成・名前昇順（数値自然順含む）全件取得・ID取得・更新・削除ができること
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

  it("TagRepository でタグの CRUD とタグ名昇順（数値自然順）取得ができること", async () => {
    const id2 = await tagRepo.add({
      name: "タグ10",
      colorVariant: "success",
      order: 1,
    });
    const id1 = await tagRepo.add({
      name: "タグ2",
      colorVariant: "brand",
      order: 2,
    });
    await tagRepo.add({
      name: "あいう",
      colorVariant: "neutral",
      order: 3,
    });

    const all = await tagRepo.getAll();
    expect(all.map((t) => t.name)).toEqual(["あいう", "タグ2", "タグ10"]);

    await tagRepo.update(id2, { name: "タグ20" });
    const updated = await tagRepo.getById(id2);
    expect(updated?.name).toBe("タグ20");

    await tagRepo.delete(id1);
    expect(await tagRepo.getAll()).toHaveLength(2);
  });

  it("ListSetRepository でリストセットの CRUD と名前昇順（数値自然順）取得ができること", async () => {
    const id = await listSetRepo.add({
      name: "部署10",
      options: ["開発部", "営業部"],
    });
    await listSetRepo.add({
      name: "部署2",
      options: ["人事部"],
    });
    await listSetRepo.add({
      name: "あいう",
      options: ["総務部"],
    });

    const fetched = await listSetRepo.getById(id);
    expect(fetched?.options).toEqual(["開発部", "営業部"]);

    await listSetRepo.update(id, { options: ["開発部", "営業部", "総務部"] });
    const all = await listSetRepo.getAll();
    expect(all.map((ls) => ls.name)).toEqual(["あいう", "部署2", "部署10"]);
    expect(all[2]?.options).toEqual(["開発部", "営業部", "総務部"]);

    await listSetRepo.delete(id);
    expect(await listSetRepo.getAll()).toHaveLength(2);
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
