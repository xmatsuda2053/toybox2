import {
  ANCHORNOTE_MESSAGE_TYPES,
  isAnchorNoteMessage,
} from "./messaging/messages";
import { loadScenarios, loadSettings } from "./storage/scenario-storage";
import {
  buildSelectorCandidates,
  resolveAnchorElement,
} from "./utils/selector.utils";
import { ContentGuideController } from "./content/content-controller";
import {
  createPickerDomNodeAdapter,
  extractElementSnapshot,
  isPickableTarget,
} from "./content/element-picker";
import {
  ensureOverlayMount,
  paintGuideOverlay,
  paintPickerOverlay,
  type OverlayMountState,
} from "./content/overlay-runtime";

export const PENDING_PICK_STORAGE_KEY = "anchornote_pending_pick";

interface ContentChromeApiLike {
  runtime?: {
    sendMessage?: (msg: unknown) => Promise<unknown> | void;
    onMessage?: {
      addListener: (
        cb: (
          message: unknown,
          sender: unknown,
          sendResponse: (response: unknown) => void,
        ) => boolean | void,
      ) => void;
    };
  };
  storage?: {
    local?: {
      set: (items: Record<string, unknown>) => Promise<void>;
    };
    onChanged?: {
      addListener: (cb: () => void) => void;
    };
  };
}

interface RuntimeMutableState {
  hoveredStepId: string | null;
  hoveredPickElement: Element | null;
  elementToStepId: Map<Element, string>;
  rafScheduled: boolean;
  lastUrl: string;
}

function getChromeApi(): ContentChromeApiLike | undefined {
  return (globalThis as { chrome?: ContentChromeApiLike }).chrome;
}

function findHoveredStepId(
  target: EventTarget | null,
  elementToStepId: ReadonlyMap<Element, string>,
): string | null {
  if (!(target instanceof Element)) {
    return null;
  }
  for (const [el, stepId] of elementToStepId.entries()) {
    if (el === target || el.contains(target)) {
      return stepId;
    }
  }
  return null;
}

function notifyPickerSelected(target: Element): void {
  const snapshot = extractElementSnapshot(createPickerDomNodeAdapter(target));
  const anchor = buildSelectorCandidates(snapshot);
  const chromeApi = getChromeApi();

  void chromeApi?.storage?.local?.set({
    [PENDING_PICK_STORAGE_KEY]: {
      selector: anchor.primary,
      fallbacks: anchor.fallbacks,
      textHint: anchor.textHint,
      url: globalThis.location.href,
      pickedAt: Date.now(),
    },
  });
  void chromeApi?.runtime?.sendMessage?.({
    type: ANCHORNOTE_MESSAGE_TYPES.PICKER_SELECTED,
    selector: anchor.primary,
    fallbacks: [...anchor.fallbacks],
  });
}

function handlePointerMove(
  event: MouseEvent,
  controller: ContentGuideController,
  state: RuntimeMutableState,
  scheduleRender: () => void,
): void {
  if (controller.getTabStatus().pickerActive) {
    const target = event.target instanceof Element ? event.target : null;
    const valid =
      target && isPickableTarget(createPickerDomNodeAdapter(target))
        ? target
        : null;
    if (valid !== state.hoveredPickElement) {
      state.hoveredPickElement = valid;
      scheduleRender();
    }
    return;
  }

  const nextStepId = findHoveredStepId(event.target, state.elementToStepId);
  if (nextStepId !== state.hoveredStepId) {
    state.hoveredStepId = nextStepId;
    scheduleRender();
  }
}

function handlePickerClick(
  event: MouseEvent,
  controller: ContentGuideController,
  state: RuntimeMutableState,
  scheduleRender: () => void,
): void {
  if (!controller.getTabStatus().pickerActive) {
    return;
  }
  const target = event.target instanceof Element ? event.target : null;
  if (!target || !isPickableTarget(createPickerDomNodeAdapter(target))) {
    return;
  }
  event.preventDefault();
  event.stopPropagation();

  controller.finishPicker();
  state.hoveredPickElement = null;
  scheduleRender();
  notifyPickerSelected(target);
}

function handleEscapeKey(
  event: KeyboardEvent,
  controller: ContentGuideController,
  state: RuntimeMutableState,
  scheduleRender: () => void,
): void {
  if (event.key !== "Escape") {
    return;
  }
  if (controller.getTabStatus().pickerActive) {
    controller.finishPicker();
    state.hoveredPickElement = null;
    scheduleRender();
    return;
  }
  if (controller.getTabStatus().displayMode !== "hidden") {
    controller.setDisplayMode("hidden");
    scheduleRender();
  }
}

function attachDomListeners(
  doc: Document,
  controller: ContentGuideController,
  state: RuntimeMutableState,
  scheduleRender: () => void,
): void {
  doc.addEventListener(
    "mousemove",
    (e) => handlePointerMove(e, controller, state, scheduleRender),
    true,
  );
  doc.addEventListener(
    "click",
    (e) => handlePickerClick(e, controller, state, scheduleRender),
    true,
  );
  doc.addEventListener(
    "keydown",
    (e) => handleEscapeKey(e, controller, state, scheduleRender),
    true,
  );
  globalThis.addEventListener("scroll", scheduleRender, {
    capture: true,
    passive: true,
  });
  globalThis.addEventListener("resize", scheduleRender, { passive: true });
}

function attachNavigationAndChromeListeners(
  doc: Document,
  controller: ContentGuideController,
  state: RuntimeMutableState,
  scheduleRender: () => void,
  refreshAndRender: () => Promise<void>,
): void {
  const observer = new MutationObserver(() => {
    if (globalThis.location.href !== state.lastUrl) {
      void refreshAndRender();
      return;
    }
    if (controller.getTabStatus().displayMode !== "hidden") {
      scheduleRender();
    }
  });
  if (doc.body) {
    observer.observe(doc.body, { childList: true, subtree: true });
  }

  globalThis.addEventListener("popstate", () => void refreshAndRender());
  globalThis.addEventListener("hashchange", () => void refreshAndRender());

  const chromeApi = getChromeApi();
  chromeApi?.storage?.onChanged?.addListener(() => {
    void refreshAndRender();
  });
  chromeApi?.runtime?.onMessage?.addListener(
    (message, _sender, sendResponse) => {
      if (!isAnchorNoteMessage(message)) {
        return false;
      }
      const validMessage = message;
      void controller.handleMessage(validMessage).then((status) => {
        scheduleRender();
        sendResponse(status);
      });
      return true;
    },
  );
}

function createRenderScheduler(
  doc: Document,
  mount: OverlayMountState,
  controller: ContentGuideController,
  state: RuntimeMutableState,
): () => void {
  const scheduleRender = (): void => {
    if (state.rafScheduled) {
      return;
    }
    state.rafScheduled = true;
    globalThis.requestAnimationFrame(() => {
      state.rafScheduled = false;
      const status = controller.getTabStatus();
      state.elementToStepId = paintGuideOverlay(
        doc,
        mount,
        controller,
        state.hoveredStepId,
        {
          onPrevStep: () => {
            controller.prevStep();
            scheduleRender();
          },
          onNextStep: () => {
            controller.nextStep(state.elementToStepId.size);
            scheduleRender();
          },
          onClose: () => {
            controller.setDisplayMode("hidden");
            scheduleRender();
          },
        },
      );
      paintPickerOverlay(
        doc,
        mount,
        status.pickerActive,
        state.hoveredPickElement,
        () => {
          controller.finishPicker();
          state.hoveredPickElement = null;
          scheduleRender();
        },
      );
    });
  };
  return scheduleRender;
}

function startContentRuntime(): void {
  const win = globalThis as unknown as Window & {
    __ANCHORNOTE_CONTENT_ACTIVE__?: boolean;
  };
  if (win.__ANCHORNOTE_CONTENT_ACTIVE__) {
    return;
  }
  win.__ANCHORNOTE_CONTENT_ACTIVE__ = true;

  const doc = globalThis.document;
  const mount = ensureOverlayMount(doc);
  const state: RuntimeMutableState = {
    hoveredStepId: null,
    hoveredPickElement: null,
    elementToStepId: new Map<Element, string>(),
    rafScheduled: false,
    lastUrl: globalThis.location.href,
  };

  const controller = new ContentGuideController({
    loadScenarios: () => loadScenarios(),
    loadSettings: () => loadSettings(),
    resolveStepCount: (scenario) => ({
      matchedCount: scenario.steps.filter(
        (step) => resolveAnchorElement(step.anchor, doc).element !== null,
      ).length,
      totalCount: scenario.steps.length,
    }),
  });

  const scheduleRender = createRenderScheduler(doc, mount, controller, state);
  const refreshAndRender = async (): Promise<void> => {
    state.lastUrl = globalThis.location.href;
    await controller.refreshForUrl(state.lastUrl);
    scheduleRender();
  };

  attachDomListeners(doc, controller, state, scheduleRender);
  attachNavigationAndChromeListeners(
    doc,
    controller,
    state,
    scheduleRender,
    refreshAndRender,
  );
  void refreshAndRender();
}

startContentRuntime();
