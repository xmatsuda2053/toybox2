# Changelog (HubOffice)

本ファイルは HubOffice のリリース履歴を記録します。

## [v1.0.3] - 2026-12-06

### スタイル・UI 改善

- **UI カラーおよび拡張機能アイコンを視認性の高い暖色系へ変更** ([#662](https://github.com/xmatsuda2053/toybox2/issues/662))
  - 他拡張機能（Reminder）との視覚的な識別性を高めるため、ブランドカラーと拡張機能アイコンをオレンジ・イエローの暖色系へ刷新しました。
  - ライト・ダーク両モードで文字や背景との十分なコントラスト比を確保できるよう、モード別のブランドトークン明度を調整しました。

## [v1.0.2] - 2026-12-05

### 改善・リファクタリング

- **Chrome 拡張共通基盤への集約とモジュール分割・テスト拡充** ([#642](https://github.com/xmatsuda2053/toybox2/issues/642), [#644](https://github.com/xmatsuda2053/toybox2/issues/644), [#646](https://github.com/xmatsuda2053/toybox2/issues/646), [#648](https://github.com/xmatsuda2053/toybox2/issues/648))
  - Chrome 拡張 3 アプリ共通のバックグラウンド・ストレージ・設定 UI（`<extension-settings-view>`）を共有パッケージへ統合しました。
  - 変換ツール・QR 生成ツールのモジュール分割、SCSS Mixin の共通化、および単体テストの拡充を実施し、配布パッケージを再同期しました。
- **共有日付ピッカーコンポーネント（`datepicker-input`）の改善を取り込み** ([#630](https://github.com/xmatsuda2053/toybox2/issues/630))
  - 共通コンポーネントのテーマ同期および内部リファクタリングを取り込み、ビルド成果物を最新化しました。

## [v1.0.1] - 2026-11-30

### ビルド・保守改善

- **ビルド出力 CSS ファイル名の明確化** ([#613](https://github.com/xmatsuda2053/toybox2/issues/613))
  - `dist/assets/` 配下のスタイルシート出力名を `sidepanel.css` から `sidepanel-styles.css` へ変更し、同名 JS ファイル（`sidepanel.js`）との判別性を向上しました。

## [v1.0.0] - 2026-11-29

### 正式リリース（v1.0.0）

事務作業で役立つオフラインツールをブラウザのサイドパネルで一元利用できる Chrome / Edge 向け拡張機能 **HubOffice** の初回正式リリースです。

### 新機能

- **Excel 表・Markdown 相互変換ツールの追加** ([#608](https://github.com/xmatsuda2053/toybox2/issues/608))
  - Excel 標準クリップボード形式（TSV）と Markdown（GFM パイプテーブル）のリアルタイム相互変換ツールを追加しました。
  - セル内改行（改行 ⇔ `<br>`）やパイプ（`|` ⇔ `\|`）の相互エスケープ、先頭行ヘッダー扱い／空ヘッダー自動挿入、全角幅を考慮した Markdown 表整形ボタン、簡易テーブルプレビューに対応しています。
  - Web ページ上の Markdown 表を選択し、右クリックメニューから「Markdown表をExcel(TSV)へ変換」で直接サイドパネルへ連携できます。
- **右クリックメニューからのツール起動連携** ([#602](https://github.com/xmatsuda2053/toybox2/issues/602))
  - Web ページ上の日付テキストを選択して右クリックメニューから「西暦・和暦変換」を直接起動し、年月日・年月・年のみの自由書式から自動判別・変換できるようになりました。
  - 選択テキスト・リンク URL・表示中ページ URL の各コンテキストから右クリックメニューで「QR コード生成」を直接呼び出せるようになりました。

### 不具合修正・UI 改善

- **ダークモード時の QR コード表示不具合を修正** ([#605](https://github.com/xmatsuda2053/toybox2/issues/605))
  - ダークモード有効時に QR コードの 3 隅の切り出しシンボルが白背景と同化し、周囲の白余白（クワイエットゾーン）が欠落していた問題を修正し、ライト／ダーク共通で確実に読み取れるコントラストへ改善しました。
- **サイドパネル右側の不要な余白を解消** ([#610](https://github.com/xmatsuda2053/toybox2/issues/610))
  - スクロール未発生時にも右側に常時余白が確保されていた `scrollbar-gutter: stable` を見直し、左右の余白バランスを改善しました。

## [v0.1.0] - 2026-11-27

### 初回運用テストリリース（v0.1.0）

事務作業で役立つオフラインツールをブラウザのサイドパネルで一元管理・切り替え利用できる Chrome / Edge 向け拡張機能 **HubOffice** の初回運用テスト版リリースです。

### 主な機能

- **西暦・和暦相互変換ツール** ([#590](https://github.com/xmatsuda2053/toybox2/issues/590), [#591](https://github.com/xmatsuda2053/toybox2/issues/591))
  - 西暦カレンダー選択および和暦入力（漢字フル表記・1 文字略記・英字略記・連続数字・年/年月のみ等）による双方向変換とワンクリックコピーに対応。
  - カレンダー選択（`datepicker-input`）では「日 ⇄ 月 ⇄ 年」ビュー切替・元号クイックジャンプ（令和〜明治）・西暦年直接入力に対応し、昭和・平成初期・明治等の日付も素早く選択可能。
- **QR コード生成ツール** ([#590](https://github.com/xmatsuda2053/toybox2/issues/590))
  - URL やテキストからオフラインで QR コードを即時生成し、複数サイズでの PNG ダウンロード・コピーに対応。
- **サイドパネル操作性とカスタマイズ** ([#590](https://github.com/xmatsuda2053/toybox2/issues/590), [#594](https://github.com/xmatsuda2053/toybox2/issues/594), [#595](https://github.com/xmatsuda2053/toybox2/issues/595))
  - ツール一覧ホーム画面、よく使うツールのピン留め機能、ショートカット（`Alt+Shift+O`）による Side Panel 開閉トグル、ライト／ダーク／システムテーマ切替を搭載。
