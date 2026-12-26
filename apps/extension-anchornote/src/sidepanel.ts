import "./bootstrap-webawesome";
import {
  connectExtensionSidePanelPort,
  installResizeObserverErrorGuard,
} from "@shared/utils";
import { SIDEPANEL_PORT_NAME } from "./background";
import "./components/anchornote-sidepanel-app";

const disconnectSidePanelPort =
  connectExtensionSidePanelPort(SIDEPANEL_PORT_NAME);
const removeResizeObserverGuard = installResizeObserverErrorGuard();

if (typeof window !== "undefined") {
  window.addEventListener("pagehide", () => {
    disconnectSidePanelPort();
    removeResizeObserverGuard();
  });
}
