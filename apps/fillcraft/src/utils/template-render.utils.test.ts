import { describe, it, expect } from "vitest";
import {
  formatBulletedText,
  formatDateParameterValue,
  getInitialParameterValues,
  resolveParameterOutputText,
  buildTemplateOutputSegments,
  renderOutputPlainText,
  countOutputMetrics,
} from "./template-render.utils";
import type { ParameterDefinition } from "../types/domain/template.type";

/**
 * テスト仕様一覧:
 * 1. formatBulletedText:
 *    - 複数行テキストの各非空行の行頭に「・」を自動付与すること
 *    - すでに「・」で始まる行には二重付与しないこと
 *    - 空行や空白のみの行には「・」を付与しないこと
 * 2. formatDateParameterValue:
 *    - date / datetime を指定フォーマット（western / japanese / compact）へ変換すること
 *    - 和暦の1年目は「元年」と表記し、明治より前は西暦へフォールバックすること
 *    - compact の datetime では秒・ミリ秒を含む場合はその値を、未指定時は 00000 を出力すること
 *    - 空文字または不正な日付文字列の場合は空文字を返すこと
 * 3. getInitialParameterValues:
 *    - text / radio / select はそれぞれの defaultValue を設定すること
 *    - date（today）は基準日当日の "yyyy-MM-dd"、date（empty）は空文字を設定すること
 *    - datetime（today）は基準日当日の秒・ミリ秒付き "yyyy-MM-dd HH:mm:ss.SSS"、datetime（empty）は空文字を設定すること
 * 4. resolveParameterOutputText:
 *    - 複数行かつ bulleted=true の text は各行頭に「・」を付与した文字列を返すこと
 *    - 単一行かつ bulleted=true の場合は箇条書き変換を行わないこと
 * 5. buildTemplateOutputSegments / renderOutputPlainText / countOutputMetrics:
 *    - 本文を通常テキストとパラメータトークンのセグメントに分割すること
 *    - 入力値が空のパラメータは "{{パラメータ名}}" を保持し isEmpty=true とすること
 *    - activeParamName と一致するパラメータトークンに isActive=true を付与すること
 *    - 前後に空白付きで記述された "{{ パラメータ名 }}" も対応する値へ置換すること
 *    - renderOutputPlainText で結合結果が得られ、countOutputMetrics で文字数と行数を算出すること
 */

describe("template-render.utils", () => {
  describe("formatBulletedText", () => {
    it("各非空行の行頭に「・」を自動付与し、既存の「・」や空行は適切に扱うこと", () => {
      const input = "課題Aの調査\n・課題Bの実装\n\n  \n課題Cの確認";
      expect(formatBulletedText(input)).toBe(
        "・課題Aの調査\n・課題Bの実装\n\n  \n・課題Cの確認",
      );
    });
  });

  describe("formatDateParameterValue", () => {
    it("date 型の yyyy-MM-dd を yyyy/MM/dd (EEE) へ変換すること", () => {
      expect(formatDateParameterValue("2026-12-06", "date")).toBe(
        "2026/12/06 (日)",
      );
    });

    it("datetime 型の yyyy-MM-dd HH:mm を yyyy/MM/dd (EEE) HH:mm へ変換すること", () => {
      expect(formatDateParameterValue("2026-12-06 09:05", "datetime")).toBe(
        "2026/12/06 (日) 09:05",
      );
      expect(
        formatDateParameterValue("2026-12-06 09:05:12.345", "datetime"),
      ).toBe("2026/12/06 (日) 09:05");
    });

    it("和暦（japanese）フォーマットでゼロ埋めなし・全角括弧・スペースなし・元年表記・明治以前フォールバックで変換すること", () => {
      expect(formatDateParameterValue("2026-12-09", "date", "japanese")).toBe(
        "令和8年12月9日（水）",
      );
      expect(
        formatDateParameterValue(
          "2026-12-09 22:17:05.123",
          "datetime",
          "japanese",
        ),
      ).toBe("令和8年12月9日（水）22:17");
      expect(formatDateParameterValue("2019-05-01", "date", "japanese")).toBe(
        "令和元年5月1日（水）",
      );
      expect(formatDateParameterValue("1867-12-31", "date", "japanese")).toBe(
        "1867/12/31 (火)",
      );
    });

    it("西暦8桁／タイムスタンプ（compact）フォーマットで日付は8桁・日時はミリ秒まで17桁で変換すること", () => {
      expect(formatDateParameterValue("2026-12-09", "date", "compact")).toBe(
        "20261209",
      );
      expect(
        formatDateParameterValue(
          "2026-12-09 22:17:05.042",
          "datetime",
          "compact",
        ),
      ).toBe("20261209221705042");
      expect(
        formatDateParameterValue("2026-12-09 22:17", "datetime", "compact"),
      ).toBe("20261209221700000");
    });

    it("空文字または不正な日付文字列の場合は空文字を返すこと", () => {
      expect(formatDateParameterValue("", "date")).toBe("");
      expect(formatDateParameterValue("invalid-date", "datetime")).toBe("");
    });
  });

  describe("getInitialParameterValues", () => {
    it("各パラメータ属性の初期値設定（today / empty / defaultValue）に従って初期値マップを生成すること", () => {
      const params: ParameterDefinition[] = [
        {
          name: "宛先",
          type: "text",
          multiline: false,
          bulleted: false,
          defaultValue: "関係者各位",
        },
        {
          name: "区分",
          type: "select",
          inlineOptions: ["報告", "相談"],
          defaultValue: "報告",
        },
        {
          name: "報告日",
          type: "date",
          dateDefaultMode: "today",
        },
        {
          name: "予備日",
          type: "date",
          dateDefaultMode: "empty",
        },
        {
          name: "開始日時",
          type: "datetime",
          dateDefaultMode: "today",
        },
        {
          name: "終了日時",
          type: "datetime",
          dateDefaultMode: "empty",
        },
      ];

      const fixedNow = new Date(2026, 11, 6, 14, 8, 9, 45); // 2026-12-06 14:08:09.045
      expect(getInitialParameterValues(params, fixedNow)).toEqual({
        宛先: "関係者各位",
        区分: "報告",
        報告日: "2026-12-06",
        予備日: "",
        開始日時: "2026-12-06 14:08:09.045",
        終了日時: "",
      });
    });
  });

  describe("resolveParameterOutputText", () => {
    it("複数行かつ bulleted=true の文字列のみ行頭「・」を付与すること", () => {
      const multilineParam: ParameterDefinition = {
        name: "作業内容",
        type: "text",
        multiline: true,
        bulleted: true,
        defaultValue: "",
      };
      expect(resolveParameterOutputText(multilineParam, "設計\n実装")).toBe(
        "・設計\n・実装",
      );

      const singlelineParam: ParameterDefinition = {
        name: "件名",
        type: "text",
        multiline: false,
        bulleted: true,
        defaultValue: "",
      };
      expect(resolveParameterOutputText(singlelineParam, "設計\n実装")).toBe(
        "設計\n実装",
      );
    });

    it("date / datetime の dateOutputFormat に応じた出力形式を解決すること", () => {
      const jpDate: ParameterDefinition = {
        name: "日付",
        type: "date",
        dateDefaultMode: "today",
        dateOutputFormat: "japanese",
      };
      expect(resolveParameterOutputText(jpDate, "2026-12-09")).toBe(
        "令和8年12月9日（水）",
      );

      const compactDateTime: ParameterDefinition = {
        name: "日時",
        type: "datetime",
        dateDefaultMode: "today",
        dateOutputFormat: "compact",
      };
      expect(
        resolveParameterOutputText(compactDateTime, "2026-12-09 22:17:05.123"),
      ).toBe("20261209221705123");
    });
  });

  describe("buildTemplateOutputSegments & countOutputMetrics", () => {
    it("入力値とアクティブパラメータに応じた出力セグメントを生成し、文字数・行数を集計すること", () => {
      const params: ParameterDefinition[] = [
        {
          name: "宛先",
          type: "text",
          multiline: false,
          bulleted: false,
          defaultValue: "",
        },
        {
          name: "日時",
          type: "datetime",
          dateDefaultMode: "today",
        },
        {
          name: "作業",
          type: "text",
          multiline: true,
          bulleted: true,
          defaultValue: "",
        },
      ];

      const content =
        "{{ 宛先 }} 様\n日時: {{日時}}\n内容:\n{{作業}}\n確認お願いします。";
      const values = {
        宛先: "田中",
        日時: "2026-12-06 10:30",
        作業: "",
      };

      const segments = buildTemplateOutputSegments(
        content,
        params,
        values,
        "日時",
      );

      expect(segments).toEqual([
        {
          text: "田中",
          isParameter: true,
          paramName: "宛先",
          isActive: false,
          isEmpty: false,
        },
        { text: " 様\n日時: ", isParameter: false },
        {
          text: "2026/12/06 (日) 10:30",
          isParameter: true,
          paramName: "日時",
          isActive: true,
          isEmpty: false,
        },
        { text: "\n内容:\n", isParameter: false },
        {
          text: "{{作業}}",
          isParameter: true,
          paramName: "作業",
          isActive: false,
          isEmpty: true,
        },
        { text: "\n確認お願いします。", isParameter: false },
      ]);

      const plainText = renderOutputPlainText(segments);
      expect(plainText).toBe(
        "田中 様\n日時: 2026/12/06 (日) 10:30\n内容:\n{{作業}}\n確認お願いします。",
      );

      expect(countOutputMetrics(plainText)).toEqual({
        charCount: plainText.length,
        lineCount: 5,
      });
      expect(countOutputMetrics("")).toEqual({ charCount: 0, lineCount: 0 });
    });
  });
});
