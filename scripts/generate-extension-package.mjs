import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import {
  buildExtensionPackagePayload,
  serializeExtensionPackage,
} from "../packages/utils/src/extension/package-json.utils.ts";
import {
  collectDistEntries,
  parseExtensionCliArgs,
} from "./extension-script-utils.mjs";

function readExtensionMeta(appDir) {
  const pkgPath = resolve(appDir, "package.json");
  const pkg = JSON.parse(readFileSync(pkgPath, "utf-8"));
  const manifestPath = resolve(appDir, "public/manifest.json");
  const manifest = JSON.parse(readFileSync(manifestPath, "utf-8"));

  const version = String(pkg.version ?? manifest.version ?? "").trim();
  const appName = String(manifest.name ?? pkg.name ?? "").trim();
  if (!version || !appName) {
    throw new Error(
      `アプリ名またはバージョンを取得できませんでした: ${appDir}`,
    );
  }
  return { appName, version };
}

function main() {
  const args = parseExtensionCliArgs(process.argv.slice(2), "jsonOutPath");
  const distDir = resolve(args.appDir, args.dist);
  const outPath = resolve(args.appDir, args.out);
  const { appName, version } = readExtensionMeta(args.appDir);
  const files = collectDistEntries(distDir).map((entry) => ({
    path: entry.path,
    bytes: entry.bytes,
    sha256: createHash("sha256").update(entry.bytes).digest("hex"),
  }));

  const payload = buildExtensionPackagePayload({
    appName,
    version,
    files,
  });
  const jsonText = serializeExtensionPackage(payload);

  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, jsonText, "utf-8");
  console.log(
    `Generated extension package JSON: ${outPath} (${payload.totalFiles} files, ${payload.totalBytes} bytes)`,
  );
}

main();
