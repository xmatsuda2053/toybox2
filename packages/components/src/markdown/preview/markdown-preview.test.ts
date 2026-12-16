/**
 * MarkdownPreview コンポーネント単体テスト仕様
 *
 * 1. 基本レンダリング
 *   - 初期状態で空文字列の場合は空のプレビュー領域が描画されること
 *   - content プロパティに Markdown を設定すると、HTML に変換されて描画されること
 * 2. プロパティ更新の追従
 *   - content プロパティの変更を検知してプレビュー HTML が更新されること
 * 3. プラグイン注入（DI）の適用
 *   - processorOptions で渡したプラグイン設定がプレビュー描画に反映されること
 * 4. セキュリティとサニタイズ
 *   - XSS を含む入力に対して安全な HTML のみが描画されること
 * 5. カスタムイベント通知
 *   - パース・レンダリング完了時に "markdown-rendered" イベントが発火すること
 * 6. テーマ別文字色・CSS変数の定義（Light / Dark モード対応）
 *   - markdown-preview.scss において、プレビュー本文文字色および --fgColor-default がセマンティックトークンを参照していること
 *   - レンダリングされた markdown-preview__body 要素に現在のテーマに応じた data-theme が付与されること
 * 7. SCSS 設計標準化（!important 完全排除）
 *   - markdown-preview.scss 内に !important 宣言が 1 箇所も存在しないこと（important_count === 0）
 * 8. ハードコードカラーの完全排除（セマンティックトークン化）
 *   - markdown-preview.scss 内に直値カラー（#..., rgba(...)）が存在しないこと
 *   - markdown-preview.scss 内に 3階層以上の深いセレクタネストおよび raw_tag_selector 違反が存在しないこと
 * 9. Table 偶数行背景および境界線のトークン参照
 *   - Table 偶数行背景（--bgColor-muted）および境界線がセマンティックトークンを参照していること
 * 10. コードブロック（pre / code）のトークン参照と背景色統一
 *   - pre および code の背景色がセマンティックトークンを参照していること
 *   - pre code の背景色に transparent が設定され、pre の背景色と一致していること
 * 11. Table セル（th / td）および行境界線の明示定義
 *   - Table セルおよび行のボーダーが明示的にセマンティックトークンを参照していること
 * 12. color-scheme 明示制御によるチェックボックス暗化防止
 *   - Light/Dark モードに応じた color-scheme が設定され、OSダークモード環境下でもチェックボックスが暗化しないこと
 * 13. チェックボックスのアクセントカラー
 *   - input[type='checkbox'] の accent-color がセマンティックトークンを参照していること
 * 14. blockquote の背景色・左ボーダー・文字色、wa-callout の余白、およびリンク種別（data-link-type）ごとのスタイルとホバー効果
 *   - blockquote がエディタ・ビュアーと同化せず、セマンティックトークンによる背景色・ボーダー・文字色を持つこと
 *   - wa-callout に下方向余白として var(--wa-space-m) が設定されていること
 *   - a[data-link-type] の通常時は text-decoration: none が設定され、種別ごとにセマンティックトークンによる配色が設定されていること
 *   - ホバー時（:hover）に実線下線（underline solid）および種別ごとの背景ハイライト（*-fill-quiet）が設定されていること
 * 15. リンククリック時のURLクリップボードコピー
 *   - a タグクリック時にブラウザの画面遷移が抑止（preventDefault）されること
 *   - a タグの href がクリップボードにコピーされること
 *   - href に %20 が含まれる場合はデコードされてスペースとしてコピーされること
 *   - Windows ローカルパス（C:\...）や独自文字列リンクをレンダリング・クリックした際、元の文字列がコピーされ link-copy イベントが発火すること
 *   - link-copy カスタムイベントが URL とともに発火すること
 * 16. テーマモード制御（themeMode）およびテーマスタイルバリアント制御（darkTheme / lightTheme）
 *   - themeMode の初期値が 'auto'、darkTheme の初期値が 'contrast'、lightTheme の初期値が 'default' であること
 *   - darkTheme='soft' が指定された場合、ホスト要素に dark-theme='soft' 属性が設定されること
 *   - lightTheme='default' が指定された場合、ホスト要素に light-theme='default' 属性が設定されること
 *   - themeMode を 'dark' から 'light' に切り替えた際、ホスト要素から wa-dark クラスが除去されて wa-light および data-theme='light' に更新され、内部 body の data-theme も 'light' に同期されること
 * 17. コードブロック（pre / code）の折り返しスタイル定義
 *   - pre に対して white-space: pre-wrap, word-break: break-word, overflow-wrap: anywhere が設定されていること
 *   - pre code に対して white-space: pre-wrap が設定され、github-markdown-css の white-space: pre を上書きしていること
 */

import * as fs from "node:fs";
import * as path from "node:path";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { flattenTemplate } from "@shared/utils";
import { MarkdownPreview } from "./markdown-preview.js";
import type { Plugin } from "unified";
import type { Root as MdastRoot, Heading } from "mdast";
import { visit } from "unist-util-visit";

describe("MarkdownPreview (<markdown-preview>)", () => {
  let element: MarkdownPreview;

  beforeEach(() => {
    element = new MarkdownPreview();
  });

  afterEach(() => {
    // クリーンアップ
  });

  describe("基本レンダリング", () => {
    it("content が空の場合は空の HTML が描画されること", async () => {
      element.content = "";
      await element.renderMarkdown();

      expect(element.renderedHtml).toBe("");
    });

    it("content に Markdown を設定すると HTML に変換されること", async () => {
      element.content = "# タイトル\n\n段落テキスト";
      await element.renderMarkdown();

      expect(element.renderedHtml).toContain("<h1>タイトル</h1>");
      expect(element.renderedHtml).toContain("<p>段落テキスト</p>");
    });
  });

  describe("プロパティ更新の追従", () => {
    it("content が更新されたときにプレビュー HTML が再生成されること", async () => {
      element.content = "# 初回";
      await element.renderMarkdown();
      expect(element.renderedHtml).toContain("<h1>初回</h1>");

      element.content = "## 更新後";
      await element.renderMarkdown();
      expect(element.renderedHtml).toContain("<h2>更新後</h2>");
    });
  });

  describe("プラグイン注入（DI）の適用", () => {
    it("processorOptions で渡した remark プラグインが反映されること", async () => {
      const remarkCustomPlugin: Plugin<[], MdastRoot> = () => {
        return (tree) => {
          visit(tree, "heading", (node: Heading) => {
            const firstChild = node.children[0];
            if (firstChild && firstChild.type === "text") {
              firstChild.value += " [プラグイン適用]";
            }
          });
        };
      };

      element.processorOptions = {
        remarkPlugins: [remarkCustomPlugin],
      };
      element.content = "# プラグイン検証";
      await element.renderMarkdown();

      expect(element.renderedHtml).toContain(
        "<h1>プラグイン検証 [プラグイン適用]</h1>",
      );
    });
  });

  describe("セキュリティとサニタイズ", () => {
    it("スクリプトタグなどの危険な要素がサニタイズされること", async () => {
      element.content = "本文 <script>alert('xss')</script> **安全なテキスト**";
      await element.renderMarkdown();

      expect(element.renderedHtml).not.toContain("<script>");
      expect(element.renderedHtml).toContain("<strong>安全なテキスト</strong>");
    });
  });

  describe("カスタムイベント通知", () => {
    it("レンダリング完了時に markdown-rendered イベントが発火すること", async () => {
      let eventDetail: { html: string } | null = null;
      element.addEventListener("markdown-rendered", (e: Event) => {
        const customEvt = e as CustomEvent<{ html: string }>;
        eventDetail = customEvt.detail;
      });

      element.content = "イベントテスト";
      await element.renderMarkdown();

      expect(eventDetail).not.toBeNull();
      expect(eventDetail!.html).toContain("<p>イベントテスト</p>");
    });
  });

  describe("テーマ別文字色・CSS変数の定義および SCSS 設計標準化", () => {
    const scssPath = path.resolve(__dirname, "markdown-preview.scss");
    const scssContent = fs.readFileSync(scssPath, "utf-8");

    it("SCSS でプレビュー本文文字色および --fgColor-default がセマンティックトークンを参照していること", () => {
      expect(scssContent).toMatch(
        /--fgColor-default:\s*var\(--stepnote-markdown-text\)/,
      );
      expect(scssContent).toMatch(/color:\s*var\(--stepnote-markdown-text\)/);
    });

    it("レンダリングされた body 要素に data-theme が付与されること", async () => {
      element.content = "テスト";
      await element.renderMarkdown();
      const template = element.render();
      const renderedStr = flattenTemplate(template);

      expect(renderedStr).toMatch(/data-theme="light"/);
    });

    it("SCSS 内に !important 宣言が 1 箇所も存在しないこと（完全排除）", () => {
      expect(scssContent).not.toContain("!important");
    });

    it("SCSS 内に直値カラー（#..., rgba(...)）が存在しないこと（完全セマンティックトークン化）", () => {
      // 16進数カラーコード（#fff, #1f2328 等）の直値が含まれないこと
      const hexMatches = scssContent.match(/#([0-9a-fA-F]{3,8})\b/g) || [];
      expect(hexMatches).toEqual([]);

      // rgba() や rgb() の直値が含まれないこと
      const rgbMatches = scssContent.match(/\brgba?\s*\([^)]*\)/g) || [];
      expect(rgbMatches).toEqual([]);
    });

    it("Table 偶数行背景および境界線がセマンティックトークンを参照していること", () => {
      // テーブル偶数行の背景色（--bgColor-muted）がセマンティックトークンを参照していること
      expect(scssContent).toMatch(
        /--bgColor-muted:\s*var\(--stepnote-markdown-table-row-bg-even\)/,
      );
      // テーブル境界線（--borderColor-default / --borderColor-muted）がセマンティックトークンを参照していること
      expect(scssContent).toMatch(
        /--borderColor-default:\s*var\(--stepnote-markdown-table-border\)/,
      );
      expect(scssContent).toMatch(
        /--borderColor-muted:\s*var\(--stepnote-markdown-table-border\)/,
      );
    });

    it("コードブロック（pre / code）の背景色がセマンティックトークンを参照していること", () => {
      expect(scssContent).toMatch(
        /pre[\s\S]*?background-color:\s*var\(--stepnote-markdown-pre-bg\)/,
      );
      expect(scssContent).toMatch(
        /code[\s\S]*?background-color:\s*var\(--stepnote-markdown-code-bg\)/,
      );
    });

    it("コードブロック内の code（pre code）に background-color: transparent が設定され、pre の背景色と一致すること", () => {
      expect(scssContent).toMatch(
        /pre\s+code\s*\{[^}]*background-color:\s*transparent;/,
      );
    });

    it("コードブロック（pre / code）に折り返し用プロパティ（white-space: pre-wrap, word-break: break-word, overflow-wrap: anywhere）が設定されていること", () => {
      expect(scssContent).toMatch(/pre\s*\{[\s\S]*?white-space:\s*pre-wrap;/);
      expect(scssContent).toMatch(/pre\s*\{[\s\S]*?word-break:\s*break-word;/);
      expect(scssContent).toMatch(/pre\s*\{[\s\S]*?overflow-wrap:\s*anywhere;/);
      expect(scssContent).toMatch(
        /pre[\s\S]*?code\s*\{[\s\S]*?white-space:\s*pre-wrap;/,
      );
    });

    it("Table セル（th / td）および行のボーダーが明示的にセマンティックトークンを参照していること", () => {
      expect(scssContent).toMatch(
        /th,\s*td[\s\S]*?border:\s*1px\s+solid\s+var\(--stepnote-markdown-table-border\)/,
      );
      expect(scssContent).toMatch(
        /border-top:\s*1px\s+solid\s+var\(--stepnote-markdown-table-border\)/,
      );
    });

    it("Light/Dark モードに応じた color-scheme が明示的に定義され、OSダークモードによるチェックボックス暗化を防止していること", () => {
      expect(scssContent).toMatch(
        /:host\(\[data-theme="light"\]\)[\s\S]*?color-scheme:\s*light/,
      );
      expect(scssContent).toMatch(
        /:host\(\[data-theme="dark"\]\)[\s\S]*?color-scheme:\s*dark/,
      );
    });

    it("チェックボックス（input[type='checkbox']）の accent-color がセマンティックトークンを参照していること", () => {
      expect(scssContent).toMatch(
        /input\[type="checkbox"\][\s\S]*?accent-color:\s*var\(--stepnote-markdown-checkbox-accent\)/,
      );
    });

    it("SCSS 内に 3階層以上の深いセレクタネストおよび raw_tag_selector 違反が存在しないこと", () => {
      let currentNesting = 0;
      let maxNestingOnSelector = 0;
      const rawTagMatches: string[] = [];
      for (const line of scssContent.split("\n")) {
        const trimmed = line.trim();
        if (
          trimmed.startsWith("//") ||
          trimmed.startsWith("/*") ||
          trimmed.startsWith("*")
        ) {
          continue;
        }
        const openBraces = (line.match(/\{/g) || []).length;
        const closeBraces = (line.match(/\}/g) || []).length;
        currentNesting += openBraces - closeBraces;
        if (openBraces > 0 && currentNesting > maxNestingOnSelector) {
          maxNestingOnSelector = currentNesting;
        }
        if (
          /^(button|div|span|ul|li|input|select|header|footer|nav|main|section|article|p|h[1-6])\s*\{/.test(
            trimmed,
          )
        ) {
          rawTagMatches.push(trimmed);
        }
      }
      expect(maxNestingOnSelector).toBeLessThanOrEqual(2);
      expect(rawTagMatches).toEqual([]);
    });

    it("blockquote の背景色・左ボーダー・文字色がセマンティックトークンを参照していること", () => {
      expect(scssContent).toMatch(
        /blockquote[\s\S]*?background-color:\s*var\(--stepnote-markdown-blockquote-bg\)/,
      );
      expect(scssContent).toMatch(
        /blockquote[\s\S]*?border-left:\s*0\.25em\s+solid\s+var\(--stepnote-markdown-blockquote-border\)/,
      );
      expect(scssContent).toMatch(
        /blockquote[\s\S]*?color:\s*var\(--stepnote-markdown-blockquote-text\)/,
      );
    });

    it("wa-callout に下方向余白として var(--wa-space-m) が設定されていること", () => {
      expect(scssContent).toMatch(
        /wa-callout\s*\{[\s\S]*?margin(?:-block-end|-bottom)?:\s*(?:0\s+0\s+)?var\(--wa-space-m\)/,
      );
    });

    it("wa-badge に左右余白（var(--wa-space-2xs)）および vertical-align: middle が設定されていること", () => {
      expect(scssContent).toMatch(
        /wa-badge\s*\{[\s\S]*?margin:\s*0\s+var\(--wa-space-2xs\)[\s\S]*?vertical-align:\s*middle;/,
      );
    });

    it("リンク種別（url / path / text）の通常時は下線なし（text-decoration: none）で種別ごとの配色が設定され、ホバー時に実線下線と背景ハイライト（*-fill-quiet）が設定されていること", () => {
      expect(scssContent).toMatch(
        /a\[data-link-type\]\s*\{[\s\S]*?text-decoration:\s*none[\s\S]*?border-radius:\s*var\(--wa-border-radius-s\)/,
      );
      expect(scssContent).toMatch(
        /a\[data-link-type\]:hover\s*\{[\s\S]*?text-decoration:\s*underline\s+solid/,
      );
      expect(scssContent).toMatch(
        /a\[data-link-type="url"\]\s*\{[\s\S]*?color:\s*var\(--wa-color-brand-60\)/,
      );
      expect(scssContent).toMatch(
        /a\[data-link-type="url"\]:hover\s*\{[\s\S]*?background-color:\s*var\(--wa-color-brand-fill-quiet\)/,
      );
      expect(scssContent).toMatch(
        /a\[data-link-type="path"\]\s*\{[\s\S]*?color:\s*var\(--wa-color-warning-60\)/,
      );
      expect(scssContent).toMatch(
        /a\[data-link-type="path"\]:hover\s*\{[\s\S]*?background-color:\s*var\(--wa-color-warning-fill-quiet\)/,
      );
      expect(scssContent).toMatch(
        /a\[data-link-type="text"\]\s*\{[\s\S]*?color:\s*var\(--wa-color-text-quiet\)/,
      );
      expect(scssContent).toMatch(
        /a\[data-link-type="text"\]:hover\s*\{[\s\S]*?background-color:\s*var\(--wa-color-neutral-fill-quiet\)[\s\S]*?color:\s*var\(--wa-color-text-normal\)/,
      );
      expect(scssContent).toContain(".markdown-link__icon");
    });
  });

  describe("15. リンククリック時のURLクリップボードコピー", () => {
    it("a タグクリック時に preventDefault され、デコードされた URL がクリップボードにコピーされること", async () => {
      let copiedText = "";
      const originalClipboard = globalThis.navigator?.clipboard;
      Object.assign(globalThis.navigator || {}, {
        clipboard: {
          writeText: async (text: string) => {
            copiedText = text;
          },
        },
      });

      try {
        let preventDefaultCalled = false;
        let eventDetail: { url: string } | null = null;
        element.addEventListener("link-copy", (e: Event) => {
          eventDetail = (e as CustomEvent<{ url: string }>).detail;
        });

        // リンククリックハンドラを実行
        const mockAnchor = {
          tagName: "A",
          getAttribute: (name: string) =>
            name === "href" ? "https://example.com/foo%20bar" : null,
          closest: (selector: string) => (selector === "a" ? mockAnchor : null),
        };
        const mockEvent = {
          target: mockAnchor,
          preventDefault: () => {
            preventDefaultCalled = true;
          },
          composedPath: () => [mockAnchor],
        };

        element.handleContentClick?.(mockEvent as unknown as MouseEvent);

        expect(preventDefaultCalled).toBe(true);
        expect(copiedText).toBe("https://example.com/foo bar");
        expect(eventDetail).toEqual({ url: "https://example.com/foo bar" });
      } finally {
        if (originalClipboard) {
          Object.assign(globalThis.navigator, { clipboard: originalClipboard });
        }
      }
    });

    it("URL にスペースが含まれている場合も末尾まで正確にデコード・コピーされること", async () => {
      let copiedText = "";
      Object.assign(globalThis.navigator || {}, {
        clipboard: {
          writeText: async (text: string) => {
            copiedText = text;
          },
        },
      });

      const mockAnchor = {
        tagName: "A",
        getAttribute: (name: string) =>
          name === "href"
            ? "file:///C:/Users/name/My%20Documents/test%20folder/file.txt"
            : null,
        closest: (selector: string) => (selector === "a" ? mockAnchor : null),
      };
      const mockEvent = {
        target: mockAnchor,
        preventDefault: () => {},
        composedPath: () => [mockAnchor],
      };

      element.handleContentClick?.(mockEvent as unknown as MouseEvent);

      expect(copiedText).toBe(
        "file:///C:/Users/name/My Documents/test folder/file.txt",
      );
    });

    it("Windows ローカルパス（C:\\...）のリンクをレンダリング・クリックした際、元のパス文字列がコピーされ link-copy イベントが発火すること", async () => {
      let copiedText = "";
      Object.assign(globalThis.navigator || {}, {
        clipboard: {
          writeText: async (text: string) => {
            copiedText = text;
          },
        },
      });

      let eventDetail: { url: string } | null = null;
      element.addEventListener("link-copy", (e: Event) => {
        eventDetail = (e as CustomEvent<{ url: string }>).detail;
      });

      element.content =
        "[ローカルファイル](C:\\Users\\name\\My Documents\\_work\\report.pdf)";
      await element.renderMarkdown();

      const hrefMatch = element.renderedHtml.match(/href="([^"]+)"/);
      expect(hrefMatch).not.toBeNull();

      const extractedHref = hrefMatch ? hrefMatch[1] : null;
      const mockAnchor = {
        tagName: "A",
        getAttribute: (name: string) =>
          name === "href" ? extractedHref : null,
        closest: (selector: string) => (selector === "a" ? mockAnchor : null),
      };
      const mockEvent = {
        target: mockAnchor,
        preventDefault: () => {},
        composedPath: () => [mockAnchor],
      };

      element.handleContentClick?.(mockEvent as unknown as MouseEvent);

      expect(copiedText).toBe(
        "C:\\Users\\name\\My Documents\\_work\\report.pdf",
      );
      expect(eventDetail).toEqual({
        url: "C:\\Users\\name\\My Documents\\_work\\report.pdf",
      });
    });
  });

  describe("16. テーマモード制御（themeMode）およびテーマスタイルバリアント制御（darkTheme / lightTheme）", () => {
    it("themeMode の初期値が 'auto'、darkTheme の初期値が 'contrast'、lightTheme の初期値が 'default' であること", () => {
      expect(element.themeMode).toBe("auto");
      expect(element.darkTheme).toBe("contrast");
      expect(element.lightTheme).toBe("default");
    });

    it("darkTheme='soft' が指定された場合、ホスト要素に dark-theme='soft' 属性が設定されること", () => {
      element.darkTheme = "soft";
      element.setAttribute("data-theme", "dark");
      element.requestUpdate();
      element.syncTheme();
      expect(element.getAttribute("dark-theme")).toBe("soft");
    });

    it("lightTheme='default' が指定された場合、ホスト要素に light-theme='default' 属性が設定されること", () => {
      element.lightTheme = "default";
      element.setAttribute("data-theme", "light");
      element.requestUpdate();
      element.syncTheme();
      expect(element.getAttribute("light-theme")).toBe("default");
    });

    it("themeMode を 'dark' から 'light' に切り替えた際、ホスト要素から wa-dark クラスが除去されて wa-light および data-theme='light' に更新され、内部 body の data-theme も 'light' に同期されること", async () => {
      const classSet = new Set<string>();
      Object.defineProperty(element, "classList", {
        value: {
          add: (c: string) => classSet.add(c),
          remove: (c: string) => classSet.delete(c),
          contains: (c: string) => classSet.has(c),
        },
        configurable: true,
      });

      element.content = "[リンク](https://example.com)";
      await element.renderMarkdown();

      // 1. ダークモードへ設定
      element.themeMode = "dark";
      element.updated(new Map([["themeMode", "auto"]]));

      expect(element.currentTheme).toBe("dark");
      expect(element.getAttribute("data-theme")).toBe("dark");
      expect(element.classList.contains("wa-dark")).toBe(true);
      expect(flattenTemplate(element.render())).toContain('data-theme="dark"');

      // 2. ライトモードへ切り替え（wa-dark が残留しないことを検証）
      element.themeMode = "light";
      element.updated(new Map([["themeMode", "dark"]]));

      expect(element.currentTheme).toBe("light");
      expect(element.getAttribute("data-theme")).toBe("light");
      expect(element.classList.contains("wa-dark")).toBe(false);
      expect(element.classList.contains("wa-light")).toBe(true);
      expect(flattenTemplate(element.render())).toContain('data-theme="light"');
    });
  });

  describe("17. ソース行番号付与（includeSourceLines）とスクロール位置同期（scrollToSourceLine）", () => {
    it("includeSourceLines の初期値が false であり、true にすると renderedHtml に data-source-line が含まれること", async () => {
      expect(element.includeSourceLines).toBe(false);

      element.includeSourceLines = true;
      element.updated(new Map([["includeSourceLines", false]]));
      element.content = "# 見出し\n\n本文";
      await element.renderMarkdown();

      expect(element.renderedHtml).toContain('data-source-line="1"');
      expect(element.renderedHtml).toContain('data-source-line="3"');
    });

    it("scrollToSourceLine() 呼び出し時、内部スクロール可能な場合は該当行のアンカー位置に基づいて scrollTop が更新されること", () => {
      const mockAnchors = [
        { getAttribute: () => "1", offsetTop: 0 },
        { getAttribute: () => "10", offsetTop: 400 },
        { getAttribute: () => "20", offsetTop: 1000 },
      ];
      const mockScrollContainer = {
        scrollTop: 0,
        scrollHeight: 1500,
        clientHeight: 400,
        querySelectorAll: () => mockAnchors,
      };
      Object.defineProperty(element, "renderRoot", {
        value: {
          querySelector: (selector: string) =>
            selector === ".markdown-preview" ? mockScrollContainer : null,
        },
        configurable: true,
      });

      const scrolled = element.scrollToSourceLine({
        source: "scroll",
        lineNumber: 10,
        viewportRatio: 0,
        scrollRatio: 0.3,
        totalLines: 30,
      });

      expect(scrolled).toBe(true);
      expect(mockScrollContainer.scrollTop).toBe(400);
    });

    it("scrollToSourceLine() 呼び出し時、内部スクロール不可（サイズ可変表示等）の場合は scrollTop が更新されず false を返すこと", () => {
      const mockScrollContainer = {
        scrollTop: 0,
        scrollHeight: 400,
        clientHeight: 400,
        querySelectorAll: () => [{ getAttribute: () => "10", offsetTop: 200 }],
      };
      Object.defineProperty(element, "renderRoot", {
        value: {
          querySelector: (selector: string) =>
            selector === ".markdown-preview" ? mockScrollContainer : null,
        },
        configurable: true,
      });

      const scrolled = element.scrollToSourceLine({
        source: "cursor",
        lineNumber: 10,
        viewportRatio: 0.5,
        scrollRatio: 0.5,
        totalLines: 20,
      });

      expect(scrolled).toBe(false);
      expect(mockScrollContainer.scrollTop).toBe(0);
    });
  });
});
