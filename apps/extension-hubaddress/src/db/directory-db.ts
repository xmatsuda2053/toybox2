import Dexie, { type Table } from "dexie";
import type {
  OrganizationRecord,
  OtherRecord,
  StaffRecord,
} from "../models/directory.model";

/**
 * HubAddress 用 IndexedDB（Dexie.js）データベース定義
 */
export class DirectoryDatabase extends Dexie {
  staff!: Table<StaffRecord, number>;
  organizations!: Table<OrganizationRecord, number>;
  others!: Table<OtherRecord, number>;

  constructor() {
    super("HubAddressDirectoryDB");
    this.version(1).stores({
      staff: "++id, staffId, name, department",
      organizations: "++id, department, extensionNumber, phoneNumber",
    });
    this.version(2).stores({
      staff: "++id, staffId, name, department",
      organizations: "++id, department, extensionNumber, phoneNumber",
      others: "++id, companyName, contactName, department, phoneNumber",
    });
  }

  /**
   * 登録済み職員を全件取得する
   */
  async getAllStaff(): Promise<StaffRecord[]> {
    return this.staff.toArray();
  }

  /**
   * 登録済み組織を全件取得する
   */
  async getAllOrganizations(): Promise<OrganizationRecord[]> {
    return this.organizations.toArray();
  }

  /**
   * 登録済みその他データを全件取得する
   */
  async getAllOthers(): Promise<OtherRecord[]> {
    return this.others.toArray();
  }

  /**
   * 職員レコードを1件追加する
   */
  async addStaff(record: Omit<StaffRecord, "id">): Promise<number> {
    return this.staff.add(record);
  }

  /**
   * 職員レコードを1件更新する
   */
  async updateStaff(
    id: number,
    changes: Partial<Omit<StaffRecord, "id">>,
  ): Promise<number> {
    return this.staff.update(id, changes);
  }

  /**
   * 職員レコードを1件削除する
   */
  async deleteStaff(id: number): Promise<void> {
    return this.staff.delete(id);
  }

  /**
   * 組織レコードを1件追加する
   */
  async addOrganization(
    record: Omit<OrganizationRecord, "id">,
  ): Promise<number> {
    return this.organizations.add(record);
  }

  /**
   * 組織レコードを1件更新する
   */
  async updateOrganization(
    id: number,
    changes: Partial<Omit<OrganizationRecord, "id">>,
  ): Promise<number> {
    return this.organizations.update(id, changes);
  }

  /**
   * 組織レコードを1件削除する
   */
  async deleteOrganization(id: number): Promise<void> {
    return this.organizations.delete(id);
  }

  /**
   * その他レコードを1件追加する
   */
  async addOther(record: Omit<OtherRecord, "id">): Promise<number> {
    return this.others.add(record);
  }

  /**
   * その他レコードを1件更新する
   */
  async updateOther(
    id: number,
    changes: Partial<Omit<OtherRecord, "id">>,
  ): Promise<number> {
    return this.others.update(id, changes);
  }

  /**
   * その他レコードを1件削除する
   */
  async deleteOther(id: number): Promise<void> {
    return this.others.delete(id);
  }

  /**
   * 職員データを全件洗い替えする（単一トランザクション）
   */
  async bulkReplaceStaff(records: Omit<StaffRecord, "id">[]): Promise<void> {
    await this.transaction("rw", this.staff, async () => {
      await this.staff.clear();
      if (records.length > 0) {
        await this.staff.bulkAdd(records);
      }
    });
  }

  /**
   * 組織データを全件洗い替えする（単一トランザクション）
   */
  async bulkReplaceOrganizations(
    records: Omit<OrganizationRecord, "id">[],
  ): Promise<void> {
    await this.transaction("rw", this.organizations, async () => {
      await this.organizations.clear();
      if (records.length > 0) {
        await this.organizations.bulkAdd(records);
      }
    });
  }

  /**
   * その他データを全件洗い替えする（単一トランザクション）
   */
  async bulkReplaceOthers(records: Omit<OtherRecord, "id">[]): Promise<void> {
    await this.transaction("rw", this.others, async () => {
      await this.others.clear();
      if (records.length > 0) {
        await this.others.bulkAdd(records);
      }
    });
  }

  /**
   * 職員・組織・その他データを一括で全件洗い替えする（単一トランザクション）
   */
  async bulkReplaceAll(
    staffRecords: Omit<StaffRecord, "id">[],
    organizationRecords: Omit<OrganizationRecord, "id">[],
    otherRecords: Omit<OtherRecord, "id">[] = [],
  ): Promise<void> {
    await this.transaction(
      "rw",
      this.staff,
      this.organizations,
      this.others,
      async () => {
        await this.staff.clear();
        await this.organizations.clear();
        await this.others.clear();
        if (staffRecords.length > 0) {
          await this.staff.bulkAdd(staffRecords);
        }
        if (organizationRecords.length > 0) {
          await this.organizations.bulkAdd(organizationRecords);
        }
        if (otherRecords.length > 0) {
          await this.others.bulkAdd(otherRecords);
        }
      },
    );
  }

  /**
   * 職員・組織・その他の全テーブルデータをクリアする
   */
  async clearAll(): Promise<void> {
    await this.transaction(
      "rw",
      this.staff,
      this.organizations,
      this.others,
      async () => {
        await this.staff.clear();
        await this.organizations.clear();
        await this.others.clear();
      },
    );
  }
}

export const directoryDb = new DirectoryDatabase();
