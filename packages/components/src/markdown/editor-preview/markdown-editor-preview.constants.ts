import { html } from "lit";
import type { MarkdownFeatureExtension } from "../types.js";
import type { MarkdownActionType } from "../editor/markdown-editor.js";
import { customBadgeExtension } from "../extensions/custom-badge.extension.js";
import { colorExtension } from "../extensions/color.extension.js";
import { calloutExtension } from "../extensions/callout.extension.js";
import { idLinkExtension } from "../extensions/id-link.extension.js";

export type MarkdownDisplayMode = "split" | "edit" | "preview";

export interface ToolbarButtonDef {
  readonly action: MarkdownActionType;
  readonly icon: string;
  readonly label: string;
}

export const BASIC_TOOLBAR_BUTTONS: readonly ToolbarButtonDef[] = [
  { action: "heading", icon: "heading-solid-full", label: "見出し" },
  { action: "bold", icon: "bold-solid-full", label: "太字" },
  {
    action: "bullet-list",
    icon: "list-ul-solid-full",
    label: "箇条書きリスト",
  },
  { action: "task-list", icon: "list-check-solid-full", label: "タスクリスト" },
];

export const SECONDARY_TOOLBAR_BUTTONS: readonly ToolbarButtonDef[] = [
  {
    action: "ordered-list",
    icon: "list-ol-solid-full",
    label: "番号付きリスト",
  },
  { action: "quote", icon: "blockquote-left", label: "引用" },
  { action: "code", icon: "code-solid-full", label: "コード" },
  { action: "link", icon: "link-solid-full", label: "リンク" },
  { action: "table", icon: "table-solid-full", label: "テーブル" },
];

export interface ModeTabDef {
  readonly mode: MarkdownDisplayMode;
  readonly icon: string;
  readonly label: string;
}

export const MODE_TABS: readonly ModeTabDef[] = [
  { mode: "edit", icon: "markdown-brands-solid-full", label: "編集" },
  { mode: "preview", icon: "html5-brands-solid-full", label: "プレビュー" },
];

export const BASIC_MARKDOWN_HELP_ROWS = [
  { name: "見出し", syntax: "### 見出し3", result: "小見出し" },
  { name: "太字", syntax: "**太字**", result: html`<strong>太字</strong>` },
  { name: "斜体", syntax: "*斜体*", result: html`<em>斜体</em>` },
  { name: "箇条書き", syntax: "- リスト項目", result: "箇条書きリスト" },
  { name: "番号付き", syntax: "1. リスト項目", result: "順序付きリスト" },
  { name: "タスク", syntax: "- [ ] 未完了タスク", result: "チェックボックス" },
  { name: "引用", syntax: "> 引用文", result: "引用ブロック" },
  { name: "コード", syntax: "`code`", result: "インラインコード" },
  { name: "リンク", syntax: "[テキスト](URL)", result: "ハイパーリンク" },
  { name: "テーブル", syntax: "| A | B |", result: "表組" },
];

/**
 * MarkdownEditorPreview の標準拡張機能リスト
 */
export const DEFAULT_MARKDOWN_EXTENSIONS: readonly MarkdownFeatureExtension[] =
  [customBadgeExtension, colorExtension, calloutExtension, idLinkExtension];
