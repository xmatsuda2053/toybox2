import { html, nothing, type TemplateResult } from "lit";
import type { ToolDefinition } from "../models/huboffice.model";

export interface HomeViewProps {
  tools: readonly ToolDefinition[];
  pinnedToolIds: readonly string[];
  onOpenTool: (toolId: string) => void;
  onTogglePin: (toolId: string) => void;
}

function renderCardPinAction(
  tool: ToolDefinition,
  isPinned: boolean,
  onTogglePin: (toolId: string) => void,
): TemplateResult {
  const pinLabel = isPinned
    ? `${tool.name}のピン留めを解除`
    : `${tool.name}をピン留め`;
  const pinButtonId = `home-pin-btn-${tool.id}`;

  return html`
    <div slot="header-actions" class="home-view__card-actions">
      <wa-button
        id=${pinButtonId}
        size="xs"
        variant=${isPinned ? "brand" : "neutral"}
        appearance=${isPinned ? "filled" : "plain"}
        aria-label=${pinLabel}
        aria-pressed=${String(isPinned)}
        @click=${(e: Event) => {
          e.stopPropagation();
          onTogglePin(tool.id);
        }}
      >
        <wa-icon name="thumbtack-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for=${pinButtonId} trigger="hover">${pinLabel}</wa-tooltip>
    </div>
  `;
}

function renderCardFooterAction(
  tool: ToolDefinition,
  onOpenTool: (toolId: string) => void,
): TemplateResult {
  const openLabel = `${tool.name}を開く`;
  const openButtonId = `home-open-btn-${tool.id}`;

  return html`
    <div slot="footer-actions" class="home-view__card-actions">
      <wa-button
        id=${openButtonId}
        size="xs"
        variant="brand"
        appearance="outlined"
        aria-label=${openLabel}
        @click=${(e: Event) => {
          e.stopPropagation();
          onOpenTool(tool.id);
        }}
      >
        <wa-icon name="angle-right-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for=${openButtonId} trigger="hover">${openLabel}</wa-tooltip>
    </div>
  `;
}

function renderToolCard(
  tool: ToolDefinition,
  isPinned: boolean,
  onOpenTool: (toolId: string) => void,
  onTogglePin: (toolId: string) => void,
): TemplateResult {
  return html`
    <wa-card
      class="home-view__card ${isPinned ? "home-view__card--pinned" : ""}"
      appearance="outlined"
      with-header
      with-footer
      @click=${() => onOpenTool(tool.id)}
    >
      <div slot="header" class="home-view__card-header">
        <span class="home-view__icon-box" aria-hidden="true">
          <wa-icon class="home-view__icon" name=${tool.icon}></wa-icon>
        </span>
        <span class="home-view__tool-name" title=${tool.name}
          >${tool.name}</span
        >
      </div>
      ${renderCardPinAction(tool, isPinned, onTogglePin)}
      <p class="home-view__tool-desc">${tool.description}</p>
      <span slot="footer" class="home-view__footer-status">
        ${isPinned ? "ピン留め中" : ""}
      </span>
      ${renderCardFooterAction(tool, onOpenTool)}
    </wa-card>
  `;
}

function renderToolSection(
  heading: string,
  tools: readonly ToolDefinition[],
  pinnedSet: ReadonlySet<string>,
  props: HomeViewProps,
): TemplateResult | typeof nothing {
  if (tools.length === 0) {
    return nothing;
  }

  return html`
    <section class="home-view__section">
      <h2 class="home-view__section-heading">${heading}</h2>
      <div class="home-view__list">
        ${tools.map((tool) =>
          renderToolCard(
            tool,
            pinnedSet.has(tool.id),
            props.onOpenTool,
            props.onTogglePin,
          ),
        )}
      </div>
    </section>
  `;
}

/**
 * ホーム画面（ピン留め一覧・全ツール一覧）をレンダリングする
 */
export function renderHomeView(props: HomeViewProps): TemplateResult {
  const pinnedSet = new Set(props.pinnedToolIds);
  const pinnedTools = props.tools.filter((t) => pinnedSet.has(t.id));
  const otherTools = props.tools.filter((t) => !pinnedSet.has(t.id));

  return html`
    <div class="home-view">
      ${
        props.tools.length === 0
          ? html`<p class="home-view__empty">
              条件に一致するツールがありません。
            </p>`
          : html`
              ${renderToolSection("ピン留め", pinnedTools, pinnedSet, props)}
              ${renderToolSection(
                pinnedTools.length > 0 ? "その他のツール" : "ツール一覧",
                otherTools,
                pinnedSet,
                props,
              )}
            `
      }
    </div>
  `;
}
