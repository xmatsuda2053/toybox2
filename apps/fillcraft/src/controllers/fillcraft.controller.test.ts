import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import "fake-indexeddb/auto";
import { FillCraftDatabase } from "../db/schema/database.schema";
import { TagRepository } from "../repositories/tag.repository";
import { ListSetRepository } from "../repositories/list-set.repository";
import { TemplateRepository } from "../repositories/template.repository";
import { TemplateQuery } from "../db/queries/template.query";
import { FillCraftController } from "./fillcraft.controller";

/**
 * テスト仕様一覧:
 * 1. データ読み込みと選択:
 *    - loadAll でテンプレート・タグ・リストセットを読み込み、先頭テンプレートを自動選択して初期値を適用すること
 *    - loadAll で tags（タグ名昇順）・listSets（名前昇順）・templates / filteredTemplates（未分類先頭・第1タグ名昇順・テンプレート名昇順）でソートされること
 * 2. パラメータ入力・アクティブハイライト・リセット:
 *    - setParamValue で入力値と出力プレビュー・文字数/行数をリアルタイム更新すること
 *    - setActiveParamName で出力セグメントの isActive を切り替えること
 *    - resetParamValues で定義済み初期値へ戻すこと
 *    - resetDateParamToNow で初期値設定（today / empty）に関わらず対象の日付・日時パラメータのみ現在日付／現在日時（秒・ミリ秒含む）にリセットすること
 *    - 箇条書き有効な日付・日時パラメータで、addDateListItem / setDateListItemValue / removeDateListItem / resetDateParamToNow(index指定) が行配列を正しく更新し出力へ反映すること
 *    - 範囲指定が有効な日付・日時パラメータで addDateListItem を呼ぶと、直前行が有効なら「直前行＋経過量」を初期値とし、直前行が空欄または範囲指定無効時は既定モード（today / empty）に従うこと
 *    - 箇条書きを ON → OFF に変更したとき、複数行入力されていた値が1行目のみへ正規化されること
 * 3. タグフィルタ・キーワード検索:
 *    - setTagFilter / setSearchKeyword で filteredTemplates を更新すること
 * 4. テンプレート作成・更新（パラメータ自動同期）・削除:
 *    - createTemplate で新規テンプレートを作成し選択状態にすること
 *    - updateTemplateDraft で本文を更新すると {{パラメータ}} に応じて parameters が自動同期・永続化されること
 *    - deleteTemplate でテンプレートを削除し一覧と選択状態を更新すること
 */

function createMockHost() {
  return {
    addController: vi.fn(),
    removeController: vi.fn(),
    requestUpdate: vi.fn(),
    updateComplete: Promise.resolve(true),
  };
}

describe("FillCraftController", () => {
  let db: FillCraftDatabase;
  let tagRepo: TagRepository;
  let listSetRepo: ListSetRepository;
  let templateRepo: TemplateRepository;
  let templateQuery: TemplateQuery;
  let controller: FillCraftController;

  beforeEach(async () => {
    db = new FillCraftDatabase();
    await db.delete();
    await db.open();
    tagRepo = new TagRepository(db);
    listSetRepo = new ListSetRepository(db);
    templateRepo = new TemplateRepository(db);
    templateQuery = new TemplateQuery(db);
    controller = new FillCraftController(createMockHost(), {
      tagRepo,
      listSetRepo,
      templateRepo,
      templateQuery,
    });
  });

  afterEach(async () => {
    await db.delete();
    db.close();
  });

  it("loadAll で全データを読み込み、先頭テンプレートの初期値と出力を計算すること", async () => {
    const tagId = await tagRepo.add({
      name: "業務",
      colorVariant: "brand",
      order: 1,
    });
    const listSetId = await listSetRepo.add({
      name: "敬称",
      options: ["様", "殿"],
    });
    const templateId = await templateRepo.add({
      title: "案内メール",
      content: "{{宛先}}{{敬称}} よろしくお願いします。",
      tagIds: [tagId],
      parameters: [
        {
          name: "宛先",
          type: "text",
          multiline: false,
          bulleted: false,
          defaultValue: "田中",
        },
        {
          name: "敬称",
          type: "select",
          listSetId,
          inlineOptions: [],
          defaultValue: "様",
        },
      ],
    });

    await controller.loadAll();

    expect(controller.state.tags).toHaveLength(1);
    expect(controller.state.listSets).toHaveLength(1);
    expect(controller.state.selectedTemplateId).toBe(templateId);
    expect(controller.state.outputPlainText).toBe(
      "田中様 よろしくお願いします。",
    );
    expect(controller.state.outputMetrics).toEqual({
      charCount: "田中様 よろしくお願いします。".length,
      lineCount: 1,
    });
  });

  it("パラメータ値の変更・アクティブ切り替え・リセットが出力セグメントに反映されること", async () => {
    await templateRepo.add({
      title: "連絡文",
      content: "{{宛先}}様 / {{内容}}",
      tagIds: [],
      parameters: [
        {
          name: "宛先",
          type: "text",
          multiline: false,
          bulleted: false,
          defaultValue: "佐藤",
        },
        {
          name: "内容",
          type: "text",
          multiline: false,
          bulleted: false,
          defaultValue: "",
        },
      ],
    });

    await controller.loadAll();
    controller.setActiveParamName("内容");
    controller.setParamValue("内容", "明日の予定について");

    expect(controller.state.outputPlainText).toBe(
      "佐藤様 / 明日の予定について",
    );
    const activeSeg = controller.state.outputSegments.find(
      (s) => s.isParameter && s.paramName === "内容",
    );
    expect(activeSeg && activeSeg.isParameter && activeSeg.isActive).toBe(true);

    controller.resetParamValues();
    expect(controller.state.paramValues).toEqual({
      宛先: "佐藤",
      内容: "",
    });
    expect(controller.state.outputPlainText).toBe("佐藤様 / {{内容}}");
  });

  it("タグ絞り込みおよびキーワード検索で表示一覧を更新すること", async () => {
    const tagId = await tagRepo.add({
      name: "障害",
      colorVariant: "danger",
      order: 1,
    });
    await templateRepo.add({
      title: "障害一報",
      content: "発生しました",
      tagIds: [tagId],
      parameters: [],
    });
    await templateRepo.add({
      title: "通常連絡",
      content: "定例です",
      tagIds: [],
      parameters: [],
    });

    await controller.loadAll();
    expect(controller.state.filteredTemplates).toHaveLength(2);

    await controller.setTagFilter([tagId], false);
    expect(controller.state.filteredTemplates.map((t) => t.title)).toEqual([
      "障害一報",
    ]);

    await controller.setTagFilter([], true);
    expect(controller.state.filteredTemplates.map((t) => t.title)).toEqual([
      "通常連絡",
    ]);

    await controller.setTagFilter([], false);
    await controller.setSearchKeyword("一報");
    expect(controller.state.filteredTemplates.map((t) => t.title)).toEqual([
      "障害一報",
    ]);
  });

  it("createTemplate / updateTemplateDraft（パラメータ同期）/ deleteTemplate が永続化されること", async () => {
    await controller.loadAll();

    const newId = await controller.createTemplate();
    expect(newId).toBeDefined();
    expect(controller.state.selectedTemplateId).toBe(newId);
    expect(controller.selectedTemplate?.title).toBe("無題の定型文");

    await controller.updateTemplateDraft({
      title: "面談案内",
      content: "{{相手}}様、{{面談日}}にお願いします。",
      tagIds: [1, 2],
    });

    expect(controller.selectedTemplate?.title).toBe("面談案内");
    expect(controller.selectedTemplate?.tagIds).toEqual([1, 2]);
    expect(controller.selectedTemplate?.parameters.map((p) => p.name)).toEqual([
      "相手",
      "面談日",
    ]);

    if (newId !== undefined) {
      await controller.deleteTemplate(newId);
    }
    expect(controller.state.templates).toHaveLength(0);
    expect(controller.state.selectedTemplateId).toBeNull();
  });

  it("date / datetime（当日設定）の読み込みおよび属性変更時に初期値と定型文出力が即座に反映されること", async () => {
    await templateRepo.add({
      title: "日時テスト",
      content: "日付:{{日付}} 日時:{{日時}}",
      tagIds: [],
      parameters: [
        { name: "日付", type: "date", dateDefaultMode: "today" },
        { name: "日時", type: "datetime", dateDefaultMode: "today" },
      ],
    });

    await controller.loadAll();
    expect(controller.state.paramValues["日付"]).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(controller.state.paramValues["日時"]).toMatch(
      /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}\.\d{3}$/,
    );
    expect(controller.state.outputPlainText).toMatch(
      /^日付:\d{4}\/\d{2}\/\d{2} \(.\) 日時:\d{4}\/\d{2}\/\d{2} \(.\) \d{2}:\d{2}$/,
    );

    const createdId = await controller.createTemplate();
    expect(createdId).toBeDefined();
    await controller.updateTemplateDraft({
      content: "{{日付}} / {{日時}}",
    });
    expect(controller.state.paramValues).toEqual({ 日付: "", 日時: "" });

    await controller.updateTemplateDraft({
      parameters: [
        { name: "日付", type: "date", dateDefaultMode: "today" },
        { name: "日時", type: "datetime", dateDefaultMode: "today" },
      ],
    });
    expect(controller.state.paramValues["日付"]).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(controller.state.paramValues["日時"]).toMatch(
      /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}\.\d{3}$/,
    );
    expect(controller.state.outputPlainText).toMatch(
      /^\d{4}\/\d{2}\/\d{2} \(.\) \/ \d{4}\/\d{2}\/\d{2} \(.\) \d{2}:\d{2}$/,
    );

    await controller.updateTemplateDraft({
      parameters: [
        { name: "日付", type: "date", dateDefaultMode: "empty" },
        { name: "日時", type: "datetime", dateDefaultMode: "today" },
      ],
    });
    expect(controller.state.paramValues["日付"]).toBe("");
    expect(controller.state.outputPlainText).toMatch(
      /^\{\{日付\}\} \/ \d{4}\/\d{2}\/\d{2} \(.\) \d{2}:\d{2}$/,
    );
  });

  it("resetDateParamToNow で初期値が空欄設定の日付・日時パラメータにも現在日付・現在日時（ミリ秒含む）をセットすること", async () => {
    await templateRepo.add({
      title: "タイムスタンプテスト",
      content: "D:{{日付}} T:{{日時}}",
      tagIds: [],
      parameters: [
        {
          name: "日付",
          type: "date",
          dateDefaultMode: "empty",
          dateOutputFormat: "compact",
        },
        {
          name: "日時",
          type: "datetime",
          dateDefaultMode: "empty",
          dateOutputFormat: "compact",
        },
      ],
    });

    await controller.loadAll();
    expect(controller.state.paramValues).toEqual({ 日付: "", 日時: "" });

    const fixedNow = new Date(2026, 11, 9, 22, 35, 12, 78); // 2026-12-09 22:35:12.078
    controller.resetDateParamToNow("日付", fixedNow);
    expect(controller.state.paramValues["日付"]).toBe("2026-12-09");
    expect(controller.state.paramValues["日時"]).toBe("");

    controller.resetDateParamToNow("日時", fixedNow);
    expect(controller.state.paramValues["日時"]).toBe(
      "2026-12-09 22:35:12.078",
    );
    expect(controller.state.outputPlainText).toBe(
      "D:20261209 T:20261209223512078",
    );
  });

  it("箇条書き有効な日付・日時パラメータで行の追加・更新・個別リセット・削除および OFF 切替時の1行目正規化ができること", async () => {
    await templateRepo.add({
      title: "候補日リスト",
      content: "候補:\n{{候補日}}\n日時:\n{{候補日時}}",
      tagIds: [],
      parameters: [
        {
          name: "候補日",
          type: "date",
          dateDefaultMode: "today",
          dateOutputFormat: "western",
          bulleted: true,
        },
        {
          name: "候補日時",
          type: "datetime",
          dateDefaultMode: "empty",
          dateOutputFormat: "western",
          bulleted: true,
        },
      ],
    });

    await controller.loadAll();
    const fixedNow = new Date(2026, 11, 9, 10, 20, 30, 123);

    controller.setDateListItemValue("候補日", 0, "2026-12-09");
    controller.addDateListItem("候補日", fixedNow);
    expect(controller.state.paramValues["候補日"]).toBe(
      "2026-12-09\n2026-12-09",
    );

    controller.setDateListItemValue("候補日", 1, "2026-12-10");
    expect(controller.state.paramValues["候補日"]).toBe(
      "2026-12-09\n2026-12-10",
    );
    expect(controller.state.outputPlainText).toBe(
      "候補:\n・2026/12/09 (水)\n・2026/12/10 (木)\n日時:\n{{候補日時}}",
    );

    controller.addDateListItem("候補日時", fixedNow);
    expect(controller.state.paramValues["候補日時"]).toBe("\n");
    controller.resetDateParamToNow("候補日時", fixedNow, 1);
    expect(controller.state.paramValues["候補日時"]).toBe(
      "\n2026-12-09 10:20:30.123",
    );

    controller.removeDateListItem("候補日", 0);
    expect(controller.state.paramValues["候補日"]).toBe("2026-12-10");
    controller.removeDateListItem("候補日", 0);
    expect(controller.state.paramValues["候補日"]).toBe("2026-12-10");

    controller.addDateListItem("候補日", fixedNow);
    expect(controller.state.paramValues["候補日"]).toBe(
      "2026-12-10\n2026-12-09",
    );
    await controller.updateTemplateDraft({
      parameters: [
        {
          name: "候補日",
          type: "date",
          dateDefaultMode: "today",
          dateOutputFormat: "western",
          bulleted: false,
        },
        {
          name: "候補日時",
          type: "datetime",
          dateDefaultMode: "empty",
          dateOutputFormat: "western",
          bulleted: true,
        },
      ],
    });
    expect(controller.state.paramValues["候補日"]).toBe("2026-12-10");
  });

  it("範囲指定有効な日付・日時パラメータで addDateListItem を呼ぶと、直前行の経過後日付・日時が初期値になり、空欄行からは既定モードに従うこと", async () => {
    await templateRepo.add({
      title: "連続期間リスト",
      content: "期間:\n{{連続日}}\n時間帯:\n{{連続日時}}",
      tagIds: [],
      parameters: [
        {
          name: "連続日",
          type: "date",
          dateDefaultMode: "today",
          dateOutputFormat: "western",
          bulleted: true,
          rangeEnabled: true,
          rangeDays: 2,
        },
        {
          name: "連続日時",
          type: "datetime",
          dateDefaultMode: "empty",
          dateOutputFormat: "western",
          bulleted: true,
          rangeEnabled: true,
          rangeDays: 1,
          rangeHours: 2,
        },
      ],
    });

    await controller.loadAll();
    const fixedNow = new Date(2026, 11, 11, 15, 0, 0, 0);

    // 1行目を手動設定して2行目・3行目を連続追加（date: +2日ずつ）
    controller.setDateListItemValue("連続日", 0, "2026-12-11");
    controller.addDateListItem("連続日", fixedNow);
    expect(controller.state.paramValues["連続日"]).toBe(
      "2026-12-11\n2026-12-13",
    );
    controller.addDateListItem("連続日", fixedNow);
    expect(controller.state.paramValues["連続日"]).toBe(
      "2026-12-11\n2026-12-13\n2026-12-15",
    );

    // 直前行が空欄のときは dateDefaultMode（today）に従う
    controller.setDateListItemValue("連続日", 2, "");
    controller.addDateListItem("連続日", fixedNow);
    expect(controller.state.paramValues["連続日"]).toBe(
      "2026-12-11\n2026-12-13\n\n2026-12-11",
    );

    // datetime（dateDefaultMode: empty）: 直前行が空欄なら空欄を追加、値があれば +1日2時間 を追加
    controller.addDateListItem("連続日時", fixedNow);
    expect(controller.state.paramValues["連続日時"]).toBe("\n");

    controller.setDateListItemValue("連続日時", 1, "2026-12-11 15:00:10.123");
    controller.addDateListItem("連続日時", fixedNow);
    expect(controller.state.paramValues["連続日時"]).toBe(
      "\n2026-12-11 15:00:10.123\n2026-12-12 17:00:10.123",
    );
  });

  it("タグ・リストセットの CRUD および JSON エクスポート／インポートを実行できること", async () => {
    await controller.loadAll();

    const tagId = await controller.createTag({
      name: "顧客対応",
      colorVariant: "brand",
    });
    expect(tagId).toBeDefined();
    expect(controller.state.tags).toHaveLength(1);

    if (tagId !== undefined) {
      await controller.updateTag(tagId, { name: "社内連絡" });
    }
    expect(controller.state.tags[0]?.name).toBe("社内連絡");

    const listSetId = await controller.createListSet({
      name: "優先度",
      options: ["高", "低"],
    });
    expect(listSetId).toBeDefined();
    expect(controller.state.listSets).toHaveLength(1);

    if (listSetId !== undefined) {
      await controller.updateListSet(listSetId, {
        options: ["高", "中", "低"],
      });
    }
    expect(controller.state.listSets[0]?.options).toEqual(["高", "中", "低"]);

    const exportedJson = controller.exportFullJson();
    if (tagId !== undefined) await controller.deleteTag(tagId);
    if (listSetId !== undefined) await controller.deleteListSet(listSetId);
    expect(controller.state.tags).toHaveLength(0);
    expect(controller.state.listSets).toHaveLength(0);

    const importResult = await controller.importJsonData(exportedJson, "full");
    expect(importResult.kind).toBe("full");
    expect(controller.state.tags).toHaveLength(1);
    expect(controller.state.listSets).toHaveLength(1);
  });

  it("loadAll でタグ・リストセット・テンプレート一覧が指定の昇順でソートされること", async () => {
    const tagB = await tagRepo.add({
      name: "タグ10",
      colorVariant: "brand",
      order: 1,
    });
    const tagA = await tagRepo.add({
      name: "タグ2",
      colorVariant: "success",
      order: 2,
    });
    await listSetRepo.add({ name: "リスト10", options: ["a"] });
    await listSetRepo.add({ name: "リスト2", options: ["b"] });

    await templateRepo.add({
      title: "テンプレート10",
      content: "",
      tagIds: [tagB],
      parameters: [],
    });
    await templateRepo.add({
      title: "テンプレート2",
      content: "",
      tagIds: [tagA],
      parameters: [],
    });
    await templateRepo.add({
      title: "未分類テンプレート",
      content: "",
      tagIds: [],
      parameters: [],
    });

    await controller.loadAll();

    expect(controller.state.tags.map((t) => t.name)).toEqual([
      "タグ2",
      "タグ10",
    ]);
    expect(controller.state.listSets.map((ls) => ls.name)).toEqual([
      "リスト2",
      "リスト10",
    ]);
    expect(controller.state.templates.map((t) => t.title)).toEqual([
      "未分類テンプレート",
      "テンプレート2",
      "テンプレート10",
    ]);
    expect(controller.state.filteredTemplates.map((t) => t.title)).toEqual([
      "未分類テンプレート",
      "テンプレート2",
      "テンプレート10",
    ]);
  });

  it("fiscalYear パラメータの初期値が現在年度になり、形式変更時は選択値を維持し、クリアとリセットが正しく動作すること", async () => {
    const now = new Date();
    const expectedYear = String(
      now.getMonth() < 3 ? now.getFullYear() - 1 : now.getFullYear(),
    );
    await templateRepo.add({
      title: "年度テンプレート",
      content: "対象: {{年度}}",
      tagIds: [],
      parameters: [
        {
          name: "年度",
          type: "fiscalYear",
          fiscalYearOutputFormat: "western",
          fullwidth: false,
        },
      ],
    });

    await controller.loadAll();
    expect(controller.state.paramValues["年度"]).toBe(expectedYear);
    expect(controller.state.outputPlainText).toBe(`対象: ${expectedYear}年度`);

    controller.setParamValue("年度", "2028");
    await controller.updateTemplateDraft({
      parameters: [
        {
          name: "年度",
          type: "fiscalYear",
          fiscalYearOutputFormat: "japaneseShort",
          fullwidth: true,
        },
      ],
    });
    expect(controller.state.paramValues["年度"]).toBe("2028");

    controller.setParamValue("年度", "");
    expect(controller.state.outputPlainText).toBe("対象: {{年度}}");

    controller.resetParamValues();
    expect(controller.state.paramValues["年度"]).toBe(expectedYear);
  });
});
