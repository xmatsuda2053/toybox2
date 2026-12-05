import { describe, it, expect, vi } from "vitest";
import type { ReactiveControllerHost } from "lit";
import { LayoutUIController } from "./layout-ui.controller";

/**
 * Reactive Controller の モック
 *
 */
const createMockHost = () => {
  const requestUpdateMock = vi.fn();
  const host: ReactiveControllerHost = {
    addController: () => {},
    removeController: () => {},
    requestUpdate: requestUpdateMock,
    updateComplete: Promise.resolve(true),
  };
  return { host, requestUpdateMock };
};

/**
 * 仕様 1:初期状態として、すべてのパネル・ドロワーが期待通りのデフォルト値で初期化されること。
 * 仕様 2:QUICK ACCESS の開閉状態の反転およびホストへの再描画通知が正しく行われること。
 * 仕様 3:ナビゲーションエリアの開閉状態の反転およびホストへの再描画通知が正しく行われること。
 * 仕様 4:ナビゲーションリストエリアの開閉状態の反転およびホストへの再描画通知が正しく行われること。
 * 仕様 5:Journalエリアの開閉状態の反転およびホストへの再描画通知が正しく行われること。
 * 仕様 6:各セッターメソッドで明示的に値を設定した場合、正しく反映されること。
 * 仕様 7:すでに同じ状態がセットされた場合は不要な再描画通知が行われないこと。
 * 仕様 8:subscribe で登録されたリスナー関数が状態変更時に呼び出され、解除関数で購読解除できること。
 * 仕様 9:集中モード（Zen Mode）の初期状態が false であること。
 * 仕様 10:toggleZenMode の実行により集中モードが有効化され（isZenMode: true）、左右ペインが一括で閉じられること。
 * 仕様 11:集中モード有効時に再度 toggleZenMode を実行すると集中モードが解除され（isZenMode: false）、サイドパネル（isNavigationListAreaOpen）のみが展開され、Journal（isJournalAreaOpen）は開閉操作されないこと。
 * 仕様 12:setZenMode で明示的に集中モードを設定でき、同じ状態の場合は不要な通知が行われないこと。
 * 仕様 13:集中モード有効時にサイドパネルを開く操作が行われた場合は集中モードが自動的に解除され（isZenMode: false）、Journalエリアを開く操作では集中モードが維持されること。
 * 仕様 13-3:集中モード中にサイドパネルを開いた後、再度集中モードをON/OFFした際、サイドパネルのみが展開されJournalは開かないこと。
 * 仕様 14:スクラッチモード（Scratch Mode）の初期状態が false であること。
 * 仕様 15:toggleScratchMode の実行によりスクラッチモードが有効化され（isScratchMode: true）、左右ペインが一括で閉じられ（isNavigationListAreaOpen: false, isJournalAreaOpen: false）、集中モードも解除されること。
 * 仕様 16:スクラッチモード有効時に再度 toggleScratchMode を実行するとスクラッチモードが解除され（isScratchMode: false）、サイドパネルのみが展開され、Journalは閉状態（false）となること。
 * 仕様 17:setScratchMode で明示的にスクラッチモードを設定でき、同じ状態の場合は不要な通知が行われないこと。
 * 仕様 18:スクラッチモード有効時、toggleNavigationListArea, toggleJournalArea, toggleZenMode を呼び出しても状態が変更されずガードされ、toggleSettingsMode の実行時はスクラッチモードが解除されて設定モードへ直接切り替わること。
 * 仕様 19:設定モード（Settings Mode）の初期状態が false であること。
 * 仕様 20:toggleSettingsMode の実行により設定モードが有効化され（isSettingsMode: true）、左右ペインが一括で閉じられ（isNavigationListAreaOpen: false, isJournalAreaOpen: false）、集中モードおよびスクラッチモードも解除されること。
 * 仕様 21:設定モード有効時に再度 toggleSettingsMode を実行すると設定モードが解除され（isSettingsMode: false）、サイドパネルのみが展開され、Journalは閉状態（false）となること。
 * 仕様 22:setSettingsMode で明示的に設定モードを設定でき、同じ状態の場合は不要な通知が行われないこと。
 * 仕様 23:設定モード有効時、toggleNavigationListArea, toggleJournalArea, toggleZenMode を呼び出しても状態が変更されずガードされ、toggleScratchMode の実行時は設定モードが解除されてスクラッチモードへ直接切り替わること。
 * 仕様 24:resetToHome の実行により、スクラッチモード・設定モード・集中モードがすべて解除され、すべてのペイン開閉状態（Journalは閉状態）が初期状態へ一括リセットされること。
 * 仕様 25:すでにすべての状態が初期値である場合に resetToHome を実行しても不要な再描画通知が行われないこと。
 * 仕様 26:setViewMode により表示モード（standard / list）を切り替えられ、ストレージへ永続化されること。
 * 仕様 27:永続化ストレージの保存値（list）から初期状態の viewMode が復元され、不正値の場合は standard にフォールバックすること。
 * 仕様 28:スクラッチモード・設定モード有効時は setViewMode がガードされ、モード変更されないこと。
 * 仕様 29:一覧モード（viewMode === "list"）のとき、toggleZenMode / setZenMode / toggleNavigationListArea がガードされること。
 * 仕様 30:openListTaskDetail / closeListTaskDetail により一覧モード内のタスク詳細表示状態が切り替わり、標準モード時は openListTaskDetail がガードされること。
 * 仕様 31:resetToHome 実行時、現在の viewMode は維持したまま Scratch / Settings / Zen / 詳細表示状態およびペイン開閉状態がリセットされること。
 *  */
describe("layout-ui.controller", () => {
  describe("初期状態の検証", () => {
    it("初期状態として、すべてのパネル・ドロワーが期待通りのデフォルト値で初期化されること", () => {
      const { host } = createMockHost();
      const controller = new LayoutUIController(host);
      expect(controller.state).toEqual({
        isQuickAccessOpen: true,
        isNavigationAreaOpen: true,
        isNavigationListAreaOpen: true,
        isJournalAreaOpen: false,
        isZenMode: false,
        isScratchMode: false,
        isSettingsMode: false,
        viewMode: "standard",
        isListDetailOpen: false,
      });
    });
  });

  describe("トグル操作の検証", () => {
    it("QUICK ACCESS の開閉状態の反転およびホストへの再描画通知が正しく行われること", () => {
      const { host, requestUpdateMock } = createMockHost();
      const controller = new LayoutUIController(host);

      // 初期値 true -> false に反転
      controller.toggleQuickAccess();
      expect(controller.state.isQuickAccessOpen).toBe(false);
      expect(requestUpdateMock).toHaveBeenCalledTimes(1);

      // false -> true に反転
      controller.toggleQuickAccess();
      expect(controller.state.isQuickAccessOpen).toBe(true);
      expect(requestUpdateMock).toHaveBeenCalledTimes(2);
    });

    it("ナビゲーションエリアの開閉状態の反転およびホストへの再描画通知が正しく行われること。", () => {
      const { host, requestUpdateMock } = createMockHost();
      const controller = new LayoutUIController(host);

      // 初期値 true -> false に反転
      controller.toggleNavigationArea();
      expect(controller.state.isNavigationAreaOpen).toBe(false);
      expect(requestUpdateMock).toHaveBeenCalledTimes(1);

      // false -> true に反転
      controller.toggleNavigationArea();
      expect(controller.state.isNavigationAreaOpen).toBe(true);
      expect(requestUpdateMock).toHaveBeenCalledTimes(2);
    });

    it("ナビゲーションリストエリアの開閉状態の反転およびホストへの再描画通知が正しく行われること。", () => {
      const { host, requestUpdateMock } = createMockHost();
      const controller = new LayoutUIController(host);

      // 初期値 true -> false に反転
      controller.toggleNavigationListArea();
      expect(controller.state.isNavigationListAreaOpen).toBe(false);
      expect(requestUpdateMock).toHaveBeenCalledTimes(1);

      // false -> true に反転
      controller.toggleNavigationListArea();
      expect(controller.state.isNavigationListAreaOpen).toBe(true);
      expect(requestUpdateMock).toHaveBeenCalledTimes(2);
    });

    it("Journalエリアの開閉状態の反転およびホストへの再描画通知が正しく行われること。", () => {
      const { host, requestUpdateMock } = createMockHost();
      const controller = new LayoutUIController(host);

      // 初期値 false -> true に反転
      (
        controller as unknown as { toggleJournalArea: () => void }
      ).toggleJournalArea();
      expect(
        (controller.state as unknown as { isJournalAreaOpen: boolean })
          .isJournalAreaOpen,
      ).toBe(true);
      expect(requestUpdateMock).toHaveBeenCalledTimes(1);

      // true -> false に反転
      (
        controller as unknown as { toggleJournalArea: () => void }
      ).toggleJournalArea();
      expect(
        (controller.state as unknown as { isJournalAreaOpen: boolean })
          .isJournalAreaOpen,
      ).toBe(false);
      expect(requestUpdateMock).toHaveBeenCalledTimes(2);
    });
  });

  describe("明示的な値の設定の検証", () => {
    it("各セッターメソッドで明示的に値を設定した場合、正しく反映されること。", () => {
      const { host, requestUpdateMock } = createMockHost();
      const controller = new LayoutUIController(host);

      controller.setQuickAccessOpen(false);
      expect(controller.state.isQuickAccessOpen).toBe(false);

      controller.setNavigationAreaOpen(false);
      expect(controller.state.isNavigationAreaOpen).toBe(false);

      controller.setNavigationListAreaOpen(false);
      expect(controller.state.isNavigationListAreaOpen).toBe(false);

      (
        controller as unknown as {
          setJournalAreaOpen: (isOpen: boolean) => void;
        }
      ).setJournalAreaOpen(true);
      expect(
        (controller.state as unknown as { isJournalAreaOpen: boolean })
          .isJournalAreaOpen,
      ).toBe(true);

      expect(requestUpdateMock).toHaveBeenCalledTimes(4);
    });

    it("すでに同じ状態がセットされた場合は不要な再描画通知が行われないこと。", () => {
      const { host, requestUpdateMock } = createMockHost();
      const controller = new LayoutUIController(host);

      controller.setQuickAccessOpen(true);
      expect(requestUpdateMock).toHaveBeenCalledTimes(0);

      controller.setNavigationAreaOpen(true);
      expect(requestUpdateMock).toHaveBeenCalledTimes(0);

      controller.setNavigationListAreaOpen(true);
      expect(requestUpdateMock).toHaveBeenCalledTimes(0);

      (
        controller as unknown as {
          setJournalAreaOpen: (isOpen: boolean) => void;
        }
      ).setJournalAreaOpen(false);
      expect(requestUpdateMock).toHaveBeenCalledTimes(0);
    });
  });

  describe("状態購読（subscribe）の検証", () => {
    it("subscribe で登録されたリスナー関数が状態変更時に呼び出され、解除関数で購読解除できること", () => {
      const { host } = createMockHost();
      const controller = new LayoutUIController(host);
      const listenerMock = vi.fn();

      const unsubscribe = controller.subscribe(listenerMock);
      expect(typeof unsubscribe).toBe("function");

      // 状態変更（toggleQuickAccess）でリスナーが発火すること
      controller.toggleQuickAccess();
      expect(listenerMock).toHaveBeenCalledTimes(1);

      // setNavigationAreaOpen でリスナーが発火すること
      controller.setNavigationAreaOpen(false);
      expect(listenerMock).toHaveBeenCalledTimes(2);

      // 解除関数を実行
      unsubscribe();

      // 解除後は状態変更があってもリスナーが発火しないこと
      controller.toggleQuickAccess();
      expect(listenerMock).toHaveBeenCalledTimes(2);
    });
  });

  describe("集中モード（Zen Mode）の検証", () => {
    it("仕様 10: toggleZenMode の実行により集中モードが有効化され、左右ペインが一括で閉じられること", () => {
      const { host, requestUpdateMock } = createMockHost();
      const controller = new LayoutUIController(host);

      // 事前に Journal も開いておき、集中モード ON で両方閉じることを確認
      controller.setJournalAreaOpen(true);
      requestUpdateMock.mockClear();

      (controller as unknown as { toggleZenMode: () => void }).toggleZenMode();

      const state = controller.state as unknown as {
        isZenMode: boolean;
        isNavigationListAreaOpen: boolean;
        isJournalAreaOpen: boolean;
      };
      expect(state.isZenMode).toBe(true);
      expect(state.isNavigationListAreaOpen).toBe(false);
      expect(state.isJournalAreaOpen).toBe(false);
      expect(requestUpdateMock).toHaveBeenCalledTimes(1);
    });

    it("仕様 11: 集中モード解除（OFF）時にサイドパネルのみ展開され、Journalの開閉状態は変更されないこと", () => {
      const { host } = createMockHost();
      const controller = new LayoutUIController(host);

      // デフォルト（Journal 閉）から集中モード ON -> OFF
      expect(controller.state.isNavigationListAreaOpen).toBe(true);
      expect(controller.state.isJournalAreaOpen).toBe(false);

      // 集中モード ON（両ペイン閉）
      (controller as unknown as { toggleZenMode: () => void }).toggleZenMode();
      expect(
        (controller.state as unknown as { isZenMode: boolean }).isZenMode,
      ).toBe(true);
      expect(controller.state.isNavigationListAreaOpen).toBe(false);
      expect(controller.state.isJournalAreaOpen).toBe(false);

      // 集中モード OFF（サイドパネルのみ開き、Journal は閉じたままであること）
      (controller as unknown as { toggleZenMode: () => void }).toggleZenMode();
      expect(
        (controller.state as unknown as { isZenMode: boolean }).isZenMode,
      ).toBe(false);
      expect(controller.state.isNavigationListAreaOpen).toBe(true);
      expect(controller.state.isJournalAreaOpen).toBe(false);

      // もし集中モード中に Journal が開いていた状態で解除しても開いた状態が維持されること
      (
        controller as unknown as {
          _state: { isZenMode: boolean; isJournalAreaOpen: boolean };
        }
      )._state = {
        ...controller.state,
        isZenMode: true,
        isJournalAreaOpen: true,
      };
      controller.setZenMode(false);
      expect(controller.state.isZenMode).toBe(false);
      expect(controller.state.isJournalAreaOpen).toBe(true);
    });

    it("仕様 12: setZenMode で明示的に集中モードを設定でき、同じ状態の場合は不要な通知が行われないこと", () => {
      const { host, requestUpdateMock } = createMockHost();
      const controller = new LayoutUIController(host);

      // 既に false なので再描画されないこと
      (
        controller as unknown as { setZenMode: (enabled: boolean) => void }
      ).setZenMode(false);
      expect(requestUpdateMock).toHaveBeenCalledTimes(0);

      // true に設定
      (
        controller as unknown as { setZenMode: (enabled: boolean) => void }
      ).setZenMode(true);
      expect(
        (controller.state as unknown as { isZenMode: boolean }).isZenMode,
      ).toBe(true);
      expect(requestUpdateMock).toHaveBeenCalledTimes(1);

      // すでに true なので再描画されないこと
      (
        controller as unknown as { setZenMode: (enabled: boolean) => void }
      ).setZenMode(true);
      expect(requestUpdateMock).toHaveBeenCalledTimes(1);
    });

    it("仕様 13-1: 集中モード有効時にサイドパネルを開く操作が行われた場合、集中モードが自動的に解除されること", () => {
      const { host } = createMockHost();
      const controller = new LayoutUIController(host);

      (controller as unknown as { toggleZenMode: () => void }).toggleZenMode();
      expect(
        (controller.state as unknown as { isZenMode: boolean }).isZenMode,
      ).toBe(true);

      // サイドパネルを開くトグル
      controller.toggleNavigationListArea();
      expect(controller.state.isNavigationListAreaOpen).toBe(true);
      expect(
        (controller.state as unknown as { isZenMode: boolean }).isZenMode,
      ).toBe(false);
    });

    it("仕様 13-2: 集中モード有効時にJournalエリアを開く操作が行われても集中モードは維持され、その後の集中モード解除後もJournalが開いたまま維持されること", () => {
      const { host } = createMockHost();
      const controller = new LayoutUIController(host);

      (controller as unknown as { toggleZenMode: () => void }).toggleZenMode();
      expect(
        (controller.state as unknown as { isZenMode: boolean }).isZenMode,
      ).toBe(true);
      expect(controller.state.isNavigationListAreaOpen).toBe(false);
      expect(controller.state.isJournalAreaOpen).toBe(false);

      // 集中モード中に Journal を開いても集中モードは解除されず、サイドパネルも閉じたままとなること
      controller.setJournalAreaOpen(true);
      expect(controller.state.isJournalAreaOpen).toBe(true);
      expect(controller.state.isNavigationListAreaOpen).toBe(false);
      expect(
        (controller.state as unknown as { isZenMode: boolean }).isZenMode,
      ).toBe(true);

      // その後集中モードを解除するとサイドパネルが開き、Journal も開いたまま維持されること
      controller.setZenMode(false);
      expect(
        (controller.state as unknown as { isZenMode: boolean }).isZenMode,
      ).toBe(false);
      expect(controller.state.isNavigationListAreaOpen).toBe(true);
      expect(controller.state.isJournalAreaOpen).toBe(true);
    });

    it("仕様 13-3: 集中モード中にサイドパネルを開いた後、再度集中モードをON/OFFした際、サイドパネルのみ展開されJournalは開かないこと", () => {
      const { host } = createMockHost();
      const controller = new LayoutUIController(host);

      // 1. 集中モード ON
      (controller as unknown as { toggleZenMode: () => void }).toggleZenMode();
      expect(
        (controller.state as unknown as { isZenMode: boolean }).isZenMode,
      ).toBe(true);
      expect(controller.state.isNavigationListAreaOpen).toBe(false);
      expect(controller.state.isJournalAreaOpen).toBe(false);

      // 2. サイドパネルを開く（個別操作により集中モードは自動解除）
      controller.toggleNavigationListArea();
      expect(controller.state.isNavigationListAreaOpen).toBe(true);
      expect(controller.state.isJournalAreaOpen).toBe(false);
      expect(
        (controller.state as unknown as { isZenMode: boolean }).isZenMode,
      ).toBe(false);

      // 3. 再度集中モード ON
      (controller as unknown as { toggleZenMode: () => void }).toggleZenMode();
      expect(
        (controller.state as unknown as { isZenMode: boolean }).isZenMode,
      ).toBe(true);
      expect(controller.state.isNavigationListAreaOpen).toBe(false);
      expect(controller.state.isJournalAreaOpen).toBe(false);

      // 4. 集中モード OFF（解除）
      (controller as unknown as { toggleZenMode: () => void }).toggleZenMode();
      expect(
        (controller.state as unknown as { isZenMode: boolean }).isZenMode,
      ).toBe(false);
      // サイドパネルのみ展開され、Journal は閉じたままであること
      expect(controller.state.isNavigationListAreaOpen).toBe(true);
      expect(controller.state.isJournalAreaOpen).toBe(false);
    });
  });

  describe("スクラッチモード（Scratch Mode）の検証", () => {
    it("仕様 14: スクラッチモードの初期状態が false であること", () => {
      const { host } = createMockHost();
      const controller = new LayoutUIController(host);
      expect(
        (controller.state as unknown as { isScratchMode: boolean })
          .isScratchMode,
      ).toBe(false);
    });

    it("仕様 15: toggleScratchMode の実行によりスクラッチモードが有効化され、左右ペインが一括で閉じられ、集中モードも解除されること", () => {
      const { host, requestUpdateMock } = createMockHost();
      const controller = new LayoutUIController(host);

      // 先に集中モードにしておく
      controller.setZenMode(true);
      expect(controller.state.isZenMode).toBe(true);

      (
        controller as unknown as { toggleScratchMode: () => void }
      ).toggleScratchMode();

      expect(
        (controller.state as unknown as { isScratchMode: boolean })
          .isScratchMode,
      ).toBe(true);
      expect(controller.state.isNavigationListAreaOpen).toBe(false);
      expect(controller.state.isJournalAreaOpen).toBe(false);
      expect(controller.state.isZenMode).toBe(false);
      expect(requestUpdateMock).toHaveBeenCalled();
    });

    it("仕様 16: スクラッチモード有効時に再度 toggleScratchMode を実行するとスクラッチモードが解除され、サイドパネルのみ展開・Journalは閉状態へ復帰すること", () => {
      const { host } = createMockHost();
      const controller = new LayoutUIController(host);

      // 事前に Journal を開いておいても解除時は閉状態になること
      controller.setJournalAreaOpen(true);

      // 1. スクラッチモード有効化
      (
        controller as unknown as { toggleScratchMode: () => void }
      ).toggleScratchMode();
      expect(
        (controller.state as unknown as { isScratchMode: boolean })
          .isScratchMode,
      ).toBe(true);
      expect(controller.state.isNavigationListAreaOpen).toBe(false);
      expect(controller.state.isJournalAreaOpen).toBe(false);

      // 2. スクラッチモード解除
      (
        controller as unknown as { toggleScratchMode: () => void }
      ).toggleScratchMode();
      expect(
        (controller.state as unknown as { isScratchMode: boolean })
          .isScratchMode,
      ).toBe(false);
      // サイドパネルのみ展開され、Journal は閉状態であること
      expect(controller.state.isNavigationListAreaOpen).toBe(true);
      expect(controller.state.isJournalAreaOpen).toBe(false);
      expect(controller.state.isZenMode).toBe(false);
    });

    it("仕様 17: setScratchMode で明示的にスクラッチモードを設定でき、同じ状態の場合は不要な通知が行われないこと", () => {
      const { host, requestUpdateMock } = createMockHost();
      const controller = new LayoutUIController(host);

      (
        controller as unknown as { setScratchMode: (enabled: boolean) => void }
      ).setScratchMode(true);
      expect(
        (controller.state as unknown as { isScratchMode: boolean })
          .isScratchMode,
      ).toBe(true);
      const callCount = requestUpdateMock.mock.calls.length;

      // 同じ状態 (true) を再度セットしても通知されないこと
      (
        controller as unknown as { setScratchMode: (enabled: boolean) => void }
      ).setScratchMode(true);
      expect(requestUpdateMock).toHaveBeenCalledTimes(callCount);

      // false に戻す
      (
        controller as unknown as { setScratchMode: (enabled: boolean) => void }
      ).setScratchMode(false);
      expect(
        (controller.state as unknown as { isScratchMode: boolean })
          .isScratchMode,
      ).toBe(false);
      expect(requestUpdateMock).toHaveBeenCalledTimes(callCount + 1);
    });

    it("仕様 18: スクラッチモード有効時、toggleNavigationListArea, toggleJournalArea, toggleZenMode を呼び出しても状態が変更されずガードされ、toggleSettingsMode の実行時はスクラッチモードが解除されて設定モードへ直接切り替わること", () => {
      const { host } = createMockHost();
      const controller = new LayoutUIController(host);

      // スクラッチモード有効化
      controller.setScratchMode(true);
      expect(controller.state.isScratchMode).toBe(true);
      expect(controller.state.isNavigationListAreaOpen).toBe(false);
      expect(controller.state.isJournalAreaOpen).toBe(false);

      // ペイン開閉・集中モード操作を試行しても状態が変わらないこと
      controller.toggleNavigationListArea();
      expect(controller.state.isNavigationListAreaOpen).toBe(false);

      controller.toggleJournalArea();
      expect(controller.state.isJournalAreaOpen).toBe(false);

      controller.toggleZenMode();
      expect(controller.state.isZenMode).toBe(false);

      // 設定モードへ直接切り替えできること
      controller.toggleSettingsMode();
      expect(controller.state.isScratchMode).toBe(false);
      expect(controller.state.isSettingsMode).toBe(true);
      expect(controller.state.isNavigationListAreaOpen).toBe(false);
      expect(controller.state.isJournalAreaOpen).toBe(false);
    });
  });

  describe("設定モード（Settings Mode）の検証", () => {
    it("仕様 19: 設定モードの初期状態が false であること", () => {
      const { host } = createMockHost();
      const controller = new LayoutUIController(host);
      expect(
        (controller.state as unknown as { isSettingsMode: boolean })
          .isSettingsMode,
      ).toBe(false);
    });

    it("仕様 20: toggleSettingsMode の実行により設定モードが有効化され、左右ペインが一括で閉じられ、集中モードおよびスクラッチモードも解除されること", () => {
      const { host, requestUpdateMock } = createMockHost();
      const controller = new LayoutUIController(host);

      controller.setZenMode(true);
      expect(controller.state.isZenMode).toBe(true);

      (
        controller as unknown as { toggleSettingsMode: () => void }
      ).toggleSettingsMode();

      expect(
        (controller.state as unknown as { isSettingsMode: boolean })
          .isSettingsMode,
      ).toBe(true);
      expect(controller.state.isNavigationListAreaOpen).toBe(false);
      expect(controller.state.isJournalAreaOpen).toBe(false);
      expect(controller.state.isZenMode).toBe(false);
      expect(controller.state.isScratchMode).toBe(false);
      expect(requestUpdateMock).toHaveBeenCalled();
    });

    it("仕様 21: 設定モード有効時に再度 toggleSettingsMode を実行すると設定モードが解除され、サイドパネルのみ展開・Journalは閉状態へ復帰すること", () => {
      const { host } = createMockHost();
      const controller = new LayoutUIController(host);

      controller.setJournalAreaOpen(true);

      (
        controller as unknown as { toggleSettingsMode: () => void }
      ).toggleSettingsMode();
      expect(
        (controller.state as unknown as { isSettingsMode: boolean })
          .isSettingsMode,
      ).toBe(true);
      expect(controller.state.isNavigationListAreaOpen).toBe(false);
      expect(controller.state.isJournalAreaOpen).toBe(false);

      (
        controller as unknown as { toggleSettingsMode: () => void }
      ).toggleSettingsMode();
      expect(
        (controller.state as unknown as { isSettingsMode: boolean })
          .isSettingsMode,
      ).toBe(false);
      expect(controller.state.isNavigationListAreaOpen).toBe(true);
      expect(controller.state.isJournalAreaOpen).toBe(false);
      expect(controller.state.isZenMode).toBe(false);
      expect(controller.state.isScratchMode).toBe(false);
    });

    it("仕様 22: setSettingsMode で明示的に設定モードを設定でき、同じ状態の場合は不要な通知が行われないこと", () => {
      const { host, requestUpdateMock } = createMockHost();
      const controller = new LayoutUIController(host);

      (
        controller as unknown as { setSettingsMode: (enabled: boolean) => void }
      ).setSettingsMode(true);
      expect(
        (controller.state as unknown as { isSettingsMode: boolean })
          .isSettingsMode,
      ).toBe(true);
      const callCount = requestUpdateMock.mock.calls.length;

      (
        controller as unknown as { setSettingsMode: (enabled: boolean) => void }
      ).setSettingsMode(true);
      expect(requestUpdateMock).toHaveBeenCalledTimes(callCount);

      (
        controller as unknown as { setSettingsMode: (enabled: boolean) => void }
      ).setSettingsMode(false);
      expect(
        (controller.state as unknown as { isSettingsMode: boolean })
          .isSettingsMode,
      ).toBe(false);
      expect(requestUpdateMock).toHaveBeenCalledTimes(callCount + 1);
    });

    it("仕様 23: 設定モード有効時、toggleNavigationListArea, toggleJournalArea, toggleZenMode を呼び出しても状態が変更されずガードされ、toggleScratchMode の実行時は設定モードが解除されてスクラッチモードへ直接切り替わること", () => {
      const { host } = createMockHost();
      const controller = new LayoutUIController(host);

      controller.setSettingsMode(true);
      expect(controller.state.isSettingsMode).toBe(true);

      controller.toggleNavigationListArea();
      expect(controller.state.isNavigationListAreaOpen).toBe(false);

      controller.toggleJournalArea();
      expect(controller.state.isJournalAreaOpen).toBe(false);

      controller.toggleZenMode();
      expect(controller.state.isZenMode).toBe(false);

      // スクラッチモードへ直接切り替えできること
      controller.toggleScratchMode();
      expect(controller.state.isSettingsMode).toBe(false);
      expect(controller.state.isScratchMode).toBe(true);
      expect(controller.state.isNavigationListAreaOpen).toBe(false);
      expect(controller.state.isJournalAreaOpen).toBe(false);
    });
  });

  describe("ホーム状態への一括リセット（resetToHome）の検証", () => {
    it("仕様 24: resetToHome の実行により、スクラッチモード・設定モード・集中モードがすべて解除され、すべてのペイン開閉状態（Quick Access含む）が初期状態へ一括リセットされること", () => {
      const { host, requestUpdateMock } = createMockHost();
      const controller = new LayoutUIController(host);

      // 1. スクラッチモードかつ Quick Access と Navigation Area が閉じた状態からのリセット
      controller.setQuickAccessOpen(false);
      controller.setNavigationAreaOpen(false);
      controller.setScratchMode(true);
      requestUpdateMock.mockClear();

      (controller as unknown as { resetToHome: () => void }).resetToHome();

      expect(controller.state).toEqual({
        isQuickAccessOpen: true,
        isNavigationAreaOpen: true,
        isNavigationListAreaOpen: true,
        isJournalAreaOpen: false,
        isZenMode: false,
        isScratchMode: false,
        isSettingsMode: false,
        viewMode: "standard",
        isListDetailOpen: false,
      });
      expect(requestUpdateMock).toHaveBeenCalledTimes(1);

      // 2. 設定モードからのリセット
      controller.setSettingsMode(true);
      requestUpdateMock.mockClear();

      (controller as unknown as { resetToHome: () => void }).resetToHome();

      expect(controller.state).toEqual({
        isQuickAccessOpen: true,
        isNavigationAreaOpen: true,
        isNavigationListAreaOpen: true,
        isJournalAreaOpen: false,
        isZenMode: false,
        isScratchMode: false,
        isSettingsMode: false,
        viewMode: "standard",
        isListDetailOpen: false,
      });
      expect(requestUpdateMock).toHaveBeenCalledTimes(1);

      // 3. 集中モードからのリセット（および Journal を開いた状態からのリセット）
      controller.setJournalAreaOpen(true);
      controller.setZenMode(true);
      requestUpdateMock.mockClear();

      (controller as unknown as { resetToHome: () => void }).resetToHome();

      expect(controller.state).toEqual({
        isQuickAccessOpen: true,
        isNavigationAreaOpen: true,
        isNavigationListAreaOpen: true,
        isJournalAreaOpen: false,
        isZenMode: false,
        isScratchMode: false,
        isSettingsMode: false,
        viewMode: "standard",
        isListDetailOpen: false,
      });
      expect(requestUpdateMock).toHaveBeenCalledTimes(1);
    });

    it("仕様 25: すでにすべての状態が初期値である場合に resetToHome を実行しても不要な再描画通知が行われないこと", () => {
      const { host, requestUpdateMock } = createMockHost();
      const controller = new LayoutUIController(host);

      (controller as unknown as { resetToHome: () => void }).resetToHome();

      expect(requestUpdateMock).toHaveBeenCalledTimes(0);
    });
  });

  describe("表示モード（standard / list）および一覧詳細サブ状態の検証", () => {
    const createMockStorage = (initial?: Record<string, string>) => {
      const store = new Map<string, string>(Object.entries(initial ?? {}));
      return {
        getItem: vi.fn((key: string) => store.get(key) ?? null),
        setItem: vi.fn((key: string, value: string) => {
          store.set(key, value);
        }),
      };
    };

    it("仕様 26: setViewMode により表示モード（standard / list）を切り替えられ、ストレージへ永続化されること", () => {
      const { host, requestUpdateMock } = createMockHost();
      const storage = createMockStorage();
      const controller = new (
        LayoutUIController as unknown as {
          new (
            h: ReactiveControllerHost,
            opts?: { storage?: ReturnType<typeof createMockStorage> },
          ): LayoutUIController & {
            setViewMode: (mode: "standard" | "list") => void;
          };
        }
      )(host, { storage });

      controller.setViewMode("list");
      expect((controller.state as { viewMode: string }).viewMode).toBe("list");
      expect(storage.setItem).toHaveBeenCalledWith(
        "stepnote_view_mode",
        "list",
      );
      expect(requestUpdateMock).toHaveBeenCalledTimes(1);

      controller.setViewMode("standard");
      expect((controller.state as { viewMode: string }).viewMode).toBe(
        "standard",
      );
      expect(storage.setItem).toHaveBeenCalledWith(
        "stepnote_view_mode",
        "standard",
      );
      expect(requestUpdateMock).toHaveBeenCalledTimes(2);
    });

    it("仕様 27: 永続化ストレージの保存値（list）から初期状態の viewMode が復元され、不正値の場合は standard にフォールバックすること", () => {
      const { host } = createMockHost();
      const listStorage = createMockStorage({ stepnote_view_mode: "list" });
      const listController = new (
        LayoutUIController as unknown as {
          new (
            h: ReactiveControllerHost,
            opts?: { storage?: ReturnType<typeof createMockStorage> },
          ): LayoutUIController;
        }
      )(host, { storage: listStorage });
      expect((listController.state as { viewMode: string }).viewMode).toBe(
        "list",
      );

      const invalidStorage = createMockStorage({
        stepnote_view_mode: "unknown",
      });
      const fallbackController = new (
        LayoutUIController as unknown as {
          new (
            h: ReactiveControllerHost,
            opts?: { storage?: ReturnType<typeof createMockStorage> },
          ): LayoutUIController;
        }
      )(host, { storage: invalidStorage });
      expect((fallbackController.state as { viewMode: string }).viewMode).toBe(
        "standard",
      );
    });

    it("仕様 28: スクラッチモード・設定モード有効時は setViewMode がガードされ、モード変更されないこと", () => {
      const { host } = createMockHost();
      const storage = createMockStorage();
      const controller = new (
        LayoutUIController as unknown as {
          new (
            h: ReactiveControllerHost,
            opts?: { storage?: ReturnType<typeof createMockStorage> },
          ): LayoutUIController & {
            setViewMode: (mode: "standard" | "list") => void;
          };
        }
      )(host, { storage });

      controller.setScratchMode(true);
      controller.setViewMode("list");
      expect((controller.state as { viewMode: string }).viewMode).toBe(
        "standard",
      );

      controller.setSettingsMode(true);
      controller.setViewMode("list");
      expect((controller.state as { viewMode: string }).viewMode).toBe(
        "standard",
      );
      expect(storage.setItem).not.toHaveBeenCalled();
    });

    it("仕様 29: 一覧モード（viewMode === 'list'）のとき、toggleZenMode / setZenMode / toggleNavigationListArea がガードされること", () => {
      const { host, requestUpdateMock } = createMockHost();
      const controller = new (
        LayoutUIController as unknown as {
          new (h: ReactiveControllerHost): LayoutUIController & {
            setViewMode: (mode: "standard" | "list") => void;
          };
        }
      )(host);

      controller.setViewMode("list");
      requestUpdateMock.mockClear();

      controller.toggleZenMode();
      controller.setZenMode(true);
      controller.toggleNavigationListArea();

      expect(controller.state.isZenMode).toBe(false);
      expect(controller.state.isNavigationListAreaOpen).toBe(true);
      expect(requestUpdateMock).not.toHaveBeenCalled();
    });

    it("仕様 30: openListTaskDetail / closeListTaskDetail により一覧モード内のタスク詳細表示状態が切り替わり、標準モード時は openListTaskDetail がガードされること", () => {
      const { host, requestUpdateMock } = createMockHost();
      const controller = new (
        LayoutUIController as unknown as {
          new (h: ReactiveControllerHost): LayoutUIController & {
            setViewMode: (mode: "standard" | "list") => void;
            openListTaskDetail: () => void;
            closeListTaskDetail: () => void;
          };
        }
      )(host);

      // 標準モード時は openListTaskDetail がガードされる
      controller.openListTaskDetail();
      expect(
        (controller.state as { isListDetailOpen: boolean }).isListDetailOpen,
      ).toBe(false);
      expect(requestUpdateMock).not.toHaveBeenCalled();

      controller.setViewMode("list");
      controller.openListTaskDetail();
      expect(
        (controller.state as { isListDetailOpen: boolean }).isListDetailOpen,
      ).toBe(true);

      controller.closeListTaskDetail();
      expect(
        (controller.state as { isListDetailOpen: boolean }).isListDetailOpen,
      ).toBe(false);
    });

    it("仕様 31: resetToHome 実行時、現在の viewMode は維持したまま Scratch / Settings / Zen / 詳細表示状態およびペイン開閉状態がリセットされること", () => {
      const { host } = createMockHost();
      const controller = new (
        LayoutUIController as unknown as {
          new (h: ReactiveControllerHost): LayoutUIController & {
            setViewMode: (mode: "standard" | "list") => void;
            openListTaskDetail: () => void;
          };
        }
      )(host);

      controller.setViewMode("list");
      controller.openListTaskDetail();
      controller.setScratchMode(true);

      controller.resetToHome();

      expect((controller.state as { viewMode: string }).viewMode).toBe("list");
      expect(
        (controller.state as { isListDetailOpen: boolean }).isListDetailOpen,
      ).toBe(false);
      expect(controller.state.isScratchMode).toBe(false);
      expect(controller.state.isSettingsMode).toBe(false);
      expect(controller.state.isZenMode).toBe(false);
    });
  });
});
