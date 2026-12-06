# Changelog (FillCraft)

本ファイルは FillCraft のリリース履歴を記録します。

## [v0.1.0] - 2026-12-06

### 新機能（初回リリース）

- **4ペイン定型文ワークスペース** ([#665](https://github.com/xmatsuda2053/toybox2/issues/665), [#667](https://github.com/xmatsuda2053/toybox2/issues/667), [#669](https://github.com/xmatsuda2053/toybox2/issues/669))
  - Menu・Category（タグフィルタ＋一覧）・Parameter（入力／属性設定）・Template（出力プレビュー／本文編集）の 4 ペイン構成と IndexedDB（Dexie）による完全オフライン永続化基盤を構築しました。
  - `{{パラメータ名}}` の自動抽出・同期と、文字列（1行／複数行・箇条書き自動付与）・ラジオボタン・ドロップダウン・日付・日時（曜日含む）の 5 属性に対応しました。
  - 出力プレビューでの編集中パラメータハイライト、項目クリックによる入力欄フォーカス移動、およびプレビュークリック／`Alt+C` によるクリップボードコピーを実装しました。
- **設定画面・全体検索・ショートカットヘルプ・JSON 移行** ([#671](https://github.com/xmatsuda2053/toybox2/issues/671))
  - 縦向きタブ構成の設定画面にて、タグ設定（10色カラーバリアント・並び替え）およびリストセット設定（作成・選択肢管理）を提供しました。
  - `Ctrl+K` / `Cmd+K` による全体検索ダイアログ、`?` キーによるショートカットヘルプダイアログ、および JSON 全量／1本単位エクスポート・インポート機能を実装しました。
- **UI 洗練・品質仕上げ** ([#673](https://github.com/xmatsuda2053/toybox2/issues/673), [#675](https://github.com/xmatsuda2053/toybox2/issues/675), [#677](https://github.com/xmatsuda2053/toybox2/issues/677))
  - 一覧アイテム境界線・選択状態強調、削除ボタン hover の danger 表示統一、ライト／ダーク両テーマ対応フォーム背景色、コンテキスト購読 Mixin・SCSS 共通 Mixin による重複排除、および SVG ファビコン設定を行いました。
  - 定型文プレビュー内のハイライトトークン横幅伸び修正およびヘッダーアイコン色の統一を行いました。
