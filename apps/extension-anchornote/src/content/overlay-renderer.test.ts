import { describe, it, expect } from "vitest";
import {
  renderMarkdownBlocksToNodes,
  type DomFactoryLike,
} from "./overlay-renderer";
import { parseMiniMarkdown } from "../utils/mini-markdown.utils";

/**
 * テスト仕様一覧:
 * - renderMarkdownBlocksToNodes が段落・太字・コード・リスト・コールアウトを安全な DOM ノード群へ変換すること
 * - https リンクは target="_blank" と rel="noopener noreferrer" 付き <a> として生成されること
 * - javascript: スキームの疑似リンクが <a> 要素として生成されないこと
 */

interface MockNode {
  kind: "element" | "text";
  tag?: string;
  text: string;
  attrs: Record<string, string>;
  classes: string[];
  children: MockNode[];
}

function createMockDomFactory(): DomFactoryLike<MockNode> {
  const makeNode = (tag: string): MockNode => ({
    kind: "element",
    tag,
    text: "",
    attrs: {},
    classes: [],
    children: [],
  });

  return {
    createElement: (tag) => makeNode(tag),
    createTextNode: (text) => ({
      kind: "text",
      text,
      attrs: {},
      classes: [],
      children: [],
    }),
    appendChild: (parent, child) => {
      parent.children.push(child);
    },
    setAttribute: (el, name, value) => {
      el.attrs[name] = value;
    },
    addClass: (el, className) => {
      el.classes.push(className);
    },
    setTextContent: (el, text) => {
      el.text = text;
    },
  };
}

function collectNodes(node: MockNode, out: MockNode[] = []): MockNode[] {
  out.push(node);
  for (const child of node.children) {
    collectNodes(child, out);
  }
  return out;
}

describe("オーバーレイ安全 DOM レンダラ (overlay-renderer)", () => {
  it("簡易 Markdown ブロックを安全な DOM ノード列へ変換できること", () => {
    const factory = createMockDomFactory();
    const container = factory.createElement("div");
    const blocks = parseMiniMarkdown(
      [
        "> [!WARNING] 必須項目です",
        "入力後に **保存** と `ID` を [参照](https://example.com/doc) してください。",
        "- 手順A",
      ].join("\n"),
    );

    renderMarkdownBlocksToNodes(blocks, container, factory);

    const all = collectNodes(container);
    expect(all.some((n) => n.tag === "strong" && n.text === "保存")).toBe(true);
    expect(all.some((n) => n.tag === "code" && n.text === "ID")).toBe(true);
    expect(all.some((n) => n.tag === "ul")).toBe(true);
    expect(
      all.some(
        (n) =>
          n.tag === "a" &&
          n.attrs.href === "https://example.com/doc" &&
          n.attrs.rel === "noopener noreferrer",
      ),
    ).toBe(true);
  });

  it("危険な URL スキームが含まれても <a> 要素を生成しないこと", () => {
    const factory = createMockDomFactory();
    const container = factory.createElement("div");
    const blocks = parseMiniMarkdown("[実行](javascript:alert(1))");

    renderMarkdownBlocksToNodes(blocks, container, factory);

    const all = collectNodes(container);
    expect(all.some((n) => n.tag === "a")).toBe(false);
  });
});
