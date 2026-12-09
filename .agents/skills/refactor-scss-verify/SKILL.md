---
name: refactor-scss-verify
description: SCSSリファクタリング後の品質ゲート（単体テスト・型チェック・SCSS重複ゼロ・アンチパターンゼロ・単一HTMLビルド）を一括実測・検証し、必要に応じ台帳へ実績を記録するスキル。
---

# refactor-scss-verify

## 目的

SCSSリファクタリング適用後、画面崩壊やリグレッションが生じていないかを副作用ゼロで一括実測・検証します。
`-UpdateBacklog` スイッチを指定することで、全ゲート合格時に `.agents/scss-refactor-backlog.json` の該当レコードへステータス更新と事後メトリクス記録（`execution`）を自動実行します。

---

## 品質ゲート基準

| 品質ゲート項目 | 実行コマンド | 合格基準 |
| :--- | :--- | :--- |
| **1. 単体テスト** | `vitest run` | 全件パス、失敗 0 件 (`regressionsDetected: 0`) |
| **2. 静的型チェック** | `tsc --noEmit` | エラー 0 件 (`exitCode: 0`) |
| **3. SCSS重複実測** | `jscpd` (mode: mild, SCSS対象) | 重複クローン 0 件 (`clones: 0`) |
| **4. アンチパターン** | 静的ゼロ検証 | `!important`, `@extend` が 0 件 |
| **5. 単一HTMLビルド** | `npm run build:stepnote` | ビルド成功、単一 HTML 生成 |

---

## 実行方法（Windows PowerShell）

### 標準実行（コンソールサマリー表示）
```powershell
pwsh -File .agents/skills/refactor-scss-verify/scripts/verify-scss.ps1
```

### 検証結果を JSON ファイルに保存（PR記録用）
```powershell
pwsh -File .agents/skills/refactor-scss-verify/scripts/verify-scss.ps1 -OutputFile ".agents/scss-verify-results.json"
```

### JSON 文字列のみを出力（パイプライン連携用）
```powershell
pwsh -File .agents/skills/refactor-scss-verify/scripts/verify-scss.ps1 -JsonOutput
```

### 検証合格時に台帳（Backlog）へ実績メトリクスを自動記録
```powershell
pwsh -File .agents/skills/refactor-scss-verify/scripts/verify-scss.ps1 `
  -BacklogId "SCSS-001" `
  -IssueNumber 75 `
  -PrNumber 76 `
  -UpdateBacklog
```

---

## 出力例

```text
======================================================
  SCSS Refactor Verification Gate (refactor-scss-verify)
======================================================

[1/5] Running unit tests (vitest run)...
[2/5] Running TypeScript type check (tsc --noEmit)...
[3/5] Measuring SCSS duplication (jscpd mode: mild)...
[4/5] Verifying zero anti-patterns (!important, @extend)...
[5/5] Building standalone singlefile package...

======================================================
  SCSS Refactor Verification Summary
======================================================
 [PASS] Unit Tests       : 32/32 files (383 tests passed, failed: 0)
 [PASS] Type Check       : 0 errors
 [PASS] SCSS Clones      : 0 clones (0 lines, 0 tokens)
 [PASS] Anti-patterns    : 0 violations (!important / @extend)
 [PASS] Standalone Build : Success (apps/stepnote/dist/index.html, 583.49 kB)
------------------------------------------------------
 RESULT: ALL SCSS QUALITY GATES PASSED (12.1s)
======================================================
```
