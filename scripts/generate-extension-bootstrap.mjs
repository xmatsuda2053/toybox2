import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import {
  collectDistEntries,
  parseExtensionCliArgs,
} from "./extension-script-utils.mjs";

function main() {
  const args = parseExtensionCliArgs(process.argv.slice(2), "txtOutPath");
  const distDir = resolve(args.appDir, args.dist);
  const outPath = resolve(args.appDir, args.out);
  const pkg = JSON.parse(
    readFileSync(resolve(args.appDir, "package.json"), "utf-8"),
  );
  const files = collectDistEntries(distDir);
  const decoder = new TextDecoder("utf-8");

  const lines = [
    `Extension Installer v${pkg.version} 初回導入用ファイル一覧`,
    "================================================================",
    "閉域環境上の任意のフォルダ（例: extension-installer）を作成し、",
    "以下の各ファイルを同名で保存したうえで chrome://extensions または",
    "edge://extensions の「パッケージ化されていない拡張機能を読み込む」から",
    "フォルダを選択してください。",
    "",
  ];

  for (const file of files) {
    lines.push(`--- FILE: ${file.path} ---`);
    lines.push(decoder.decode(file.bytes).trimEnd());
    lines.push(`--- END FILE: ${file.path} ---`);
    lines.push("");
  }

  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, `${lines.join("\n")}\n`, "utf-8");
  console.log(`Generated installer bootstrap guide: ${outPath}`);
}

main();
