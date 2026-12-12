# Changelog (Extension Installer)

本ファイルは Extension Installer のリリース履歴を記録します。

## [v1.0.0] - 2026-12-12

### 初回リリース（v1.0.0）

- **閉域環境向け専用インストーラ拡張機能を追加** ([#745](https://github.com/xmatsuda2053/toybox2/issues/745))
  - 配布用 JSON パッケージ（`*-package.json`）のファイル選択・ドラッグ＆ドロップおよびテキスト直接貼り付けに対応し、File System Access API によりサブフォルダ構成を含めて拡張機能ファイルを直接生成・更新できる最小構成（4 ファイル）の Manifest V3 拡張機能を追加しました。
  - 書き出し前に全ファイルのパス正規化・バイト長確認・SHA-256 整合性検証を実施します。
