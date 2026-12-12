import { readdirSync, readFileSync } from "node:fs";
import { relative, resolve } from "node:path";

/**
 * 拡張機能向けパッケージ生成 CLI の共通引数を解析する。
 */
export function parseExtensionCliArgs(argv, outUsage) {
  const result = {
    appDir: process.cwd(),
    dist: "dist",
    out: "",
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const next = argv[i + 1];
    if (arg === "--app-dir" && next) {
      result.appDir = resolve(next);
      i += 1;
    } else if (arg === "--dist" && next) {
      result.dist = next;
      i += 1;
    } else if (arg === "--out" && next) {
      result.out = next;
      i += 1;
    }
  }

  if (!result.out) {
    throw new Error(`必須引数が不足しています: --out <${outUsage}>`);
  }
  return result;
}

/**
 * dist ディレクトリ配下の全ファイルを再帰走査して相対パスとバイト列を返す。
 */
export function collectDistEntries(distDir, currentDir = distDir) {
  const entries = readdirSync(currentDir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = resolve(currentDir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectDistEntries(distDir, fullPath));
    } else if (entry.isFile()) {
      files.push({
        path: relative(distDir, fullPath).replace(/\\/g, "/"),
        bytes: new Uint8Array(readFileSync(fullPath)),
      });
    }
  }

  files.sort((a, b) => a.path.localeCompare(b.path));
  return files;
}
