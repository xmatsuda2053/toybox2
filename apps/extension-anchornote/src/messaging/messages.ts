export type DisplayMode = "hover" | "overview" | "step" | "hidden";

export const DISPLAY_MODES: readonly DisplayMode[] = [
  "hover",
  "overview",
  "step",
  "hidden",
] as const;

export const ANCHORNOTE_MESSAGE_TYPES = {
  TOGGLE_OVERLAY: "anchornote/toggle-overlay",
  SET_DISPLAY_MODE: "anchornote/set-display-mode",
  SET_ACTIVE_SCENARIO: "anchornote/set-active-scenario",
  REFRESH_GUIDES: "anchornote/refresh-guides",
  START_PICKER: "anchornote/start-picker",
  CANCEL_PICKER: "anchornote/cancel-picker",
  PICKER_SELECTED: "anchornote/picker-selected",
  GET_TAB_STATUS: "anchornote/get-tab-status",
  SYNC_CONTENT_SCRIPTS: "anchornote/sync-content-scripts",
} as const;

export type AnchorNoteMessage =
  | { readonly type: typeof ANCHORNOTE_MESSAGE_TYPES.TOGGLE_OVERLAY }
  | {
      readonly type: typeof ANCHORNOTE_MESSAGE_TYPES.SET_DISPLAY_MODE;
      readonly mode: DisplayMode;
    }
  | {
      readonly type: typeof ANCHORNOTE_MESSAGE_TYPES.SET_ACTIVE_SCENARIO;
      readonly scenarioId: string | null;
    }
  | { readonly type: typeof ANCHORNOTE_MESSAGE_TYPES.REFRESH_GUIDES }
  | { readonly type: typeof ANCHORNOTE_MESSAGE_TYPES.START_PICKER }
  | { readonly type: typeof ANCHORNOTE_MESSAGE_TYPES.CANCEL_PICKER }
  | {
      readonly type: typeof ANCHORNOTE_MESSAGE_TYPES.PICKER_SELECTED;
      readonly selector: string;
      readonly fallbacks?: readonly string[];
    }
  | { readonly type: typeof ANCHORNOTE_MESSAGE_TYPES.GET_TAB_STATUS }
  | { readonly type: typeof ANCHORNOTE_MESSAGE_TYPES.SYNC_CONTENT_SCRIPTS };

type MessageRecord = Record<string, unknown>;
type MessageValidator = (record: MessageRecord) => boolean;

function isRecord(value: unknown): value is MessageRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is readonly string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === "string")
  );
}

const alwaysValid: MessageValidator = () => true;

const MESSAGE_VALIDATORS: Record<string, MessageValidator> = {
  [ANCHORNOTE_MESSAGE_TYPES.TOGGLE_OVERLAY]: alwaysValid,
  [ANCHORNOTE_MESSAGE_TYPES.SET_DISPLAY_MODE]: (record) =>
    isDisplayMode(record.mode),
  [ANCHORNOTE_MESSAGE_TYPES.SET_ACTIVE_SCENARIO]: (record) =>
    record.scenarioId === null || typeof record.scenarioId === "string",
  [ANCHORNOTE_MESSAGE_TYPES.REFRESH_GUIDES]: alwaysValid,
  [ANCHORNOTE_MESSAGE_TYPES.START_PICKER]: alwaysValid,
  [ANCHORNOTE_MESSAGE_TYPES.CANCEL_PICKER]: alwaysValid,
  [ANCHORNOTE_MESSAGE_TYPES.PICKER_SELECTED]: (record) =>
    typeof record.selector === "string" &&
    (record.fallbacks === undefined || isStringArray(record.fallbacks)),
  [ANCHORNOTE_MESSAGE_TYPES.GET_TAB_STATUS]: alwaysValid,
  [ANCHORNOTE_MESSAGE_TYPES.SYNC_CONTENT_SCRIPTS]: alwaysValid,
};

/**
 * 値が有効な表示モード（hover / overview / step / hidden）か判定する
 */
export function isDisplayMode(value: unknown): value is DisplayMode {
  return (
    typeof value === "string" &&
    (DISPLAY_MODES as readonly string[]).includes(value)
  );
}

/**
 * 未知のメッセージペイロードが AnchorNote の定義済みメッセージ型を満たすか検証する
 */
export function isAnchorNoteMessage(
  value: unknown,
): value is AnchorNoteMessage {
  if (!isRecord(value) || typeof value.type !== "string") {
    return false;
  }
  const validator = MESSAGE_VALIDATORS[value.type];
  return validator ? validator(value) : false;
}
