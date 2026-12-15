import { html, nothing, unsafeCSS, type HTMLTemplateResult } from "lit";
import { customElement, state } from "lit/decorators.js";
import type { ListSetRecord } from "../../db/models/index";
import type {
  ParameterDefinition,
  ParameterType,
} from "../../types/domain/template.type";
import {
  SubscriberElement,
  WithFillCraftController,
  WithLayoutUiController,
} from "../../utils/controller-consumers.mixin";
import {
  addInlineOption,
  bindListSet,
  changeParameterType,
  moveInlineOption,
  removeInlineOption,
  unbindListSet,
} from "../../utils/parameter-editor.utils";
import {
  renderListSetPickerDialog,
  renderParameterConfigCard,
  renderParameterInputField,
  type ParameterConfigCallbacks,
  type ParameterInputCallbacks,
} from "./parameter-pane.templates";
import styles from "./parameter-pane.scss?inline";

/**
 * 第3ペイン：パラメータ入力（作成モード）／パラメータ属性設定（編集モード）
 */
@customElement("parameter-pane")
export class ParameterPane extends WithFillCraftController(
  WithLayoutUiController(SubscriberElement),
) {
  public static override styles = unsafeCSS(styles);

  @state()
  private listSetTargetParam: string | null = null;

  @state()
  private selectedListSetId: number | null = null;

  private readonly inputCallbacks: ParameterInputCallbacks = {
    onChangeValue: (name, value) =>
      this.fillCraftController?.setParamValue(name, value),
    onFocusParam: (name) => this.fillCraftController?.setActiveParamName(name),
    onBlurParam: () => this.fillCraftController?.setActiveParamName(null),
    onResetDateParam: (name, index) => this.handleResetDateParam(name, index),
    onAddDateItem: (name) => this.handleAddDateItem(name),
    onRemoveDateItem: (name, index) => this.handleRemoveDateItem(name, index),
    onChangeDateItemValue: (name, index, value) =>
      this.handleChangeDateItemValue(name, index, value),
  };

  private readonly configCallbacks: ParameterConfigCallbacks = {
    onChangeType: (name, nextType) =>
      void this.handleChangeType(name, nextType),
    onUpdateParam: (name, nextParam) =>
      void this.handleReplaceParam(name, nextParam),
    onAddInlineOption: (name, label) =>
      void this.handleInlineChoiceUpdate(name, (p) =>
        addInlineOption(p, label),
      ),
    onRemoveInlineOption: (name, index) =>
      void this.handleInlineChoiceUpdate(name, (p) =>
        removeInlineOption(p, index),
      ),
    onMoveInlineOption: (name, index, dir) =>
      void this.handleInlineChoiceUpdate(name, (p) =>
        moveInlineOption(p, index, dir),
      ),
    onOpenListSetDialog: (name) => this.handleOpenListSetDialog(name),
    onUnbindListSet: (name) => void this.handleUnbindListSet(name),
  };

  public handleOpenListSetDialog = (paramName: string): void => {
    const param = this.fillCraftController?.selectedTemplate?.parameters.find(
      (p) => p.name === paramName,
    );
    this.listSetTargetParam = paramName;
    this.selectedListSetId =
      param && (param.type === "radio" || param.type === "select")
        ? (param.listSetId ?? null)
        : null;
  };

  public handleCloseListSetDialog = (): void => {
    this.listSetTargetParam = null;
    this.selectedListSetId = null;
  };

  public handleSelectListSet = (listSetId: number | null): void => {
    this.selectedListSetId = listSetId;
  };

  public handleConfirmListSetBind = async (): Promise<void> => {
    const targetParam = this.listSetTargetParam;
    const selectedId = this.selectedListSetId;
    const listSets = this.fillCraftController?.state.listSets ?? [];
    this.handleCloseListSetDialog();
    if (!targetParam || selectedId === null) return;

    const targetListSet = listSets.find((ls) => ls.id === selectedId);
    if (!targetListSet) return;
    await this.handleInlineChoiceUpdate(targetParam, (p) =>
      bindListSet(p, targetListSet),
    );
  };

  public handleUnbindListSet = async (paramName: string): Promise<void> => {
    await this.handleInlineChoiceUpdate(paramName, (p) => unbindListSet(p));
  };

  private async handleChangeType(
    name: string,
    nextType: ParameterType,
  ): Promise<void> {
    const template = this.fillCraftController?.selectedTemplate;
    if (!template) return;
    const nextParams = template.parameters.map((param) =>
      param.name === name ? changeParameterType(param, nextType) : param,
    );
    await this.fillCraftController?.updateTemplateDraft({
      parameters: nextParams,
    });
  }

  private async handleReplaceParam(
    name: string,
    nextParam: ParameterDefinition,
  ): Promise<void> {
    const template = this.fillCraftController?.selectedTemplate;
    if (!template) return;
    const nextParams = template.parameters.map((param) =>
      param.name === name ? nextParam : param,
    );
    await this.fillCraftController?.updateTemplateDraft({
      parameters: nextParams,
    });
  }

  private async handleInlineChoiceUpdate(
    name: string,
    updater: (
      param: Extract<ParameterDefinition, { type: "radio" | "select" }>,
    ) => Extract<ParameterDefinition, { type: "radio" | "select" }>,
  ): Promise<void> {
    const template = this.fillCraftController?.selectedTemplate;
    if (!template) return;
    const nextParams = template.parameters.map((param) => {
      if (param.name !== name) return param;
      if (param.type !== "radio" && param.type !== "select") return param;
      return updater(param);
    });
    await this.fillCraftController?.updateTemplateDraft({
      parameters: nextParams,
    });
  }

  public handleResetParams = (): void => {
    this.fillCraftController?.resetParamValues();
  };

  public handleResetDateParam = (name: string, index?: number): void => {
    if (index === undefined) {
      this.fillCraftController?.resetDateParamToNow(name);
      return;
    }
    this.fillCraftController?.resetDateParamToNow(name, undefined, index);
  };

  public handleAddDateItem = (name: string): void => {
    this.fillCraftController?.addDateListItem(name);
  };

  public handleRemoveDateItem = (name: string, index: number): void => {
    this.fillCraftController?.removeDateListItem(name, index);
  };

  public handleChangeDateItemValue = (
    name: string,
    index: number,
    value: string,
  ): void => {
    this.fillCraftController?.setDateListItemValue(name, index, value);
  };

  /** 指定パラメータ名に対応する入力コントロールへスクロール＆フォーカスする */
  public focusParameter = (paramName: string): void => {
    const candidates =
      this.renderRoot?.querySelectorAll<HTMLElement>("[data-param-name]") ?? [];
    const target = Array.from(candidates).find(
      (el) => el.getAttribute("data-param-name") === paramName,
    );
    if (!target) return;

    target.scrollIntoView?.({ block: "nearest", behavior: "smooth" });
    if (target.tagName.toLowerCase() === "datepicker-input") {
      const innerInput =
        target.shadowRoot?.querySelector<HTMLElement>("#input-date");
      if (innerInput) {
        innerInput.focus();
        return;
      }
    }
    target.focus();
  };

  private renderHeader(
    mode: "create" | "edit",
    hasTemplate: boolean,
    hasParams: boolean,
  ): HTMLTemplateResult {
    const title = mode === "edit" ? "パラメータ属性設定" : "パラメータ入力";
    return html`
      <header class="parameter-pane__header">
        <span class="parameter-pane__title">${title}</span>
        ${
          mode === "create" && hasTemplate
            ? html`
                <wa-button
                  id="btn-reset-params"
                  variant="neutral"
                  size="s"
                  appearance="plain"
                  aria-label="パラメータ入力値をリセット"
                  ?disabled=${!hasParams}
                  @click=${this.handleResetParams}
                >
                  <wa-icon
                    class="parameter-pane__header-icon"
                    name="clock-rotate-left-solid-full"
                  ></wa-icon>
                </wa-button>
                <wa-tooltip for="btn-reset-params" trigger="hover">
                  パラメータ入力値をリセット
                </wa-tooltip>
              `
            : nothing
        }
      </header>
    `;
  }

  private renderBody(
    mode: "create" | "edit",
    params: readonly ParameterDefinition[],
    listSets: readonly ListSetRecord[],
    paramValues: Readonly<Record<string, string>>,
    activeParamName: string | null,
  ): HTMLTemplateResult {
    if (params.length === 0) {
      return html`<div class="parameter-pane__empty">
        {{パラメータ}} が定義されていません
      </div>`;
    }
    return html`
      ${params.map((param) =>
        mode === "edit"
          ? renderParameterConfigCard(param, listSets, this.configCallbacks)
          : renderParameterInputField(
              param,
              paramValues[param.name] ?? "",
              listSets,
              this.inputCallbacks,
              activeParamName === param.name,
            ),
      )}
    `;
  }

  public override render(): HTMLTemplateResult {
    const mode = this.layoutUiController?.state.templateMode ?? "create";
    const template = this.fillCraftController?.selectedTemplate;
    const listSets = this.fillCraftController?.state.listSets ?? [];
    const paramValues = this.fillCraftController?.state.paramValues ?? {};
    const activeParamName =
      this.fillCraftController?.state.activeParamName ?? null;

    if (!template) {
      return html`
        <div class="parameter-pane">
          ${this.renderHeader(mode, false, false)}
          <div class="parameter-pane__empty">
            定型文を選択または新規作成してください
          </div>
        </div>
      `;
    }

    const params = template.parameters;
    return html`
      <div class="parameter-pane">
        ${this.renderHeader(mode, true, params.length > 0)}
        <div class="parameter-pane__body">
          ${this.renderBody(mode, params, listSets, paramValues, activeParamName)}
        </div>
      </div>
      ${renderListSetPickerDialog({
        targetParamName: this.listSetTargetParam,
        listSets,
        selectedId: this.selectedListSetId,
        onSelect: this.handleSelectListSet,
        onClose: this.handleCloseListSetDialog,
        onConfirm: () => void this.handleConfirmListSetBind(),
      })}
    `;
  }
}
