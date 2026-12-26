import Dexie, { type Table } from "dexie";
import type { AllowedAssetMimeType } from "../models/guide.model";

export interface AssetRecord {
  readonly id: string;
  readonly mimeType: AllowedAssetMimeType;
  readonly blob: Blob;
  readonly byteSize: number;
  readonly width?: number;
  readonly height?: number;
  readonly sha256: string;
  readonly createdAt: string;
}

/**
 * AnchorNote 用 IndexedDB（Dexie.js）データベース定義
 *
 * 将来的な画像ファイル添付に対応するため、大容量バイナリを
 * chrome.storage.local から分離して管理する。
 */
export class AnchorNoteDatabase extends Dexie {
  assets!: Table<AssetRecord, string>;

  constructor() {
    super("AnchorNoteAssetsDB");
    this.version(1).stores({
      assets: "id, sha256, createdAt",
    });
  }

  /**
   * 画像アセットを保存または更新する
   */
  async saveAsset(record: AssetRecord): Promise<string> {
    return this.assets.put(record);
  }

  /**
   * ID を指定して画像アセットを取得する
   */
  async getAsset(id: string): Promise<AssetRecord | undefined> {
    return this.assets.get(id);
  }

  /**
   * 保存済みの全アセットを取得する
   */
  async getAllAssets(): Promise<AssetRecord[]> {
    return this.assets.toArray();
  }

  /**
   * 同一 sha256 が既に存在する場合は既存 ID を返却し、未登録の場合のみ保存する
   */
  async saveAssetIfAbsentBySha256(record: AssetRecord): Promise<string> {
    const existing = await this.assets
      .where("sha256")
      .equals(record.sha256)
      .first();
    if (existing) {
      return existing.id;
    }
    await this.assets.put(record);
    return record.id;
  }

  /**
   * どのシナリオ／ステップからも参照されていない孤立アセットを削除し、削除件数を返す
   */
  async pruneUnusedAssets(referencedIds: ReadonlySet<string>): Promise<number> {
    const all = await this.assets.toArray();
    const orphanIds = all
      .filter((asset) => !referencedIds.has(asset.id))
      .map((asset) => asset.id);
    if (orphanIds.length === 0) {
      return 0;
    }
    await this.assets.bulkDelete(orphanIds);
    return orphanIds.length;
  }
}

export const anchorNoteDb = new AnchorNoteDatabase();
