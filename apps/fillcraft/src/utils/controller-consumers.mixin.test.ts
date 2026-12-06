import { describe, it, expect, vi } from "vitest";
import type { ReactiveController, ReactiveControllerHost } from "lit";
import { BaseReactiveController } from "../controllers/base-reactive.controller";
import type { FillCraftController } from "../controllers/fillcraft.controller";
import type { LayoutUIController } from "../controllers/layout-ui.controller";
import type { ThemeController } from "../controllers/theme.controller";
import {
  SubscriberElement,
  WithFillCraftController,
  WithLayoutUiController,
  WithThemeController,
} from "./controller-consumers.mixin";

/**
 * テスト仕様一覧:
 * 1. SubscriberElement と WithFillCraftController / WithLayoutUiController / WithThemeController でコンテキストコントローラーを購読・解除できること
 * 2. コントローラー差し替え時に旧コントローラーの購読が解除され、切断時に全購読が解除されること
 */

class DummyController extends BaseReactiveController {
  public emit(): void {
    this.notify();
  }
}

function createHostStub(): ReactiveControllerHost {
  return {
    addController: vi.fn(),
    removeController: vi.fn(),
    requestUpdate: vi.fn(),
    updateComplete: Promise.resolve(true),
  };
}

class TestConsumerElement extends WithFillCraftController(
  WithLayoutUiController(WithThemeController(SubscriberElement)),
) {
  public updateSpy = vi.fn();

  public override requestUpdate(): void {
    this.updateSpy?.();
  }

  public triggerDisconnected(): void {
    (
      this.subscriber as unknown as ReactiveController & {
        hostDisconnected: () => void;
      }
    ).hostDisconnected();
  }
}

describe("Controller Consumers Mixin", () => {
  it("3種類の Mixin を組み合わせ、購読通知・差し替え・切断解除が正しく動作すること", () => {
    const element = new TestConsumerElement();
    const fc1 = new DummyController(createHostStub());
    const fc2 = new DummyController(createHostStub());
    const layout = new DummyController(createHostStub());
    const theme = new DummyController(createHostStub());

    element.fillCraftController = fc1 as unknown as FillCraftController;
    element.layoutUiController = layout as unknown as LayoutUIController;
    element.themeController = theme as unknown as ThemeController;
    element.updateSpy.mockClear();

    fc1.emit();
    layout.emit();
    theme.emit();
    expect(element.updateSpy).toHaveBeenCalledTimes(3);

    element.fillCraftController = fc2 as unknown as FillCraftController;
    element.updateSpy.mockClear();
    fc1.emit();
    expect(element.updateSpy).not.toHaveBeenCalled();

    fc2.emit();
    expect(element.updateSpy).toHaveBeenCalledTimes(1);

    element.updateSpy.mockClear();
    element.triggerDisconnected();
    fc2.emit();
    layout.emit();
    theme.emit();
    expect(element.updateSpy).not.toHaveBeenCalled();
  });
});
