import "./bootstrap-webawesome";
import { installResizeObserverErrorGuard } from "@shared/utils";
import "./reminder-app";

const removeResizeObserverGuard = installResizeObserverErrorGuard();
if (typeof window !== "undefined") {
  window.addEventListener("pagehide", () => {
    removeResizeObserverGuard();
  });
}
