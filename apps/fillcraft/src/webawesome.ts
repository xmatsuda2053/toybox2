/**
 * Web Awesome コンポーネント登録基盤
 */

import "@awesome.me/webawesome/dist/components/badge/badge.js";
import "@awesome.me/webawesome/dist/components/button/button.js";
import "@awesome.me/webawesome/dist/components/button-group/button-group.js";
import "@awesome.me/webawesome/dist/components/callout/callout.js";
import "@awesome.me/webawesome/dist/components/checkbox/checkbox.js";
import "@awesome.me/webawesome/dist/components/dialog/dialog.js";
import "@awesome.me/webawesome/dist/components/divider/divider.js";
import "@awesome.me/webawesome/dist/components/drawer/drawer.js";
import "@awesome.me/webawesome/dist/components/dropdown/dropdown.js";
import "@awesome.me/webawesome/dist/components/dropdown-item/dropdown-item.js";
import "@awesome.me/webawesome/dist/components/icon/icon.js";
import "@awesome.me/webawesome/dist/components/input/input.js";
import "@awesome.me/webawesome/dist/components/option/option.js";
import "@awesome.me/webawesome/dist/components/popover/popover.js";
import "@awesome.me/webawesome/dist/components/radio/radio.js";
import "@awesome.me/webawesome/dist/components/radio-group/radio-group.js";
import "@awesome.me/webawesome/dist/components/select/select.js";
import "@awesome.me/webawesome/dist/components/spinner/spinner.js";
import "@awesome.me/webawesome/dist/components/switch/switch.js";
import "@awesome.me/webawesome/dist/components/tab/tab.js";
import "@awesome.me/webawesome/dist/components/tab-group/tab-group.js";
import "@awesome.me/webawesome/dist/components/tab-panel/tab-panel.js";
import "@awesome.me/webawesome/dist/components/tag/tag.js";
import "@awesome.me/webawesome/dist/components/textarea/textarea.js";
import "@awesome.me/webawesome/dist/components/toast/toast.js";
import "@awesome.me/webawesome/dist/components/tooltip/tooltip.js";
import "@shared/components";

export const WEB_AWESOME_COMPONENTS = [
  "badge",
  "button",
  "button-group",
  "callout",
  "checkbox",
  "dialog",
  "divider",
  "drawer",
  "dropdown",
  "dropdown-item",
  "icon",
  "input",
  "option",
  "popover",
  "radio",
  "radio-group",
  "select",
  "spinner",
  "switch",
  "tab",
  "tab-group",
  "tab-panel",
  "tag",
  "textarea",
  "toast",
  "tooltip",
] as const;

export type WebAwesomeComponentName = (typeof WEB_AWESOME_COMPONENTS)[number];

export const WEB_AWESOME_TAG_NAMES: readonly string[] = Object.freeze(
  WEB_AWESOME_COMPONENTS.map((name) => `wa-${name}`),
);

export function getWebAwesomeTagName(name: string): string {
  return `wa-${name}`;
}

export function isRegisteredWebAwesomeComponent(name: string): boolean {
  return (WEB_AWESOME_COMPONENTS as readonly string[]).includes(name);
}

export function registerWebAwesome(): void {
  // 副作用インポートにより customElements へ登録完了
}
