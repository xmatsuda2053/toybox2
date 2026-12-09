---
trigger: model_decision
description: apps/stepnote/ 配下のアプリケーション設計・実装・調査・コードレビュー時に必ず参照・遵守する Step-Note 固有開発ルール。
---

# プロジェクト固有開発ルール（Project Rules: Step-Note）

## 適用スコープ（Scope）

- **対象**: 本ルールは `apps/stepnote/` 配下のアプリケーションコード、画面設計、および関連する実装作業に適用する。
- **共通規約との関係**: モノレポ共通規約（[`code-style-common.md`](code-style-common.md)）の設計・品質予防原則（関数長・認知的複雑度の上限、純粋関数の即時分離、`any`禁止、カラー直値禁止、既存Mixinの必須利用、`!important`禁止、簡易BEM・SCSSペア構成等）および開発プロセス規約（[`dev-workflow-common.md`](dev-workflow-common.md) のTDD・ルール更新・標準作業ワークフロー等）を基盤として継承・前提とする。本ルールでは、Step-Note 固有の画面レイアウト、状態管理、データ層アーキテクチャ、モデル仕様に特化して定義する。
- **除外**: モノレポ直下の共通パッケージ（`packages/*`）や、今後追加される他の独立アプリケーション（`apps/other-app/` 等）の個別設計には、本ルールのレイアウト規約や特定モデル仕様を適用しないこと。

---

## 1. プロジェクト概要・基本設計思想

- **完全スタンドアロン・オフライン前提**:
  - 外部ネットワークへの通信、オンライン前提の外部依存ライブラリ、外部CDN（`<script src="https://...">` 等）を一切追加しないこと。
  - ビルド成果物は `vite-plugin-singlefile` による単一HTML（Single File）出力とし、ローカル環境で自立動作することを前提とする。
- **モノレポ構成の遵守**:
  - 共通処理・純粋関数（日付、文字列、数値操作等）は `packages/utils` 等の共通パッケージへ集約し、特定アプリ（`apps/stepnote`）内に閉じた重複実装を作らないこと。
- **UIフォント指定**:
  - 欧文と数字には Windows 標準の `Segoe UI` を優先し、日本語には視認性の高い `BIZ UD Gothic`（または一覧性に優れた `Yu Gothic UI`）を適用すること。
  - 推奨指定: `font-family: 'Segoe UI', 'BIZ UD Gothic', 'Yu Gothic UI', Meiryo, sans-serif;`
- **Antigravity Browser Control**
  - 使用しないこと。
  - 画面を操作しての確認が必要な場合、その旨をユーザーに伝えて依頼すること。

## 2. 画面レイアウト・基本構成方針（Header / Footer ＋ 5ペイン）

画面全体は上下の **「Header」「Footer」** と、中央の **5ペイン（Panes Container）** で構成する。

- **Header（上部バー）**:
  - `height` は固定サイズ（48px）とし、画面上部に常時固定表示する。
- **Footer（下部バー）**:
  - `height` は固定サイズ（32px）とし、画面下部に常時固定表示する。
- **Panes Container（中央・5ペイン領域）**:
  - Header と Footer の間の領域を占有（`flex: 1; min-height: 0;`）し、左から **「Menu」「Navigation」「Task List」「Task」「Journal」** の5ペインを横並び（Row）で配置する。

  - **1. Menu（最左ペイン）**:
    - `width` は固定サイズ（45px）とする。
    - アイコンボタン等による主要ビュー切り替えや各種機能メニューを配置する。
  - **2. Navigation（第2ペイン）**:
    - `width` は固定サイズ（220px）とする。
    - 内部を上下2分割で構成する。
      - **上部（Quick Access）**: 制御ボタンによる開閉（トグル折りたたみ）が可能。
      - **下部（Labels）**: `overflow` 発生時は垂直スクロール。
    - 制御ボタンにより、Navigation エリア全体の表示・非表示を切り替え可能とする。
  - **3. Task List（第3ペイン）**:
    - `width` は固定サイズ（280px）とする。
    - `overflow` 発生時は垂直スクロール。
    - 制御ボタンにより、Task List エリアの表示・非表示を切り替え可能とする。
  - **4. Task（第4ペイン: タスク管理）**:
    - Menu, Navigation および Task List を配置した**残りの横幅を Journal ペインと均等（1:1）に分割**して常時表示する。
    - 内部は **4つのタブ** による画面切り替え構成（Summary > Issues > Notes > Property）とし、タブ下のコンテンツ領域で垂直スクロール可能とする。
      - **Summary タブ**: タスク名、期日、関係者、詳細説明等の主たる情報の表示・編集。
      - **Issues タブ**: タスクに紐づくサブタスク（課題）の一覧表示・追加・ステータス管理。
      - **Notes タブ**: メモ・備忘録ノートの一覧表示および追加。
      - **Property タブ**: 年度、ラベル、ブックマーク等のメタ属性情報の表示・編集。
  - **5. Journal（第5ペイン: 作業記録・履歴）**:
    - 通常時は Task ペインと**横幅を均等（1:1）に分割**して表示する。ヘッダー右端の開閉トグルボタンにより、画面右端に幅45pxの細いバーへ縮小（折りたたみ）および再展開が可能。縮小時、Taskペインは画面右端まで自動拡大する。
    - 内部は Task 側と縦位置（ベースライン）を揃えるためタブ構造を維持しつつ、**Logs タブ** による画面構成とし、タブ下のコンテンツ領域で垂直スクロール可能とする。
      - **Logs タブ**: 作業実績・行動履歴ログの一覧表示および追加。

- **表示モード構成（標準モード / 一覧モード）**:
  - ヘッダーの `header-actions` 内の切替UIにより「標準モード（5ペイン）」と「一覧モード」を切り替え可能とし、選択状態は永続化する。
  - **一覧モード（一覧表ビュー）**: 最左の Menu（45px）を残し、Navigation・Task List・Task・Journal を非表示として全幅の一覧テーブル（`task-table-pane`）を表示する。
  - **一覧モード（タスク詳細ビュー）**: 一覧表のタスク名クリック、または一覧モード中の全体検索・履歴・IDジャンプからタスクを開いた際は、Menu・Task・Journal の3ペインのみを表示し（Navigation・Task List は非表示）、Task ペインヘッダー左上の「一覧に戻る」ボタンで一覧表ビューへ復帰できる。
  - **Scratch / Settings モードとの連携**: Scratch / Settings 表示中はヘッダーのモード切替を操作不可（disabled）とし、Menu のホームボタン押下で選択中の表示モードの初期画面へ戻る。

## 3. 開閉状態管理（LayoutUIController）

- Navigation Area および Task List Area の表示・非表示、Quick Access の上下開閉状態、Journal Area の開閉・縮小状態、ならびに表示モード（`viewMode`）・一覧詳細状態（`isListDetailOpen`）は `LayoutUIController`（`apps/stepnote/src/controllers/layout-ui.controller.ts`）で一元管理する。
- Lit コンポーネント側に直接開閉フラグを持たせず、`LayoutState`（`isNavigationAreaOpen`, `isNavigationListAreaOpen`, `isQuickAccessOpen`, `isJournalAreaOpen`, `viewMode`, `isListDetailOpen` 等）を通じて制御すること。

## 4. アーキテクチャ・層の責務分離（Pure Lit ＋ Dexie）

- **UIとビジネスロジックの分離**:
  - Web Components（`LitElement`）内に直接 IndexedDB アクセスや非同期通信処理を書かないこと。
  - ビジネスロジック・データ操作・状態管理はすべて **`Reactive Controller`** にカプセル化すること。
  - アプリ全体およびコンポーネントツリーを跨ぐ状態共有には **`@lit/context`** を使用すること。
- **データベース層の責務**:
  - `src/db/repositories/`: 単一テーブルに対する基本的なCRUD（Create, Read, Update, Delete）および単一テーブル内の状態更新のみを担当させる。
  - `src/db/queries/`: 複数テーブルの結合（JOIN）や複雑なフィルタリング・抽出条件をまとめる。
  - 予測可能性とTDDの容易性を高めるため、過度な自動監視（`liveQuery`）に依存せず明示的なクエリ・データフェッチを優先すること。

## 5. 型定義・モデル・定数（Types / Models / Constants）

- **ディレクトリ配置規則**:
  - `src/types/view/`: 画面表示・Props受け渡し専用の型（例: `TaskSummary`, `TaskProperty`, `LayoutState`）。
  - `src/types/domain/`: DBモデルとUIで共有される基本型・コード値型（例: `TaskStatusCode`, `Contact`, `CurrentStatus`）。
  - `src/db/models/`: IndexedDB（Dexie）のテーブルレコードに対応する永続化エンティティ型（例: `TaskRecord`, `LogRecord`, `NoteRecord`, `QuickAccessRecord`, `LabelRecord`）。
  - `src/constants/`: マジックナンバーや文字列リテラルの直書きを避け、マスタオブジェクトとして定義する。
- **過度なマイクロファイル化の禁止**:
  - 1つの型定義や1つのヘルパー関数ごとにファイルを細分化せず、関連するドメイン・カテゴリ単位で集約すること。

## 6. スタイル・UI実装方針（Step-Note 固有）

※ コンポーネントと SCSS のペア構成、簡易 BEM 記法、セレクタ詳細度設計、同時同期原則、テーマ切替トランジションの共通規約は [`code-style-common.md`](code-style-common.md) を、TDD フロー、ルール更新フロー、標準作業ワークフローは [`dev-workflow-common.md`](dev-workflow-common.md) を参照すること。

- **レイアウトの overflow 制御**:
  - 全体画面（ビューポート）のスクロールは抑止し、各ペイン（またはスクロール領域）内で独立してスクロールバーを表示させる構造（`height: 100vh` / `overflow: hidden` を基底とし、ペイン内部に `overflow-y: auto`）とすること。
