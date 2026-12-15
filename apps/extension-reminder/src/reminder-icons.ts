/**
 * Reminder 固有のローカル SVG アイコン定義（完全オフライン動作保証）
 */
const REMINDER_EXTRA_ICONS: Record<string, string> = {
  "bell-solid-full":
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><path d="M224 0c-17.7 0-32 14.3-32 32l0 19.2C119 66 64 130.6 64 208l0 18.8c0 47-17.3 92.4-48.5 127.6l-7.4 8.3c-8.4 9.4-10.4 22.9-5.3 34.4S19.4 416 32 416l384 0c12.6 0 24-7.4 29.2-18.9s3.1-25-5.3-34.4l-7.4-8.3C401.3 319.2 384 273.9 384 226.8l0-18.8c0-77.4-55-142-128-156.8L256 32c0-17.7-14.3-32-32-32zm45.3 493.3c12-12 18.7-28.3 18.7-45.3l-64 0-64 0c0 17 6.7 33.3 18.7 45.3s28.3 18.7 45.3 18.7s33.3-6.7 45.3-18.7z"/></svg>',
  "floppy-disk-solid-full":
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><path d="M64 32C28.7 32 0 60.7 0 96V416c0 35.3 28.7 64 64 64H384c35.3 0 64-28.7 64-64V173.3c0-17-6.7-33.3-18.7-45.3L352 50.7C340 38.7 323.7 32 306.7 32H64zm0 96c0-17.7 14.3-32 32-32H288c17.7 0 32 14.3 32 32v64c0 17.7-14.3 32-32 32H96c-17.7 0-32-14.3-32-32V128zM224 416c-35.3 0-64-28.7-64-64s28.7-64 64-64s64 28.7 64 64s-28.7 64-64 64z"/></svg>',
  "rotate-left-solid-full":
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M48.5 224H40c-13.3 0-24-10.7-24-24V72c0-9.7 5.8-18.5 14.8-22.2s19.3-1.7 26.2 5.2L98.6 96.6c87.6-86.5 228.7-86.2 315.8 1c87.5 87.5 87.5 229.3 0 316.8s-229.3 87.5-316.8 0c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0c62.5 62.5 163.8 62.5 226.3 0s62.5-163.8 0-226.3c-62.2-62.2-162.7-62.5-225.3-1L185 183c6.9 6.9 8.9 17.2 5.2 26.2s-12.5 14.8-22.2 14.8H48.5z"/></svg>',
};

/**
 * 640x640 余白による縮小を防ぐため、Reminder 内で実パス領域へ最適化する viewBox 定義
 */
const ICON_VIEWBOX_OVERRIDES: Readonly<Record<string, string>> = {
  "calendar-check-solid-full": "96 64 448 480",
  "calendar-solid-full": "96 64 448 480",
  "circle-check-solid-full": "64 64 512 512",
  "pen-to-square-solid-full": "64 63 513 513",
};

function overrideSvgViewBox(svg: string, viewBox: string): string {
  return svg.replace(/viewBox="[^"]*"/, `viewBox="${viewBox}"`);
}

/**
 * Reminder アプリで利用する統合済み SVG アイコンマップを生成する
 */
export function buildReminderIcons(
  baseIcons: Readonly<Record<string, string>>,
): Record<string, string> {
  const merged: Record<string, string> = {
    ...baseIcons,
    ...REMINDER_EXTRA_ICONS,
  };

  for (const [name, viewBox] of Object.entries(ICON_VIEWBOX_OVERRIDES)) {
    const baseSvg = merged[name];
    if (baseSvg) {
      merged[name] = overrideSvgViewBox(baseSvg, viewBox);
    }
  }

  return merged;
}
