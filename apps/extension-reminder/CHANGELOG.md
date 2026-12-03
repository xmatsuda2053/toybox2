# Changelog (Reminder)

本ファイルは Reminder のリリース履歴を記録します。

## [v0.1.0] - 2026-12-03

### 初回リリース（v0.1.0）

ブラウザのサイドパネルで完結する、オフライン対応のリマインダー Chrome / Edge 向け拡張機能 **Reminder** の初回リリースです（[#625](https://github.com/xmatsuda2053/toybox2/issues/625)）。

### 主な機能

- **Side Panel 完結のリマインダー管理** ([#624](https://github.com/xmatsuda2053/toybox2/issues/624), [#625](https://github.com/xmatsuda2053/toybox2/issues/625))
  - 「予定」「通知済」「ゴミ箱」の 3 タブ構成（件数バッジ付き）およびキーワード検索により、リマインダーの一覧確認・編集・ゴミ箱移動・復元・完全削除を行えます。
  - 時刻選択対応のカレンダーピッカー（`datepicker-input`）に加え、「10分後」「1時間後」「明日 9:00」のプリセットボタンから素早く通知日時を指定できます。
- **OS デスクトップ通知・スヌーズ・取りこぼし復旧** ([#625](https://github.com/xmatsuda2053/toybox2/issues/625))
  - Service Worker（`chrome.alarms` / `chrome.notifications`）により指定時刻にデスクトップ通知を表示し、通知上またはパネル上からワンクリックでスヌーズできます。
  - ブラウザ起動時にも期限到来済みの通知漏れをチェックして復旧します。
- **右クリック登録・ショートカット・カスタマイズ** ([#625](https://github.com/xmatsuda2053/toybox2/issues/625))
  - Web ページ上の選択テキストを右クリックメニュー（「「...」をリマインダー登録」）から即座に新規登録画面へ取り込めます。
  - ショートカットキー（`Alt+Shift+R`）による Side Panel 開閉トグル、スヌーズ時間・自動論理削除／完全削除日数の設定、およびライト／ダーク／システムテーマ切替に対応しています。
