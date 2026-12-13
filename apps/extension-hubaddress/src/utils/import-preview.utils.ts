import type {
  OrganizationRecord,
  OtherRecord,
  StaffRecord,
} from "../models/directory.model";
import {
  parseOrganizationCsv,
  parseOtherCsv,
  parseStaffCsv,
} from "./csv-codec";
import { decodeCsvBytes, type DetectedCsvEncoding } from "./encoding.utils";
import { parseDirectoryJson } from "./json-codec";

export type ImportKind = "staff-csv" | "org-csv" | "other-csv" | "json";

export interface CurrentImportCounts {
  staff: number;
  organizations: number;
  others?: number;
}

export interface ImportPreview {
  kind: ImportKind;
  fileName: string;
  encoding?: DetectedCsvEncoding;
  staffRecords?: Omit<StaffRecord, "id">[];
  organizationRecords?: Omit<OrganizationRecord, "id">[];
  otherRecords?: Omit<OtherRecord, "id">[];
  staffCount: number;
  organizationCount: number;
  otherCount: number;
  currentStaffCount: number;
  currentOrganizationCount: number;
  currentOtherCount: number;
}

function buildStaffCsvPreview(
  fileName: string,
  bytes: Uint8Array,
  currentCounts: CurrentImportCounts,
): ImportPreview {
  const decoded = decodeCsvBytes(bytes);
  const staffRecords = parseStaffCsv(decoded.text);
  if (staffRecords.length === 0) {
    throw new Error("職員 CSV にインポート可能なレコードが含まれていません。");
  }

  return {
    kind: "staff-csv",
    fileName,
    encoding: decoded.encoding,
    staffRecords,
    staffCount: staffRecords.length,
    organizationCount: 0,
    otherCount: 0,
    currentStaffCount: currentCounts.staff,
    currentOrganizationCount: currentCounts.organizations,
    currentOtherCount: currentCounts.others ?? 0,
  };
}

function buildOrgCsvPreview(
  fileName: string,
  bytes: Uint8Array,
  currentCounts: CurrentImportCounts,
): ImportPreview {
  const decoded = decodeCsvBytes(bytes);
  const organizationRecords = parseOrganizationCsv(decoded.text);
  if (organizationRecords.length === 0) {
    throw new Error("組織 CSV にインポート可能なレコードが含まれていません。");
  }

  return {
    kind: "org-csv",
    fileName,
    encoding: decoded.encoding,
    organizationRecords,
    staffCount: 0,
    organizationCount: organizationRecords.length,
    otherCount: 0,
    currentStaffCount: currentCounts.staff,
    currentOrganizationCount: currentCounts.organizations,
    currentOtherCount: currentCounts.others ?? 0,
  };
}

function buildOtherCsvPreview(
  fileName: string,
  bytes: Uint8Array,
  currentCounts: CurrentImportCounts,
): ImportPreview {
  const decoded = decodeCsvBytes(bytes);
  const otherRecords = parseOtherCsv(decoded.text);
  if (otherRecords.length === 0) {
    throw new Error(
      "その他 CSV にインポート可能なレコードが含まれていません。",
    );
  }

  return {
    kind: "other-csv",
    fileName,
    encoding: decoded.encoding,
    otherRecords,
    staffCount: 0,
    organizationCount: 0,
    otherCount: otherRecords.length,
    currentStaffCount: currentCounts.staff,
    currentOrganizationCount: currentCounts.organizations,
    currentOtherCount: currentCounts.others ?? 0,
  };
}

function buildJsonPreview(
  fileName: string,
  bytes: Uint8Array,
  currentCounts: CurrentImportCounts,
): ImportPreview {
  const jsonText = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  const parsed = parseDirectoryJson(jsonText);

  return {
    kind: "json",
    fileName,
    staffRecords: parsed.staff,
    organizationRecords: parsed.organizations,
    otherRecords: parsed.others,
    staffCount: parsed.staff.length,
    organizationCount: parsed.organizations.length,
    otherCount: parsed.others.length,
    currentStaffCount: currentCounts.staff,
    currentOrganizationCount: currentCounts.organizations,
    currentOtherCount: currentCounts.others ?? 0,
  };
}

/**
 * インポートファイルのバイト列を解析し、確認ダイアログ用のプレビューを生成する
 */
export function prepareImportPreview(
  fileName: string,
  bytes: Uint8Array,
  kind: ImportKind,
  currentCounts: CurrentImportCounts,
): ImportPreview {
  if (kind === "staff-csv") {
    return buildStaffCsvPreview(fileName, bytes, currentCounts);
  }
  if (kind === "org-csv") {
    return buildOrgCsvPreview(fileName, bytes, currentCounts);
  }
  if (kind === "other-csv") {
    return buildOtherCsvPreview(fileName, bytes, currentCounts);
  }
  return buildJsonPreview(fileName, bytes, currentCounts);
}
