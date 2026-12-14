import "@awesome.me/webawesome/dist/components/badge/badge.js";
import "@awesome.me/webawesome/dist/components/button/button.js";
import "@awesome.me/webawesome/dist/components/callout/callout.js";
import "@awesome.me/webawesome/dist/components/icon/icon.js";
import "@awesome.me/webawesome/dist/components/switch/switch.js";
import "@awesome.me/webawesome/dist/components/tag/tag.js";
import "@awesome.me/webawesome/dist/components/textarea/textarea.js";
import "@awesome.me/webawesome/dist/components/tooltip/tooltip.js";
import "@shared/components/search-input";
import { registerIconLibrary } from "@awesome.me/webawesome/dist/webawesome.js";
import {
  createIconResolver,
  DEFAULT_ICON_LIBRARY_NAME,
  icons,
} from "@shared/icons";
import { buildReminderIcons } from "./reminder-icons";

const MERGED_ICONS = buildReminderIcons(icons);

/**
 * Web Awesome コンポーネント群およびローカル SVG アイコン基盤の初期化登録
 */
export function registerWebAwesome(): void {
  const resolver = createIconResolver(MERGED_ICONS);
  const mutator = (svg: SVGElement): void => {
    svg.setAttribute("fill", "currentColor");
  };

  registerIconLibrary(DEFAULT_ICON_LIBRARY_NAME, { resolver, mutator });
  registerIconLibrary("default", { resolver, mutator });
}
