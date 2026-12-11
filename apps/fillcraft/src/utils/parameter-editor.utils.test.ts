import { describe, it, expect } from "vitest";
import {
  changeParameterType,
  addInlineOption,
  appendInlineOptions,
  removeInlineOption,
  moveInlineOption,
  resolveChoiceOptions,
} from "./parameter-editor.utils";
import type { ListSetRecord } from "../db/models/index";
import type {
  ChoiceParameterDefinition,
  ParameterDefinition,
} from "../types/domain/template.type";

/**
 * テスト仕様一覧:
 * 1. changeParameterType:
 *    - パラメータ名を引き継いで、5属性（text/radio/select/date/datetime）の適切な初期構成へ変換すること
 *    - radio <-> select 間の変換では既存の選択肢設定（listSetId, inlineOptions, defaultValue）を保持すること
 *    - date <-> datetime 間の変換では既存の日付設定（dateDefaultMode, dateOutputFormat, bulleted, rangeEnabled, rangeDays, rangeHours）を引き継ぐこと
 *    - text（bulleted=true）等から date / datetime へ変換したときは bulleted をオフにすること
 * 2. addInlineOption / appendInlineOptions / removeInlineOption / moveInlineOption:
 *    - 空文字・重複を除外して単一または複数の選択肢を追加すること
 *    - 指定インデックスの選択肢を削除し、defaultValue が削除された場合は空文字に補正すること
 *    - 上下方向（-1 / +1）に選択肢を安全に並び替えること
 * 3. resolveChoiceOptions:
 *    - listSetId と inlineOptions の両方が設定されている場合、リストセット項目＋追加項目を重複除去して結合すること
 *    - listSetId 未設定または未発見時は inlineOptions のみを返すこと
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

    it("date と datetime 間の変換時は dateDefaultMode・dateOutputFormat・bulleted・範囲指定設定を引き継ぎ、text からの変換時は引き継がないこと", () => {
      const bulletDateParam: ParameterDefinition = {
        name: "候補日",
        type: "date",
        dateDefaultMode: "empty",
        dateOutputFormat: "japanese",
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
  });

  describe("resolveChoiceOptions", () => {
    it("リストセット項目とインライン追加項目を重複除去して結合すること", () => {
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

      const combinedParam: ChoiceParameterDefinition = {
        name: "部署",
        type: "select",
        listSetId: 10,
        inlineOptions: ["営業", "企画"],
        defaultValue: "",
      };
      expect(resolveChoiceOptions(combinedParam, listSets)).toEqual([
        "開発",
        "営業",
        "企画",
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
