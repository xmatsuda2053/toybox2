import { describe, it, expect } from "vitest";
import {
  parseSeirekiInput,
  parseFlexibleDateInput,
} from "./wareki-converter.utils";
import { WarekiConverterTool } from "./wareki-converter-tool";

/**
 * テスト仕様: 西暦テキスト柔軟パース・西暦和暦自動判別および外部入力適用
 *
 * - 仕様1: parseSeirekiInput が年月日（スラッシュ・ハイフン・ドット・日本語・8桁数字・全角・曜日付き）を和暦へ変換できること
 * - 仕様2: parseSeirekiInput が年月（スラッシュ・ハイフン・日本語・6桁数字）および改元月注意を変換できること
 * - 仕様3: parseSeirekiInput が年のみ（4桁数字・日本語）および改元年注意を変換できること
 * - 仕様4: parseSeirekiInput が存在しない日付や明治以前の日付に対してエラーを返すこと
 * - 仕様5: parseFlexibleDateInput が西暦・和暦を自動判別して相互変換し、解釈不可時は元の選択文字列を含むエラーを返すこと
 * - 仕様6: WarekiConverterTool.applyExternalInput が正常時に結果を反映し、解釈不可時は直前の入力・結果をクリアしてエラーを設定すること
 */
describe("Wareki Converter Flexible Input & External Action Tests", () => {
  it("parseSeirekiInput が多様な書式の西暦年月日を和暦へ変換できること", () => {
    const cases = [
      "2026/11/29",
      "2026-11-29",
      "2026.11.29",
      "2026年11月29日",
      "2026年11月29日(日)",
      "２０２６年１１月２９日（日曜日）",
      "20261129",
    ];

    for (const input of cases) {
      const res = parseSeirekiInput(input);
      expect(res.ok, `failed for: ${input}`).toBe(true);
      if (res.ok) {
        expect(res.value.precision).toBe("day");
        expect(res.value.isoDate).toBe("2026-11-29");
        expect(res.value.warekiFull).toBe("令和8年11月29日");
        expect(res.value.warekiShort).toBe("R8.11.29");
      }
    }
  });

  it("parseSeirekiInput が西暦年月を変換し、改元月では注意メッセージを含めること", () => {
    const cases = ["2026/11", "2026-11", "2026.11", "2026年11月", "202611"];
    for (const input of cases) {
      const res = parseSeirekiInput(input);
      expect(res.ok, `failed for: ${input}`).toBe(true);
      if (res.ok) {
        expect(res.value.precision).toBe("month");
        expect(res.value.year).toBe(2026);
        expect(res.value.month).toBe(11);
        expect(res.value.warekiFull).toBe("令和8年11月");
      }
    }

    const transition = parseSeirekiInput("1989/01");
    expect(transition.ok).toBe(true);
    if (transition.ok) {
      expect(transition.value.note).toContain("1989年1月");
    }
  });

  it("parseSeirekiInput が西暦年のみを変換し、改元年では注意メッセージを含めること", () => {
    const res1 = parseSeirekiInput("2026");
    expect(res1.ok).toBe(true);
    if (res1.ok) {
      expect(res1.value.precision).toBe("year");
      expect(res1.value.year).toBe(2026);
      expect(res1.value.warekiFull).toBe("令和8年");
    }

    const res2 = parseSeirekiInput("２０１９年");
    expect(res2.ok).toBe(true);
    if (res2.ok) {
      expect(res2.value.precision).toBe("year");
      expect(res2.value.note).toContain("2019年は改元年");
    }
  });

  it("parseSeirekiInput が存在しない日付や明治以前の日付でエラーを返すこと", () => {
    const invalidDate = parseSeirekiInput("2026/02/30");
    expect(invalidDate.ok).toBe(false);

    const beforeMeiji = parseSeirekiInput("1868/09/07");
    expect(beforeMeiji.ok).toBe(false);
  });

  it("parseFlexibleDateInput が西暦・和暦を自動判別し、解釈不可時は元の文字列付きエラーを返すこと", () => {
    const fromSeireki = parseFlexibleDateInput("2026/11/29");
    expect(fromSeireki.ok).toBe(true);
    if (fromSeireki.ok) {
      expect(fromSeireki.value.warekiFull).toBe("令和8年11月29日");
    }

    const fromWareki = parseFlexibleDateInput("R8.11.29");
    expect(fromWareki.ok).toBe(true);
    if (fromWareki.ok) {
      expect(fromWareki.value.isoDate).toBe("2026-11-29");
    }

    const invalid = parseFlexibleDateInput("テスト文字列");
    expect(invalid.ok).toBe(false);
    if (!invalid.ok) {
      expect(invalid.error).toContain("テスト文字列");
    }
  });

  it("WarekiConverterTool.applyExternalInput が正常時に結果を反映し、解釈不可時は直前結果をクリアしてエラーを表示すること", () => {
    interface WarekiToolTestView {
      applyExternalInput: (rawText: string) => void;
      seirekiValue: string;
      warekiInput: string;
      result: unknown;
      errorMessage: string;
    }

    const tool = Object.assign(
      Object.create(WarekiConverterTool.prototype) as Record<string, unknown>,
      { requestUpdate: () => {} },
    ) as unknown as WarekiToolTestView;

    tool.applyExternalInput("2026/11/29");
    expect(tool.seirekiValue).toBe("2026-11-29");
    expect(tool.warekiInput).toBe("令和8年11月29日");
    expect(tool.result).not.toBeNull();
    expect(tool.errorMessage).toBe("");

    // 解釈できない文字列を渡したときは直前の入力・結果をすべてクリアし、元文字列付きエラーを出すこと
    tool.applyExternalInput("解釈不能テキスト");
    expect(tool.seirekiValue).toBe("");
    expect(tool.warekiInput).toBe("");
    expect(tool.result).toBeNull();
    expect(tool.errorMessage).toContain("解釈不能テキスト");
  });
});
