---
name: refactor-scss-audit
description: SCSSコードベースの重複・無効コード・アンチパターン（!important, @extend, 深すぎるネスト, タグ直指定）およびハードコードトークン候補を監査し、台帳（.agents/scss-refactor-backlog.json）と連携するスキル。
---

# refactor-scss-audit

## 目的

フロントエンド開発（Web Components / Lit アプリケーション）において、SCSSコードの重複、無効コード、アンチパターン（`!important`, `@extend`, 深すぎるネスト, タグ直指定）を客観的数値で診断し、後続のリファクタリング実行スキル（`/refactor-scss-execute`）で安全に着手できるよう効果測定台帳（`.agents/scss-refactor-backlog.json`）と照合・診断します。

---

## 監査項目とトリアージ基準

| 検査項目 | 検出ツール / 手法 | 抽出対象 | トリアージ分類 |
| :--- | :--- | :--- | :--- |
| **コード重複** | `jscpd` (mode: mild, SCSS直接解析) | クローン数、重複行数、重複トークン数 | P2（共通Mixin候補） |
| **禁止構文** | 静的AST走査 | `!important`, `@extend` の使用箇所 | P1 / Error（即時是正） |
| **詳細度インフレ** | ネスト深さ追跡 | 3階層以上のセレクタネスト | P3（簡易BEM移行） |
| **タグ直指定** | 要素セレクタ走査 | BEMクラスのない `button`, `div` 等 | P3（簡易BEM移行） |
| **トークン候補** | リテラル値集約 | ハードコードされたカラー、余白寸法 | P1（トークン化先行） |
| **バックログ進捗** | 台帳同期照合 | 完了件数、未完了件数、進捗率 (%) | 台帳管理 |

---

## 効果測定台帳（`.agents/scss-refactor-backlog.json`）

各課題に対して一意の ID（`SCSS-001` 等）を付与し、改修前メトリクス、改修方針、および改修完了時の実績メトリクス（`execution`）を永続的に記録・蓄積します。

```json
[
  {
    "id": "SCSS-001",
    "target_file": "apps/stepnote/src/styles/tokens.scss",
    "target_selector": ":root / .wa-dark",
    "category": "Tokenization",
    "metrics": {
      "duplicated_tokens_defined": 67,
      "files_involved": 3
    },
    "issue_summary": "トークン重複の概要",
    "approach": "CSSカスタムプロパティの一元集約方針",
    "scope": "shared",
    "risk_level": "Low",
    "feasibility": "High",
    "status": "completed",
    "execution": {
      "completed_at": "2026-09-26T17:00:00+09:00",
      "issue_number": 75,
      "pr_number": 76,
      "commit_hash": "a1b2c3d",
      "tests_passed": 383,
      "regressions_detected": 0,
      "metrics_after": {
        "clones": 0,
        "duplicated_lines": 0,
        "duplicated_tokens": 0,
        "anti_pattern_errors": 0,
        "build_size_kb": 583.49
      }
    }
  }
]
```

---

## 実行方法（Windows PowerShell）

### 標準実行（コンソールサマリー表示）
```powershell
pwsh -File .agents/skills/refactor-scss-audit/scripts/audit-scss.ps1
```

### JSON 出力（自動化・レポート保存）
```powershell
pwsh -File .agents/skills/refactor-scss-audit/scripts/audit-scss.ps1 -OutputDir ".agents"
```

---

## 出力例

```text
======================================================
  SCSS Refactor Audit Tool (refactor-scss-audit)
======================================================

[1/3] Running jscpd on SCSS files (mode: mild)...
[2/3] Scanning SCSS anti-patterns and rules...
[3/3] Generating audit summary and token candidates...

======================================================
  SCSS Audit Summary Report
======================================================
 Scanned Files       : 12 SCSS files
 Code Clones (jscpd) : 3 clone(s) (42 duplicated lines, 128 tokens)
 Anti-pattern Errors : 0 (!important / @extend)
 Anti-pattern Warns  : 2 (deep nesting / raw tag selectors)
 Unique Raw Colors   : 14 distinct colors found
------------------------------------------------------
 Report File Saved   : .agents/scss-audit-report.json
 Total Audit Time    : 1.84s
======================================================
```
