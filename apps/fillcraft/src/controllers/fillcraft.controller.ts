import type { ReactiveControllerHost } from "lit";
import { db } from "../db/schema/database.schema";
import { TagRepository } from "../repositories/tag.repository";
import { ListSetRepository } from "../repositories/list-set.repository";
import { TemplateRepository } from "../repositories/template.repository";
import { TemplateQuery } from "../db/queries/template.query";
import type { TemplateRecord } from "../db/models/index";
import type { ParameterDefinition } from "../types/domain/template.type";
import type { FillCraftState } from "../types/view/ui.types";
import { syncParametersWithContent } from "../utils/template-parser.utils";
import {
  buildTemplateOutputSegments,
  countOutputMetrics,
  getInitialParameterValues,
  renderOutputPlainText,
} from "../utils/template-render.utils";
import { BaseReactiveController } from "./base-reactive.controller";

export interface FillCraftControllerDeps {
  tagRepo?: TagRepository;
  listSetRepo?: ListSetRepository;
  templateRepo?: TemplateRepository;
  templateQuery?: TemplateQuery;
}

const INITIAL_FILLCRAFT_STATE: FillCraftState = {
  templates: [],
  filteredTemplates: [],
  tags: [],
  listSets: [],
  selectedTemplateId: null,
  selectedTagIds: [],
  uncategorizedOnly: false,
  searchKeyword: "",
  paramValues: {},
  activeParamName: null,
  outputSegments: [],
  outputPlainText: "",
  outputMetrics: { charCount: 0, lineCount: 0 },
};

function hasParameterDefaultChanged(
  prev: ParameterDefinition | undefined,
  next: ParameterDefinition,
): boolean {
  if (!prev || prev.type !== next.type) return true;
  if (
    (next.type === "date" || next.type === "datetime") &&
    (prev.type === "date" || prev.type === "datetime")
  ) {
    return prev.dateDefaultMode !== next.dateDefaultMode;
  }
  if (
    (next.type === "text" || next.type === "radio" || next.type === "select") &&
    (prev.type === "text" || prev.type === "radio" || prev.type === "select")
  ) {
    return prev.defaultValue !== next.defaultValue;
  }
  return false;
}

/**
 * テンプレート・タグ・リストセットおよびパラメータ入力・出力計算を管理する Reactive Controller
 */
export class FillCraftController extends BaseReactiveController<FillCraftState> {
  private readonly tagRepo: TagRepository;
  private readonly listSetRepo: ListSetRepository;
  private readonly templateRepo: TemplateRepository;
  private readonly templateQuery: TemplateQuery;
  private _state: FillCraftState = { ...INITIAL_FILLCRAFT_STATE };

  constructor(
    host: ReactiveControllerHost,
    deps: FillCraftControllerDeps = {},
  ) {
    super(host);
    this.tagRepo = deps.tagRepo ?? new TagRepository(db);
    this.listSetRepo = deps.listSetRepo ?? new ListSetRepository(db);
    this.templateRepo = deps.templateRepo ?? new TemplateRepository(db);
    this.templateQuery = deps.templateQuery ?? new TemplateQuery(db);
  }

  public get state(): Readonly<FillCraftState> {
    return this._state;
  }

  /** 現在選択中のテンプレートレコードを取得する */
  public get selectedTemplate(): TemplateRecord | undefined {
    if (this._state.selectedTemplateId === null) return undefined;
    return this._state.templates.find(
      (t) => t.id === this._state.selectedTemplateId,
    );
  }

  /** 全データ（タグ・リストセット・テンプレート）を読み込み、表示一覧と出力を再計算する */
  public async loadAll(): Promise<void> {
    const [tags, listSets, templates, filteredTemplates] = await Promise.all([
      this.tagRepo.getAll(),
      this.listSetRepo.getAll(),
      this.templateRepo.getAll(),
      this.queryFilteredTemplates(),
    ]);

    const nextSelectedId = this.resolveSelectedTemplateId(
      filteredTemplates,
      this._state.selectedTemplateId,
    );
    const selectionChanged = nextSelectedId !== this._state.selectedTemplateId;
    const selected = templates.find((t) => t.id === nextSelectedId);
    const paramValues =
      selectionChanged && selected
        ? getInitialParameterValues(selected.parameters)
        : selectionChanged
          ? {}
          : this._state.paramValues;

    this._state = {
      ...this._state,
      tags,
      listSets,
      templates,
      filteredTemplates,
      selectedTemplateId: nextSelectedId,
      paramValues,
      activeParamName: selectionChanged ? null : this._state.activeParamName,
    };
    this.recomputeOutput();
    this.notify(this._state);
  }

  /** 指定 ID のテンプレートを選択し、入力値を初期化する */
  public selectTemplate(templateId: number | null): void {
    const selected =
      templateId === null
        ? undefined
        : this._state.templates.find((t) => t.id === templateId);
    const paramValues = selected
      ? getInitialParameterValues(selected.parameters)
      : {};

    this._state = {
      ...this._state,
      selectedTemplateId: selected?.id ?? null,
      paramValues,
      activeParamName: null,
    };
    this.recomputeOutput();
    this.notify(this._state);
  }

  /** パラメータの入力値を更新し、出力プレビューを再計算する */
  public setParamValue(name: string, value: string): void {
    this._state = {
      ...this._state,
      paramValues: { ...this._state.paramValues, [name]: value },
    };
    this.recomputeOutput();
    this.notify(this._state);
  }

  /** フォーカス／編集中パラメータ名を設定し、出力ハイライトを更新する */
  public setActiveParamName(name: string | null): void {
    if (this._state.activeParamName === name) return;
    this._state = { ...this._state, activeParamName: name };
    this.recomputeOutput();
    this.notify(this._state);
  }

  /** 選択中テンプレートの入力値をパラメータ定義の初期値へリセットする */
  public resetParamValues(): void {
    const selected = this.selectedTemplate;
    this._state = {
      ...this._state,
      paramValues: selected
        ? getInitialParameterValues(selected.parameters)
        : {},
    };
    this.recomputeOutput();
    this.notify(this._state);
  }

  /** タグ絞り込み条件を更新して一覧を再検索する */
  public async setTagFilter(
    tagIds: readonly number[],
    uncategorizedOnly: boolean = false,
  ): Promise<void> {
    this._state = {
      ...this._state,
      selectedTagIds: [...tagIds],
      uncategorizedOnly,
    };
    await this.refreshFilteredTemplates();
  }

  /** キーワード検索条件を更新して一覧を再検索する */
  public async setSearchKeyword(keyword: string): Promise<void> {
    this._state = { ...this._state, searchKeyword: keyword };
    await this.refreshFilteredTemplates();
  }

  /** 新規テンプレートを作成し、選択状態にする */
  public async createTemplate(): Promise<number | undefined> {
    const newId = await this.templateRepo.add({
      title: "無題の定型文",
      content: "",
      tagIds: [],
      parameters: [],
    });
    this._state = {
      ...this._state,
      selectedTagIds: [],
      uncategorizedOnly: false,
      searchKeyword: "",
      selectedTemplateId: newId,
    };
    await this.loadAll();
    return newId;
  }

  /** 指定 ID のテンプレートを削除する */
  public async deleteTemplate(templateId: number): Promise<void> {
    await this.templateRepo.delete(templateId);
    if (this._state.selectedTemplateId === templateId) {
      this._state = { ...this._state, selectedTemplateId: null };
    }
    await this.loadAll();
  }

  /** 現在選択中テンプレートのタイトル・タグ・本文・パラメータ定義を更新保存する */
  public async updateTemplateDraft(patch: {
    title?: string;
    content?: string;
    tagIds?: number[];
    parameters?: ParameterDefinition[];
  }): Promise<void> {
    const current = this.selectedTemplate;
    if (!current || current.id === undefined) return;

    const nextContent = patch.content ?? current.content;
    const baseParams = patch.parameters ?? current.parameters;
    const nextParameters =
      patch.content !== undefined
        ? syncParametersWithContent(nextContent, baseParams)
        : baseParams;

    await this.templateRepo.update(current.id, {
      title: patch.title ?? current.title,
      content: nextContent,
      tagIds: patch.tagIds ?? current.tagIds,
      parameters: nextParameters,
    });

    this._state = {
      ...this._state,
      paramValues: this.mergeParamValues(
        current.parameters,
        nextParameters,
        this._state.paramValues,
      ),
    };
    await this.loadAll();
  }

  private mergeParamValues(
    prevParameters: readonly ParameterDefinition[],
    nextParameters: readonly ParameterDefinition[],
    currentValues: Readonly<Record<string, string>>,
  ): Record<string, string> {
    const prevMap = new Map(prevParameters.map((p) => [p.name, p]));
    const defaults = getInitialParameterValues(nextParameters);
    const merged: Record<string, string> = {};
    for (const param of nextParameters) {
      const prev = prevMap.get(param.name);
      merged[param.name] = hasParameterDefaultChanged(prev, param)
        ? (defaults[param.name] ?? "")
        : (currentValues[param.name] ?? defaults[param.name] ?? "");
    }
    return merged;
  }

  private async refreshFilteredTemplates(): Promise<void> {
    const filteredTemplates = await this.queryFilteredTemplates();
    this._state = { ...this._state, filteredTemplates };
    this.notify(this._state);
  }

  private queryFilteredTemplates(): Promise<TemplateRecord[]> {
    return this.templateQuery.findByFilter({
      tagIds: this._state.selectedTagIds,
      uncategorizedOnly: this._state.uncategorizedOnly,
      keyword: this._state.searchKeyword,
    });
  }

  private resolveSelectedTemplateId(
    filtered: readonly TemplateRecord[],
    currentId: number | null,
  ): number | null {
    if (currentId !== null && filtered.some((t) => t.id === currentId)) {
      return currentId;
    }
    return filtered[0]?.id ?? null;
  }

  private recomputeOutput(): void {
    const selected = this.selectedTemplate;
    if (!selected) {
      this._state = {
        ...this._state,
        outputSegments: [],
        outputPlainText: "",
        outputMetrics: { charCount: 0, lineCount: 0 },
      };
      return;
    }
    const outputSegments = buildTemplateOutputSegments(
      selected.content,
      selected.parameters,
      this._state.paramValues,
      this._state.activeParamName,
    );
    const outputPlainText = renderOutputPlainText(outputSegments);
    const outputMetrics = countOutputMetrics(outputPlainText);
    this._state = {
      ...this._state,
      outputSegments,
      outputPlainText,
      outputMetrics,
    };
  }
}
