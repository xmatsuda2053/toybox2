import { unified, type Plugin } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkStringify, {
  type Options as RemarkStringifyOptions,
} from "remark-stringify";
import type { Root as MdastRoot } from "mdast";
import { formatMarkdownTables } from "./table-formatter.utils";

type TextHandler = NonNullable<
  NonNullable<RemarkStringifyOptions["handlers"]>["text"]
>;

declare module "mdast" {
  interface Data {
    /** 元テキストでバックスラッシュエスケープされていた文字のインデックス一覧 */
    escapedIndices?: number[];
  }
}

/**
 * テキストノード文字列を、元の意図的バックスラッシュエスケープおよびテーブルセル保護のみを
 * 適用してシリアライズする純粋関数。
 *
 * 過剰な自動エスケープを行わないことで、独自拡張 Markdown 構文（`:badge[...]:` や
 * `#{...}` / `#[...]` 等）や通常テキスト内の記号破損を防ぎつつ、ユーザーが明示的に
 * 記述したエスケープとテーブル構造（パイプ・改行）を維持する。
 */
export function serializeMarkdownText(
  value: string,
  escapedIndices: readonly number[] | undefined,
  isTableCell: boolean,
): string {
  const escapedSet =
    escapedIndices && escapedIndices.length > 0
      ? new Set(escapedIndices)
      : null;

  if (!escapedSet && !isTableCell) {
    return value;
  }

  const parts: string[] = [];
  for (let i = 0; i < value.length; i++) {
    const ch = value[i];
    if (isTableCell && ch === "\r") {
      parts.push("&#xD;");
      continue;
    }
    if (isTableCell && ch === "\n") {
      parts.push("&#xA;");
      continue;
    }

    const isOriginallyEscaped = escapedSet?.has(i) ?? false;
    const needsTablePipeEscape = isTableCell && ch === "|";
    const nextIsUnescapedTablePipe =
      isTableCell &&
      ch === "\\" &&
      !isOriginallyEscaped &&
      value[i + 1] === "|";

    if (
      isOriginallyEscaped ||
      needsTablePipeEscape ||
      nextIsUnescapedTablePipe
    ) {
      parts.push("\\");
    }
    parts.push(ch);
  }

  return parts.join("");
}

/**
 * パース時に消費されたバックスラッシュエスケープ（`\*`, `\#`, `\\` 等）の
 * テキストノード内インデックスを記録する remark プラグイン。
 */
const remarkPreserveEscapesPlugin: Plugin<[], MdastRoot> = function () {
  const data = this.data();
  const fromMarkdownExtensions =
    data.fromMarkdownExtensions || (data.fromMarkdownExtensions = []);

  fromMarkdownExtensions.push({
    exit: {
      characterEscape() {
        const parent = this.stack[this.stack.length - 1];
        if (!parent || !("children" in parent)) return;

        const tail = parent.children[parent.children.length - 1];
        if (!tail || tail.type !== "text" || tail.value.length === 0) return;

        const tailData = tail.data || (tail.data = {});
        const indices =
          tailData.escapedIndices || (tailData.escapedIndices = []);
        indices.push(tail.value.length - 1);
      },
    },
  });
};

const handleTextNode: TextHandler = (node, _parent, state) => {
  const isTableCell = state.stack.includes("tableCell");
  return serializeMarkdownText(
    node.value,
    node.data?.escapedIndices,
    isTableCell,
  );
};

function createFormatterProcessor() {
  return unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkPreserveEscapesPlugin)
    .use(remarkStringify, {
      bullet: "-",
      rule: "-",
      listItemIndent: "one",
      handlers: {
        text: handleTextNode,
      },
    });
}

type FormatterProcessor = ReturnType<typeof createFormatterProcessor>;

let cachedFormatterProcessor: FormatterProcessor | null = null;

function getFormatterProcessor(): FormatterProcessor {
  if (!cachedFormatterProcessor) {
    cachedFormatterProcessor = createFormatterProcessor();
  }
  return cachedFormatterProcessor;
}

/**
 * Markdown テキストを解析・整形（フォーマット）する純粋関数
 *
 * GFM（テーブル、タスクリスト、取り消し線など）をサポートし、
 * 日本語（全角文字）表示幅を考慮したテーブル縦揃えフォーマットを含め、
 * オフライン環境で一貫したスタイルにテキストを整形する。
 *
 * @param markdown 整形対象の Markdown テキスト
 * @returns 整形された Markdown テキスト
 */
export async function formatMarkdown(markdown: string): Promise<string> {
  if (!markdown || markdown.trim().length === 0) {
    return "";
  }

  const processor = getFormatterProcessor();
  const vfile = await processor.process(markdown);
  return formatMarkdownTables(String(vfile));
}
