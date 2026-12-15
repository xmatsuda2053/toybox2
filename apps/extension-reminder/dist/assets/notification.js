import{i as e,o as t,s as n,t as r}from"./theme-storage.js";import{F as i,M as a,R as o,k as s}from"./chunk.L6CIKOFQ.js";import{D as c,P as l,S as u,_ as d,a as f,c as p,f as m,i as h,j as g,k as _,s as v,v as y,x as b,y as x}from"./reminder-storage.js";function S(e){let t=globalThis.chrome?.notifications;return t?Promise.resolve(t.clear(e)):Promise.resolve()}function C(){typeof window<`u`&&window.close()}var w=class{constructor(e,t={}){this.unsubscribeStorage=null,this.initialized=!1,this.items=[],this.settings={...g},this.themeMode=`system`,this.host=e,this.deps=t,this.host.addController(this)}hostConnected(){this.unsubscribeStorage=x(()=>{this.refresh()},this.deps.onChanged),this.initialize()}hostDisconnected(){this.unsubscribeStorage?.(),this.unsubscribeStorage=null}get storageArea(){return this.deps.localStorage}applyTheme(){typeof document>`u`||t(this.themeMode)}closeWindow(){(this.deps.onCloseWindow??C)()}clearOsNotification(e){return(this.deps.clearNotification??S)(`${l}${e}`).catch(()=>void 0)}async syncFromStorage(e){let t=n(this.deps.localStorage),[i,a,o,s]=await Promise.all([r(t),p(this.storageArea),v(this.storageArea),f(this.storageArea)]);this.themeMode=i,this.settings=a,this.items=_(o,s),e&&(this.initialized=!0),this.applyTheme(),this.host.requestUpdate(),!e&&this.initialized&&this.items.length===0&&this.closeWindow()}async initialize(){await this.syncFromStorage(!0)}async refresh(){await this.syncFromStorage(!1)}async finalizeItemAction(e){await this.clearOsNotification(e),await m(e,this.storageArea),await this.refresh()}async snooze(e){let t=(this.deps.now??Date.now)();await d(e,this.settings.snoozeMinutes,{storage:this.storageArea,now:t}),await this.finalizeItemAction(e)}async dismiss(e){await this.finalizeItemAction(e)}async deleteItem(e){let t=(this.deps.now??Date.now)();await y(e,{storage:this.storageArea,now:t}),await this.finalizeItemAction(e)}async dismissAll(){let e=this.items.map(e=>e.id);await Promise.all(e.map(e=>this.clearOsNotification(e))),await h(this.storageArea),this.items=[],this.host.requestUpdate(),this.closeWindow()}},T=`:host{background-color:var(--wa-color-surface-lowered);width:100%;height:100%;color:var(--wa-color-text-normal);font-family:Segoe UI,BIZ UD Gothic,Yu Gothic UI,Meiryo,sans-serif;display:block}.notification-popup{flex-direction:column;width:100%;height:100%;display:flex}.notification-popup__bar{box-sizing:content-box;justify-content:space-between;align-items:center;gap:var(--wa-space-s);height:auto;padding:var(--wa-space-xs) var(--wa-space-m);border-bottom:var(--wa-border-width-s) solid var(--wa-color-surface-border);background-color:var(--wa-color-surface-default);flex-shrink:0;display:flex}.notification-popup__title-group{align-items:center;gap:var(--wa-space-xs);min-width:0;display:flex}.notification-popup__bell{color:var(--wa-color-brand-fill-loud);font-size:var(--wa-font-size-m);flex-shrink:0}.notification-popup__title{font-size:var(--wa-font-size-s);font-weight:var(--wa-font-weight-semibold);white-space:nowrap}.notification-popup__list{gap:var(--wa-space-s);min-height:0;padding:var(--wa-space-m);--scrollbar-thumb-color:var(--wa-color-neutral-border-loud);--scrollbar-track-color:transparent;scrollbar-width:thin;scrollbar-color:var(--scrollbar-thumb-color) var(--scrollbar-track-color);flex-direction:column;flex:1;display:flex;overflow-y:auto}@supports not (scrollbar-color:auto){.notification-popup__list{scrollbar-width:auto}.notification-popup__list::-webkit-scrollbar{width:6px;height:6px}.notification-popup__list::-webkit-scrollbar-track{background:var(--scrollbar-track-color)}.notification-popup__list::-webkit-scrollbar-thumb{background-color:var(--scrollbar-thumb-color);border-radius:var(--wa-border-radius-s)}}.notification-popup__empty{color:var(--wa-color-text-quiet);font-size:var(--wa-font-size-s);flex:1;justify-content:center;align-items:center;display:flex}.notification-card{gap:var(--wa-space-s);padding:var(--wa-space-s);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);flex-direction:column;display:flex}.notification-card__header{gap:var(--wa-space-2xs);flex-direction:column;display:flex}.notification-card__title{font-size:var(--wa-font-size-m);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-normal);word-break:break-word}.notification-card__meta{align-items:center;gap:var(--wa-space-xs);font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet);display:flex}.notification-card__body{font-size:var(--wa-font-size-s);color:var(--wa-color-text-normal);white-space:pre-wrap;word-break:break-word;line-height:1.5}.notification-card__actions{justify-content:flex-end;align-items:center;gap:var(--wa-space-xs);padding-top:var(--wa-space-s);border-top:var(--wa-border-width-s) solid var(--wa-color-surface-border);flex-shrink:0;display:flex}`,E=class extends a{constructor(...e){super(...e),this.controller=new w(this)}static{this.styles=o(T)}renderHeader(){let e=this.controller.items.length;return i`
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
    `}renderSnoozeButton(e){let t=this.controller.settings.snoozeMinutes;return i`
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
    `}renderCardActions(e){return i`
      <div class="notification-card__actions">
        ${this.renderSnoozeButton(e)}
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
    `}renderCard(e){let t=u(e.description),n=b(e.description),r=e.notifiedAt??e.scheduledAt,a=r===null?`日時未設定`:c(r);return i`
      <article class="notification-card">
        <div class="notification-card__header">
          <div class="notification-card__title">${t}</div>
          <div class="notification-card__meta">
            <span>${a}</span>
            ${e.snoozedCount>0?i`<wa-tag size="s" variant="warning">
                    スヌーズ ${e.snoozedCount}回
                  </wa-tag>`:``}
          </div>
        </div>
        <div class="notification-card__body">${n}</div>
        ${this.renderCardActions(e)}
      </article>
    `}renderEmpty(){return i`
      <div class="notification-popup__empty">
        未確認のリマインダー通知はありません。
      </div>
    `}render(){let{items:e}=this.controller;return i`
      <div class="notification-popup">
        ${this.renderHeader()}
        <main class="notification-popup__list">
          ${e.length===0?this.renderEmpty():e.map(e=>this.renderCard(e))}
        </main>
      </div>
    `}};E=e([s(`notification-popup-app`)],E);