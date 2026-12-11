import { describe, expect, it } from "vitest";
import {
  buildExtensionInstallerHtml,
  escapeHtml,
  formatByteSize,
  validateBase64Payload,
} from "./installer-html.utils";

/**
 * テスト仕様一覧:
 * - escapeHtml が HTML 特殊文字（&, <, >, ", '）を正しくエスケープすること
 * - formatByteSize がバイト数を 1024 未満・以上および異常値に応じて人間可読な文字列へ整形すること
 * - validateBase64Payload が空白除去後の有効な Base64 を返し、空文字や不正文字に対してエラーを送出すること
 * - buildExtensionInstallerHtml がアプリ名・バージョン・ZIPファイル名・サイズ・SHA-256・導入手順を含むオフラインHTMLを生成すること
 * - buildExtensionInstallerHtml が外部 URL 参照を含まず、ボタンクリックで Base64 から ZIP をダウンロードするスクリプトを含むこと
 * - buildExtensionInstallerHtml がメタ情報に含まれる特殊文字（<script> 等）を安全にエスケープすること
 */

describe("installer-html.utils", () => {
  describe("escapeHtml", () => {
    it("HTML特殊文字を実体参照へエスケープすること", () => {
      expect(escapeHtml(`<script>alert("x&'y'")</script>`)).toBe(
        "&lt;script&gt;alert(&quot;x&amp;&#39;y&#39;&quot;)&lt;/script&gt;",
      );
    });
  });

  describe("formatByteSize", () => {
    it("1024未満のバイト数を bytes 表記のみで返すこと", () => {
      expect(formatByteSize(512)).toBe("512 bytes");
    });

    it("1024以上のバイト数をカンマ区切りと KB 表記付きで返すこと", () => {
      expect(formatByteSize(185169)).toBe("185,169 bytes (180.8 KB)");
    });

    it("0未満や非数値の場合は 0 bytes を返すこと", () => {
      expect(formatByteSize(-10)).toBe("0 bytes");
      expect(formatByteSize(Number.NaN)).toBe("0 bytes");
    });
  });

  describe("validateBase64Payload", () => {
    it("改行や空白を含む有効な Base64 文字列を正規化して返すこと", () => {
      const sample = Buffer.from("PK\x03\x04hello-zip").toString("base64");
      const withWhitespace = `${sample.slice(0, 4)}\r\n ${sample.slice(4)}`;
      expect(validateBase64Payload(withWhitespace)).toBe(sample);
    });

    it("空文字や空白のみの場合はエラーを送出すること", () => {
      expect(() => validateBase64Payload("")).toThrow();
      expect(() => validateBase64Payload("   \n\t  ")).toThrow();
    });

    it("Base64 以外の不正文字を含む場合はエラーを送出すること", () => {
      expect(() => validateBase64Payload("abc<script>def")).toThrow();
      expect(() => validateBase64Payload("abc!def==")).toThrow();
    });
  });

  describe("buildExtensionInstallerHtml", () => {
    const sampleZipBase64 = Buffer.from("PK\x03\x04dummy-zip-body").toString(
      "base64",
    );

    it("アプリ情報・バージョン付きZIP名・サイズ・SHA-256・導入手順を含む自己復元HTMLを生成すること", () => {
      const html = buildExtensionInstallerHtml({
        appName: "HubAddress",
        version: "1.3.1",
        zipFileName: "hubaddress-extension-v1.3.1.zip",
        zipBase64: sampleZipBase64,
        byteLength: 185169,
        sha256: "abcdef0123456789",
      });

      expect(html).toContain("<!DOCTYPE html>");
      expect(html).toContain('<html lang="ja">');
      expect(html).toContain("HubAddress");
      expect(html).toContain("v1.3.1");
      expect(html).toContain("hubaddress-extension-v1.3.1.zip");
      expect(html).toContain("185,169 bytes (180.8 KB)");
      expect(html).toContain("abcdef0123456789");
      expect(html).toContain("chrome://extensions");
      expect(html).toContain(sampleZipBase64);
    });

    it("外部CDN参照を含まず、ボタンクリックでBlobダウンロードを実行するスクリプトを含むこと", () => {
      const html = buildExtensionInstallerHtml({
        appName: "HubOffice",
        version: "1.2.0",
        zipFileName: "huboffice-extension-v1.2.0.zip",
        zipBase64: sampleZipBase64,
        byteLength: 212130,
      });

      expect(html).not.toMatch(/https?:\/\//i);
      expect(html).toContain("color-scheme: light;");
      expect(html).not.toContain("prefers-color-scheme: dark");
      expect(html).toContain('id="download-btn"');
      expect(html).toContain('addEventListener("click"');
      expect(html).toContain("application/zip");
      expect(html).toContain("URL.createObjectURL");
    });

    it("メタ情報にHTMLタグやスクリプト文字が含まれても安全にエスケープすること", () => {
      const html = buildExtensionInstallerHtml({
        appName: `<img src=x onerror="alert(1)">`,
        version: `1.0.0</script><script>alert(2)</script>`,
        zipFileName: `ext-</script>.zip`,
        zipBase64: sampleZipBase64,
        byteLength: 100,
      });

      expect(html).not.toContain(`<img src=x onerror="alert(1)">`);
      expect(html).not.toContain(`<script>alert(2)</script>`);
      expect(html).not.toContain(`"ext-</script>.zip"`);
      expect(html).toContain("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
      expect(html).toContain(`\\u003c/script>`);
    });
  });
});
