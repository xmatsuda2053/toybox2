# AI エージェント開発基盤ガイド（`.agents/`）

本ドキュメントは、`toybox2` リポジトリにおける開発規約・標準作業スキル（`.agents/` 配下の資産）をまとめた開発者向けリファレンスです。リポジトリ全体の概要・アプリ一覧・npm コマンドについては [ルート `README.md`](../README.md) を参照してください。

---

## 概要と 2 層構造

`.agents/` 配下は、責務ごとに以下の 2 層で構成されています（従来の `.agents/workflows/` は `.agents/skills/` へ統合・移行済み）。

| ディレクトリ | 役割 | 特徴 |
| :--- | :--- | :--- |
| [`.agents/rules/`](rules/) | **開発規約・品質予防ルール** | 設計方針、コーディング標準、TDD 規約、ブランチ命名規則、定量的品質ゲート、標準作業ワークフローを定義（1 ファイル 24,000 bytes 未満に分割管理） |
| [`.agents/skills/`](skills/) | **標準作業手順・調査・実行スキル** | スラッシュコマンド（`/<name>`）またはエージェント自動発見で呼び出される手順書・スクリプト群（`<domain>-<action>` 形式で命名統一） |

---

## 開発ルール一覧（`.agents/rules/`）

| ファイル名 | タイトル | 適用トリガー | 主な適用スコープ・内容 |
| :--- | :--- | :--- | :--- |
| [`code-style-common.md`](rules/code-style-common.md) | モノレポ共通開発・品質予防規約（Common Rules & Implementation Prevention） | `always_on` | リポジトリ全体（`apps/*`, `packages/*`）対象。関数行数（50 行以内）・認知的複雑度（15 以下）・`any` 禁止・純粋関数分離・SCSS 規約（トークン/Mixin・簡易 BEM・ペア構成） |
| [`dev-workflow-common.md`](rules/dev-workflow-common.md) | モノレポ開発プロセス・運用規約（Development Workflow & Governance） | `always_on` | リポジトリ全体対象。モノレポ管理（`package-lock.json` 同期・Git ブランチ戦略・拡張機能 ZIP 同梱）・定量的品質ゲート・ユーザー許可制 TDD・ルール更新フロー・標準作業ワークフロー |
| [`code-style-fillcraft.md`](rules/code-style-fillcraft.md) | プロジェクト固有開発ルール（Project Rules: FillCraft） | `model_decision` | `apps/fillcraft/` 対象。Header / Footer＋4 ペイン構成、5 属性パラメータ仕様、Pure Lit + Dexie 層分離、型定義配置、ペイン内独立スクロール・ハイライトトークン管理 |
| [`code-style-stepnote.md`](rules/code-style-stepnote.md) | プロジェクト固有開発ルール（Project Rules: Step-Note） | `model_decision` | `apps/stepnote/` 対象。5 ペイン＋一覧モード画面構成、`LayoutUIController`、Pure Lit + Dexie 層分離、型定義配置、ペイン内独立スクロール制御 |

---

## スキル一覧（`.agents/skills/`）

全スキルは `<domain>-<action>` 形式で命名統一されており、`/git-commit` や `/issue-create` のようにスラッシュコマンドとしても利用できます。

| スキル名 | 定義ファイル | 概要 | 付属スクリプト |
| :--- | :--- | :--- | :--- |
| `git-branch-create` | [`SKILL.md`](skills/git-branch-create/SKILL.md) | GitHub Issue 情報（番号・タイトル・ラベル）から規約に沿った作業ブランチ（`<prefix>/<scope>-<issue_id>-<slug>`）を生成・チェックアウト | なし（手順定義のみ） |
| `git-commit` | [`SKILL.md`](skills/git-commit/SKILL.md) | ステージング済み差分のみから、変更理由・設計判断（Why）および Issue ID 付与を重視した日本語コミットメッセージを生成し、承認後にコミットを実行 | なし（手順定義のみ） |
| `issue-create` | [`SKILL.md`](skills/issue-create/SKILL.md) | コンテキスト調査から構造化ドラフト提示・承認待機、一時ファイル経由での規約準拠 GitHub Issue 登録までを一貫実行 | [`create-issue.ps1`](skills/issue-create/scripts/create-issue.ps1) |
| `pr-create` | [`SKILL.md`](skills/pr-create/SKILL.md) | 差分コンテキスト調査・Why 重視の PR ドラフト提示・承認待機、リモート push（`-AutoPush`）付き `gh pr create` を安全に実行 | [`create-pr.ps1`](skills/pr-create/scripts/create-pr.ps1) |
| `readme-inspect` | [`SKILL.md`](skills/readme-inspect/SKILL.md) | ワークスペース・npm スクリプト・依存・CI・`.agents/` 資産と既存ドキュメントとのズレ（`driftHints`）を JSON で一括収集（読み取り専用） | [`inspect-readme-inventory.ps1`](skills/readme-inspect/scripts/inspect-readme-inventory.ps1) |
| `readme-update` | [`SKILL.md`](skills/readme-update/SKILL.md) | `readme-inspect` スキルでリポジトリ実態と差分を自動収集し、承認を経てルート `README.md` と `.agents/README.md` を一括定期更新 | なし（手順定義のみ） |
| `refactor-scss-audit` | [`SKILL.md`](skills/refactor-scss-audit/SKILL.md) | SCSS コードベースの重複・アンチパターン・トークン候補を監査し、効果測定台帳（`.agents/scss-refactor-backlog.json`）と照合 | [`audit-scss.ps1`](skills/refactor-scss-audit/scripts/audit-scss.ps1) |
| `refactor-scss-execute` | [`SKILL.md`](skills/refactor-scss-execute/SKILL.md) | SCSS の重複解消・アンチパターン排除・簡易 BEM 標準化を、3 層判定基準と品質ゲート実測により画面崩壊なく段階的に反復実行 | なし（手順定義のみ） |
| `refactor-scss-verify` | [`SKILL.md`](skills/refactor-scss-verify/SKILL.md) | SCSS リファクタリング後の品質ゲート（単体テスト・型・SCSS 重複ゼロ・アンチパターンゼロ・単一 HTML ビルド）を一括実測・台帳更新 | [`verify-scss.ps1`](skills/refactor-scss-verify/scripts/verify-scss.ps1) |
| `refactor-ts-audit` | [`SKILL.md`](skills/refactor-ts-audit/SKILL.md) | ESLint / jscpd / madge による静的解析と文脈調査でリファクタリング台帳（`.agents/refactor-backlog.json`）を生成・更新 | [`run-audit.ps1`](skills/refactor-ts-audit/scripts/run-audit.ps1), [`aggregate-reports.mjs`](skills/refactor-ts-audit/scripts/aggregate-reports.mjs) |
| `refactor-ts-execute` | [`SKILL.md`](skills/refactor-ts-execute/SKILL.md) | 段階的実行計画書に基づき、4 大観点合意・Issue・TDD・品質ゲート実測・台帳記録の 8 ステップで TypeScript リファクタリングを反復実行 | なし（手順定義のみ） |
| `refactor-ts-verify` | [`SKILL.md`](skills/refactor-ts-verify/SKILL.md) | 台帳への副作用なく、単体テスト・型チェック・コード重複・単一 HTML ビルドを一括実測・検証 | [`verify-refactor.ps1`](skills/refactor-ts-verify/scripts/verify-refactor.ps1) |
| `release-execute` | [`SKILL.md`](skills/release-execute/SKILL.md) | 各アプリごとの状態調査・バージョン更新 PR 作成・`main` マージ後の GitHub Release 公開（成果物添付）・GitHub Wiki ダウンロードポータル自動同期を実行 | [`inspect-release-state.ps1`](skills/release-execute/scripts/inspect-release-state.ps1), [`bump-version.ps1`](skills/release-execute/scripts/bump-version.ps1), [`publish-release.ps1`](skills/release-execute/scripts/publish-release.ps1), [`sync-wiki.ps1`](skills/release-execute/scripts/sync-wiki.ps1) |
| `repo-context-inspect` | [`SKILL.md`](skills/repo-context-inspect/SKILL.md) | Issue / PR 作成に必要なブランチ・ラベル・類似 Issue・コミット履歴・差分統計を JSON で一括収集（読み取り専用） | [`inspect-context.ps1`](skills/repo-context-inspect/scripts/inspect-context.ps1) |

---

## 標準的な開発・定期更新サイクル

### 通常の機能開発・不具合修正

```mermaid
flowchart TD
    A["1. 要件・設計検討"] --> B["2. Issue 作成<br/>(/issue-create)"]
    B --> C["3. 作業ブランチ作成<br/>(git-branch-create)"]
    C --> D["4. ユーザー許可制 TDD<br/>(Red → 承認 → Green → Refactor)"]
    D --> E["5. 品質検証<br/>(format / test / type-check / lint / build)"]
    E --> F["6. Commit & Push<br/>(/git-commit)"]
    F --> G["7. PR 作成<br/>(/pr-create)"]
```

### ドキュメントの定期更新（`/readme-update`）

ワークスペース追加、npm スクリプト変更、`.agents/` 配下のルール・スキル追加時、または定期棚卸しのタイミングで `/readme-update` を実行します。

1. `inspect-readme-inventory.ps1` を実行し、リポジトリ実態と `driftHints`（記載漏れ・リンク漏れ）を取得する。
2. 差分サマリーと更新案プレビューを確認し、ユーザー承認を得る。
3. ルート `README.md` と `.agents/README.md` を一括更新する。
4. `inspect-readme-inventory.ps1` の再実行で `driftHints` が空であることを確認し、`npm run format -- README.md` でフォーマットを整える。

### アプリのリリース・Wiki 配布（`/release-execute`）

各アプリ（`stepnote`, `stepnote-migrator`, `ext-hubaddress` 等）のバージョンを上げて配布する際は `/release-execute` を実行します。

1. **Phase A（リリース準備 PR）**: `inspect-release-state.ps1` で変更履歴を調査 → 承認後に `bump-version.ps1` で `package.json`（拡張機能は `manifest.json` も）・`package-lock.json`・`CHANGELOG.md` を同期更新し、PR を作成して `main` へマージする。
2. **Phase B（公開 ＆ Wiki 反映）**: `main` 最新同期後、承認を経て `publish-release.ps1` で独立タグ（`<scope>@v<version>`）と配布ファイル付き GitHub Release を公開し、`sync-wiki.ps1` で GitHub Wiki のダウンロードポータルを自動更新する。
