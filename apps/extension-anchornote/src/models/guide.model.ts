import type { DisplayMode } from "../messaging/messages";

export type UrlMatchType = "exact" | "prefix" | "wildcard" | "regex";

export interface UrlRule {
  readonly type: UrlMatchType;
  readonly pattern: string;
  readonly ignoreQuery?: boolean;
  readonly ignoreHash?: boolean;
}

export interface AnchorSelector {
  readonly primary: string;
  readonly fallbacks: readonly string[];
  readonly textHint?: string;
}

export type StepTone = "info" | "warning" | "required";

export interface StepAttachment {
  readonly assetId: string;
  readonly caption?: string;
  readonly width?: number;
  readonly height?: number;
}

export interface GuideStep {
  readonly id: string;
  readonly order: number;
  readonly title: string;
  readonly memoMarkdown: string;
  readonly anchor: AnchorSelector;
  readonly tone: StepTone;
  readonly highlightBorder: boolean;
  readonly showArrowFromPrev: boolean;
  readonly attachments: readonly StepAttachment[];
}

export interface GuideScenario {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly enabled: boolean;
  readonly urlRule: UrlRule;
  readonly defaultDisplayMode: DisplayMode;
  readonly autoShowOnLoad: boolean;
  readonly steps: readonly GuideStep[];
  readonly createdAt: string;
  readonly updatedAt: string;
}

export type AllowedAssetMimeType = "image/png" | "image/jpeg" | "image/webp";

export interface ExportedAsset {
  readonly id: string;
  readonly mimeType: AllowedAssetMimeType;
  readonly width?: number;
  readonly height?: number;
  readonly sha256: string;
  readonly encoding: "base64";
  readonly data: string;
}

export interface AnchorNoteExportEnvelope {
  readonly schemaVersion: 1;
  readonly app: "AnchorNote";
  readonly exportedAt: string;
  readonly scenarios: readonly GuideScenario[];
  readonly assets: readonly ExportedAsset[];
}

export interface AnchorNoteSettings {
  readonly autoShowOnLoad: boolean;
  readonly defaultDisplayMode: DisplayMode;
  readonly blockedOrigins: readonly string[];
}
