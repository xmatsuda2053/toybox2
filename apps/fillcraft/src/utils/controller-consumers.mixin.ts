import { LitElement } from "lit";
import { property } from "lit/decorators.js";
import { consume } from "@lit/context";
import {
  fillCraftContext,
  layoutUiContext,
  themeContext,
} from "../contexts/index";
import { ControllerSubscriber } from "../controllers/base-reactive.controller";
import type { FillCraftController } from "../controllers/fillcraft.controller";
import type { LayoutUIController } from "../controllers/layout-ui.controller";
import type { ThemeController } from "../controllers/theme.controller";

/**
 * Mixin 適用対象のコンストラクタ型定義。
 * TypeScript の Mixin 制約（TS2545）に準拠するため rest 引数に any[] を使用する。
 */
export type LitElementConstructor<T = SubscriberElement> = new (
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ...args: any[]
) => T;

/**
 * ControllerSubscriber を内包し、コントローラー購読ライフサイクルを一元管理する基底 LitElement クラス
 */
export class SubscriberElement extends LitElement {
  public readonly subscriber = new ControllerSubscriber(this);
}

/**
 * FillCraftController を Lit Context 経由で受信・購読する Mixin
 */
export function WithFillCraftController<T extends LitElementConstructor>(
  Base: T,
) {
  class FillCraftConsumerClass extends Base {
    private _fillCraftController?: FillCraftController;

    public get fillCraftController(): FillCraftController | undefined {
      return this._fillCraftController;
    }

    @consume({ context: fillCraftContext, subscribe: true })
    @property({ attribute: false })
    public set fillCraftController(
      controller: FillCraftController | undefined,
    ) {
      this._fillCraftController = this.subscriber.bind(
        "fillCraft",
        this._fillCraftController,
        controller,
      );
    }
  }
  return FillCraftConsumerClass;
}

/**
 * LayoutUIController を Lit Context 経由で受信・購読する Mixin
 */
export function WithLayoutUiController<T extends LitElementConstructor>(
  Base: T,
) {
  class LayoutUiConsumerClass extends Base {
    private _layoutUiController?: LayoutUIController;

    public get layoutUiController(): LayoutUIController | undefined {
      return this._layoutUiController;
    }

    @consume({ context: layoutUiContext, subscribe: true })
    @property({ attribute: false })
    public set layoutUiController(controller: LayoutUIController | undefined) {
      this._layoutUiController = this.subscriber.bind(
        "layoutUi",
        this._layoutUiController,
        controller,
      );
    }
  }
  return LayoutUiConsumerClass;
}

/**
 * ThemeController を Lit Context 経由で受信・購読する Mixin
 */
export function WithThemeController<T extends LitElementConstructor>(Base: T) {
  class ThemeConsumerClass extends Base {
    private _themeController?: ThemeController;

    public get themeController(): ThemeController | undefined {
      return this._themeController;
    }

    @consume({ context: themeContext, subscribe: true })
    @property({ attribute: false })
    public set themeController(controller: ThemeController | undefined) {
      this._themeController = this.subscriber.bind(
        "theme",
        this._themeController,
        controller,
      );
    }
  }
  return ThemeConsumerClass;
}
