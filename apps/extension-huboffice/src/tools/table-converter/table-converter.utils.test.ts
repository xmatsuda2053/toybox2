import { describe, it, expect } from "vitest";
import {
  addTableColumn,
  addTableRow,
  convertMarkdownToTsv,
  convertTsvToMarkdown,
  createEmptyTable,
  formatTableToMarkdown,
  formatTableToTsv,
  getDisplayWidth,
  parseMarkdownTable,
  parseTsvTable,
  removeTableColumn,
  removeTableRow,
  restoreFlattenedMarkdownTable,
  updateTableBodyCell,
  updateTableHeaderCell,
  type TableData,
} from "./table-converter.utils";

/**
 * テスト仕様: Markdown テーブル ⇔ Excel (TSV) 相互変換ユーティリティ (table-converter.utils.ts)
 *
 * - 仕様1: parseMarkdownTable が標準的な GFM パイプテーブル（先頭・末尾パイプ有無、前後空行含む）を TableData へパースすること
 * - 仕様2: parseMarkdownTable が列アライメント（left / center / right）を判定し、列数不揃いの行を最大列数へ空文字補完すること
 * - 仕様3: parseMarkdownTable がエスケープ済みパイプ（\|）を | へ復元し、<br> / <br/> / <br />（大文字小文字問わず）を \n へ変換すること
 * - 仕様4: parseMarkdownTable が空入力や区切り行のないテキストに対してエラー（ok: false）を返すこと
 * - 仕様5: formatTableToTsv がタブ区切りテキストを生成し、\n・\t・" を含むセルのみ RFC 4180 / Excel 互換のダブルクォート囲みと "" エスケープを行うこと
 * - 仕様6: parseTsvTable が Excel 形式の TSV（CRLF/LF、クォート囲みセル内改行・タブ・"" エスケープ、列数不揃い補完）をパースすること
 * - 仕様7: parseTsvTable が firstRowAsHeader オプションにより「先頭行をヘッダー扱い」と「空ヘッダー自動挿入」を切り替えられること
 * - 仕様8: formatTableToMarkdown がセル内の | を \| へ、\n を <br> へ変換し、アライメント指定を区切り行へ出力すること
 * - 仕様9: formatTableToMarkdown が padColumns: true で全角幅2・半角幅1の表示幅に基づき列幅を整形し、padColumns: false で最小スペース出力すること
 * - 仕様10: convertMarkdownToTsv / convertTsvToMarkdown で往復変換してもセル内改行・パイプ・日本語が欠損しないこと
 * - 仕様11: restoreFlattenedMarkdownTable / parseMarkdownTable が Chrome 右クリック等で改行がスペースに潰れた 1 行 Markdown テーブル（空セル・\|・<br> 含む）を正しく改行復元・パースすること
 * - 仕様12: プレビュー編集用純粋関数（空テーブル生成・ヘッダー/ボディセル更新・行追加/削除・列追加/削除）がイミュータブルかつ安全に動作すること (#740)
 */
describe("Table Converter Utils Tests", () => {
  describe("parseMarkdownTable", () => {
    it("標準的な GFM パイプテーブルをヘッダー・行・アライメントへ正しくパースすること", () => {
      const md = [
        "| 項目 | 金額 | 備考 |",
        "| :--- | ---: | :---: |",
        "| りんご | 120 | 青森産 |",
        "| みかん | 80 | 愛媛産 |",
      ].join("\n");

      const result = parseMarkdownTable(md);
      expect(result.ok).toBe(true);
      if (!result.ok) {
        return;
      }

      expect(result.value).toEqual<TableData>({
        headers: ["項目", "金額", "備考"],
        alignments: ["left", "right", "center"],
        rows: [
          ["りんご", "120", "青森産"],
          ["みかん", "80", "愛媛産"],
        ],
      });
    });

    it("先頭・末尾のパイプ省略形式や前後の空行・列数不揃い行を正しく補完してパースすること", () => {
      const md = [
        "",
        "Name | Age | Note",
        "--- | --- | ---",
        "Alice | 30",
        "Bob | 25 | Tokyo | Extra",
        "",
      ].join("\r\n");

      const result = parseMarkdownTable(md);
      expect(result.ok).toBe(true);
      if (!result.ok) {
        return;
      }

      expect(result.value).toEqual<TableData>({
        headers: ["Name", "Age", "Note", ""],
        alignments: ["left", "left", "left", "left"],
        rows: [
          ["Alice", "30", "", ""],
          ["Bob", "25", "Tokyo", "Extra"],
        ],
      });
    });

    it("エスケープ済みパイプ（\\|）を | に復元し、<br> 系タグを改行（\\n）へ変換すること", () => {
      const md = [
        "| 条件 | 説明 |",
        "| --- | --- |",
        "| A \\| B | 1行目<br>2行目<br/>3行目<BR />4行目 |",
      ].join("\n");

      const result = parseMarkdownTable(md);
      expect(result.ok).toBe(true);
      if (!result.ok) {
        return;
      }

      expect(result.value.rows).toEqual([
        ["A | B", "1行目\n2行目\n3行目\n4行目"],
      ]);
    });

    it("空文字や区切り行を持たない非テーブル文字列に対してエラーを返すこと", () => {
      expect(parseMarkdownTable("   \n  ").ok).toBe(false);
      expect(parseMarkdownTable("ただのテキスト\n2行目").ok).toBe(false);
      expect(parseMarkdownTable("| A | B |\n| C | D |").ok).toBe(false);
    });
  });

  describe("formatTableToTsv", () => {
    it("通常セルはそのままタブ区切りにし、改行・タブ・ダブルクォートを含むセルのみ Excel 互換クォートを行うこと", () => {
      const table: TableData = {
        headers: ["項目", "説明", "記号"],
        alignments: ["left", "left", "left"],
        rows: [
          ["通常", "1行目\n2行目", 'A "B" C'],
          ["タブ", "前\t後", "A | B"],
        ],
      };

      const tsv = formatTableToTsv(table);
      expect(tsv).toBe(
        [
          "項目\t説明\t記号",
          '通常\t"1行目\n2行目"\t"A ""B"" C"',
          'タブ\t"前\t後"\tA | B',
        ].join("\n"),
      );
    });
  });

  describe("parseTsvTable", () => {
    it('Excel 形式の TSV（クォート囲み改行・タブ・"" エスケープ・CRLF）を正しくパースすること', () => {
      const tsv = [
        "項目\t詳細\tメモ",
        'りんご\t"1行目\r\n2行目"\t"引用 ""OK"""',
        'みかん\t"前\t後"',
        "",
      ].join("\r\n");

      const result = parseTsvTable(tsv, { firstRowAsHeader: true });
      expect(result.ok).toBe(true);
      if (!result.ok) {
        return;
      }

      expect(result.value).toEqual<TableData>({
        headers: ["項目", "詳細", "メモ"],
        alignments: ["left", "left", "left"],
        rows: [
          ["りんご", "1行目\n2行目", '引用 "OK"'],
          ["みかん", "前\t後", ""],
        ],
      });
    });

    it("firstRowAsHeader が false の場合、空ヘッダー行を自動挿入して全行をデータ行として扱うこと", () => {
      const tsv = "りんご\t120\nみかん\t80";

      const result = parseTsvTable(tsv, { firstRowAsHeader: false });
      expect(result.ok).toBe(true);
      if (!result.ok) {
        return;
      }

      expect(result.value).toEqual<TableData>({
        headers: ["", ""],
        alignments: ["left", "left"],
        rows: [
          ["りんご", "120"],
          ["みかん", "80"],
        ],
      });
    });

    it("空の入力や閉じられていないダブルクォートに対してエラーを返すこと", () => {
      expect(parseTsvTable("  \n ").ok).toBe(false);
      expect(parseTsvTable('A\t"未閉じセル').ok).toBe(false);
    });
  });

  describe("formatTableToMarkdown & getDisplayWidth", () => {
    it("全角文字を幅2・半角文字を幅1として表示幅を計算すること", () => {
      expect(getDisplayWidth("abc")).toBe(3);
      expect(getDisplayWidth("あいう")).toBe(6);
      expect(getDisplayWidth("Aあ1")).toBe(4);
    });

    it("padColumns: true で列幅を揃え、パイプのエスケープと改行の <br> 変換・アライメントを出力すること", () => {
      const table: TableData = {
        headers: ["項目", "値", "説明"],
        alignments: ["left", "right", "center"],
        rows: [["A | B", "100", "1行目\n2行目"]],
      };

      const md = formatTableToMarkdown(table, { padColumns: true });
      expect(md).toBe(
        [
          "| 項目   | 値  | 説明           |",
          "| ------ | --: | :------------: |",
          "| A \\| B | 100 | 1行目<br>2行目 |",
        ].join("\n"),
      );
    });

    it("padColumns: false で最小限のスペースでコンパクトな Markdown テーブルを出力すること", () => {
      const table: TableData = {
        headers: ["項目", "値", "説明"],
        alignments: ["left", "right", "center"],
        rows: [["A | B", "100", "1行目\n2行目"]],
      };

      const md = formatTableToMarkdown(table, { padColumns: false });
      expect(md).toBe(
        [
          "| 項目 | 値 | 説明 |",
          "| --- | ---: | :---: |",
          "| A \\| B | 100 | 1行目<br>2行目 |",
        ].join("\n"),
      );
    });
  });

  describe("convertMarkdownToTsv & convertTsvToMarkdown (往復変換)", () => {
    it("Markdown → TSV → Markdown の往復変換で改行・パイプ・日本語の内容が欠損しないこと", () => {
      const originalMd = [
        "| 項目 | 内容 |",
        "| --- | --- |",
        "| テスト \\| 1 | 1行目<br>2行目 |",
        "| テスト2 | 通常セル |",
      ].join("\n");

      const toTsv = convertMarkdownToTsv(originalMd);
      expect(toTsv.ok).toBe(true);
      if (!toTsv.ok) {
        return;
      }
      expect(toTsv.value.tsv).toBe(
        ["項目\t内容", 'テスト | 1\t"1行目\n2行目"', "テスト2\t通常セル"].join(
          "\n",
        ),
      );

      const backToMd = convertTsvToMarkdown(toTsv.value.tsv, {
        firstRowAsHeader: true,
        padColumns: false,
      });
      expect(backToMd.ok).toBe(true);
      if (!backToMd.ok) {
        return;
      }
      expect(backToMd.value.markdown).toBe(originalMd);
    });

    it("Excel(TSV) → Markdown で firstRowAsHeader: false のとき空ヘッダー行付きテーブルを生成すること", () => {
      const tsv = "りんご\t120\nみかん\t80";
      const result = convertTsvToMarkdown(tsv, {
        firstRowAsHeader: false,
        padColumns: false,
      });

      expect(result.ok).toBe(true);
      if (!result.ok) {
        return;
      }
      expect(result.value.markdown).toBe(
        [
          "|  |  |",
          "| --- | --- |",
          "| りんご | 120 |",
          "| みかん | 80 |",
        ].join("\n"),
      );
    });
  });

  describe("restoreFlattenedMarkdownTable (1行連結フォールバック復元)", () => {
    it("改行がスペースに潰れた 1 行パイプテーブルを複数行 Markdown へ正確に復元すること", () => {
      const flattened =
        "| 項目 | 金額 | 備考 | | :--- | ---: | :---: | | りんご | 120 | 青森産 | | みかん | 80 | 愛媛産 |";

      const restored = restoreFlattenedMarkdownTable(flattened);
      expect(restored).toBe(
        [
          "| 項目 | 金額 | 備考 |",
          "| :--- | ---: | :---: |",
          "| りんご | 120 | 青森産 |",
          "| みかん | 80 | 愛媛産 |",
        ].join("\n"),
      );

      const parsed = parseMarkdownTable(flattened);
      expect(parsed.ok).toBe(true);
      if (!parsed.ok) {
        return;
      }
      expect(parsed.value.headers).toEqual(["項目", "金額", "備考"]);
      expect(parsed.value.alignments).toEqual(["left", "right", "center"]);
      expect(parsed.value.rows).toEqual([
        ["りんご", "120", "青森産"],
        ["みかん", "80", "愛媛産"],
      ]);
    });

    it("空セル・エスケープ済みパイプ（\\|）・<br> を含む 1 行パイプテーブルも列数基準で正確に復元すること", () => {
      const flattened =
        "| 条件 | 金額 | 備考 | | --- | --- | --- | | A \\| B | 120 | | | | 80 | 1行目<br>2行目 |";

      const parsed = parseMarkdownTable(flattened);
      expect(parsed.ok).toBe(true);
      if (!parsed.ok) {
        return;
      }
      expect(parsed.value).toEqual<TableData>({
        headers: ["条件", "金額", "備考"],
        alignments: ["left", "left", "left"],
        rows: [
          ["A | B", "120", ""],
          ["", "80", "1行目\n2行目"],
        ],
      });
    });

    it("すでに改行済みの Markdown テーブルや非テーブル文字列は変更せずそのまま返すこと", () => {
      const multiline = "| A | B |\n| --- | --- |\n| 1 | 2 |";
      expect(restoreFlattenedMarkdownTable(multiline)).toBe(multiline);

      const plain = "ただのテキスト | 区切りなし";
      expect(restoreFlattenedMarkdownTable(plain)).toBe(plain);
    });
  });

  describe("table preview editing helpers", () => {
    it("空テーブル生成・ヘッダーとボディセルの値更新がイミュータブルに行えること", () => {
      const initial = createEmptyTable();
      expect(initial.headers).toEqual(["列1", "列2"]);
      expect(initial.rows).toEqual([["", ""]]);

      const withHeader = updateTableHeaderCell(initial, 0, "商品名");
      expect(withHeader.headers).toEqual(["商品名", "列2"]);
      expect(initial.headers).toEqual(["列1", "列2"]);

      const withBody = updateTableBodyCell(withHeader, 0, 1, "1行目\n2行目");
      expect(withBody.rows).toEqual([["", "1行目\n2行目"]]);
      expect(withHeader.rows).toEqual([["", ""]]);
    });

    it("行の追加・削除および列の追加・削除（最小1列ガード含む）が正しく動作すること", () => {
      const base: TableData = {
        headers: ["A", "B"],
        alignments: ["left", "right"],
        rows: [["1", "2"]],
      };

      const rowAdded = addTableRow(base);
      expect(rowAdded.rows).toEqual([
        ["1", "2"],
        ["", ""],
      ]);

      const rowRemoved = removeTableRow(rowAdded, 0);
      expect(rowRemoved.rows).toEqual([["", ""]]);

      const colAdded = addTableColumn(base);
      expect(colAdded.headers).toEqual(["A", "B", ""]);
      expect(colAdded.alignments).toEqual(["left", "right", "left"]);
      expect(colAdded.rows).toEqual([["1", "2", ""]]);

      const colRemoved = removeTableColumn(colAdded, 1);
      expect(colRemoved.headers).toEqual(["A", ""]);
      expect(colRemoved.alignments).toEqual(["left", "left"]);
      expect(colRemoved.rows).toEqual([["1", ""]]);

      // 残り1列のときは削除できない
      const oneCol = removeTableColumn(colRemoved, 1);
      expect(oneCol.headers).toEqual(["A"]);
      const cannotRemoveLast = removeTableColumn(oneCol, 0);
      expect(cannotRemoveLast.headers).toEqual(["A"]);
    });
  });
});
