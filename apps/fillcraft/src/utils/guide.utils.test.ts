import { describe, it, expect } from "vitest";
import {
  GUIDE_TABS,
  GUIDE_TAB_LABELS,
  getGuideTabContent,
} from "../constants/guide.constants";
import {
  addChoiceGuidePreviewOption,
  createInitialGuidePreviewState,
  moveChoiceGuidePreviewOption,
  normalizeSingleLinePreviewText,
  removeChoiceGuidePreviewOption,
  resolveDateGuidePreviewOutput,
  resolveFiscalYearGuidePreviewOutput,
  resolveTextGuidePreviewOutput,
} from "./guide.utils";

/**
 * テスト仕様一覧:
 * 1. GUIDE_TABS に text / choice / date / datetime / fiscalYear の5タブが定義され、表示ラベルが取得できること
 * 2. getGuideTabContent が各タブ（全6属性を網羅）の機能概要・目的・具体的な Before/After 編集結果例を返すこと
 * 3. createInitialGuidePreviewState が各属性のインタラクティブプレビュー用初期状態を返すこと
 * 4. resolveTextGuidePreviewOutput が文字種変換・カンマ区切り・箇条書き・自動改行・先頭空白を適用した結果を返すこと
 * 5. addChoiceGuidePreviewOption / moveChoiceGuidePreviewOption / removeChoiceGuidePreviewOption が本番同等に追加・重複除外・並び替え・削除時選択値補正を行うこと
 * 6. resolveDateGuidePreviewOutput が日付・日時の出力形式・曜日有無・箇条書き・範囲指定を適用した結果を返すこと
 * 7. resolveFiscalYearGuidePreviewOutput が年度の出力形式（西暦/和暦/和暦略称）および全角変換を適用した結果を返すこと
 */

describe("guide.utils & guide.constants", () => {
  it("5つのタブ定義と各タブの機能概要・目的・Before/After 具体例を取得できること", () => {
    expect(GUIDE_TABS).toEqual([
      "text",
      "choice",
      "date",
      "datetime",
      "fiscalYear",
    ]);
    expect(GUIDE_TAB_LABELS.text).toBe("文字列");
    expect(GUIDE_TAB_LABELS.choice).toContain("選択肢");
    expect(GUIDE_TAB_LABELS.date).toBe("日付");
    expect(GUIDE_TAB_LABELS.datetime).toBe("日時");
    expect(GUIDE_TAB_LABELS.fiscalYear).toBe("年度");

    expect(getGuideTabContent("date").title).toBe("日付");
    expect(getGuideTabContent("datetime").title).toBe("日時");

    for (const tab of GUIDE_TABS) {
      const content = getGuideTabContent(tab);
      expect(content.title.length).toBeGreaterThan(0);
      expect(content.purpose.length).toBeGreaterThan(0);
      expect(content.sections.length).toBeGreaterThan(0);
      for (const section of content.sections) {
        expect(section.examples.length).toBeGreaterThan(0);
        for (const ex of section.examples) {
          expect(ex.before.length).toBeGreaterThan(0);
          expect(ex.after.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it("文字列プレビューが初期状態および各種オプション変更に応じて変換結果を返すこと", () => {
    const initial = createInitialGuidePreviewState();
    const defaultOutput = resolveTextGuidePreviewOutput(initial.text);
    expect(defaultOutput).toContain("12,500");

    const fullwidthOutput = resolveTextGuidePreviewOutput({
      ...initial.text,
      rawValue: "ABC 1234 ｱｲｳ",
      commaSeparated: true,
      textCaseMode: "fullwidth",
      multiline: false,
      bulleted: false,
      autoWrapEnabled: false,
      leadingSpaceEnabled: false,
    });
    expect(fullwidthOutput).toBe("ＡＢＣ　１，２３４　アイウ");

    const bulletWrapOutput = resolveTextGuidePreviewOutput({
      ...initial.text,
      rawValue: "あいうえおかきくけこ",
      multiline: true,
      bulleted: true,
      commaSeparated: false,
      textCaseMode: "default",
      autoWrapEnabled: true,
      autoWrapLength: 5,
      leadingSpaceEnabled: true,
      leadingSpaceLength: 1,
    });
    expect(bulletWrapOutput).toBe(
      " ・あいう\n   えお\n   かき\n   くけ\n   こ",
    );

    expect(normalizeSingleLinePreviewText("1行目\n2行目\r\n3行目")).toBe(
      "1行目 2行目 3行目",
    );
    const singleLineOutput = resolveTextGuidePreviewOutput({
      ...initial.text,
      rawValue: "1行目\n1200",
      multiline: false,
      bulleted: false,
      commaSeparated: true,
    });
    expect(singleLineOutput).toBe("1行目 1,200");
  });

  it("選択肢プレビューが項目の追加（重複除外）・並び替え・削除時の選択値補正を行えること", () => {
    const initial = createInitialGuidePreviewState().choice;
    const added = addChoiceGuidePreviewOption(initial, " 要確認 ");
    expect(added.options).toEqual(["承認", "差戻", "保留", "要確認"]);

    const dupIgnored = addChoiceGuidePreviewOption(added, "承認");
    expect(dupIgnored.options).toEqual(["承認", "差戻", "保留", "要確認"]);

    const moved = moveChoiceGuidePreviewOption(added, 3, -1);
    expect(moved.options).toEqual(["承認", "差戻", "要確認", "保留"]);

    const removed = removeChoiceGuidePreviewOption(moved, 0);
    expect(removed.options).toEqual(["差戻", "要確認", "保留"]);
    expect(removed.defaultValue).toBe("");
    expect(removed.selectedValue).toBe("");
  });

  it("日付・日時プレビューが出力形式・箇条書き・範囲指定に応じて変換結果を返すこと", () => {
    const initial = createInitialGuidePreviewState();

    const dateWesternRange = resolveDateGuidePreviewOutput({
      ...initial.date,
      rawValue: "2026-04-01",
      dateOutputFormat: "western",
      bulleted: false,
      rangeEnabled: true,
      rangeDays: 2,
    });
    expect(dateWesternRange).toBe("2026/04/01 (水) ～ 2026/04/03 (金)");

    const dateJapanese = resolveDateGuidePreviewOutput({
      ...initial.date,
      rawValue: "2026-04-01",
      dateOutputFormat: "japanese",
      bulleted: false,
      rangeEnabled: false,
    });
    expect(dateJapanese).toBe("令和8年4月1日（水）");

    const datetimeSameDayRange = resolveDateGuidePreviewOutput({
      ...initial.datetime,
      rawValue: "2026-04-01 09:00",
      dateOutputFormat: "western",
      bulleted: true,
      rangeEnabled: true,
      rangeDays: 0,
      rangeHours: 2,
    });
    expect(datetimeSameDayRange).toBe("・2026/04/01 (水) 09:00 ～ 11:00");

    const singleFromMultiRow = resolveDateGuidePreviewOutput({
      ...initial.date,
      rawValue: "2026-04-01\n2026-04-05",
      dateOutputFormat: "western",
      bulleted: false,
      rangeEnabled: false,
    });
    expect(singleFromMultiRow).toBe("2026/04/01 (水)");

    expect(initial.date.includeWeekday).toBe(true);
    expect(initial.datetime.includeWeekday).toBe(true);

    const dateNoWeekday = resolveDateGuidePreviewOutput({
      ...initial.date,
      rawValue: "2026-04-01",
      dateOutputFormat: "western",
      includeWeekday: false,
      bulleted: false,
      rangeEnabled: false,
    });
    expect(dateNoWeekday).toBe("2026/04/01");

    const datetimeNoWeekday = resolveDateGuidePreviewOutput({
      ...initial.datetime,
      rawValue: "2026-04-01 09:00",
      dateOutputFormat: "japanese",
      includeWeekday: false,
      bulleted: false,
      rangeEnabled: false,
    });
    expect(datetimeNoWeekday).toBe("令和8年4月1日 09:00");
  });

  it("年度プレビューが出力形式・全角変換に応じて変換結果を返すこと", () => {
    const initial = createInitialGuidePreviewState();
    expect(
      resolveFiscalYearGuidePreviewOutput({
        ...initial.fiscalYear,
        rawValue: "2026",
        fiscalYearOutputFormat: "western",
        fullwidth: false,
      }),
    ).toBe("2026年度");
    expect(
      resolveFiscalYearGuidePreviewOutput({
        ...initial.fiscalYear,
        rawValue: "2026",
        fiscalYearOutputFormat: "japanese",
        fullwidth: false,
      }),
    ).toBe("令和8年度");
    expect(
      resolveFiscalYearGuidePreviewOutput({
        ...initial.fiscalYear,
        rawValue: "2026",
        fiscalYearOutputFormat: "japaneseShort",
        fullwidth: true,
      }),
    ).toBe("Ｒ８年度");
  });
});
