/**
 * テーマ設定モード
 */
export type ThemeMode = "light" | "dark" | "system";

/**
 * HubOffice に登録される個別ツールのメタ定義
 */
export interface ToolDefinition {
  /** 一意なツール識別子 */
  readonly id: string;
  /** ホーム一覧やヘッダーに表示するツール名 */
  readonly name: string;
  /** ツールの簡潔な説明（ホーム一覧・フィルタ対象） */
  readonly description: string;
  /** フィルタ検索用の追加キーワード */
  readonly keywords?: readonly string[];
  /** Web Awesome / ローカルアイコン識別名 */
  readonly icon: string;
}

/**
 * アクティブ画面識別子（"home" | "settings" | ツールID）
 */
export type ActiveView = "home" | "settings" | string;

/**
 * HubOffice 独自タブ起動コマンドおよびページ名定数
 */
export const HUBOFFICE_TAB_COMMAND = "open-huboffice-tab";
export const HUBOFFICE_TAB_PAGE = "huboffice.html";

/**
 * QRコード読み取り入力元種別
 */
export type QrReadSource = "file" | "drop" | "clipboard";

/**
 * QRコード文字列判定文字コード
 */
export type QrTextEncoding = "utf-8" | "shift_jis" | "ascii";

/**
 * QRコード読み取りログエントリ
 */
export interface QrReadLogEntry {
  readonly id: string;
  readonly text: string;
  readonly source: QrReadSource;
  readonly encoding: QrTextEncoding;
  readonly createdAt: string;
}

/**
 * QRコード読取ツール設定
 */
export interface QrReaderSettings {
  readonly maxLogCount: number;
}

/**
 * HubOffice トースト通知（wa-toast）の種別バリアント
 */
export type ToastVariant =
  "brand" | "neutral" | "success" | "warning" | "danger";

/**
 * huboffice-toast カスタムイベントのペイロード
 */
export interface HubOfficeToastPayload {
  readonly message: string;
  readonly variant?: ToastVariant;
}

/**
 * wa-toast.create() へ渡す正規化済み通知リクエスト
 */
export interface HubOfficeToastRequest {
  readonly message: string;
  readonly variant: ToastVariant;
  readonly duration: number;
  readonly icon: string;
}
