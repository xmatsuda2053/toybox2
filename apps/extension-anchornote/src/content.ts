import {
  ANCHORNOTE_MESSAGE_TYPES,
  isAnchorNoteMessage,
} from "./messaging/messages";

interface ContentRuntimeApiLike {
  onMessage?: {
    addListener: (
      cb: (
        message: unknown,
        sender: unknown,
        sendResponse: (response: unknown) => void,
      ) => boolean | void,
    ) => void;
  };
}

function registerContentMessageBridge(): void {
  const chromeRuntime = (
    globalThis as { chrome?: { runtime?: ContentRuntimeApiLike } }
  ).chrome?.runtime;

  if (!chromeRuntime?.onMessage) {
    return;
  }

  chromeRuntime.onMessage.addListener((message, _sender, sendResponse) => {
    if (!isAnchorNoteMessage(message)) {
      return false;
    }

    if (message.type === ANCHORNOTE_MESSAGE_TYPES.GET_TAB_STATUS) {
      sendResponse({ ok: true, injected: true });
      return false;
    }

    sendResponse({ ok: true });
    return false;
  });
}

registerContentMessageBridge();
