export interface RectLike {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

export interface ViewportLike {
  readonly width: number;
  readonly height: number;
}

export type PopoverPlacement = "bottom" | "top" | "right" | "left";

export interface ArrowCurve {
  readonly startX: number;
  readonly startY: number;
  readonly endX: number;
  readonly endY: number;
  readonly controlX: number;
  readonly controlY: number;
  readonly svgPath: string;
}

export interface PopoverPosition {
  readonly left: number;
  readonly top: number;
  readonly placement: PopoverPlacement;
}

function getCenter(rect: RectLike): { x: number; y: number } {
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
  };
}

function getEdgeAnchors(
  from: RectLike,
  to: RectLike,
): { startX: number; startY: number; endX: number; endY: number } {
  const c1 = getCenter(from);
  const c2 = getCenter(to);
  const dx = c2.x - c1.x;
  const dy = c2.y - c1.y;

  if (Math.abs(dx) >= Math.abs(dy)) {
    const startX = dx >= 0 ? from.left + from.width : from.left;
    const endX = dx >= 0 ? to.left : to.left + to.width;
    return { startX, startY: c1.y, endX, endY: c2.y };
  }

  const startY = dy >= 0 ? from.top + from.height : from.top;
  const endY = dy >= 0 ? to.top : to.top + to.height;
  return { startX: c1.x, startY, endX: c2.x, endY };
}

/**
 * 2要素の矩形から連結用の SVG 二次ベジェ曲線パスを計算する
 */
export function computeArrowCurve(from: RectLike, to: RectLike): ArrowCurve {
  const { startX, startY, endX, endY } = getEdgeAnchors(from, to);
  const midX = (startX + endX) / 2;
  const midY = (startY + endY) / 2;
  const dx = endX - startX;
  const dy = endY - startY;
  const dist = Math.hypot(dx, dy) || 1;
  const bend = Math.min(36, dist * 0.18);
  const controlX = Math.round(midX - (dy / dist) * bend);
  const controlY = Math.round(midY + (dx / dist) * bend);

  return {
    startX: Math.round(startX),
    startY: Math.round(startY),
    endX: Math.round(endX),
    endY: Math.round(endY),
    controlX,
    controlY,
    svgPath: `M ${Math.round(startX)} ${Math.round(startY)} Q ${controlX} ${controlY} ${Math.round(endX)} ${Math.round(endY)}`,
  };
}

function clamp(value: number, min: number, max: number): number {
  if (max < min) {
    return min;
  }
  return Math.min(Math.max(value, min), max);
}

function resolveCandidatePosition(
  placement: PopoverPlacement,
  anchor: RectLike,
  size: { width: number; height: number },
  gap: number,
): { left: number; top: number } {
  const centerX = anchor.left + anchor.width / 2 - size.width / 2;
  const centerY = anchor.top + anchor.height / 2 - size.height / 2;

  switch (placement) {
    case "bottom":
      return { left: centerX, top: anchor.top + anchor.height + gap };
    case "top":
      return { left: centerX, top: anchor.top - size.height - gap };
    case "right":
      return { left: anchor.left + anchor.width + gap, top: centerY };
    case "left":
      return { left: anchor.left - size.width - gap, top: centerY };
  }
}

function fitsVertically(
  placement: PopoverPlacement,
  top: number,
  height: number,
  viewportHeight: number,
  margin: number,
): boolean {
  if (placement === "bottom") {
    return top + height <= viewportHeight - margin;
  }
  if (placement === "top") {
    return top >= margin;
  }
  return true;
}

function fitsHorizontally(
  placement: PopoverPlacement,
  left: number,
  width: number,
  viewportWidth: number,
  margin: number,
): boolean {
  if (placement === "right") {
    return left + width <= viewportWidth - margin;
  }
  if (placement === "left") {
    return left >= margin;
  }
  return true;
}

function tryPlacement(
  placement: PopoverPlacement,
  anchor: RectLike,
  size: { width: number; height: number },
  viewport: ViewportLike,
  gap: number,
  margin: number,
): PopoverPosition | null {
  const raw = resolveCandidatePosition(placement, anchor, size, gap);
  const fitsV = fitsVertically(
    placement,
    raw.top,
    size.height,
    viewport.height,
    margin,
  );
  const fitsH = fitsHorizontally(
    placement,
    raw.left,
    size.width,
    viewport.width,
    margin,
  );
  if (!fitsV || !fitsH) {
    return null;
  }
  return {
    placement,
    left: clamp(raw.left, margin, viewport.width - size.width - margin),
    top: clamp(raw.top, margin, viewport.height - size.height - margin),
  };
}

/**
 * ビューポート境界を考慮し、最適な配置方向（bottom / top / right / left）と座標を決定する
 */
export function computePopoverPosition(
  anchor: RectLike,
  popoverSize: { width: number; height: number },
  viewport: ViewportLike,
  gap = 10,
): PopoverPosition {
  const margin = 8;
  const order: readonly PopoverPlacement[] = ["bottom", "top", "right", "left"];

  for (const placement of order) {
    const candidate = tryPlacement(
      placement,
      anchor,
      popoverSize,
      viewport,
      gap,
      margin,
    );
    if (candidate) {
      return candidate;
    }
  }

  const fallback = resolveCandidatePosition("bottom", anchor, popoverSize, gap);
  return {
    placement: "bottom",
    left: clamp(
      fallback.left,
      margin,
      viewport.width - popoverSize.width - margin,
    ),
    top: clamp(
      fallback.top,
      margin,
      viewport.height - popoverSize.height - margin,
    ),
  };
}
