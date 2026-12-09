/**
 * MarkdownFormatter 単体テスト仕様
 *
 * 1. 基本的な構文フォーマット
 *   - 見出しや段落の空行・余白が標準的に整形されること
 *   - リスト記号やインデントが標準フォーマットに正規化されること
 * 2. GFM 拡張構文のフォーマット
 *   - テーブル記法が正しく整形されて出力されること
 *   - 日本語（全角文字）を含むテーブルのパイプ位置が表示幅（全角=2, 半角=1）に合わせて縦に整列されること
 *   - テーブルの列アライメント（左揃え・中央揃え・右揃え）が維持されること
 *   - タスクリスト（チェックボックス）が正しく出力されること
 *   - テーブルセル内のエスケープ済みパイプ（\|）や改行（&#xA;）が保護され表組が維持されること
 * 3. 独自拡張 Markdown および一般テキストのエスケープ抑制
 *   - ステータスバッジ構文（:badge[...]:）がエスケープされず保持されること
 *   - IDリンク構文（#{...}, #[...], #(...), #<...>）が行頭・文中のいずれでもエスケープされず保持されること
 *   - 文字色構文（/color:text/）やコールアウト構文（/// ... ///）がエスケープされず保持されること
 *   - テーブルセル内に記述した独自拡張構文もエスケープされず保持されること
 *   - 整形後の独自拡張テキストが MarkdownProcessor で正しく HTML/カスタム要素へ変換されること
 *   - 一般テキスト中の角括弧・アンダースコア・ハッシュ等に不要なバックスラッシュが付与されないこと
 * 4. 意図的なバックスラッシュエスケープの保持（案B）
 *   - ユーザーが明示的に記述したバックスラッシュエスケープ（\*、\#、\-、1\.、\<、\[、\\ 等）が整形後も保持されること
 *   - 引用やリスト内の複数行テキストにおいて、意図的エスケープの保持と過剰エスケープの抑制が両立すること
 * 5. 境界値・エッジケース処理
 *   - 空文字列や空白のみのテキストが渡された場合に安全に空文字列を返すこと
 */

import { describe, it, expect } from "vitest";
import { formatMarkdown } from "./markdown-formatter";
import { createMarkdownProcessor } from "../pipeline/markdown-processor.js";
import { customBadgeExtension } from "../extensions/custom-badge.extension.js";
import { colorExtension } from "../extensions/color.extension.js";
import { calloutExtension } from "../extensions/callout.extension.js";
import { idLinkExtension } from "../extensions/id-link.extension.js";

describe("MarkdownFormatter (formatMarkdown)", () => {
  describe("基本的な構文フォーマット", () => {
    it("見出しや段落の空行・余白が標準的に整形されること", async () => {
      const input = "#  見出し1 \n\n\n\n本文段落です。   ";
      const result = await formatMarkdown(input);
      expect(result.trim()).toBe("# 見出し1\n\n本文段落です。");
    });

    it("箇条書きリストの記法が標準フォーマットに正規化されること", async () => {
      const input = "* 項目1\n* 項目2";
      const result = await formatMarkdown(input);
      expect(result).toContain("- 項目1\n- 項目2");
    });
  });

  describe("GFM 拡張構文のフォーマット", () => {
    it("テーブル記法が正しく整形されて出力されること", async () => {
      const input = "|列1|列2|\n|---|---|\n|値1|値2|";
      const result = await formatMarkdown(input);
      expect(result).toContain("| 列1 | 列2 |");
      expect(result).toContain("| 値1 | 値2 |");
    });

    it("日本語（全角文字）を含むテーブルのパイプ位置が表示幅（全角=2, 半角=1）に合わせて縦に整列されること", async () => {
      const input = `
| 名前 | 役割 |
| --- | --- |
| 鈴木 | デザイナー |
| 山田太郎 | PM |
      `.trim();

      const result = await formatMarkdown(input);
      const lines = result.trim().split("\n");

      // 各行の区切りパイプ数と、パイプで挟まれた各セルの表示幅を検証
      expect(lines).toHaveLength(4);
      // 列1: 最大幅は「山田太郎」(8)。「名前」(4) には空白4個、「鈴木」(4) にも空白4個
      expect(lines[0]).toBe("| 名前     | 役割       |");
      expect(lines[1]).toBe("| -------- | ---------- |");
      expect(lines[2]).toBe("| 鈴木     | デザイナー |");
      expect(lines[3]).toBe("| 山田太郎 | PM         |");
    });

    it("テーブルの列アライメント（左揃え・中央揃え・右揃え）が維持されること", async () => {
      const input = `
| 左 | 中央 | 右 |
| :--- | :---: | ---: |
| A | B | C |
      `.trim();

      const result = await formatMarkdown(input);
      expect(result).toContain("| :--- | :---: | ---: |");
    });

    it("タスクリスト記法が保持されて出力されること", async () => {
      const input = "- [ ] 未完了タスク\n- [x] 完了タスク";
      const result = await formatMarkdown(input);
      expect(result).toContain("- [ ] 未完了タスク");
      expect(result).toContain("- [x] 完了タスク");
    });

    it("テーブルセル内のエスケープ済みパイプ（\\|）や改行（&#xA;）が保護され表組が維持されること", async () => {
      const input = [
        "| 項目 | 内容 |",
        "| --- | --- |",
        "| a \\| b | line1&#xA;line2 |",
      ].join("\n");

      const result = await formatMarkdown(input);
      const lines = result.trim().split("\n");
      expect(lines).toHaveLength(3);
      expect(lines[2]).toContain("a \\| b");
      expect(lines[2]).toContain("line1&#xA;line2");
    });
  });

  describe("独自拡張 Markdown および一般テキストのエスケープ抑制", () => {
    it("ステータスバッジ構文（:badge[...]:）がエスケープされず保持されること", async () => {
      const input = ":badge[優先度:高]:\n\n文中の :badge[完了]: です。";
      const result = await formatMarkdown(input);
      expect(result.trim()).toBe(
        ":badge[優先度:高]:\n\n文中の :badge[完了]: です。",
      );
    });

    it("IDリンク構文（#{...}, #[...], #(...), #<...>）が行頭・文中のいずれでもエスケープされず保持されること", async () => {
      const input = [
        "#{3}{タスク概要}",
        "",
        "#[4]{課題対応}",
        "",
        "#(5){設計メモ}",
        "",
        "#<6>{議事録メモ}",
        "",
        "文中の #{10}{親タスク} と #[20]{課題} と #(30){メモ} と #<40>{雑記} です。",
      ].join("\n");

      const result = await formatMarkdown(input);
      expect(result).toContain("#{3}{タスク概要}");
      expect(result).toContain("#[4]{課題対応}");
      expect(result).toContain("#(5){設計メモ}");
      expect(result).toContain("#<6>{議事録メモ}");
      expect(result).toContain(
        "文中の #{10}{親タスク} と #[20]{課題} と #(30){メモ} と #<40>{雑記} です。",
      );
      expect(result).not.toContain("\\#");
      expect(result).not.toContain("\\[");
    });

    it("文字色構文（/color:text/）やコールアウト構文（/// ... ///）がエスケープされず保持されること", async () => {
      const input = [
        "/red:[重要]あ_い/",
        "",
        "/// info",
        ":badge[確認中]: と #[4]{課題対応}",
        "///",
      ].join("\n");

      const result = await formatMarkdown(input);
      expect(result).toContain("/red:[重要]あ_い/");
      expect(result).toContain(
        "/// info\n:badge[確認中]: と #[4]{課題対応}\n///",
      );
    });

    it("テーブルセル内に記述した独自拡張構文もエスケープされず保持されること", async () => {
      const input = [
        "| 状態 | 関連 |",
        "| --- | --- |",
        "| :badge[完了]: | #{3}{タスク} / #[4]{課題} |",
      ].join("\n");

      const result = await formatMarkdown(input);
      expect(result).toContain(":badge[完了]:");
      expect(result).toContain("#{3}{タスク} / #[4]{課題}");
      expect(result).not.toContain("\\[");
    });

    it("整形後の独自拡張テキストが MarkdownProcessor で正しく HTML/カスタム要素へ変換されること", async () => {
      const extensions = [
        customBadgeExtension,
        colorExtension,
        calloutExtension,
        idLinkExtension,
      ];
      const processor = createMarkdownProcessor({
        remarkPlugins: extensions.flatMap(
          (e) => e.processor?.remarkPlugins ?? [],
        ),
        sanitizeSchemaModifier: (base) =>
          extensions.reduce(
            (acc, ext) =>
              ext.processor?.sanitizeSchemaModifier
                ? ext.processor.sanitizeSchemaModifier(acc)
                : acc,
            base,
          ),
      });

      const input = [
        ":badge[重要]:",
        "",
        "#{3}{タスク}",
        "",
        "#[4]{課題}",
        "",
        "/red:警告/",
        "",
        "/// warn",
        ":badge[要確認]:",
        "///",
      ].join("\n");

      const formatted = await formatMarkdown(input);
      expect(formatted).not.toContain("\\");
      const html = await processor.process(formatted);

      expect(html).toContain("<wa-badge");
      expect(html).toContain("重要</wa-badge>");
      expect(html).toContain(
        '<id-link-badge type="task" item-id="3">[Task#3] タスク</id-link-badge>',
      );
      expect(html).toContain(
        '<id-link-badge type="issue" item-id="4">[Issue#4] 課題</id-link-badge>',
      );
      expect(html).toContain('style="color:red"');
      expect(html).toContain("<wa-callout");
    });

    it("一般テキスト中の角括弧・アンダースコア・ハッシュ等に不要なバックスラッシュが付与されないこと", async () => {
      const input = "日本語の [角括弧] と a _ b と #ハッシュタグ";
      const result = await formatMarkdown(input);
      expect(result.trim()).toBe("日本語の [角括弧] と a _ b と #ハッシュタグ");
    });
  });

  describe("意図的なバックスラッシュエスケープの保持（案B）", () => {
    it("ユーザーが明示的に記述したバックスラッシュエスケープ（\\*、\\#、\\-、1\\.、\\<、\\[、\\\\ 等）が整形後も保持されること", async () => {
      const input = [
        "\\*斜体にしない\\*",
        "",
        "\\# 見出しにしない",
        "",
        "\\- リストにしない",
        "",
        "1\\. 番号リストにしない",
        "",
        "\\<div\\>HTMLにしない\\</div\\>",
        "",
        "\\[リンクにしない](local/path)",
        "",
        "C:\\test\\*foo* と バックスラッシュ \\\\ 保持",
      ].join("\n");

      const result = await formatMarkdown(input);
      expect(result).toContain("\\*斜体にしない\\*");
      expect(result).toContain("\\# 見出しにしない");
      expect(result).toContain("\\- リストにしない");
      expect(result).toContain("1\\. 番号リストにしない");
      expect(result).toContain("\\<div\\>HTMLにしない\\</div\\>");
      expect(result).toContain("\\[リンクにしない](local/path)");
      expect(result).toContain("C:\\test\\*foo* と バックスラッシュ \\\\ 保持");
    });

    it("引用やリスト内の複数行テキストにおいて、意図的エスケープの保持と過剰エスケープの抑制が両立すること", async () => {
      const input = [
        "> 1行目 \\*a\\*",
        "> 2行目 [b] と :badge[確認]:",
        "",
        "- 項目 \\*1\\* と #{3}{タスク}",
      ].join("\n");

      const result = await formatMarkdown(input);
      expect(result).toContain("> 1行目 \\*a\\*");
      expect(result).toContain("> 2行目 [b] と :badge[確認]:");
      expect(result).toContain("- 項目 \\*1\\* と #{3}{タスク}");
    });
  });

  describe("境界値・エッジケース処理", () => {
    it("空文字列が渡された場合に安全に空文字列を返すこと", async () => {
      const result = await formatMarkdown("");
      expect(result).toBe("");
    });

    it("空白のみのテキストが渡された場合に空文字列を返すこと", async () => {
      const result = await formatMarkdown("   \n\n  ");
      expect(result).toBe("");
    });
  });
});
