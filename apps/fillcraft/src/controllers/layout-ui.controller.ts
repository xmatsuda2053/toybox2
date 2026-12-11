import type { ReactiveControllerHost } from "lit";
import { BaseReactiveController } from "./base-reactive.controller";
import type {
  GuideTab,
  LayoutState,
  SettingsTab,
  TemplatePaneMode,
  TransferMode,
} from "../types/view/ui.types";

const INITIAL_LAYOUT_STATE: LayoutState = {
  activeView: "workspace",
  templateMode: "create",
  settingsTab: "tags",
  guideTab: "text",
  transferMode: null,
  isSearchDialogOpen: false,
  isShortcutHelpOpen: false,
  isTransferDialogOpen: false,
};

/**
 * 画面表示モード・ペイン操作モード・ダイアログ開閉を一元管理する Reactive Controller
 */
export class LayoutUIController extends BaseReactiveController<LayoutState> {
  private _state: LayoutState = { ...INITIAL_LAYOUT_STATE };

  constructor(host: ReactiveControllerHost) {
    super(host);
  }

  public get state(): Readonly<LayoutState> {
    return this._state;
  }

  /** メインの 4 ペインワークスペースへ切り替える */
  public openWorkspace(): void {
    this.updateState({ activeView: "workspace" });
  }

  /** 設定画面へ切り替える（タブ指定時は対象タブへ移動） */
  public openSettings(tab?: SettingsTab): void {
    this.updateState({
      activeView: "settings",
      settingsTab: tab ?? this._state.settingsTab,
    });
  }

  /** パラメータ属性説明画面へ切り替える（タブ指定時は対象タブへ移動） */
  public openGuide(tab?: GuideTab): void {
    this.updateState({
      activeView: "guide",
      guideTab: tab ?? this._state.guideTab,
    });
  }

  /** 作成モード／編集モードを指定して切り替える */
  public setTemplateMode(mode: TemplatePaneMode): void {
    this.updateState({ templateMode: mode });
  }

  /** 作成モードと編集モードをトグルする */
  public toggleTemplateMode(): void {
    const nextMode: TemplatePaneMode =
      this._state.templateMode === "create" ? "edit" : "create";
    this.updateState({ templateMode: nextMode });
  }

  /** 全体検索ダイアログを開く */
  public openSearchDialog(): void {
    this.updateState({ isSearchDialogOpen: true });
  }

  /** 全体検索ダイアログを閉じる */
  public closeSearchDialog(): void {
    this.updateState({ isSearchDialogOpen: false });
  }

  /** ショートカットヘルプを開く */
  public openShortcutHelp(): void {
    this.updateState({ isShortcutHelpOpen: true });
  }

  /** ショートカットヘルプを閉じる */
  public closeShortcutHelp(): void {
    this.updateState({ isShortcutHelpOpen: false });
  }

  /** エクスポートダイアログを開く */
  public openExportDialog(): void {
    this.openTransferDialog("export");
  }

  /** インポートダイアログを開く */
  public openImportDialog(): void {
    this.openTransferDialog("import");
  }

  /** インポート／エクスポートダイアログを開く */
  public openTransferDialog(mode: TransferMode = "export"): void {
    this.updateState({ isTransferDialogOpen: true, transferMode: mode });
  }

  /** インポート／エクスポートダイアログを閉じる */
  public closeTransferDialog(): void {
    this.updateState({ isTransferDialogOpen: false, transferMode: null });
  }

  private updateState(patch: Partial<LayoutState>): void {
    this._state = { ...this._state, ...patch };
    this.notify(this._state);
  }
}
