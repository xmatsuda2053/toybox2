export type InlineToken =
  | { readonly type: "text"; readonly text: string }
  | { readonly type: "bold"; readonly text: string }
  | { readonly type: "code"; readonly text: string }
  | { readonly type: "link"; readonly label: string; readonly href: string };

export type CalloutTone = "note" | "warning" | "important";

export type MarkdownBlock =
  | { readonly type: "paragraph"; readonly inlines: readonly InlineToken[] }
  | {
      readonly type: "list";
      readonly items: readonly (readonly InlineToken[])[];
    }
  | {
      readonly type: "callout";
      readonly tone: CalloutTone;
      readonly inlines: readonly InlineToken[];
    };

const INLINE_PATTERN = /(\*\*[^*\n]+\*\*|`[^`\n]+`|\[[^\]\n]+\]\([^)\s]+\))/g;

const CALLOUT_PREFIXES: ReadonlyArray<{
  readonly prefix: string;
  readonly tone: CalloutTone;
}> = [
  { prefix: "> [!WARNING]", tone: "warning" },
  { prefix: "> [!IMPORTANT]", tone: "important" },
  { prefix: "> [!NOTE]", tone: "note" },
];

function isSafeHttpUrl(rawHref: string): boolean {
  try {
    const parsed = new URL(rawHref);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function parseMatchedToken(rawToken: string): InlineToken {
  if (rawToken.startsWith("**") && rawToken.endsWith("**")) {
    return { type: "bold", text: rawToken.slice(2, -2) };
  }
  if (rawToken.startsWith("`") && rawToken.endsWith("`")) {
    return { type: "code", text: rawToken.slice(1, -1) };
  }
  const linkMatch = /^\[([^\]\n]+)\]\(([^)\s]+)\)$/.exec(rawToken);
  if (linkMatch) {
    const [, label = "", href = ""] = linkMatch;
    return isSafeHttpUrl(href)
      ? { type: "link", label, href }
      : { type: "text", text: label };
  }
  return { type: "text", text: rawToken };
}

function parseInlines(line: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  let lastIndex = 0;

  for (const match of line.matchAll(INLINE_PATTERN)) {
    const matchIndex = match.index ?? 0;
    if (matchIndex > lastIndex) {
      tokens.push({ type: "text", text: line.slice(lastIndex, matchIndex) });
    }
    tokens.push(parseMatchedToken(match[0]));
    lastIndex = matchIndex + match[0].length;
  }

  if (lastIndex < line.length) {
    tokens.push({ type: "text", text: line.slice(lastIndex) });
  }

  return tokens;
}

function matchCalloutLine(
  trimmedLine: string,
): { tone: CalloutTone; body: string } | null {
  for (const entry of CALLOUT_PREFIXES) {
    if (trimmedLine.startsWith(entry.prefix)) {
      return {
        tone: entry.tone,
        body: trimmedLine.slice(entry.prefix.length).trim(),
      };
    }
  }
  return null;
}

function matchListItem(trimmedLine: string): string | null {
  if (trimmedLine.startsWith("- ") || trimmedLine.startsWith("* ")) {
    return trimmedLine.slice(2).trim();
  }
  return null;
}

/**
 * 簡易 Markdown 文字列を安全な AST ブロック列へ変換する（HTML 注入・危険リンクスキームを遮断）
 */
export function parseMiniMarkdown(source: string): MarkdownBlock[] {
  const blocks: MarkdownBlock[] = [];
  let pendingList: InlineToken[][] = [];

  const flushList = (): void => {
    if (pendingList.length > 0) {
      blocks.push({ type: "list", items: pendingList });
      pendingList = [];
    }
  };

  for (const rawLine of source.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      flushList();
      continue;
    }

    const listBody = matchListItem(trimmed);
    if (listBody !== null) {
      pendingList.push(parseInlines(listBody));
      continue;
    }

    flushList();
    const callout = matchCalloutLine(trimmed);
    if (callout) {
      blocks.push({
        type: "callout",
        tone: callout.tone,
        inlines: parseInlines(callout.body),
      });
      continue;
    }

    blocks.push({ type: "paragraph", inlines: parseInlines(trimmed) });
  }

  flushList();
  return blocks;
}
