import { describe, it, expect } from "vitest";
import {
  extractParameterNames,
  createDefaultParameter,
  syncParametersWithContent,
} from "./template-parser.utils";
import type { ParameterDefinition } from "../types/domain/template.type";

/**
 * テスト仕様一覧:
 * 1. extractParameterNames:
 *    - 本文から {{パラメータ名}} を出現順に抽出すること
 *    - 同一パラメータ名が複数回出現した場合、重複を除去し最初の出現順を維持すること
 *    - 前後の空白をトリムし、空の {{}} や空白のみの {{   }} は無視すること
 *    - 改行を含む不正なプレースホルダーはパラメータとして抽出しないこと
 * 2. createDefaultParameter:
 *    - 指定名に対して初期属性「文字列（text）」（1行・箇条書きなし・初期値空）の定義を生成すること
 * 3. syncParametersWithContent:
 *    - 新規に追加されたパラメータをデフォルト属性「文字列」として追加すること
 *    - 既存と同名のパラメータは元の属性設定（radio/select/date/datetime 等）を保持すること
 *    - 本文から削除されたパラメータは結果から除外すること
 *    - 結果の並び順を本文内のパラメータ出現順に一致させること
 */

describe("template-parser.utils", () => {
  describe("extractParameterNames", () => {
    it("本文から {{パラメータ名}} を出現順に抽出すること", () => {
      const content =
        "{{宛先}} 様\nいつもお世話になっております。{{担当}}です。日程は{{面談日時}}でお願いします。";
      expect(extractParameterNames(content)).toEqual([
        "宛先",
        "担当",
        "面談日時",
      ]);
    });

    it("同一パラメータ名が複数回出現した場合、重複を除去し最初の出現順を維持すること", () => {
      const content =
        "{{名前}}さん、こんにちは。{{名前}}さんの予定は{{日付}}です。";
      expect(extractParameterNames(content)).toEqual(["名前", "日付"]);
    });

    it("前後の空白をトリムし、空や空白のみのプレースホルダーは無視すること", () => {
      const content = "{{ 宛先 }} / {{}} / {{   }} / {{ 件名 }}";
      expect(extractParameterNames(content)).toEqual(["宛先", "件名"]);
    });

    it("改行を含む不正なプレースホルダーは抽出しないこと", () => {
      const content = "{{正常}}\n{{改行\nを含む}}\n{{正常2}}";
      expect(extractParameterNames(content)).toEqual(["正常", "正常2"]);
    });
  });

  describe("createDefaultParameter", () => {
    it("指定名に対して初期属性「文字列（text）」（1行・箇条書きなし・初期値空）の定義を生成すること", () => {
      expect(createDefaultParameter("件名")).toEqual({
        name: "件名",
        type: "text",
        multiline: false,
        bulleted: false,
        defaultValue: "",
      });
    });
  });

  describe("syncParametersWithContent", () => {
    it("既存同名パラメータの設定を保持しつつ、新規追加・削除・順序変更を同期すること", () => {
      const existing: ParameterDefinition[] = [
        {
          name: "旧項目",
          type: "text",
          multiline: false,
          bulleted: false,
          defaultValue: "old",
        },
        {
          name: "優先度",
          type: "radio",
          optionSource: "inline",
          inlineOptions: ["高", "中", "低"],
          defaultValue: "中",
        },
        {
          name: "期日",
          type: "date",
          dateDefaultMode: "today",
        },
      ];

      const newContent = "期日: {{期日}}\n新規: {{備考}}\n優先度: {{優先度}}";
      const synced = syncParametersWithContent(newContent, existing);

      expect(synced).toEqual([
        {
          name: "期日",
          type: "date",
          dateDefaultMode: "today",
        },
        {
          name: "備考",
          type: "text",
          multiline: false,
          bulleted: false,
          defaultValue: "",
        },
        {
          name: "優先度",
          type: "radio",
          optionSource: "inline",
          inlineOptions: ["高", "中", "低"],
          defaultValue: "中",
        },
      ]);
    });
  });
});
