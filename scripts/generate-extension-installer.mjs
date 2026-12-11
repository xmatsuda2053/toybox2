import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { buildExtensionInstallerHtml } from "../packages/utils/src/extension/installer-html.utils.ts";

function parseArgs(argv) {
  const result = {
    appDir: process.cwd(),
    zip: "",
    out: "",
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const next = argv[i + 1];
    if (arg === "--app-dir" && next) {
      result.appDir = resolve(next);
      i += 1;
    } else if (arg === "--zip" && next) {
      result.zip = next;
      i += 1;
    } else if (arg === "--out" && next) {
      result.out = next;
      i += 1;
    }
  }

  if (!result.zip || !result.out) {
    throw new Error(
      "必須引数が不足しています: --zip <zipPath> --out <htmlOutPath>",
    );
  }
  return result;
}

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
  const args = parseArgs(process.argv.slice(2));
  const zipPath = resolve(args.appDir, args.zip);
  const outPath = resolve(args.appDir, args.out);
  const { appName, version } = readExtensionMeta(args.appDir);

  const zipBuffer = readFileSync(zipPath);
  const zipBase64 = zipBuffer.toString("base64");
  const sha256 = createHash("sha256").update(zipBuffer).digest("hex");
  const zipBaseName = basename(zipPath, ".zip");
  const zipFileName = `${zipBaseName}-v${version}.zip`;

  const html = buildExtensionInstallerHtml({
    appName,
    version,
    zipFileName,
    zipBase64,
    byteLength: zipBuffer.length,
    sha256,
  });

  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, html, "utf-8");
  console.log(
    `Generated installer HTML: ${outPath} (${zipFileName}, ${zipBuffer.length} bytes)`,
  );
}

main();
