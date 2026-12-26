import "@awesome.me/webawesome/dist/components/badge/badge.js";
import "@awesome.me/webawesome/dist/components/button/button.js";
import "@awesome.me/webawesome/dist/components/divider/divider.js";
import "@awesome.me/webawesome/dist/components/icon/icon.js";
import "@awesome.me/webawesome/dist/components/input/input.js";
import "@awesome.me/webawesome/dist/components/spinner/spinner.js";
import "@awesome.me/webawesome/dist/components/tag/tag.js";
import "@awesome.me/webawesome/dist/components/textarea/textarea.js";
import "@awesome.me/webawesome/dist/components/tooltip/tooltip.js";
import { registerIcons } from "@shared/icons";

/**
 * AnchorNote の Popup / Side Panel で使用する Web Awesome コンポーネント一覧
 */
export const WEB_AWESOME_COMPONENTS = [
  "badge",
  "button",
  "divider",
  "icon",
  "input",
  "spinner",
  "tag",
  "textarea",
  "tooltip",
] as const;

export type WebAwesomeComponentName = (typeof WEB_AWESOME_COMPONENTS)[number];

/**
 * Web Awesome コンポーネントおよびローカル SVG アイコン基盤を登録する
 */
export function registerWebAwesome(): void {
  registerIcons();
  registerIcons({ libraryName: "default" });
}
