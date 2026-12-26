import { describe, it, expect, beforeEach } from "vitest";
import "fake-indexeddb/auto";
import { anchorNoteDb, type AssetRecord } from "./anchornote-db";

/**
 * テスト仕様一覧:
 * - saveAsset / getAsset / getAllAssets で画像アセットレコードを保存・取得できること
 * - saveAssetIfAbsentBySha256 が同一 sha256 の既存アセットを再利用し重複保存しないこと
 * - pruneUnusedAssets が参照中 ID 集合に含まれない孤立アセットのみを削除すること
 */

function createAsset(id: string, sha256: string): AssetRecord {
  const bytes = new Uint8Array([1, 2, 3, 4]);
  return {
    id,
    mimeType: "image/png",
    blob: new Blob([bytes], { type: "image/png" }),
    byteSize: bytes.byteLength,
    width: 100,
    height: 80,
    sha256,
    createdAt: "2026-12-26T00:00:00.000Z",
  };
}

describe("AnchorNoteDatabase (IndexedDB / Dexie.js)", () => {
  beforeEach(async () => {
    await anchorNoteDb.delete();
    await anchorNoteDb.open();
  });

  it("saveAsset / getAsset / getAllAssets で画像アセットを保存・取得できること", async () => {
    const asset = createAsset("ast_1", "sha_aaa");
    await anchorNoteDb.saveAsset(asset);

    const fetched = await anchorNoteDb.getAsset("ast_1");
    expect(fetched?.id).toBe("ast_1");
    expect(fetched?.mimeType).toBe("image/png");
    expect(fetched?.sha256).toBe("sha_aaa");

    const all = await anchorNoteDb.getAllAssets();
    expect(all).toHaveLength(1);
  });

  it("saveAssetIfAbsentBySha256 が同一 sha256 の重複保存を防ぎ既存 ID を返すこと", async () => {
    await anchorNoteDb.saveAsset(createAsset("ast_first", "sha_same"));

    const resolvedId = await anchorNoteDb.saveAssetIfAbsentBySha256(
      createAsset("ast_second", "sha_same"),
    );

    expect(resolvedId).toBe("ast_first");
    expect(await anchorNoteDb.getAllAssets()).toHaveLength(1);
  });

  it("pruneUnusedAssets が未参照の孤立アセットのみを削除すること", async () => {
    await anchorNoteDb.saveAsset(createAsset("ast_keep", "sha_1"));
    await anchorNoteDb.saveAsset(createAsset("ast_orphan", "sha_2"));

    const deletedCount = await anchorNoteDb.pruneUnusedAssets(
      new Set(["ast_keep"]),
    );

    expect(deletedCount).toBe(1);
    const remaining = await anchorNoteDb.getAllAssets();
    expect(remaining.map((a) => a.id)).toEqual(["ast_keep"]);
  });
});
