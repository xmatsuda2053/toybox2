import type {
  HubOfficeToastRequest,
  ToastVariant,
} from "../models/huboffice.model";

export const TOAST_DURATION_MS = 2200;
export const DEFAULT_TOAST_VARIANT: ToastVariant = "brand";

const VALID_TOAST_VARIANTS = new Set<ToastVariant>([
  "brand",
  "neutral",
  "success",
  "warning",
  "danger",
]);

const TOAST_ICON_BY_VARIANT: Record<ToastVariant, string> = {
  brand: "circle-info-solid-full",
  neutral: "circle-info-solid-full",
  success: "circle-check-solid-full",
  warning: "triangle-exclamation-solid-full",
  danger: "circle-exclamation-solid-full",
};

/**
 * トースト種別（variant）を検証し、未指定・不正値時はデフォルト（brand）へ正規化する
 */
export function normalizeToastVariant(variant?: ToastVariant): ToastVariant {
  if (variant && VALID_TOAST_VARIANTS.has(variant)) {
    return variant;
  }
  return DEFAULT_TOAST_VARIANT;
}

/**
 * トースト種別に応じた @shared/icons アイコン識別名を返す
 */
export function getToastIconName(variant: ToastVariant): string {
  return TOAST_ICON_BY_VARIANT[normalizeToastVariant(variant)];
}

/**
 * wa-toast.create() へ渡す通知リクエストを生成する
 */
export function createToastRequest(
  message: string,
  variant?: ToastVariant,
): HubOfficeToastRequest {
  const normalizedVariant = normalizeToastVariant(variant);
  return {
    message,
    variant: normalizedVariant,
    duration: TOAST_DURATION_MS,
    icon: getToastIconName(normalizedVariant),
  };
}
