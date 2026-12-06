import type { ReactiveControllerHost } from "lit";
import { BaseReactiveController } from "./base-reactive.controller";

export type ThemeMode = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

export interface ThemeState {
  theme: ThemeMode;
  resolvedTheme: ResolvedTheme;
}

export interface ThemeControllerOptions {
  storage?: {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
  };
  matchMedia?: (query: string) => {
    matches: boolean;
    addEventListener(
      type: string,
      listener: (e: { matches: boolean }) => void,
    ): void;
    removeEventListener(
      type: string,
      listener: (e: { matches: boolean }) => void,
    ): void;
  };
  targetElement?: {
    classList: {
      add(...tokens: string[]): void;
      remove(...tokens: string[]): void;
    };
    setAttribute(qualifiedName: string, value: string): void;
  };
  storageKey?: string;
}

const DEFAULT_STORAGE_KEY = "fillcraft_theme";

function normalizeThemeMode(raw: string | null): ThemeMode {
  if (raw === "light" || raw === "dark" || raw === "system") {
    return raw;
  }
  return "system";
}

function getDefaultStorage(): ThemeControllerOptions["storage"] {
  if (
    typeof localStorage !== "undefined" &&
    typeof localStorage.getItem === "function" &&
    typeof localStorage.setItem === "function"
  ) {
    return localStorage;
  }
  return undefined;
}

function getDefaultMatchMedia(): ThemeControllerOptions["matchMedia"] {
  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function"
  ) {
    return (query: string) => window.matchMedia(query);
  }
  return undefined;
}

function getDefaultTargetElement(): ThemeControllerOptions["targetElement"] {
  return typeof document !== "undefined" ? document.documentElement : undefined;
}

type DomThemeTarget = NonNullable<ThemeControllerOptions["targetElement"]>;

function isDomThemeTarget(value: unknown): value is DomThemeTarget {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Partial<DomThemeTarget>;
  return (
    typeof candidate.setAttribute === "function" &&
    typeof candidate.classList === "object" &&
    candidate.classList !== null &&
    typeof candidate.classList.add === "function" &&
    typeof candidate.classList.remove === "function"
  );
}

/**
 * アプリケーションテーマ（System / Light / Dark）を管理する Reactive Controller
 */
export class ThemeController extends BaseReactiveController<ThemeState> {
  private readonly storageKey: string;
  private readonly storage?: ThemeControllerOptions["storage"];
  private readonly matchMediaFn?: ThemeControllerOptions["matchMedia"];
  private readonly targetElement?: ThemeControllerOptions["targetElement"];
  private mediaQueryList?: ReturnType<
    NonNullable<ThemeControllerOptions["matchMedia"]>
  >;
  private _state: ThemeState;

  constructor(
    host: ReactiveControllerHost,
    options: ThemeControllerOptions = {},
  ) {
    super(host);
    this.storageKey = options.storageKey ?? DEFAULT_STORAGE_KEY;
    this.storage = options.storage ?? getDefaultStorage();
    this.matchMediaFn = options.matchMedia ?? getDefaultMatchMedia();
    this.targetElement = options.targetElement ?? getDefaultTargetElement();

    const initialTheme = normalizeThemeMode(
      this.storage?.getItem(this.storageKey) ?? null,
    );
    this.mediaQueryList = this.matchMediaFn?.("(prefers-color-scheme: dark)");
    this._state = {
      theme: initialTheme,
      resolvedTheme: this.resolveTheme(initialTheme),
    };

    this.applyThemeToDom(this._state.resolvedTheme);
    this.mediaQueryList?.addEventListener("change", this.handleMediaChange);
  }

  public get state(): Readonly<ThemeState> {
    return this._state;
  }

  public get theme(): ThemeMode {
    return this._state.theme;
  }

  public get resolvedTheme(): ResolvedTheme {
    return this._state.resolvedTheme;
  }

  /** テーマを変更し、永続化と DOM 反映を行う */
  public setTheme(theme: ThemeMode): void {
    const resolvedTheme = this.resolveTheme(theme);
    const unchanged =
      this._state.theme === theme &&
      this._state.resolvedTheme === resolvedTheme;
    if (unchanged) return;

    this.storage?.setItem(this.storageKey, theme);
    this._state = { theme, resolvedTheme };
    this.applyThemeToDom(resolvedTheme);
    this.notify(this._state);
  }

  public override hostDisconnected(): void {
    this.mediaQueryList?.removeEventListener("change", this.handleMediaChange);
  }

  private resolveTheme(theme: ThemeMode): ResolvedTheme {
    if (theme === "light" || theme === "dark") return theme;
    return this.mediaQueryList?.matches ? "dark" : "light";
  }

  private applyThemeToDom(resolvedTheme: ResolvedTheme): void {
    const targets: DomThemeTarget[] = [];
    if (this.targetElement) {
      targets.push(this.targetElement);
    }
    if (isDomThemeTarget(this.host) && this.host !== this.targetElement) {
      targets.push(this.host);
    }

    const addClass = resolvedTheme === "dark" ? "wa-dark" : "wa-light";
    const removeClass = resolvedTheme === "dark" ? "wa-light" : "wa-dark";
    for (const target of targets) {
      target.classList.remove(removeClass);
      target.classList.add(addClass);
      target.setAttribute("data-theme", resolvedTheme);
    }
  }

  private readonly handleMediaChange = (e: { matches: boolean }): void => {
    if (this._state.theme !== "system") return;
    const nextResolved: ResolvedTheme = e.matches ? "dark" : "light";
    if (this._state.resolvedTheme === nextResolved) return;

    this._state = { theme: "system", resolvedTheme: nextResolved };
    this.applyThemeToDom(nextResolved);
    this.notify(this._state);
  };
}
