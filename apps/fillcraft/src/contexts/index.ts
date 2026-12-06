import { createContext } from "@lit/context";
import type { ThemeController } from "../controllers/theme.controller";
import type { LayoutUIController } from "../controllers/layout-ui.controller";
import type { FillCraftController } from "../controllers/fillcraft.controller";

export const themeContext = createContext<ThemeController>("fillcraft-theme");
export const layoutUiContext = createContext<LayoutUIController>(
  "fillcraft-layout-ui",
);
export const fillCraftContext =
  createContext<FillCraftController>("fillcraft-data");
