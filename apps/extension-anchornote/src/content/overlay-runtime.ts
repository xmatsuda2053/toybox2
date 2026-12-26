import type { GuideScenario } from "../models/guide.model";
import { resolveAnchorElement } from "../utils/selector.utils";
import { parseMiniMarkdown } from "../utils/mini-markdown.utils";
import {
  buildOverlayRenderModel,
  type ResolvedStepTarget,
} from "./overlay-state";
import {
  createBrowserDomFactory,
  renderOverlayModel,
  type OverlayRenderHandlers,
} from "./overlay-renderer";
import { ANCHORNOTE_OVERLAY_HOST_ID } from "./element-picker";
import type { ContentGuideController } from "./content-controller";
import tokensCss from "./overlay-tokens.css?inline";
import overlayScss from "./overlay.scss?inline";

export interface OverlayMountState {
  readonly host: HTMLElement;
  readonly container: HTMLDivElement;
  readonly pickerLayer: HTMLDivElement;
}

/**
 * Shadow DOM 隔離されたオーバーレイホスト要素を初期化・取得する
 */
export function ensureOverlayMount(doc: Document): OverlayMountState {
  const existing = doc.getElementById(ANCHORNOTE_OVERLAY_HOST_ID);
  if (existing && existing.shadowRoot) {
    const container = existing.shadowRoot.querySelector(
      ".an-overlay",
    ) as HTMLDivElement | null;
    const pickerLayer = existing.shadowRoot.querySelector(
      ".an-picker-layer",
    ) as HTMLDivElement | null;
    if (container && pickerLayer) {
      return { host: existing, container, pickerLayer };
    }
  }

  const host = doc.createElement("div");
  host.id = ANCHORNOTE_OVERLAY_HOST_ID;
  const shadow = host.attachShadow({ mode: "open" });

  const style = doc.createElement("style");
  style.textContent = `${tokensCss}\n${overlayScss}`;
  shadow.appendChild(style);

  const container = doc.createElement("div");
  container.className = "an-overlay";
  shadow.appendChild(container);

  const pickerLayer = doc.createElement("div");
  pickerLayer.className = "an-picker-layer";
  shadow.appendChild(pickerLayer);

  (doc.documentElement || doc.body).appendChild(host);
  return { host, container, pickerLayer };
}

/**
 * シナリオ内の全ステップのアンカー要素を DOM から解決する
 */
export function resolveTargetsForScenario(
  scenario: GuideScenario | null,
  doc: Document,
): {
  readonly targets: ResolvedStepTarget[];
  readonly elementToStepId: Map<Element, string>;
} {
  const targets: ResolvedStepTarget[] = [];
  const elementToStepId = new Map<Element, string>();
  if (!scenario) {
    return { targets, elementToStepId };
  }

  for (const step of scenario.steps) {
    const { element } = resolveAnchorElement(step.anchor, doc);
    if (!element) {
      continue;
    }
    const rect = element.getBoundingClientRect();
    const visible = rect.width > 0 && rect.height > 0;
    targets.push({
      step,
      rect: {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      },
      visible,
    });
    elementToStepId.set(element, step.id);
  }
  return { targets, elementToStepId };
}

/**
 * 現在のコントローラ状態からオーバーレイを描画更新する
 */
export function paintGuideOverlay(
  doc: Document,
  mount: OverlayMountState,
  controller: ContentGuideController,
  hoveredStepId: string | null,
  handlers: OverlayRenderHandlers,
): Map<Element, string> {
  const scenario = controller.getActiveScenario();
  const status = controller.getTabStatus();
  const { targets, elementToStepId } = resolveTargetsForScenario(scenario, doc);
  const viewport = {
    width: doc.documentElement.clientWidth || globalThis.innerWidth,
    height: doc.documentElement.clientHeight || globalThis.innerHeight,
  };

  const model = buildOverlayRenderModel({
    scenario,
    targets,
    mode: status.displayMode,
    hoveredStepId,
    activeStepIndex: status.activeStepIndex,
    viewport,
  });

  const blocks = model.tooltip
    ? parseMiniMarkdown(model.tooltip.step.memoMarkdown)
    : [];

  mount.container.replaceChildren();
  const factory = createBrowserDomFactory(doc);
  renderOverlayModel(model, blocks, mount.container, factory, handlers);
  return elementToStepId;
}

/**
 * Element Picker 用のプレビュー枠線および操作ガイドバナーを描画する
 */
export function paintPickerOverlay(
  doc: Document,
  mount: OverlayMountState,
  active: boolean,
  hoveredElement: Element | null,
  onCancel: () => void,
): void {
  mount.pickerLayer.replaceChildren();
  if (!active) {
    return;
  }

  if (hoveredElement) {
    const rect = hoveredElement.getBoundingClientRect();
    const box = doc.createElement("div");
    box.className = "an-picker-preview";
    box.style.left = `${Math.round(rect.left)}px`;
    box.style.top = `${Math.round(rect.top)}px`;
    box.style.width = `${Math.round(rect.width)}px`;
    box.style.height = `${Math.round(rect.height)}px`;
    mount.pickerLayer.appendChild(box);
  }

  const banner = doc.createElement("div");
  banner.className = "an-picker-banner";
  const label = doc.createElement("span");
  label.textContent =
    "AnchorNote: 登録したい画面要素をクリック（Esc でキャンセル）";
  const cancelBtn = doc.createElement("button");
  cancelBtn.type = "button";
  cancelBtn.className = "an-picker-banner__cancel";
  cancelBtn.textContent = "キャンセル";
  cancelBtn.addEventListener("click", onCancel);

  banner.append(label, cancelBtn);
  mount.pickerLayer.appendChild(banner);
}
