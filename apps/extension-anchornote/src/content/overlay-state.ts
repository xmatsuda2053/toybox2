import type { DisplayMode } from "../messaging/messages";
import type { GuideScenario, GuideStep } from "../models/guide.model";
import {
  computeArrowCurve,
  computePopoverPosition,
  type ArrowCurve,
  type PopoverPosition,
  type RectLike,
  type ViewportLike,
} from "../utils/geometry.utils";

export interface ResolvedStepTarget {
  readonly step: GuideStep;
  readonly rect: RectLike;
  readonly visible: boolean;
}

export interface HighlightRenderItem {
  readonly step: GuideStep;
  readonly rect: RectLike;
  readonly isActive: boolean;
}

export interface ArrowRenderItem {
  readonly fromStepId: string;
  readonly toStepId: string;
  readonly fromOrder: number;
  readonly toOrder: number;
  readonly curve: ArrowCurve;
}

export interface TooltipRenderItem {
  readonly step: GuideStep;
  readonly position: PopoverPosition;
  readonly stepIndex: number;
  readonly totalSteps: number;
  readonly isStepMode: boolean;
}

export interface OverlayRenderModel {
  readonly mode: DisplayMode;
  readonly highlights: readonly HighlightRenderItem[];
  readonly arrows: readonly ArrowRenderItem[];
  readonly tooltip: TooltipRenderItem | null;
}

export interface BuildRenderModelParams {
  readonly scenario: GuideScenario | null;
  readonly targets: readonly ResolvedStepTarget[];
  readonly mode: DisplayMode;
  readonly hoveredStepId: string | null;
  readonly activeStepIndex: number;
  readonly viewport: ViewportLike;
}

const DEFAULT_TOOLTIP_SIZE = { width: 280, height: 150 } as const;

/**
 * 次ステップのインデックスを境界内で進める
 */
export function stepNextIndex(currentIndex: number, total: number): number {
  if (total <= 0) {
    return 0;
  }
  return Math.min(currentIndex + 1, total - 1);
}

/**
 * 前ステップのインデックスを境界内で戻す
 */
export function stepPrevIndex(currentIndex: number): number {
  return Math.max(currentIndex - 1, 0);
}

/**
 * 表示状態と hidden 状態を相互に切り替える
 */
export function toggleDisplayMode(
  currentMode: DisplayMode,
  lastActiveMode: DisplayMode,
): { readonly mode: DisplayMode; readonly lastActiveMode: DisplayMode } {
  if (currentMode === "hidden") {
    const restored = lastActiveMode === "hidden" ? "hover" : lastActiveMode;
    return { mode: restored, lastActiveMode: restored };
  }
  return { mode: "hidden", lastActiveMode: currentMode };
}

function buildStepModeModel(
  targets: readonly ResolvedStepTarget[],
  activeStepIndex: number,
  viewport: ViewportLike,
): OverlayRenderModel {
  if (targets.length === 0) {
    return { mode: "step", highlights: [], arrows: [], tooltip: null };
  }

  const safeIdx = Math.min(Math.max(activeStepIndex, 0), targets.length - 1);
  const current = targets[safeIdx]!;
  const prev = safeIdx > 0 ? targets[safeIdx - 1] : undefined;

  const arrows: ArrowRenderItem[] =
    prev && current.step.showArrowFromPrev
      ? [
          {
            fromStepId: prev.step.id,
            toStepId: current.step.id,
            fromOrder: prev.step.order,
            toOrder: current.step.order,
            curve: computeArrowCurve(prev.rect, current.rect),
          },
        ]
      : [];

  return {
    mode: "step",
    highlights: [{ step: current.step, rect: current.rect, isActive: true }],
    arrows,
    tooltip: {
      step: current.step,
      position: computePopoverPosition(
        current.rect,
        DEFAULT_TOOLTIP_SIZE,
        viewport,
      ),
      stepIndex: safeIdx,
      totalSteps: targets.length,
      isStepMode: true,
    },
  };
}

function buildArrowsForAll(
  targets: readonly ResolvedStepTarget[],
): ArrowRenderItem[] {
  const arrows: ArrowRenderItem[] = [];
  for (let i = 1; i < targets.length; i += 1) {
    const prev = targets[i - 1]!;
    const curr = targets[i]!;
    if (!curr.step.showArrowFromPrev) {
      continue;
    }
    arrows.push({
      fromStepId: prev.step.id,
      toStepId: curr.step.id,
      fromOrder: prev.step.order,
      toOrder: curr.step.order,
      curve: computeArrowCurve(prev.rect, curr.rect),
    });
  }
  return arrows;
}

function resolveHoveredTooltip(
  targets: readonly ResolvedStepTarget[],
  hoveredStepId: string | null,
  viewport: ViewportLike,
): TooltipRenderItem | null {
  if (!hoveredStepId) {
    return null;
  }
  const index = targets.findIndex((t) => t.step.id === hoveredStepId);
  if (index < 0) {
    return null;
  }
  const target = targets[index]!;
  return {
    step: target.step,
    position: computePopoverPosition(
      target.rect,
      DEFAULT_TOOLTIP_SIZE,
      viewport,
    ),
    stepIndex: index,
    totalSteps: targets.length,
    isStepMode: false,
  };
}

/**
 * 現在のガイド状態と要素矩形からオーバーレイ描画モデルを生成する
 */
export function buildOverlayRenderModel(
  params: BuildRenderModelParams,
): OverlayRenderModel {
  const { scenario, targets, mode, hoveredStepId, activeStepIndex, viewport } =
    params;

  if (!scenario || mode === "hidden") {
    return { mode: "hidden", highlights: [], arrows: [], tooltip: null };
  }

  const visibleTargets = [...targets]
    .filter((t) => t.visible)
    .sort((a, b) => a.step.order - b.step.order);

  if (mode === "step") {
    return buildStepModeModel(visibleTargets, activeStepIndex, viewport);
  }

  const highlights: HighlightRenderItem[] = visibleTargets.map((target) => ({
    step: target.step,
    rect: target.rect,
    isActive: target.step.id === hoveredStepId,
  }));

  const arrows = mode === "overview" ? buildArrowsForAll(visibleTargets) : [];
  const tooltip = resolveHoveredTooltip(
    visibleTargets,
    hoveredStepId,
    viewport,
  );

  return { mode, highlights, arrows, tooltip };
}
