import { describe, it, expect } from "vitest";
import {
  buildOverlayRenderModel,
  stepNextIndex,
  stepPrevIndex,
  toggleDisplayMode,
  type ResolvedStepTarget,
} from "./overlay-state";
import type { GuideScenario } from "../models/guide.model";

/**
 * テスト仕様一覧:
 * - hidden モード時は枠線・矢印・ツールチップがすべて空になること
 * - hover モード時は全検出ステップの枠線/バッジを生成し、hoveredStepId が一致するステップのみツールチップを生成すること
 * - overview モード時は showArrowFromPrev が有効な隣接ステップ間に矢印パスを生成すること
 * - step モード時は activeStepIndex のステップのみ強調・ツールチップ表示し、stepNextIndex / stepPrevIndex で範囲内に収まること
 * - toggleDisplayMode が表示状態と hidden を適切に往復切替すること
 */

function createScenario(): GuideScenario {
  return {
    id: "sc-1",
    title: "注文入力ガイド",
    description: "",
    enabled: true,
    urlRule: { type: "prefix", pattern: "https://example.com/" },
    defaultDisplayMode: "hover",
    autoShowOnLoad: true,
    steps: [
      {
        id: "st-1",
        order: 1,
        title: "顧客名入力",
        memoMarkdown: "全角で入力",
        anchor: { primary: "#name", fallbacks: [] },
        tone: "required",
        highlightBorder: true,
        showArrowFromPrev: false,
        attachments: [],
      },
      {
        id: "st-2",
        order: 2,
        title: "保存ボタン",
        memoMarkdown: "最後にクリック",
        anchor: { primary: "#save", fallbacks: [] },
        tone: "info",
        highlightBorder: true,
        showArrowFromPrev: true,
        attachments: [],
      },
    ],
    createdAt: "2026-12-26T00:00:00.000Z",
    updatedAt: "2026-12-26T00:00:00.000Z",
  };
}

function createTargets(): ResolvedStepTarget[] {
  const scenario = createScenario();
  return [
    {
      step: scenario.steps[0]!,
      rect: { left: 40, top: 60, width: 180, height: 36 },
      visible: true,
    },
    {
      step: scenario.steps[1]!,
      rect: { left: 300, top: 180, width: 120, height: 40 },
      visible: true,
    },
  ];
}

describe("オーバーレイ描画状態モデル (overlay-state)", () => {
  const scenario = createScenario();
  const targets = createTargets();
  const viewport = { width: 1280, height: 800 };

  it("hidden モード時はすべての描画要素が空になること", () => {
    const model = buildOverlayRenderModel({
      scenario,
      targets,
      mode: "hidden",
      hoveredStepId: "st-1",
      activeStepIndex: 0,
      viewport,
    });

    expect(model.highlights).toEqual([]);
    expect(model.arrows).toEqual([]);
    expect(model.tooltip).toBeNull();
  });

  it("hover モード時は枠線・バッジを表示し、hoveredStepId 一致時のみツールチップを生成すること", () => {
    const idleModel = buildOverlayRenderModel({
      scenario,
      targets,
      mode: "hover",
      hoveredStepId: null,
      activeStepIndex: 0,
      viewport,
    });
    expect(idleModel.highlights).toHaveLength(2);
    expect(idleModel.arrows).toHaveLength(0);
    expect(idleModel.tooltip).toBeNull();

    const hoveredModel = buildOverlayRenderModel({
      scenario,
      targets,
      mode: "hover",
      hoveredStepId: "st-1",
      activeStepIndex: 0,
      viewport,
    });
    expect(hoveredModel.tooltip?.step.id).toBe("st-1");
  });

  it("overview モード時はステップ間の SVG 矢印を生成すること", () => {
    const model = buildOverlayRenderModel({
      scenario,
      targets,
      mode: "overview",
      hoveredStepId: null,
      activeStepIndex: 0,
      viewport,
    });

    expect(model.highlights).toHaveLength(2);
    expect(model.arrows).toHaveLength(1);
    expect(model.arrows[0]?.fromOrder).toBe(1);
    expect(model.arrows[0]?.toOrder).toBe(2);
    expect(model.arrows[0]?.curve.svgPath.startsWith("M ")).toBe(true);
  });

  it("step モード時は現在ステップのみ強調・ツールチップ表示し、境界内にクランプして前後移動できること", () => {
    const step0 = buildOverlayRenderModel({
      scenario,
      targets,
      mode: "step",
      hoveredStepId: null,
      activeStepIndex: 0,
      viewport,
    });
    expect(step0.highlights).toHaveLength(1);
    expect(step0.highlights[0]?.step.id).toBe("st-1");
    expect(step0.tooltip?.step.id).toBe("st-1");

    const nextIdx = stepNextIndex(0, targets.length);
    expect(nextIdx).toBe(1);
    expect(stepNextIndex(1, targets.length)).toBe(1);
    expect(stepPrevIndex(0)).toBe(0);
    expect(stepPrevIndex(1)).toBe(0);

    const step1 = buildOverlayRenderModel({
      scenario,
      targets,
      mode: "step",
      hoveredStepId: null,
      activeStepIndex: nextIdx,
      viewport,
    });
    expect(step1.highlights[0]?.step.id).toBe("st-2");
    expect(step1.arrows).toHaveLength(1);
  });

  it("toggleDisplayMode が hidden と有効モードを往復切替すること", () => {
    expect(toggleDisplayMode("hover", "overview")).toEqual({
      mode: "hidden",
      lastActiveMode: "hover",
    });
    expect(toggleDisplayMode("hidden", "overview")).toEqual({
      mode: "overview",
      lastActiveMode: "overview",
    });
  });
});
