import "./bootstrap-webawesome";
import {
  connectExtensionSidePanelPort,
  installResizeObserverErrorGuard,
} from "@shared/utils";
import { REMINDER_SIDEPANEL_PORT_NAME } from "./models/reminder.model";
import "./reminder-app";

const disconnectSidePanelPort = connectExtensionSidePanelPort(
  REMINDER_SIDEPANEL_PORT_NAME,
);
const removeResizeObserverGuard = installResizeObserverErrorGuard();
if (typeof window !== "undefined") {
  window.addEventListener("pagehide", () => {
    disconnectSidePanelPort();
    removeResizeObserverGuard();
  });
}
