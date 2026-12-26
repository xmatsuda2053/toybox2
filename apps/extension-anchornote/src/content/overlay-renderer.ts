import type { InlineToken, MarkdownBlock } from "../utils/mini-markdown.utils";
import type {
  ArrowRenderItem,
  HighlightRenderItem,
  OverlayRenderModel,
  TooltipRenderItem,
} from "./overlay-state";
import type { RectLike } from "../utils/geometry.utils";

export interface DomFactoryLike<TNode> {
  createElement: (tag: string) => TNode;
  createElementNS?: (ns: string, tag: string) => TNode;
  createTextNode: (text: string) => TNode;
  appendChild: (parent: TNode, child: TNode) => void;
  setAttribute: (el: TNode, name: string, value: string) => void;
  addClass: (el: TNode, className: string) => void;
  setTextContent: (el: TNode, text: string) => void;
  addEventListener?: (el: TNode, event: string, handler: () => void) => void;
}

export interface OverlayRenderHandlers {
  readonly onPrevStep?: () => void;
  readonly onNextStep?: () => void;
  readonly onClose?: () => void;
}

const SVG_NS = "http://www.w3.org/2000/svg";

function appendInlineToken<TNode>(
  token: InlineToken,
  parent: TNode,
  factory: DomFactoryLike<TNode>,
): void {
  if (token.type === "text") {
    factory.appendChild(parent, factory.createTextNode(token.text));
    return;
  }
  if (token.type === "bold") {
    const strong = factory.createElement("strong");
    factory.setTextContent(strong, token.text);
    factory.appendChild(parent, strong);
    return;
  }
  if (token.type === "code") {
    const code = factory.createElement("code");
    factory.addClass(code, "an-md__code");
    factory.setTextContent(code, token.text);
    factory.appendChild(parent, code);
    return;
  }
  const link = factory.createElement("a");
  factory.addClass(link, "an-md__link");
  factory.setAttribute(link, "href", token.href);
  factory.setAttribute(link, "target", "_blank");
  factory.setAttribute(link, "rel", "noopener noreferrer");
  factory.setTextContent(link, token.label);
  factory.appendChild(parent, link);
}

function appendInlines<TNode>(
  inlines: readonly InlineToken[],
  parent: TNode,
  factory: DomFactoryLike<TNode>,
): void {
  for (const token of inlines) {
    appendInlineToken(token, parent, factory);
  }
}

function buildBlockElement<TNode>(
  block: MarkdownBlock,
  factory: DomFactoryLike<TNode>,
): TNode {
  if (block.type === "paragraph") {
    const p = factory.createElement("p");
    factory.addClass(p, "an-md__p");
    appendInlines(block.inlines, p, factory);
    return p;
  }
  if (block.type === "list") {
    const ul = factory.createElement("ul");
    factory.addClass(ul, "an-md__list");
    for (const item of block.items) {
      const li = factory.createElement("li");
      appendInlines(item, li, factory);
      factory.appendChild(ul, li);
    }
    return ul;
  }
  const callout = factory.createElement("div");
  factory.addClass(callout, "an-md__callout");
  factory.addClass(callout, `an-md__callout--${block.tone}`);
  appendInlines(block.inlines, callout, factory);
  return callout;
}

/**
 * 簡易 Markdown AST ブロック群を innerHTML を使わずに安全な DOM ノードへ変換する
 */
export function renderMarkdownBlocksToNodes<TNode>(
  blocks: readonly MarkdownBlock[],
  container: TNode,
  factory: DomFactoryLike<TNode>,
): void {
  for (const block of blocks) {
    factory.appendChild(container, buildBlockElement(block, factory));
  }
}

function createSvgElement<TNode>(
  tag: string,
  factory: DomFactoryLike<TNode>,
): TNode {
  return factory.createElementNS
    ? factory.createElementNS(SVG_NS, tag)
    : factory.createElement(tag);
}

function renderArrowsSvg<TNode>(
  arrows: readonly ArrowRenderItem[],
  root: TNode,
  factory: DomFactoryLike<TNode>,
): void {
  if (arrows.length === 0) {
    return;
  }
  const svg = createSvgElement("svg", factory);
  factory.addClass(svg, "an-overlay__svg");
  factory.setAttribute(svg, "aria-hidden", "true");

  const defs = createSvgElement("defs", factory);
  const marker = createSvgElement("marker", factory);
  factory.setAttribute(marker, "id", "an-arrowhead");
  factory.setAttribute(marker, "markerWidth", "10");
  factory.setAttribute(marker, "markerHeight", "8");
  factory.setAttribute(marker, "refX", "8");
  factory.setAttribute(marker, "refY", "4");
  factory.setAttribute(marker, "orient", "auto");

  const poly = createSvgElement("polygon", factory);
  factory.addClass(poly, "an-overlay__arrow-head");
  factory.setAttribute(poly, "points", "0 0, 10 4, 0 8");
  factory.appendChild(marker, poly);
  factory.appendChild(defs, marker);
  factory.appendChild(svg, defs);

  for (const arrow of arrows) {
    const path = createSvgElement("path", factory);
    factory.addClass(path, "an-overlay__arrow-path");
    factory.setAttribute(path, "d", arrow.curve.svgPath);
    factory.setAttribute(path, "marker-end", "url(#an-arrowhead)");
    factory.appendChild(svg, path);
  }
  factory.appendChild(root, svg);
}

function applyRectStyle<TNode>(
  el: TNode,
  rect: RectLike,
  factory: DomFactoryLike<TNode>,
): void {
  factory.setAttribute(
    el,
    "style",
    `left:${Math.round(rect.left)}px;top:${Math.round(rect.top)}px;width:${Math.round(rect.width)}px;height:${Math.round(rect.height)}px;`,
  );
}

function renderHighlight<TNode>(
  item: HighlightRenderItem,
  root: TNode,
  factory: DomFactoryLike<TNode>,
): void {
  const box = factory.createElement("div");
  factory.addClass(box, "an-highlight");
  factory.addClass(box, `an-highlight--${item.step.tone}`);
  if (!item.step.highlightBorder) {
    factory.addClass(box, "an-highlight--borderless");
  }
  if (item.isActive) {
    factory.addClass(box, "an-highlight--active");
  }
  applyRectStyle(box, item.rect, factory);

  const badge = factory.createElement("span");
  factory.addClass(badge, "an-badge");
  factory.addClass(badge, `an-badge--${item.step.tone}`);
  factory.setTextContent(badge, String(item.step.order));
  factory.appendChild(box, badge);
  factory.appendChild(root, box);
}

function buildTooltipFooter<TNode>(
  tooltip: TooltipRenderItem,
  factory: DomFactoryLike<TNode>,
  handlers: OverlayRenderHandlers,
): TNode {
  const footer = factory.createElement("div");
  factory.addClass(footer, "an-tooltip__footer");

  const progress = factory.createElement("span");
  factory.addClass(progress, "an-tooltip__progress");
  factory.setTextContent(
    progress,
    `Step ${tooltip.stepIndex + 1} / ${tooltip.totalSteps}`,
  );
  factory.appendChild(footer, progress);

  const actions = factory.createElement("div");
  factory.addClass(actions, "an-tooltip__actions");

  const prevBtn = factory.createElement("button");
  factory.addClass(prevBtn, "an-tooltip__btn");
  factory.setAttribute(prevBtn, "type", "button");
  factory.setTextContent(prevBtn, "前へ");
  if (tooltip.stepIndex === 0) {
    factory.setAttribute(prevBtn, "disabled", "true");
  }
  if (handlers.onPrevStep) {
    factory.addEventListener?.(prevBtn, "click", handlers.onPrevStep);
  }
  factory.appendChild(actions, prevBtn);

  const nextBtn = factory.createElement("button");
  factory.addClass(nextBtn, "an-tooltip__btn");
  factory.addClass(nextBtn, "an-tooltip__btn--primary");
  factory.setAttribute(nextBtn, "type", "button");
  factory.setTextContent(
    nextBtn,
    tooltip.stepIndex >= tooltip.totalSteps - 1 ? "完了" : "次へ",
  );
  const nextHandler =
    tooltip.stepIndex >= tooltip.totalSteps - 1
      ? handlers.onClose
      : handlers.onNextStep;
  if (nextHandler) {
    factory.addEventListener?.(nextBtn, "click", nextHandler);
  }
  factory.appendChild(actions, nextBtn);

  factory.appendChild(footer, actions);
  return footer;
}

function renderTooltip<TNode>(
  tooltip: TooltipRenderItem,
  blocks: readonly MarkdownBlock[],
  root: TNode,
  factory: DomFactoryLike<TNode>,
  handlers: OverlayRenderHandlers,
): void {
  const card = factory.createElement("div");
  factory.addClass(card, "an-tooltip");
  factory.addClass(card, `an-tooltip--${tooltip.step.tone}`);
  factory.setAttribute(
    card,
    "style",
    `left:${Math.round(tooltip.position.left)}px;top:${Math.round(tooltip.position.top)}px;`,
  );

  const header = factory.createElement("div");
  factory.addClass(header, "an-tooltip__header");

  const title = factory.createElement("span");
  factory.addClass(title, "an-tooltip__title");
  factory.setTextContent(title, `${tooltip.step.order}. ${tooltip.step.title}`);
  factory.appendChild(header, title);

  if (tooltip.isStepMode && handlers.onClose) {
    const closeBtn = factory.createElement("button");
    factory.addClass(closeBtn, "an-tooltip__close");
    factory.setAttribute(closeBtn, "type", "button");
    factory.setAttribute(closeBtn, "aria-label", "ガイドを閉じる");
    factory.setTextContent(closeBtn, "×");
    factory.addEventListener?.(closeBtn, "click", handlers.onClose);
    factory.appendChild(header, closeBtn);
  }

  factory.appendChild(card, header);

  const body = factory.createElement("div");
  factory.addClass(body, "an-tooltip__body");
  renderMarkdownBlocksToNodes(blocks, body, factory);
  factory.appendChild(card, body);

  if (tooltip.isStepMode) {
    factory.appendChild(card, buildTooltipFooter(tooltip, factory, handlers));
  }

  factory.appendChild(root, card);
}

/**
 * OverlayRenderModel の内容をオーバーレイルート要素へ描画する
 */
export function renderOverlayModel<TNode>(
  model: OverlayRenderModel,
  tooltipBlocks: readonly MarkdownBlock[],
  root: TNode,
  factory: DomFactoryLike<TNode>,
  handlers: OverlayRenderHandlers = {},
): void {
  renderArrowsSvg(model.arrows, root, factory);
  for (const item of model.highlights) {
    renderHighlight(item, root, factory);
  }
  if (model.tooltip) {
    renderTooltip(model.tooltip, tooltipBlocks, root, factory, handlers);
  }
}

/**
 * 実ブラウザ DOM 向けの DomFactoryLike アダプタを生成する
 */
export function createBrowserDomFactory(
  doc: Document,
): DomFactoryLike<Element | Text> {
  return {
    createElement: (tag) => doc.createElement(tag),
    createElementNS: (ns, tag) => doc.createElementNS(ns, tag),
    createTextNode: (text) => doc.createTextNode(text),
    appendChild: (parent, child) => {
      parent.appendChild(child);
    },
    setAttribute: (el, name, value) => {
      if (el instanceof Element) {
        el.setAttribute(name, value);
      }
    },
    addClass: (el, className) => {
      if (el instanceof Element) {
        el.classList.add(className);
      }
    },
    setTextContent: (el, text) => {
      el.textContent = text;
    },
    addEventListener: (el, event, handler) => {
      el.addEventListener(event, handler);
    },
  };
}
