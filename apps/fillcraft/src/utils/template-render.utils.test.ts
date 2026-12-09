import { describe, it, expect } from "vitest";
import {
  formatBulletedText,
  formatDateParameterValue,
  parseDateListValues,
  serializeDateListValues,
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
 *    - date / datetime で bulleted=true の場合、未入力行を除外し有効な各行を指定形式で変換して行頭「・」を付与し改行連結すること（全行空なら空文字を返すこと）
 * 5. parseDateListValues / serializeDateListValues:
 *    - 空文字は 1 要素の空配列 [""] としてパースし、改行区切り文字列を配列へ相互変換すること
 *    - textCaseMode（default / fullwidth / halfwidth）により英数字・記号・スペース・カタカナを変換すること
 *    - commaSeparated=true で文字列内の数値部分を3桁カンマ区切りに変換すること（小数部は区切らない）
 *    - 編集順「カンマ区切り → 先頭半角空白（＋箇条書き） → 自動改行 → 全角/半角変換」に従い処理すること
 *    - 全角変換時は先頭半角空白を2桁＝全角空白1つ（余り1桁は半角空白）へ換算し、箇条書きの2行目以降は全角空白1つを追加すること
 *    - デフォルト・半角変換時は箇条書きの「・」を全角のまま維持し、2行目以降は半角空白2つを追加すること
 *    - 自動改行時は半角カナ濁点・半濁点ペアを1文字として扱い分断しないこと
 *    - 複数行途中の空行には先頭半角空白や「・」を付与しないこと
 *    - 入力が空文字の場合はオプションに関わらず空文字を返すこと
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

    it("textCaseMode に応じて英数字・記号・スペース・カタカナ（濁点・半濁点含む）を全角または半角へ変換すること", () => {
      const fullwidthParam: ParameterDefinition = {
        name: "全角項目",
        type: "text",
        multiline: false,
        bulleted: false,
        defaultValue: "",
        textCaseMode: "fullwidth",
      };
      expect(
        resolveParameterOutputText(
          fullwidthParam,
          "ABC 123!ｶﾞｷﾞｸﾞｹﾞｺﾞ ﾊﾟﾋﾟﾌﾟﾍﾟﾎﾟ ｳﾞｱｲ",
        ),
      ).toBe("ＡＢＣ　１２３！ガギグゲゴ　パピプペポ　ヴアイ");

      const halfwidthParam: ParameterDefinition = {
        name: "半角項目",
        type: "text",
        multiline: false,
        bulleted: false,
        defaultValue: "",
        textCaseMode: "halfwidth",
      };
      expect(
        resolveParameterOutputText(
          halfwidthParam,
          "ＡＢＣ　１２３！ガギグゲゴ　パピプペポ　ヴアイあいう漢字",
        ),
      ).toBe("ABC 123!ｶﾞｷﾞｸﾞｹﾞｺﾞ ﾊﾟﾋﾟﾌﾟﾍﾟﾎﾟ ｳﾞｱｲあいう漢字");
    });

    it("commaSeparated=true で文字列内の数値部分を3桁カンマ区切りに変換し、全角変換と併用時はカンマも全角化すること", () => {
      const commaOnly: ParameterDefinition = {
        name: "金額",
        type: "text",
        multiline: false,
        bulleted: false,
        defaultValue: "",
        commaSeparated: true,
      };
      expect(
        resolveParameterOutputText(commaOnly, "合計10000円、差額-1234.5678円"),
      ).toBe("合計10,000円、差額-1,234.5678円");

      const commaAndFull: ParameterDefinition = {
        name: "全角金額",
        type: "text",
        multiline: false,
        bulleted: false,
        defaultValue: "",
        textCaseMode: "fullwidth",
        commaSeparated: true,
      };
      expect(resolveParameterOutputText(commaAndFull, "合計10000円")).toBe(
        "合計１０，０００円",
      );
    });

    it("1行入力でも自動改行・先頭半角空白が有効になり、デフォルト・全角変換それぞれの空白換算と折り返し規則が適用されること", () => {
      const defaultWrapped: ParameterDefinition = {
        name: "本文デフォルト",
        type: "text",
        multiline: false,
        bulleted: false,
        defaultValue: "",
        textCaseMode: "default",
        autoWrapEnabled: true,
        autoWrapLength: 10,
        leadingSpaceEnabled: true,
        leadingSpaceLength: 2,
      };
      expect(
        resolveParameterOutputText(defaultWrapped, "123456789012345"),
      ).toBe("  12345678\n  9012345");

      const fullwidthWrapped: ParameterDefinition = {
        name: "本文全角",
        type: "text",
        multiline: false,
        bulleted: false,
        defaultValue: "",
        textCaseMode: "fullwidth",
        autoWrapEnabled: true,
        autoWrapLength: 10,
        leadingSpaceEnabled: true,
        leadingSpaceLength: 2,
      };
      expect(
        resolveParameterOutputText(fullwidthWrapped, "123456789012345"),
      ).toBe("　１２３４５６７８９\n　０１２３４５");

      const oddSpaceFullwidth: ParameterDefinition = {
        name: "奇数桁全角",
        type: "text",
        multiline: false,
        bulleted: false,
        defaultValue: "",
        textCaseMode: "fullwidth",
        leadingSpaceEnabled: true,
        leadingSpaceLength: 3,
      };
      expect(resolveParameterOutputText(oddSpaceFullwidth, "ABC")).toBe(
        "　 ＡＢＣ",
      );
    });

    it("全角変換＋箇条書き＋先頭半角空白＋自動改行では、先頭2桁を全角空白1つ・2行目以降を全角空白追加として各行20文字以内で揃えること", () => {
      const param: ParameterDefinition = {
        name: "全角箇条書き長文",
        type: "text",
        multiline: true,
        bulleted: true,
        defaultValue: "",
        textCaseMode: "fullwidth",
        autoWrapEnabled: true,
        autoWrapLength: 20,
        leadingSpaceEnabled: true,
        leadingSpaceLength: 2,
      };
      const input =
        "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろ1234567890\nabcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
      expect(resolveParameterOutputText(param, input)).toBe(
        [
          "　・あいうえおかきくけこさしすせそたちつ",
          "　　てとなにぬねのはひふへほまみむめもや",
          "　　ゆよらりるれろ１２３４５６７８９０",
          "　・ａｂｃｄｅｆｇｈｉｊｋｌｍｎｏｐｑｒ",
          "　　ｓｔｕｖｗｘｙｚＡＢＣＤＥＦＧＨＩＪ",
          "　　ＫＬＭＮＯＰＱＲＳＴＵＶＷＸＹＺ",
        ].join("\n"),
      );
    });

    it("半角変換＋箇条書き＋先頭半角空白＋自動改行では「・」を全角のまま維持し、2行目以降に半角空白2つを追加すること", () => {
      const param: ParameterDefinition = {
        name: "半角箇条書き",
        type: "text",
        multiline: true,
        bulleted: true,
        defaultValue: "",
        textCaseMode: "halfwidth",
        autoWrapEnabled: true,
        autoWrapLength: 10,
        leadingSpaceEnabled: true,
        leadingSpaceLength: 2,
      };
      expect(
        resolveParameterOutputText(param, "ＡＢＣＤＥＦＧＨＩＪＫＬ"),
      ).toBe("  ・ABCDEFG\n    HIJKL");
    });

    it("自動改行＋全角変換の併用時に半角カナ濁点・半濁点ペアが改行境界で分断されないこと", () => {
      const param: ParameterDefinition = {
        name: "濁点境界テスト",
        type: "text",
        multiline: false,
        bulleted: false,
        defaultValue: "",
        textCaseMode: "fullwidth",
        autoWrapEnabled: true,
        autoWrapLength: 3,
      };
      expect(resolveParameterOutputText(param, "ｶﾞｷﾞｸﾞｹﾞｺﾞ")).toBe(
        "ガギグ\nゲゴ",
      );
    });

    it("箇条書き有効時に先頭半角空白と自動改行を併用すると、2行目以降は「・」分の半角空白2個を追加して折り返し、空行は無変換とすること", () => {
      const bulletedOnlySpaces: ParameterDefinition = {
        name: "一覧",
        type: "text",
        multiline: true,
        bulleted: true,
        defaultValue: "",
        leadingSpaceEnabled: true,
        leadingSpaceLength: 2,
      };
      expect(
        resolveParameterOutputText(bulletedOnlySpaces, "項目A\n\n・項目B"),
      ).toBe("  ・項目A\n\n  ・項目B");

      const bulletedWrappedNoLead: ParameterDefinition = {
        name: "折り返し一覧",
        type: "text",
        multiline: true,
        bulleted: true,
        defaultValue: "",
        autoWrapEnabled: true,
        autoWrapLength: 6,
      };
      expect(
        resolveParameterOutputText(
          bulletedWrappedNoLead,
          "あいうえおかきくけこ",
        ),
      ).toBe("・あいうえお\n  かきくけ\n  こ");

      const bulletedWrappedWithLead: ParameterDefinition = {
        name: "インデント折り返し一覧",
        type: "text",
        multiline: true,
        bulleted: true,
        defaultValue: "",
        autoWrapEnabled: true,
        autoWrapLength: 10,
        leadingSpaceEnabled: true,
        leadingSpaceLength: 2,
      };
      expect(
        resolveParameterOutputText(
          bulletedWrappedWithLead,
          "123456789012345\n\n次行",
        ),
      ).toBe("  ・1234567\n    890123\n    45\n\n  ・次行");
    });

    it("入力が空文字の場合は各種編集オプションが有効でも空文字を返すこと", () => {
      const param: ParameterDefinition = {
        name: "空テスト",
        type: "text",
        multiline: true,
        bulleted: true,
        defaultValue: "",
        textCaseMode: "fullwidth",
        commaSeparated: true,
        autoWrapEnabled: true,
        autoWrapLength: 10,
        leadingSpaceEnabled: true,
        leadingSpaceLength: 2,
      };
      expect(resolveParameterOutputText(param, "")).toBe("");
    });

    it("date / datetime で bulleted=true の場合、未入力行を除外し有効な各行を指定形式で変換して「・」付き改行で出力すること", () => {
      const bulletDate: ParameterDefinition = {
        name: "候補日",
        type: "date",
        dateDefaultMode: "today",
        dateOutputFormat: "western",
        bulleted: true,
      };
      expect(
        resolveParameterOutputText(bulletDate, "2026-12-09\n\n2026-12-10"),
      ).toBe("・2026/12/09 (水)\n・2026/12/10 (木)");
      expect(resolveParameterOutputText(bulletDate, "\n")).toBe("");

      const bulletDateTimeJp: ParameterDefinition = {
        name: "候補日時",
        type: "datetime",
        dateDefaultMode: "empty",
        dateOutputFormat: "japanese",
        bulleted: true,
      };
      expect(
        resolveParameterOutputText(
          bulletDateTimeJp,
          "2026-12-09 10:00\n2026-12-10 15:30",
        ),
      ).toBe("・令和8年12月9日（水）10:00\n・令和8年12月10日（木）15:30");
    });
  });

  describe("parseDateListValues & serializeDateListValues", () => {
    it("日付リスト文字列と行配列を相互変換し、空文字時は1行分の空要素配列を返すこと", () => {
      expect(parseDateListValues("")).toEqual([""]);
      expect(parseDateListValues("2026-12-09")).toEqual(["2026-12-09"]);
      expect(parseDateListValues("2026-12-09\n\n2026-12-10")).toEqual([
        "2026-12-09",
        "",
        "2026-12-10",
      ]);

      expect(serializeDateListValues([])).toBe("");
      expect(serializeDateListValues([""])).toBe("");
      expect(serializeDateListValues(["2026-12-09", "2026-12-10"])).toBe(
        "2026-12-09\n2026-12-10",
      );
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
