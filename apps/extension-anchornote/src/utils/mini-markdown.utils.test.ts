import { describe, it, expect } from "vitest";
import { parseMiniMarkdown } from "./mini-markdown.utils";

/**
 * テスト仕様一覧:
 * - parseMiniMarkdown が段落・太字・インラインコード・安全リンク (https/http) を AST へ変換すること
 * - javascript: や data: 等の危険スキームのリンクをリンク化せず平文テキストへ無害化すること
 * - 箇条書き (- / *) と注意書きコールアウト (> [!NOTE], > [!WARNING]) をブロックとして認識すること
 */

describe("簡易 Markdown 安全パーサ", () => {
  it("段落内の太字・インラインコード・安全な https リンクをトークン化すること", () => {
    const blocks = parseMiniMarkdown(
      "入力後 **保存** を押し、`ID` を [公式手順](https://example.com/help) で確認。",
    );

    expect(blocks).toHaveLength(1);
    expect(blocks[0]?.type).toBe("paragraph");
    if (blocks[0]?.type !== "paragraph") return;

    expect(blocks[0].inlines).toEqual([
      { type: "text", text: "入力後 " },
      { type: "bold", text: "保存" },
      { type: "text", text: " を押し、" },
      { type: "code", text: "ID" },
      { type: "text", text: " を " },
      {
        type: "link",
        label: "公式手順",
        href: "https://example.com/help",
      },
      { type: "text", text: " で確認。" },
    ]);
  });

  it("javascript: や data: スキームのリンクをリンク化せず平文へ無害化すること", () => {
    const blocks = parseMiniMarkdown(
      "[危険](javascript:alert(1)) と [画像](data:text/html,xss)",
    );

    expect(blocks).toHaveLength(1);
    const serialized = JSON.stringify(blocks);
    expect(serialized).not.toContain('"type":"link"');
    expect(serialized).toContain("危険");
  });

  it("箇条書きとコールアウトブロックを解析できること", () => {
    const blocks = parseMiniMarkdown(
      [
        "> [!WARNING] 二重送信に注意してください",
        "- 手順1: 入力確認",
        "* 手順2: **確定** クリック",
      ].join("\n"),
    );

    expect(blocks[0]).toEqual({
      type: "callout",
      tone: "warning",
      inlines: [{ type: "text", text: "二重送信に注意してください" }],
    });
    expect(blocks[1]?.type).toBe("list");
    if (blocks[1]?.type === "list") {
      expect(blocks[1].items).toHaveLength(2);
    }
  });
});
