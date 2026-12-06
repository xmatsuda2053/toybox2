export type FillCraftShortcutAction =
  | "open-search"
  | "create-template"
  | "copy-output"
  | "reset-params"
  | "open-help"
  | "close-overlay";

export interface ShortcutDefinition {
  readonly action: FillCraftShortcutAction;
  readonly keys: string;
  readonly description: string;
}

export interface ShortcutKeyInput {
  readonly key: string;
  readonly ctrlKey: boolean;
  readonly metaKey: boolean;
  readonly altKey: boolean;
  readonly shiftKey: boolean;
  readonly isEditableTarget: boolean;
}

/** FillCraft で使用する安全なキーボードショートカット一覧 */
export const FILLCRAFT_SHORTCUTS: readonly ShortcutDefinition[] = Object.freeze(
  [
    {
      action: "open-search",
      keys: "Ctrl+K / Cmd+K",
      description: "テンプレート全体検索を開く",
    },
    {
      action: "create-template",
      keys: "Alt+N",
      description: "新規定型文を作成して編集モードへ移動",
    },
    {
      action: "copy-output",
      keys: "Alt+C",
      description: "作成モードの定型文出力をクリップボードにコピー",
    },
    {
      action: "reset-params",
      keys: "Alt+R",
      description: "作成モードのパラメータ入力値をリセット",
    },
    {
      action: "open-help",
      keys: "?",
      description: "ショートカットヘルプを表示（入力欄外）",
    },
    {
      action: "close-overlay",
      keys: "Esc",
      description: "開いているダイアログ／ヘルプを閉じる",
    },
  ],
);

/**
 * キーボードイベント情報から FillCraft のショートカットアクションを判定する
 */
export function resolveShortcutAction(
  input: ShortcutKeyInput,
): FillCraftShortcutAction | null {
  if (input.key === "Escape") {
    return "close-overlay";
  }
  const lower = input.key.toLowerCase();
  const hasPrimaryModifier = input.ctrlKey || input.metaKey;
  if (hasPrimaryModifier && !input.altKey && lower === "k") {
    return "open-search";
  }
  if (input.altKey && !hasPrimaryModifier) {
    if (lower === "n") return "create-template";
    if (lower === "c") return "copy-output";
    if (lower === "r") return "reset-params";
  }
  if (
    !input.isEditableTarget &&
    !hasPrimaryModifier &&
    !input.altKey &&
    input.key === "?"
  ) {
    return "open-help";
  }
  return null;
}
