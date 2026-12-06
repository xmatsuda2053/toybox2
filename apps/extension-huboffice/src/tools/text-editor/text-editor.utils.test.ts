import { describe, it, expect } from "vitest";
import {
  TEXT_EDITOR_PRESETS,
  applyTextEditorPreset,
  findTextEditorPreset,
  simplifyGridPaperTsv,
} from "./text-editor.utils";

/**
 * テスト仕様: テキスト編集ユーティリティ (text-editor.utils.ts)
 *
 * - 仕様1: TEXT_EDITOR_PRESETS に「Excel方眼紙TSV → シンプルTSV (grid-paper-tsv)」が定義され、findTextEditorPreset で取得できること
 * - 仕様2: simplifyGridPaperTsv が連続するタブを 1 つのタブへ集約し、行頭・行末に残るタブを削除すること
 * - 仕様3: simplifyGridPaperTsv が空行およびタブ・半角スペース・全角スペースのみで構成された空白行をすべて削除すること
 * - 仕様4: simplifyGridPaperTsv が CRLF / CR 改行を LF に統一し、セル内の半角・全角スペースや通常文字列を保持すること
 * - 仕様5: simplifyGridPaperTsv が空文字や空白のみの入力に対して空文字を返すこと
 * - 仕様6: applyTextEditorPreset が選択されたプリセットに応じてテキスト変換を実行し、変換後の文字列と行数サマリーを返すこと
 */
describe("Text Editor Utils Tests", () => {
  describe("TEXT_EDITOR_PRESETS / findTextEditorPreset", () => {
    it("Excel方眼紙TSV変換プリセットが登録されており ID で取得できること", () => {
      expect(TEXT_EDITOR_PRESETS.length).toBeGreaterThanOrEqual(1);
      const preset = findTextEditorPreset("grid-paper-tsv");
      expect(preset).toBeDefined();
      expect(preset?.id).toBe("grid-paper-tsv");
      expect(preset?.name).toContain("方眼紙");
      expect(findTextEditorPreset("unknown-preset")).toBeUndefined();
    });
  });

  describe("simplifyGridPaperTsv", () => {
    it("連続するTabを1つのTabに集約し、行頭・行末の余分なTabを削除すること", () => {
      const input = "\t\t項目A\t\t\t値1\t\t\n\t項目B\t\t\t\t値2\t";
      expect(simplifyGridPaperTsv(input)).toBe("項目A\t値1\n項目B\t値2");
    });

    it("空行およびTab・半角スペース・全角スペースのみで構成された空白行をすべて削除すること", () => {
      const input = [
        "",
        "\t\t\t",
        "   ",
        "\u3000\t \u3000",
        "\t見出し1\t\t見出し2\t",
        "",
        "\t\t",
        "データ1\t\t\tデータ2",
        "   \t   ",
      ].join("\n");

      expect(simplifyGridPaperTsv(input)).toBe(
        "見出し1\t見出し2\nデータ1\tデータ2",
      );
    });

    it("CRLFおよびCR改行をLFへ正規化し、値内部の半角・全角スペースは維持すること", () => {
      const input =
        "\t氏名 太郎\t\t部署　企画\t\r\n\r\n\t\t\r\t住所\t\t東京都 渋谷区\r";
      expect(simplifyGridPaperTsv(input)).toBe(
        "氏名 太郎\t部署　企画\n住所\t東京都 渋谷区",
      );
    });

    it("空文字や空白・Tabのみの入力に対して空文字を返すこと", () => {
      expect(simplifyGridPaperTsv("")).toBe("");
      expect(simplifyGridPaperTsv("\t\t\n   \r\n\u3000\t")).toBe("");
    });
  });

  describe("applyTextEditorPreset", () => {
    it("grid-paper-tsv 指定時に変換結果と変換前後の行数メタ情報を返すこと", () => {
      const input = "\tA\t\tB\n\t\t\n\tC\t\t\tD\t";
      const result = applyTextEditorPreset(input, "grid-paper-tsv");

      expect(result.outputText).toBe("A\tB\nC\tD");
      expect(result.inputLineCount).toBe(3);
      expect(result.outputLineCount).toBe(2);
    });
  });
});
