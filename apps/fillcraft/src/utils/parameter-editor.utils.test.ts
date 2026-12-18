import { describe, it, expect } from "vitest";
import {
  changeParameterType,
  addInlineOption,
  appendInlineOptions,
  removeInlineOption,
  moveInlineOption,
  resolveChoiceOptions,
  bindListSet,
  unbindListSet,
} from "./parameter-editor.utils";
import type { ListSetRecord } from "../db/models/index";
import type {
  ChoiceParameterDefinition,
  ParameterDefinition,
} from "../types/domain/template.type";

/**
 * テスト仕様一覧:
 * 1. changeParameterType:
 *    - パラメータ名を引き継いで、6属性（text/radio/select/date/datetime/fiscalYear）の適切な初期構成へ変換すること
 *    - radio <-> select 間の変換では既存の選択肢設定（listSetId, inlineOptions, defaultValue）を保持すること
 *    - date <-> datetime 間の変換では既存の日付設定（dateDefaultMode, dateOutputFormat, includeWeekday, bulleted, rangeEnabled, rangeDays, rangeHours）を引き継ぐこと
 *    - text（bulleted=true）等から date / datetime へ変換したときは bulleted をオフにすること
 * 2. addInlineOption / appendInlineOptions / removeInlineOption / moveInlineOption:
 *    - 空文字・重複を除外して単一または複数の選択肢を追加すること
 *    - 指定インデックスの選択肢を削除し、defaultValue が削除された場合は空文字に補正すること
 *    - 上下方向（-1 / +1）に選択肢を安全に並び替えること
 *    - リストセット紐づけ中（listSetId !== undefined）は編集操作を受け付けないこと
 * 3. bindListSet / unbindListSet:
 *    - リストセット紐づけ時に listSetId を設定して inlineOptions をクリアし、無効な defaultValue をリセットすること
 *    - リストセット解除時に listSetId・inlineOptions・defaultValue をリセットすること
 * 4. resolveChoiceOptions:
 *    - listSetId が設定されている場合、リストセット項目のみを重複除去して返すこと（inlineOptions は含めない）
 *    - listSetId 未設定時は inlineOptions のみを返すこと
 */

describe("parameter-editor.utils", () => {
  describe("changeParameterType", () => {
    it("パラメータ名を引き継いで各属性のデフォルト定義へ変換すること", () => {
      const base: ParameterDefinition = {
        name: "対象日",
        type: "text",
        multiline: false,
        bulleted: false,
        defaultValue: "abc",
      };

      expect(changeParameterType(base, "date")).toEqual({
        name: "対象日",
        type: "date",
        dateDefaultMode: "today",
        dateOutputFormat: "western",
      });
      expect(changeParameterType(base, "datetime")).toEqual({
        name: "対象日",
        type: "datetime",
        dateDefaultMode: "today",
        dateOutputFormat: "western",
      });
      expect(changeParameterType(base, "radio")).toEqual({
        name: "対象日",
        type: "radio",
        inlineOptions: [],
        defaultValue: "",
      });
      expect(changeParameterType(base, "fiscalYear")).toEqual({
        name: "対象日",
        type: "fiscalYear",
        fiscalYearOutputFormat: "western",
        fullwidth: false,
      });
    });

    it("radio と select 間の変換時は既存の選択肢設定を引き継ぐこと", () => {
      const radioParam: ChoiceParameterDefinition = {
        name: "区分",
        type: "radio",
        listSetId: 3,
        inlineOptions: ["A", "B"],
        defaultValue: "A",
      };

      expect(changeParameterType(radioParam, "select")).toEqual({
        ...radioParam,
        type: "select",
      });
    });

    it("date と datetime 間の変換時は dateDefaultMode・dateOutputFormat・includeWeekday・bulleted・範囲指定設定を引き継ぎ、text からの変換時は引き継がないこと", () => {
      const bulletDateParam: ParameterDefinition = {
        name: "候補日",
        type: "date",
        dateDefaultMode: "empty",
        dateOutputFormat: "japanese",
        includeWeekday: false,
        bulleted: true,
        rangeEnabled: true,
        rangeDays: 2,
        rangeHours: 4,
      };
      expect(changeParameterType(bulletDateParam, "datetime")).toEqual({
        name: "候補日",
        type: "datetime",
        dateDefaultMode: "empty",
        dateOutputFormat: "japanese",
        includeWeekday: false,
        bulleted: true,
        rangeEnabled: true,
        rangeDays: 2,
        rangeHours: 4,
      });

      const bulletTextParam: ParameterDefinition = {
        name: "メモ",
        type: "text",
        multiline: true,
        bulleted: true,
        defaultValue: "",
      };
      const converted = changeParameterType(bulletTextParam, "date");
      expect(converted.type).toBe("date");
      expect("bulleted" in converted ? converted.bulleted : false).toBeFalsy();
    });
  });

  describe("インライン選択肢操作", () => {
    const baseChoice: ChoiceParameterDefinition = {
      name: "優先度",
      type: "radio",
      inlineOptions: ["高", "中"],
      defaultValue: "中",
    };

    it("空文字や重複を避けてインライン選択肢を追加すること", () => {
      const added = addInlineOption(baseChoice, " 低 ");
      expect(added.inlineOptions).toEqual(["高", "中", "低"]);

      expect(addInlineOption(added, "高").inlineOptions).toEqual([
        "高",
        "中",
        "低",
      ]);
      expect(addInlineOption(added, "   ").inlineOptions).toEqual([
        "高",
        "中",
        "低",
      ]);
    });

    it("複数リストセット等の項目を一括追加する際、空文字や既存・入力内の重複を除外すること", () => {
      const merged = appendInlineOptions(baseChoice, [
        "中",
        " 低 ",
        "",
        "保留",
        "低",
      ]);
      expect(merged.inlineOptions).toEqual(["高", "中", "低", "保留"]);
      expect(appendInlineOptions(baseChoice, ["高", "  "])).toBe(baseChoice);
    });

    it("選択肢削除時に defaultValue と一致する場合は空文字へ補正すること", () => {
      const removed = removeInlineOption(baseChoice, 1);
      expect(removed.inlineOptions).toEqual(["高"]);
      expect(removed.defaultValue).toBe("");
    });

    it("選択肢を上下に移動し、範囲外移動は無視すること", () => {
      expect(moveInlineOption(baseChoice, 1, -1).inlineOptions).toEqual([
        "中",
        "高",
      ]);
      expect(moveInlineOption(baseChoice, 0, -1).inlineOptions).toEqual([
        "高",
        "中",
      ]);
    });

    it("リストセット紐づけ中はインライン選択肢の追加・削除・並び替えを行わないこと", () => {
      const boundChoice: ChoiceParameterDefinition = {
        name: "優先度",
        type: "select",
        listSetId: 5,
        inlineOptions: ["仮"],
        defaultValue: "高",
      };
      expect(addInlineOption(boundChoice, "低")).toBe(boundChoice);
      expect(appendInlineOptions(boundChoice, ["低"])).toBe(boundChoice);
      expect(removeInlineOption(boundChoice, 0)).toBe(boundChoice);
      expect(moveInlineOption(boundChoice, 0, 1)).toBe(boundChoice);
    });
  });

  describe("bindListSet / unbindListSet", () => {
    const now = new Date();
    const listSet: ListSetRecord = {
      id: 10,
      name: "部署",
      options: ["開発", "営業", "開発"],
      createdAt: now,
      updatedAt: now,
    };

    it("bindListSet で listSetId を設定し inlineOptions を空にし、有効な defaultValue のみ保持すること", () => {
      const base: ChoiceParameterDefinition = {
        name: "部署",
        type: "select",
        inlineOptions: ["総務"],
        defaultValue: "開発",
      };
      expect(bindListSet(base, listSet)).toEqual({
        name: "部署",
        type: "select",
        listSetId: 10,
        inlineOptions: [],
        defaultValue: "開発",
      });

      const invalidDefault: ChoiceParameterDefinition = {
        ...base,
        defaultValue: "総務",
      };
      expect(bindListSet(invalidDefault, listSet).defaultValue).toBe("");
    });

    it("unbindListSet で listSetId・inlineOptions・defaultValue をリセットすること", () => {
      const bound: ChoiceParameterDefinition = {
        name: "部署",
        type: "select",
        listSetId: 10,
        inlineOptions: ["残骸"],
        defaultValue: "開発",
      };
      expect(unbindListSet(bound)).toEqual({
        name: "部署",
        type: "select",
        listSetId: undefined,
        inlineOptions: [],
        defaultValue: "",
      });
    });
  });

  describe("resolveChoiceOptions", () => {
    it("リストセット紐づけ時はセット内の項目のみ返し、未紐づけ時はインライン選択肢のみ返すこと", () => {
      const now = new Date();
      const listSets: ListSetRecord[] = [
        {
          id: 10,
          name: "部署",
          options: ["開発", "営業"],
          createdAt: now,
          updatedAt: now,
        },
      ];

      const boundParam: ChoiceParameterDefinition = {
        name: "部署",
        type: "select",
        listSetId: 10,
        inlineOptions: ["営業", "企画"],
        defaultValue: "",
      };
      expect(resolveChoiceOptions(boundParam, listSets)).toEqual([
        "開発",
        "営業",
      ]);

      const inlineOnlyParam: ChoiceParameterDefinition = {
        name: "独自",
        type: "radio",
        inlineOptions: ["はい", "いいえ"],
        defaultValue: "",
      };
      expect(resolveChoiceOptions(inlineOnlyParam, listSets)).toEqual([
        "はい",
        "いいえ",
      ]);
    });
  });
});
