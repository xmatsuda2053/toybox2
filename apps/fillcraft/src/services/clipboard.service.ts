export interface ClipboardWriter {
  writeText(text: string): Promise<void>;
}

function getDefaultClipboard(): ClipboardWriter | null {
  if (
    typeof navigator !== "undefined" &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === "function"
  ) {
    return navigator.clipboard;
  }
  return null;
}

/**
 * 指定テキストをクリップボードへコピーする
 */
export async function copyTextToClipboard(
  text: string,
  writer: ClipboardWriter | null = getDefaultClipboard(),
): Promise<boolean> {
  if (!writer) return false;
  try {
    await writer.writeText(text);
    return true;
  } catch {
    return false;
  }
}
