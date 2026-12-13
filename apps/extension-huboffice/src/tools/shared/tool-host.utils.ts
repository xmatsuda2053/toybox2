import type { PropertyValues } from "lit";
import type {
  HubOfficeToastPayload,
  ToastVariant,
} from "../../models/huboffice.model";
import type { ExternalToolInputRequest } from "../../storage/pending-tool-storage";
import { normalizeToastVariant } from "../../utils/toast.utils";

/**
 * 外部ツール入力リクエストの変更を判定し、未処理のリクエストテキストがあれば適用する
 */
export function syncExternalToolRequest(
  changedProperties: PropertyValues,
  request: ExternalToolInputRequest | null,
  lastHandledRequestId: number,
  onApply: (inputText: string) => void,
): number {
  if (!changedProperties.has("externalRequest") || !request) {
    return lastHandledRequestId;
  }
  if (request.requestId === lastHandledRequestId) {
    return lastHandledRequestId;
  }
  onApply(request.inputText);
  return request.requestId;
}

/**
 * HubOffice シェル向けのカスタムイベント（bubbles + composed）を発行する
 */
export function dispatchHubOfficeEvent<T>(
  target: EventTarget,
  eventName: string,
  detail: T,
): void {
  target.dispatchEvent(
    new CustomEvent<T>(eventName, {
      detail,
      bubbles: true,
      composed: true,
    }),
  );
}

/**
 * HubOffice シェル向けに種別付きトースト通知イベント（huboffice-toast）を発行する
 */
export function emitHubOfficeToast(
  target: EventTarget,
  message: string,
  variant?: ToastVariant,
): void {
  dispatchHubOfficeEvent<HubOfficeToastPayload>(target, "huboffice-toast", {
    message,
    variant: normalizeToastVariant(variant),
  });
}
