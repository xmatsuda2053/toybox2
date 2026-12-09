import { describe, it, expect } from "vitest";
import {
  convertToFullWidth,
  convertToHalfWidth,
  formatNumberCommasInText,
  formatTextParameterValue,
} from "./text-format.utils";
import type { TextParameterDefinition } from "../types/domain/template.type";

/**
 * テスト仕様一覧:
 * 1. convertToFullWidth:
 *    - 半角英数字・記号・スペース・半角カタカナ（濁点・半濁点結合含む）を全角へ変換すること
 * 2. convertToHalfWidth:
 *    - 全角英数字・記号・スペース・全角カタカナ（濁点・半濁点分離含む）を半角へ変換し、ひらがな・漢字を保持すること
 * 3. formatNumberCommasInText:
 *    - 文字列内の数値の整数部のみを3桁カンマ区切りに変換し、小数部は変換しないこと
 * 4. formatTextParameterValue:
 *    - 各オプションの組み合わせ（カンマ区切り → 先頭空白＋箇条書き → 自動改行 → 全角/半角変換）を正しく適用すること
 *    - 指定文字数以下の極端な値（指定文字数 <= プレフィックス長）でも無限ループせず処理完了すること
 */

describe("text-format.utils", () => {
  it("convertToFullWidth で半角英数字・記号・スペース・半角カタカナを全角変換すること", () => {
    expect(convertToFullWidth("Abc 123-?! ｶﾞｷﾞﾊﾟｳﾞｦﾜﾝ")).toBe(
      "Ａｂｃ　１２３－？！　ガギパヴヲワン",
    );
  });

  it("convertToHalfWidth で全角英数字・記号・スペース・全角カタカナを半角変換し、ひらがな・漢字を保持すること", () => {
    expect(convertToHalfWidth("Ａｂｃ　１２３－？！　ガギパヴあいう漢字")).toBe(
      "Abc 123-?! ｶﾞｷﾞﾊﾟｳﾞあいう漢字",
    );
  });

  it("formatNumberCommasInText で整数部のみ3桁カンマ区切りにすること", () => {
    expect(formatNumberCommasInText("金額: 1234567.8901円 / 999円")).toBe(
      "金額: 1,234,567.8901円 / 999円",
    );
  });

  it("指定文字数がプレフィックス長以下の場合でも無限ループせず1文字単位で改行すること", () => {
    const param: TextParameterDefinition = {
      name: "極小幅",
      type: "text",
      multiline: true,
      bulleted: true,
      defaultValue: "",
      autoWrapEnabled: true,
      autoWrapLength: 2,
      leadingSpaceEnabled: true,
      leadingSpaceLength: 3,
    };
    expect(formatTextParameterValue("AB", param)).toBe("   ・A\n     B");
  });
});
