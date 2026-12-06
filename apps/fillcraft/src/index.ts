import "@awesome.me/webawesome/dist/styles/webawesome.css";
import "./styles/tokens.scss";
import { registerWebAwesome } from "./webawesome";
import { registerIcons } from "@shared/icons";
import "./app-root";

registerWebAwesome();
registerIcons();
registerIcons({ libraryName: "default" });

export { db, FillCraftDatabase } from "./db/schema/database.schema";
export { TagRepository } from "./repositories/tag.repository";
export { ListSetRepository } from "./repositories/list-set.repository";
export { TemplateRepository } from "./repositories/template.repository";
export { TemplateQuery } from "./db/queries/template.query";
