import type {
  ListSetRecord,
  TagRecord,
  TemplateRecord,
} from "../../db/models/index";
import type { OutputMetrics, OutputSegment } from "../domain/template.type";

/** メイン表示領域のビュー種別 */
export type LayoutViewMode = "workspace" | "settings" | "guide";

/** 第3・第4ペインの操作モード */
export type TemplatePaneMode = "create" | "edit";

/** 設定画面のタブ種別 */
export type SettingsTab = "tags" | "listSets";

/** パラメータ属性説明画面のタブ種別 */
export type GuideTab = "text" | "choice" | "date" | "datetime" | "fiscalYear";

/** データ入出力ダイアログのモード */
export type TransferMode = "export" | "import";

/** 画面レイアウトおよびダイアログ開閉状態 */
export interface LayoutState {
  activeView: LayoutViewMode;
  templateMode: TemplatePaneMode;
  settingsTab: SettingsTab;
  guideTab: GuideTab;
  transferMode: TransferMode | null;
  isSearchDialogOpen: boolean;
  isShortcutHelpOpen: boolean;
  isTransferDialogOpen: boolean;
}

/** FillCraft アプリケーションデータおよび編集状態 */
export interface FillCraftState {
  templates: readonly TemplateRecord[];
  filteredTemplates: readonly TemplateRecord[];
  tags: readonly TagRecord[];
  listSets: readonly ListSetRecord[];
  selectedTemplateId: number | null;
  selectedTagIds: readonly number[];
  uncategorizedOnly: boolean;
  searchKeyword: string;
  paramValues: Record<string, string>;
  activeParamName: string | null;
  outputSegments: readonly OutputSegment[];
  outputPlainText: string;
  outputMetrics: OutputMetrics;
}
