import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  buildExtensionPackagePayload,
  decodePackageFileBytes,
  isTextPackageFile,
  normalizePackageRelativePath,
  parseAndValidateExtensionPackage,
  serializeExtensionPackage,
} from "./package-json.utils";

/**
 * テスト仕様一覧:
 * - normalizePackageRelativePath が正常な相対パスをスラッシュ区切りに正規化すること
 * - normalizePackageRelativePath がパストラバーサル（..）・絶対パス・ドライブレター・ADSコロン・空文字を拒否すること
 * - isTextPackageFile が拡張子に応じてテキスト（utf8）とバイナリ（base64）を正しく判別すること
 * - buildExtensionPackagePayload が全ファイルをパス昇順に整列し、メタ情報・UTF-8/Base64内容・SHA-256を保持したパッケージを構築すること
 * - buildExtensionPackagePayload が重複パスを拒否し、UTF-8不正バイト列のテキスト拡張子は Base64 へフォールバックすること
 * - parseAndValidateExtensionPackage と decodePackageFileBytes が JSON 文字列を検証・復元し、不正スキーマやバイト長不整合を拒否すること
 */

function sha256Hex(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

describe("package-json.utils", () => {
  describe("normalizePackageRelativePath", () => {
    it("バックスラッシュをスラッシュへ正規化し前後の空白を取り除くこと", () => {
      expect(normalizePackageRelativePath("assets\\sidepanel.js")).toBe(
        "assets/sidepanel.js",
      );
      expect(normalizePackageRelativePath(" icons/icon-16.png ")).toBe(
        "icons/icon-16.png",
      );
      expect(normalizePackageRelativePath("manifest.json")).toBe(
        "manifest.json",
      );
    });

    it("パストラバーサルや絶対パスや不正文字を含むパスでエラーを送出すること", () => {
      const invalidPaths = [
        "",
        "   ",
        "/manifest.json",
        "\\manifest.json",
        "../secret.txt",
        "assets/../../secret.txt",
        "./manifest.json",
        "assets//board.js",
        "assets/",
        "C:\\Windows\\system32\\cmd.exe",
        "board.js:Zone.Identifier",
        "bad\0name.js",
      ];

      for (const path of invalidPaths) {
        expect(() => normalizePackageRelativePath(path)).toThrow();
      }
    });
  });

  describe("isTextPackageFile", () => {
    it("Web拡張機能のテキスト拡張子を true、バイナリ拡張子を false として判定すること", () => {
      expect(isTextPackageFile("manifest.json")).toBe(true);
      expect(isTextPackageFile("assets/board.js")).toBe(true);
      expect(isTextPackageFile("sidepanel.html")).toBe(true);
      expect(isTextPackageFile("assets/styles.css")).toBe(true);
      expect(isTextPackageFile("icons/logo.svg")).toBe(true);
      expect(isTextPackageFile("icons/icon-128.png")).toBe(false);
      expect(isTextPackageFile("fonts/font.woff2")).toBe(false);
    });
  });

  describe("buildExtensionPackagePayload", () => {
    it("テキストをutf8、バイナリをbase64で梱包し、パス昇順ソートと合計値を算出すること", () => {
      const jsBytes = new TextEncoder().encode('console.log("ok");\n');
      const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a]);
      const manifestBytes = new TextEncoder().encode('{"manifest_version":3}');

      const payload = buildExtensionPackagePayload({
        appName: "Reminder",
        version: "1.0.0",
        files: [
          {
            path: "icons\\icon-16.png",
            bytes: pngBytes,
            sha256: sha256Hex(pngBytes),
          },
          {
            path: "manifest.json",
            bytes: manifestBytes,
            sha256: sha256Hex(manifestBytes),
          },
          {
            path: "assets\\board.js",
            bytes: jsBytes,
            sha256: sha256Hex(jsBytes),
          },
        ],
      });

      expect(payload.schemaVersion).toBe(1);
      expect(payload.appName).toBe("Reminder");
      expect(payload.version).toBe("1.0.0");
      expect(payload.totalFiles).toBe(3);
      expect(payload.totalBytes).toBe(
        jsBytes.length + pngBytes.length + manifestBytes.length,
      );
      expect(payload.files.map((file) => file.path)).toEqual([
        "assets/board.js",
        "icons/icon-16.png",
        "manifest.json",
      ]);

      expect(payload.files[0]?.encoding).toBe("utf8");
      expect(payload.files[0]?.content).toBe('console.log("ok");\n');
      expect(payload.files[1]?.encoding).toBe("base64");
      expect(payload.files[1]?.content).toBe(
        Buffer.from(pngBytes).toString("base64"),
      );
    });

    it("重複パスが存在する場合にエラーを送出すること", () => {
      const bytes = new TextEncoder().encode("{}");
      expect(() =>
        buildExtensionPackagePayload({
          appName: "HubAddress",
          version: "1.3.2",
          files: [
            { path: "manifest.json", bytes, sha256: sha256Hex(bytes) },
            { path: "manifest.json", bytes, sha256: sha256Hex(bytes) },
          ],
        }),
      ).toThrow();
    });

    it("テキスト拡張子であってもUTF-8として不正なバイト列はbase64へフォールバックすること", () => {
      const invalidUtf8 = new Uint8Array([0xff, 0xfe, 0x00, 0x01]);
      const payload = buildExtensionPackagePayload({
        appName: "HubOffice",
        version: "1.2.0",
        files: [
          {
            path: "assets/raw.txt",
            bytes: invalidUtf8,
            sha256: sha256Hex(invalidUtf8),
          },
        ],
      });

      expect(payload.files[0]?.encoding).toBe("base64");
      expect(decodePackageFileBytes(payload.files[0]!)).toEqual(invalidUtf8);
    });
  });

  describe("parseAndValidateExtensionPackage & decodePackageFileBytes", () => {
    it("シリアライズしたJSONパッケージを復元してバイト列へ戻せること", () => {
      const htmlBytes = new TextEncoder().encode(
        "<!doctype html><html></html>",
      );
      const binBytes = new Uint8Array([1, 2, 3, 4, 255]);
      const payload = buildExtensionPackagePayload({
        appName: "HubAddress",
        version: "1.3.2",
        files: [
          {
            path: "sidepanel.html",
            bytes: htmlBytes,
            sha256: sha256Hex(htmlBytes),
          },
          {
            path: "icons/icon.png",
            bytes: binBytes,
            sha256: sha256Hex(binBytes),
          },
        ],
      });

      const jsonText = serializeExtensionPackage(payload);
      const parsed = parseAndValidateExtensionPackage(jsonText);

      expect(parsed).toEqual(payload);
      expect(decodePackageFileBytes(parsed.files[0]!)).toEqual(binBytes);
      expect(decodePackageFileBytes(parsed.files[1]!)).toEqual(htmlBytes);
    });

    it("不正なスキーマやパストラバーサルを含むJSONを拒否すること", () => {
      const badSchema = JSON.stringify({
        schemaVersion: 99,
        appName: "Bad",
        version: "1.0.0",
        files: [],
      });
      expect(() => parseAndValidateExtensionPackage(badSchema)).toThrow();

      const badPath = JSON.stringify({
        schemaVersion: 1,
        appName: "Bad",
        version: "1.0.0",
        totalFiles: 1,
        totalBytes: 2,
        files: [
          {
            path: "../evil.js",
            encoding: "utf8",
            content: "{}",
            byteLength: 2,
            sha256: "a".repeat(64),
          },
        ],
      });
      expect(() => parseAndValidateExtensionPackage(badPath)).toThrow();
    });

    it("byteLengthと実際のバイト数が一致しない場合にエラーを送出すること", () => {
      expect(() =>
        decodePackageFileBytes({
          path: "manifest.json",
          encoding: "utf8",
          content: "{}",
          byteLength: 999,
          sha256: "a".repeat(64),
        }),
      ).toThrow();
    });
  });
});
