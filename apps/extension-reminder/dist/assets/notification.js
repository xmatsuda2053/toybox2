import{a as e,c as t,i as n,l as r,o as i,r as a,s as o,t as s}from"./theme-storage.js";import{A as c,E as l,O as u,_ as d,a as f,b as p,c as m,d as h,g,i as _,j as v,s as y,v as b,x}from"./reminder-storage.js";function S(e){let t=globalThis.chrome?.notifications;return t?Promise.resolve(t.clear(e)):Promise.resolve()}function C(){typeof window<`u`&&window.close()}var w=class{constructor(e,t={}){this.unsubscribeStorage=null,this.initialized=!1,this.items=[],this.settings={...c},this.themeMode=`system`,this.host=e,this.deps=t,this.host.addController(this)}hostConnected(){this.unsubscribeStorage=b(()=>{this.refresh()},this.deps.onChanged),this.initialize()}hostDisconnected(){this.unsubscribeStorage?.(),this.unsubscribeStorage=null}get storageArea(){return this.deps.localStorage}applyTheme(){typeof document>`u`||n(this.themeMode)}closeWindow(){(this.deps.onCloseWindow??C)()}clearOsNotification(e){return(this.deps.clearNotification??S)(`${v}${e}`).catch(()=>void 0)}async syncFromStorage(t){let n=e(this.deps.localStorage),[r,i,a,o]=await Promise.all([s(n),m(this.storageArea),y(this.storageArea),f(this.storageArea)]);this.themeMode=r,this.settings=i,this.items=u(a,o),t&&(this.initialized=!0),this.applyTheme(),this.host.requestUpdate(),!t&&this.initialized&&this.items.length===0&&this.closeWindow()}async initialize(){await this.syncFromStorage(!0)}async refresh(){await this.syncFromStorage(!1)}async finalizeItemAction(e){await this.clearOsNotification(e),await h(e,this.storageArea),await this.refresh()}async snooze(e){let t=(this.deps.now??Date.now)();await g(e,this.settings.snoozeMinutes,{storage:this.storageArea,now:t}),await this.finalizeItemAction(e)}async dismiss(e){await this.finalizeItemAction(e)}async deleteItem(e){let t=(this.deps.now??Date.now)();await d(e,{storage:this.storageArea,now:t}),await this.finalizeItemAction(e)}async dismissAll(){let e=this.items.map(e=>e.id);await Promise.all(e.map(e=>this.clearOsNotification(e))),await _(this.storageArea),this.items=[],this.host.requestUpdate(),this.closeWindow()}},T=`:host{background-color:var(--wa-color-surface-lowered);width:100%;height:100%;color:var(--wa-color-text-normal);font-family:Segoe UI,BIZ UD Gothic,Yu Gothic UI,Meiryo,sans-serif;display:block}.notification-popup{flex-direction:column;width:100%;height:100%;display:flex}.notification-popup__bar{box-sizing:content-box;justify-content:space-between;align-items:center;gap:var(--wa-space-s);height:44px;padding:0 var(--wa-space-m);border-bottom:var(--wa-border-width-s) solid var(--wa-color-surface-border);background-color:var(--wa-color-surface-default);flex-shrink:0;display:flex}.notification-popup__title-group{align-items:center;gap:var(--wa-space-xs);min-width:0;display:flex}.notification-popup__bell{color:var(--wa-color-brand-fill-loud);font-size:var(--wa-font-size-m);flex-shrink:0}.notification-popup__title{font-size:var(--wa-font-size-s);font-weight:var(--wa-font-weight-semibold);white-space:nowrap}.notification-popup__list{gap:var(--wa-space-s);min-height:0;padding:var(--wa-space-m);flex-direction:column;flex:1;display:flex;overflow-y:auto}.notification-popup__empty{color:var(--wa-color-text-quiet);font-size:var(--wa-font-size-s);flex:1;justify-content:center;align-items:center;display:flex}.notification-card{gap:var(--wa-space-s);padding:var(--wa-space-s);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);flex-direction:column;display:flex}.notification-card__header{gap:var(--wa-space-2xs);flex-direction:column;display:flex}.notification-card__title{font-size:var(--wa-font-size-m);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-normal);word-break:break-word}.notification-card__meta{align-items:center;gap:var(--wa-space-xs);font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet);display:flex}.notification-card__body{font-size:var(--wa-font-size-s);color:var(--wa-color-text-normal);white-space:pre-wrap;word-break:break-word;line-height:1.5}.notification-card__actions{justify-content:flex-end;align-items:center;gap:var(--wa-space-xs);padding-top:var(--wa-space-2xs);border-top:var(--wa-border-width-s) solid var(--wa-color-surface-border);flex-shrink:0;display:flex}`,E=class extends o{constructor(...e){super(...e),this.controller=new w(this)}static{this.styles=r(T)}renderHeader(){let e=this.controller.items.length;return t`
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
    `}renderSnoozeButton(e){let n=this.controller.settings.snoozeMinutes;return t`
      <wa-button
        id="popup-snooze-${e.id}"
        size="s"
        appearance="outlined"
        variant="neutral"
        @click=${()=>{this.controller.snooze(e.id)}}
      >
        <wa-icon slot="start" name="clock-rotate-left-solid-full"></wa-icon>
        ${n}分スヌーズ
      </wa-button>
      <wa-tooltip for="popup-snooze-${e.id}" trigger="hover">
        ${n}分後に再通知します
      </wa-tooltip>
    `}renderCardActions(e){return t`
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
          variant="danger"
          aria-label="ゴミ箱へ移動"
          @click=${()=>{this.controller.deleteItem(e.id)}}
        >
          <wa-icon name="trash-solid-full"></wa-icon>
        </wa-button>
        <wa-tooltip for="popup-delete-${e.id}" trigger="hover">
          ゴミ箱へ移動
        </wa-tooltip>
      </div>
    `}renderCard(e){let n=x(e.description),r=p(e.description),i=l(e.scheduledAt);return t`
      <article class="notification-card">
        <div class="notification-card__header">
          <div class="notification-card__title">${n}</div>
          <div class="notification-card__meta">
            <span>${i}</span>
            ${e.snoozedCount>0?t`<wa-tag size="s" variant="warning">
                    スヌーズ ${e.snoozedCount}回
                  </wa-tag>`:``}
          </div>
        </div>
        <div class="notification-card__body">${r}</div>
        ${this.renderCardActions(e)}
      </article>
    `}renderEmpty(){return t`
      <div class="notification-popup__empty">
        未確認のリマインダー通知はありません。
      </div>
    `}render(){let{items:e}=this.controller;return t`
      <div class="notification-popup">
        ${this.renderHeader()}
        <main class="notification-popup__list">
          ${e.length===0?this.renderEmpty():e.map(e=>this.renderCard(e))}
        </main>
      </div>
    `}};E=a([i(`notification-popup-app`)],E);