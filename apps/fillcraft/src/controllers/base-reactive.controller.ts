import type { ReactiveController, ReactiveControllerHost } from "lit";

/** 購読可能なコントローラーの最小インターフェース */
export interface SubscribableController {
  subscribe(listener: () => void): () => void;
}

/**
 * リスナー購読管理（Observer パターン）とホスト更新通知を一元化する基底リアクティブコントローラー
 */
export class BaseReactiveController<
  TNotification = void,
> implements ReactiveController {
  protected readonly listeners = new Set<(data?: TNotification) => void>();

  constructor(protected readonly host: ReactiveControllerHost) {
    this.host.addController(this);
  }

  public hostConnected?(): void {}

  public hostDisconnected?(): void {}

  /** 状態変更リスナーを登録し、解除関数を返す */
  public subscribe = (
    listener: (data?: TNotification) => void,
  ): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  /** ホストと全購読リスナーへ状態変更を通知する */
  protected notify(data?: TNotification): void {
    this.host.requestUpdate();
    this.listeners.forEach((listener) => listener(data));
  }
}

/**
 * コンポーネント内の複数コントローラー購読と切断時クリーンアップを統一管理するヘルパー
 */
export class ControllerSubscriber implements ReactiveController {
  private readonly unsubs = new Map<string, () => void>();

  constructor(private readonly host: ReactiveControllerHost) {
    this.host.addController(this);
  }

  /** 指定キーのコントローラー購読を差し替える */
  public subscribe<T extends SubscribableController>(
    key: string,
    controller: T | undefined,
    onUpdate?: () => void,
  ): void {
    this.unsubscribe(key);
    if (!controller || typeof controller.subscribe !== "function") {
      return;
    }
    const unsub = controller.subscribe(() => {
      if (onUpdate) {
        onUpdate();
      } else {
        this.host.requestUpdate();
      }
    });
    this.unsubs.set(key, unsub);
  }

  /** セッターでの変更検知・再購読・再描画をまとめる */
  public bind<T extends SubscribableController>(
    key: string,
    current: T | undefined,
    next: T | undefined,
    onUpdate?: () => void,
  ): T | undefined {
    if (current === next) return current;
    this.subscribe(key, next, onUpdate);
    this.host.requestUpdate();
    return next;
  }

  /** 指定キーの購読を解除する */
  public unsubscribe(key: string): void {
    const unsub = this.unsubs.get(key);
    if (!unsub) return;
    unsub();
    this.unsubs.delete(key);
  }

  /** 保持中の全購読を解除する */
  public unsubscribeAll(): void {
    for (const unsub of this.unsubs.values()) {
      unsub();
    }
    this.unsubs.clear();
  }

  public hostDisconnected(): void {
    this.unsubscribeAll();
  }
}
