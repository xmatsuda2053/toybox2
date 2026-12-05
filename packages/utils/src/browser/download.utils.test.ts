import { describe, it, expect, vi, afterEach } from "vitest";
import { triggerBlobDownload, triggerFileDownload } from "./download.utils";

/**
 * 【download.utils 仕様 (ブラウザファイルダウンロード共通ヘルパー)】
 *
 * 1. triggerBlobDownload / triggerFileDownload
 *    - 1-1. triggerBlobDownload が Blob から ObjectURL を生成し、a要素の click 後に破棄すること
 *    - 1-2. triggerFileDownload が文字列または Uint8Array を Blob 化してダウンロードを起動すること
 */
describe("download.utils", () => {
  const originalDocument = globalThis.document;
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;

  afterEach(() => {
    globalThis.document = originalDocument;
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
  });

  it("1-1. triggerBlobDownload が Blob から ObjectURL を生成し、a要素の click 後に破棄すること", () => {
    const click = vi.fn();
    const link = { href: "", download: "", click };
    const appendChild = vi.fn();
    const removeChild = vi.fn();

    globalThis.document = {
      createElement: vi.fn(() => link),
      body: { appendChild, removeChild },
    } as unknown as Document;
    URL.createObjectURL = vi.fn(() => "blob:mock-url");
    URL.revokeObjectURL = vi.fn();

    const blob = new Blob(["hello"], { type: "text/plain" });
    triggerBlobDownload("test.txt", blob);

    expect(URL.createObjectURL).toHaveBeenCalledWith(blob);
    expect(link.href).toBe("blob:mock-url");
    expect(link.download).toBe("test.txt");
    expect(appendChild).toHaveBeenCalledWith(link);
    expect(click).toHaveBeenCalledTimes(1);
    expect(removeChild).toHaveBeenCalledWith(link);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:mock-url");
  });

  it("1-2. triggerFileDownload が文字列または Uint8Array を Blob 化してダウンロードを起動すること", () => {
    const click = vi.fn();
    const link = { href: "", download: "", click };

    globalThis.document = {
      createElement: vi.fn(() => link),
      body: { appendChild: vi.fn(), removeChild: vi.fn() },
    } as unknown as Document;
    const blobs: Blob[] = [];
    URL.createObjectURL = vi.fn((b: Blob) => {
      blobs.push(b);
      return "blob:mock-url";
    });
    URL.revokeObjectURL = vi.fn();

    triggerFileDownload("data.csv", "a,b", "text/csv;charset=utf-8");
    triggerFileDownload(
      "bin.dat",
      new Uint8Array([1, 2]),
      "application/octet-stream",
    );

    expect(blobs).toHaveLength(2);
    expect(blobs[0].type).toBe("text/csv;charset=utf-8");
    expect(blobs[1].type).toBe("application/octet-stream");
    expect(click).toHaveBeenCalledTimes(2);
  });
});
