import { describe, it, expect } from "vitest";
import {
  buildNextDateListItemValue,
  formatBulletedText,
  formatDateParameterValue,
  formatFiscalYearValue,
  getFiscalYearOptions,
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
 *    - date / datetime を指定フォーマット（western / japanese / compact）および曜日有無（includeWeekday）に応じて変換すること
 *    - 和暦の1年目は「元年」と表記し、明治より前は西暦へフォールバックすること
 *    - includeWeekday=false 時は western / japanese から曜日表記を除外すること（compact には影響しないこと）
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
 *    - date / datetime で rangeEnabled=true の場合、開始日付・日時から経過日数（datetime のみ経過時間も加算）した終了日付・日時を算出し「<開始> ～ <終了>」形式で出力すること（datetime かつ西暦/和暦で同日の場合は終了側を HH:mm のみ出力、bulleted=true 併用時は各行「・<開始> ～ <終了>」）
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

    it("includeWeekday=false を指定した場合、western / japanese から曜日表記を除外すること（compact は不変）", () => {
      expect(
        formatDateParameterValue("2026-12-09", "date", "western", false),
      ).toBe("2026/12/09");
      expect(
        formatDateParameterValue(
          "2026-12-09 22:17",
          "datetime",
          "western",
          false,
        ),
      ).toBe("2026/12/09 22:17");
      expect(
        formatDateParameterValue("2026-12-09", "date", "japanese", false),
      ).toBe("令和8年12月9日");
      expect(
        formatDateParameterValue(
          "2026-12-09 22:17",
          "datetime",
          "japanese",
          false,
        ),
      ).toBe("令和8年12月9日 22:17");
      expect(
        formatDateParameterValue("1867-12-31", "date", "japanese", false),
      ).toBe("1867/12/31");
      expect(
        formatDateParameterValue("2026-12-09", "date", "compact", false),
      ).toBe("20261209");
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

    it("date で rangeEnabled=true の場合、開始日から経過日数を加算した範囲文字列を指定出力形式で返すこと（rangeHours は無視）", () => {
      const rangeDateWestern: ParameterDefinition = {
        name: "作業期間",
        type: "date",
        dateDefaultMode: "today",
        dateOutputFormat: "western",
        rangeEnabled: true,
        rangeDays: 3,
        rangeHours: 5,
      };
      expect(resolveParameterOutputText(rangeDateWestern, "2026-12-30")).toBe(
        "2026/12/30 (水) ～ 2027/01/02 (土)",
      );

      const rangeDateJapanese: ParameterDefinition = {
        name: "和暦期間",
        type: "date",
        dateDefaultMode: "today",
        dateOutputFormat: "japanese",
        rangeEnabled: true,
        rangeDays: 0,
      };
      expect(resolveParameterOutputText(rangeDateJapanese, "2026-12-11")).toBe(
        "令和8年12月11日（金） ～ 令和8年12月11日（金）",
      );

      const rangeDateCompact: ParameterDefinition = {
        name: "数値期間",
        type: "date",
        dateDefaultMode: "empty",
        dateOutputFormat: "compact",
        rangeEnabled: true,
        rangeDays: 1,
      };
      expect(resolveParameterOutputText(rangeDateCompact, "2026-12-11")).toBe(
        "20261211 ～ 20261212",
      );
      expect(resolveParameterOutputText(rangeDateCompact, "")).toBe("");
    });

    it("datetime で rangeEnabled=true の場合、開始日時から経過日数・時間を加算した範囲文字列を返すこと", () => {
      const rangeDateTimeWestern: ParameterDefinition = {
        name: "メンテ日時",
        type: "datetime",
        dateDefaultMode: "today",
        dateOutputFormat: "western",
        rangeEnabled: true,
        rangeDays: 1,
        rangeHours: 2,
      };
      expect(
        resolveParameterOutputText(rangeDateTimeWestern, "2026-12-11 15:00"),
      ).toBe("2026/12/11 (金) 15:00 ～ 2026/12/12 (土) 17:00");

      const rangeDateTimeSameDayWestern: ParameterDefinition = {
        name: "同日西暦日時",
        type: "datetime",
        dateDefaultMode: "today",
        dateOutputFormat: "western",
        rangeEnabled: true,
        rangeDays: 0,
        rangeHours: 1,
      };
      expect(
        resolveParameterOutputText(
          rangeDateTimeSameDayWestern,
          "2026-12-11 15:00",
        ),
      ).toBe("2026/12/11 (金) 15:00 ～ 16:00");

      const rangeDateTimeSameDayJapanese: ParameterDefinition = {
        name: "同日和暦日時",
        type: "datetime",
        dateDefaultMode: "today",
        dateOutputFormat: "japanese",
        rangeEnabled: true,
        rangeDays: 0,
        rangeHours: 2,
      };
      expect(
        resolveParameterOutputText(
          rangeDateTimeSameDayJapanese,
          "2026-12-11 15:00",
        ),
      ).toBe("令和8年12月11日（金）15:00 ～ 17:00");

      const rangeDateTimeMidnightCross: ParameterDefinition = {
        name: "日跨ぎ時間加算",
        type: "datetime",
        dateDefaultMode: "today",
        dateOutputFormat: "western",
        rangeEnabled: true,
        rangeDays: 0,
        rangeHours: 2,
      };
      expect(
        resolveParameterOutputText(
          rangeDateTimeMidnightCross,
          "2026-12-11 23:00",
        ),
      ).toBe("2026/12/11 (金) 23:00 ～ 2026/12/12 (土) 01:00");

      const rangeDateTimeRollover: ParameterDefinition = {
        name: "年跨ぎ日時",
        type: "datetime",
        dateDefaultMode: "today",
        dateOutputFormat: "japanese",
        rangeEnabled: true,
        rangeDays: 0,
        rangeHours: 26,
      };
      expect(
        resolveParameterOutputText(rangeDateTimeRollover, "2026-12-31 23:30"),
      ).toBe("令和8年12月31日（木）23:30 ～ 令和9年1月2日（土）01:30");

      const rangeDateTimeCompact: ParameterDefinition = {
        name: "タイムスタンプ範囲",
        type: "datetime",
        dateDefaultMode: "today",
        dateOutputFormat: "compact",
        rangeEnabled: true,
        rangeDays: 0,
        rangeHours: 1,
      };
      expect(
        resolveParameterOutputText(
          rangeDateTimeCompact,
          "2026-12-11 15:00:12.345",
        ),
      ).toBe("20261211150012345 ～ 20261211160012345");
    });

    it("date / datetime で rangeEnabled=true かつ bulleted=true の場合、各有効行を「・<開始> ～ <終了>」形式で出力すること", () => {
      const bulletRangeDateTime: ParameterDefinition = {
        name: "候補時間帯",
        type: "datetime",
        dateDefaultMode: "empty",
        dateOutputFormat: "western",
        bulleted: true,
        rangeEnabled: true,
        rangeDays: 0,
        rangeHours: 2,
      };
      expect(
        resolveParameterOutputText(
          bulletRangeDateTime,
          "2026-12-11 10:00\n\n2026-12-12 14:00",
        ),
      ).toBe(
        "・2026/12/11 (金) 10:00 ～ 12:00\n・2026/12/12 (土) 14:00 ～ 16:00",
      );
      expect(resolveParameterOutputText(bulletRangeDateTime, "\n")).toBe("");
    });

    it("date / datetime で includeWeekday=false の場合、単発・範囲指定・箇条書きのすべてで曜日なし出力となること（同日日時範囲の終了側時刻のみ出力は維持）", () => {
      const noWeekdayDate: ParameterDefinition = {
        name: "日付曜日なし",
        type: "date",
        dateDefaultMode: "today",
        dateOutputFormat: "western",
        includeWeekday: false,
        rangeEnabled: true,
        rangeDays: 2,
      };
      expect(resolveParameterOutputText(noWeekdayDate, "2026-12-11")).toBe(
        "2026/12/11 ～ 2026/12/13",
      );

      const noWeekdayDateTimeSameDay: ParameterDefinition = {
        name: "同日日時曜日なし",
        type: "datetime",
        dateDefaultMode: "today",
        dateOutputFormat: "japanese",
        includeWeekday: false,
        bulleted: true,
        rangeEnabled: true,
        rangeDays: 0,
        rangeHours: 2,
      };
      expect(
        resolveParameterOutputText(
          noWeekdayDateTimeSameDay,
          "2026-12-11 10:00\n2026-12-12 14:00",
        ),
      ).toBe(
        "・令和8年12月11日 10:00 ～ 12:00\n・令和8年12月12日 14:00 ～ 16:00",
      );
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

    it("buildNextDateListItemValue で範囲指定有効かつ直前行有効時は経過後日時を返し、無効または空欄時は既定モードに従うこと", () => {
      const fixedNow = new Date(2026, 11, 11, 9, 0, 0, 0);
      const rangeDate: ParameterDefinition = {
        name: "日付",
        type: "date",
        dateDefaultMode: "today",
        rangeEnabled: true,
        rangeDays: 3,
      };
      expect(
        buildNextDateListItemValue(
          rangeDate,
          "2026-12-10\n2026-12-20",
          fixedNow,
        ),
      ).toBe("2026-12-23");
      expect(
        buildNextDateListItemValue(rangeDate, "2026-12-10\n", fixedNow),
      ).toBe("2026-12-11");

      const rangeDateTime: ParameterDefinition = {
        name: "日時",
        type: "datetime",
        dateDefaultMode: "empty",
        rangeEnabled: true,
        rangeDays: 0,
        rangeHours: 2,
      };
      expect(
        buildNextDateListItemValue(rangeDateTime, "2026-12-11 23:00", fixedNow),
      ).toBe("2026-12-12 01:00:00.000");
      expect(buildNextDateListItemValue(rangeDateTime, "", fixedNow)).toBe("");

      const plainDate: ParameterDefinition = {
        name: "通常日",
        type: "date",
        dateDefaultMode: "today",
        rangeEnabled: false,
      };
      expect(
        buildNextDateListItemValue(plainDate, "2026-12-20", fixedNow),
      ).toBe("2026-12-11");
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

  describe("年度（fiscalYear）パラメータ", () => {
    it("getFiscalYearOptions が 4/1〜3/31 基準の現在年度から前後5年（計11件・昇順）を返すこと", () => {
      expect(getFiscalYearOptions(new Date(2026, 3, 1))).toEqual([
        2021, 2022, 2023, 2024, 2025, 2026, 2027, 2028, 2029, 2030, 2031,
      ]);
      expect(getFiscalYearOptions(new Date(2026, 2, 31))).toEqual([
        2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027, 2028, 2029, 2030,
      ]);
    });

    it("formatFiscalYearValue が西暦・和暦・和暦略称および全角変換を正しく整形すること（1年目は元年/1）", () => {
      expect(formatFiscalYearValue(2026, "western", false)).toBe("2026年度");
      expect(formatFiscalYearValue(2026, "japanese", false)).toBe("令和8年度");
      expect(formatFiscalYearValue(2026, "japaneseShort", false)).toBe(
        "R8年度",
      );

      expect(formatFiscalYearValue(2019, "japanese", false)).toBe("令和元年度");
      expect(formatFiscalYearValue(2019, "japaneseShort", false)).toBe(
        "R1年度",
      );
      expect(formatFiscalYearValue(1867, "japanese", false)).toBe("1867年度");

      expect(formatFiscalYearValue(2026, "western", true)).toBe("２０２６年度");
      expect(formatFiscalYearValue(2026, "japanese", true)).toBe("令和８年度");
      expect(formatFiscalYearValue(2026, "japaneseShort", true)).toBe(
        "Ｒ８年度",
      );
    });

    it("getInitialParameterValues と resolveParameterOutputText が fiscalYear の初期値・出力・空値を正しく扱うこと", () => {
      const fiscalParam: ParameterDefinition = {
        name: "対象年度",
        type: "fiscalYear",
        fiscalYearOutputFormat: "japanese",
        fullwidth: true,
      };
      expect(
        getInitialParameterValues([fiscalParam], new Date(2026, 2, 31)),
      ).toEqual({ 対象年度: "2025" });
      expect(
        getInitialParameterValues([fiscalParam], new Date(2026, 3, 1)),
      ).toEqual({ 対象年度: "2026" });

      expect(resolveParameterOutputText(fiscalParam, "2026")).toBe(
        "令和８年度",
      );
      expect(resolveParameterOutputText(fiscalParam, "")).toBe("");
      expect(resolveParameterOutputText(fiscalParam, "invalid")).toBe("");
    });
  });
});
