import{a as e,c as t,d as n,r,t as i,u as a}from"./os-notification.js";import{F as o,M as s,R as c,k as l}from"./chunk.L6CIKOFQ.js";import{D as u,I as d,S as f,_ as p,a as m,c as h,f as g,i as _,j as v,k as y,s as b,v as x,x as S,y as C}from"./reminder-storage.js";import{t as w}from"./board-navigation.js";function T(){typeof window<`u`&&window.close()}var E=class{constructor(e,t={}){this.unsubscribeStorage=null,this.initialized=!1,this.items=[],this.settings={...v},this.themeMode=`system`,this.host=e,this.deps=t,this.host.addController(this)}hostConnected(){this.unsubscribeStorage=C(()=>{this.refresh()},this.deps.onChanged),this.initialize()}hostDisconnected(){this.unsubscribeStorage?.(),this.unsubscribeStorage=null}get storageArea(){return this.deps.localStorage}applyTheme(){typeof document>`u`||a(this.themeMode)}closeWindow(){(this.deps.onCloseWindow??T)()}clearOsNotification(e){return i(e,this.deps.clearNotification)}async syncFromStorage(t){let r=n(this.deps.localStorage),[i,a,o,s]=await Promise.all([e(r),h(this.storageArea),b(this.storageArea),m(this.storageArea)]);this.themeMode=i,this.settings=a,this.items=y(o,s),t&&(this.initialized=!0),this.applyTheme(),this.host.requestUpdate(),!t&&this.initialized&&this.items.length===0&&this.closeWindow()}async initialize(){await this.syncFromStorage(!0)}async refresh(){await this.syncFromStorage(!1)}async finalizeItemAction(e){await this.clearOsNotification(e),await g(e,this.storageArea),await this.refresh()}async snooze(e){let t=(this.deps.now??Date.now)();await p(e,this.settings.snoozeMinutes,{storage:this.storageArea,now:t}),await this.finalizeItemAction(e)}async openEditInBoard(e){if(!this.items.some(t=>t.id===e))return!1;let t=this.deps.sessionStorage??d().storage;return await r(e,t),await(this.deps.openBoardTab??(()=>w()))(),!0}async dismiss(e){await this.finalizeItemAction(e)}async deleteItem(e){let t=(this.deps.now??Date.now)();await x(e,{storage:this.storageArea,now:t}),await this.finalizeItemAction(e)}async dismissAll(){let e=this.items.map(e=>e.id);await Promise.all(e.map(e=>this.clearOsNotification(e))),await _(this.storageArea),this.items=[],this.host.requestUpdate(),this.closeWindow()}},D=`:host{background-color:var(--wa-color-surface-lowered);width:100%;height:100%;color:var(--wa-color-text-normal);font-family:Segoe UI,BIZ UD Gothic,Yu Gothic UI,Meiryo,sans-serif;display:block}.notification-popup{flex-direction:column;width:100%;height:100%;display:flex}.notification-popup__bar{box-sizing:content-box;justify-content:space-between;align-items:center;gap:var(--wa-space-s);height:auto;padding:var(--wa-space-xs) var(--wa-space-m);border-bottom:var(--wa-border-width-s) solid var(--wa-color-surface-border);background-color:var(--wa-color-surface-default);flex-shrink:0;display:flex}.notification-popup__title-group{align-items:center;gap:var(--wa-space-xs);min-width:0;display:flex}.notification-popup__bell{color:var(--wa-color-brand-fill-loud);font-size:var(--wa-font-size-m);flex-shrink:0}.notification-popup__title{font-size:var(--wa-font-size-s);font-weight:var(--wa-font-weight-semibold);white-space:nowrap}.notification-popup__list{gap:var(--wa-space-s);min-height:0;padding:var(--wa-space-m);--scrollbar-thumb-color:var(--wa-color-neutral-border-loud);--scrollbar-track-color:transparent;scrollbar-width:thin;scrollbar-color:var(--scrollbar-thumb-color) var(--scrollbar-track-color);flex-direction:column;flex:1;display:flex;overflow-y:auto}@supports not (scrollbar-color:auto){.notification-popup__list{scrollbar-width:auto}.notification-popup__list::-webkit-scrollbar{width:6px;height:6px}.notification-popup__list::-webkit-scrollbar-track{background:var(--scrollbar-track-color)}.notification-popup__list::-webkit-scrollbar-thumb{background-color:var(--scrollbar-thumb-color);border-radius:var(--wa-border-radius-s)}}.notification-popup__empty{color:var(--wa-color-text-quiet);font-size:var(--wa-font-size-s);flex:1;justify-content:center;align-items:center;display:flex}.notification-card{gap:var(--wa-space-s);padding:var(--wa-space-s);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);flex-direction:column;display:flex}.notification-card__header{gap:var(--wa-space-2xs);flex-direction:column;display:flex}.notification-card__title{font-size:var(--wa-font-size-m);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-normal);word-break:break-word}.notification-card__meta{align-items:center;gap:var(--wa-space-xs);font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet);display:flex}.notification-card__body{font-size:var(--wa-font-size-s);color:var(--wa-color-text-normal);white-space:pre-wrap;word-break:break-word;line-height:1.5}.notification-card__actions{justify-content:flex-end;align-items:center;gap:var(--wa-space-xs);padding-top:var(--wa-space-s);border-top:var(--wa-border-width-s) solid var(--wa-color-surface-border);flex-shrink:0;display:flex}`,O=class extends s{constructor(...e){super(...e),this.controller=new E(this)}static{this.styles=c(D)}renderHeader(){let e=this.controller.items.length;return o`
      <header class="notification-popup__bar">
        <div class="notification-popup__title-group">
          <wa-icon
            class="notification-popup__bell"
            name="bell-solid-full"
          ></wa-icon>
          <span class="notification-popup__title">リマインダー通知</span>
          <wa-badge variant="brand" pill>${e}</wa-badge>
        </div>
        <wa-button
          id="popup-dismiss-all-btn"
          size="s"
          appearance="outlined"
          variant="neutral"
          aria-label="すべて閉じる"
          ?disabled=${e===0}
          @click=${()=>{this.controller.dismissAll()}}
        >
          <wa-icon name="xmark-solid-full"></wa-icon>
        </wa-button>
        <wa-tooltip for="popup-dismiss-all-btn" trigger="hover">
          すべて閉じる
        </wa-tooltip>
      </header>
    `}renderSnoozeButton(e){let t=this.controller.settings.snoozeMinutes;return o`
      <wa-button
        id="popup-snooze-${e.id}"
        size="s"
        appearance="outlined"
        variant="neutral"
        @click=${()=>{this.controller.snooze(e.id)}}
      >
        <wa-icon slot="start" name="clock-rotate-left-solid-full"></wa-icon>
        ${t}分スヌーズ
      </wa-button>
      <wa-tooltip for="popup-snooze-${e.id}" trigger="hover">
        ${t}分後に再通知します
      </wa-tooltip>
    `}renderRescheduleButton(e){return o`
      <wa-button
        id="popup-reschedule-${e.id}"
        size="s"
        appearance="outlined"
        variant="neutral"
        aria-label="日時を指定して再通知"
        @click=${()=>{this.controller.openEditInBoard(e.id)}}
      >
        <wa-icon name="calendar-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for="popup-reschedule-${e.id}" trigger="hover">
        日時を指定して再通知
      </wa-tooltip>
    `}renderCardActions(e){return o`
      <div class="notification-card__actions">
        ${this.renderSnoozeButton(e)}
        ${this.renderRescheduleButton(e)}
        <wa-button
          id="popup-dismiss-${e.id}"
          size="s"
          variant="brand"
          aria-label="閉じる"
          @click=${()=>{this.controller.dismiss(e.id)}}
        >
          <wa-icon name="check-solid-full"></wa-icon>
        </wa-button>
        <wa-tooltip for="popup-dismiss-${e.id}" trigger="hover">
          確認して閉じる
        </wa-tooltip>

        <wa-button
          id="popup-delete-${e.id}"
          size="s"
          appearance="outlined"
          variant="neutral"
          aria-label="完了へ移動"
          @click=${()=>{this.controller.deleteItem(e.id)}}
        >
          <wa-icon name="calendar-check-solid-full"></wa-icon>
        </wa-button>
        <wa-tooltip for="popup-delete-${e.id}" trigger="hover">
          完了へ移動
        </wa-tooltip>
      </div>
    `}renderCard(e){let t=f(e.description),n=S(e.description),r=e.notifiedAt??e.scheduledAt,i=r===null?`日時未設定`:u(r);return o`
      <article class="notification-card">
        <div class="notification-card__header">
          <div class="notification-card__title">${t}</div>
          <div class="notification-card__meta">
            <span>${i}</span>
            ${e.snoozedCount>0?o`<wa-tag size="s" variant="warning">
                    スヌーズ ${e.snoozedCount}回
                  </wa-tag>`:``}
          </div>
        </div>
        <div class="notification-card__body">${n}</div>
        ${this.renderCardActions(e)}
      </article>
    `}renderEmpty(){return o`
      <div class="notification-popup__empty">
        未確認のリマインダー通知はありません。
      </div>
    `}render(){let{items:e}=this.controller;return o`
      <div class="notification-popup">
        ${this.renderHeader()}
        <main class="notification-popup__list">
          ${e.length===0?this.renderEmpty():e.map(e=>this.renderCard(e))}
        </main>
      </div>
    `}};O=t([l(`notification-popup-app`)],O);