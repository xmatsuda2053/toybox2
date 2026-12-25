import{a as e,f as t,n,p as r,r as i,s as a,t as o,u as s}from"./reminder-action-buttons.js";import{F as c,M as l,R as u,k as d}from"./chunk.L6CIKOFQ.js";import{D as f,I as p,S as m,_ as h,a as g,c as _,f as v,i as y,j as b,k as x,s as S,v as C,x as w,y as T}from"./reminder-storage.js";import{t as E}from"./board-navigation.js";function D(){typeof window<`u`&&window.close()}var O=class{constructor(e,t={}){this.unsubscribeStorage=null,this.initialized=!1,this.items=[],this.settings={...b},this.themeMode=`system`,this.host=e,this.deps=t,this.host.addController(this)}hostConnected(){this.unsubscribeStorage=T(()=>{this.refresh()},this.deps.onChanged),this.initialize()}hostDisconnected(){this.unsubscribeStorage?.(),this.unsubscribeStorage=null}get storageArea(){return this.deps.localStorage}applyTheme(){typeof document>`u`||t(this.themeMode)}closeWindow(){(this.deps.onCloseWindow??D)()}clearOsNotification(e){return i(e,this.deps.clearNotification)}async syncFromStorage(e){let t=r(this.deps.localStorage),[n,i,o,s]=await Promise.all([a(t),_(this.storageArea),S(this.storageArea),g(this.storageArea)]);this.themeMode=n,this.settings=i,this.items=x(o,s),e&&(this.initialized=!0),this.applyTheme(),this.host.requestUpdate(),!e&&this.initialized&&this.items.length===0&&this.closeWindow()}async initialize(){await this.syncFromStorage(!0)}async refresh(){await this.syncFromStorage(!1)}async finalizeItemAction(e){await this.clearOsNotification(e),await v(e,this.storageArea),await this.refresh()}async snooze(e){let t=(this.deps.now??Date.now)();await h(e,this.settings.snoozeMinutes,{storage:this.storageArea,now:t}),await this.finalizeItemAction(e)}async openEditInBoard(t){if(!this.items.some(e=>e.id===t))return!1;let n=this.deps.sessionStorage??p().storage;return await e(t,n),await(this.deps.openBoardTab??(()=>E()))(),!0}async dismiss(e){await this.finalizeItemAction(e)}async deleteItem(e){let t=(this.deps.now??Date.now)();await C(e,{storage:this.storageArea,now:t}),await this.finalizeItemAction(e)}async dismissAll(){let e=this.items.map(e=>e.id);await Promise.all(e.map(e=>this.clearOsNotification(e))),await y(this.storageArea),this.items=[],this.host.requestUpdate(),this.closeWindow()}},k=`:host{background-color:var(--wa-color-surface-lowered);width:100%;height:100%;color:var(--wa-color-text-normal);font-family:Segoe UI,BIZ UD Gothic,Yu Gothic UI,Meiryo,sans-serif;display:block}.notification-popup{flex-direction:column;width:100%;height:100%;display:flex}.notification-popup__bar{box-sizing:content-box;justify-content:space-between;align-items:center;gap:var(--wa-space-s);height:auto;padding:var(--wa-space-xs) var(--wa-space-m);border-bottom:var(--wa-border-width-s) solid var(--wa-color-surface-border);background-color:var(--wa-color-surface-default);flex-shrink:0;display:flex}.notification-popup__title-group{align-items:center;gap:var(--wa-space-xs);min-width:0;display:flex}.notification-popup__bell{color:var(--wa-color-brand-fill-loud);font-size:var(--wa-font-size-m);flex-shrink:0}.notification-popup__title{font-size:var(--wa-font-size-s);font-weight:var(--wa-font-weight-semibold);white-space:nowrap}.notification-popup__list{gap:var(--wa-space-s);min-height:0;padding:var(--wa-space-m);--scrollbar-thumb-color:var(--wa-color-neutral-border-loud);--scrollbar-track-color:transparent;scrollbar-width:thin;scrollbar-color:var(--scrollbar-thumb-color) var(--scrollbar-track-color);flex-direction:column;flex:1;display:flex;overflow-y:auto}@supports not (scrollbar-color:auto){.notification-popup__list{scrollbar-width:auto}.notification-popup__list::-webkit-scrollbar{width:6px;height:6px}.notification-popup__list::-webkit-scrollbar-track{background:var(--scrollbar-track-color)}.notification-popup__list::-webkit-scrollbar-thumb{background-color:var(--scrollbar-thumb-color);border-radius:var(--wa-border-radius-s)}}.notification-popup__empty{color:var(--wa-color-text-quiet);font-size:var(--wa-font-size-s);flex:1;justify-content:center;align-items:center;display:flex}.notification-card{gap:var(--wa-space-s);padding:var(--wa-space-s);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);flex-direction:column;display:flex}.notification-card__header{gap:var(--wa-space-2xs);flex-direction:column;display:flex}.notification-card__title{font-size:var(--wa-font-size-m);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-normal);word-break:break-word}.notification-card__meta{align-items:center;gap:var(--wa-space-xs);font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet);display:flex}.notification-card__body{font-size:var(--wa-font-size-s);color:var(--wa-color-text-normal);white-space:pre-wrap;word-break:break-word;line-height:1.5}.notification-card__actions{justify-content:flex-end;align-items:center;gap:var(--wa-space-xs);padding-top:var(--wa-space-s);border-top:var(--wa-border-width-s) solid var(--wa-color-surface-border);flex-shrink:0;display:flex}.reminder-action-btn--scheduled:not([disabled]):hover::part(base){background-color:var(--wa-color-brand-fill-loud);border-color:var(--wa-color-brand-fill-loud);color:var(--wa-color-brand-on-loud)}.reminder-action-btn--notified:not([disabled]):hover::part(base){background-color:var(--wa-color-warning-fill-loud);border-color:var(--wa-color-warning-fill-loud);color:var(--wa-color-warning-on-loud)}.reminder-action-btn--deleted:not([disabled]):hover::part(base){background-color:var(--wa-color-success-fill-loud);border-color:var(--wa-color-success-fill-loud);color:var(--wa-color-success-on-loud)}.reminder-action-btn--danger:not([disabled]):hover::part(base){background-color:var(--wa-color-danger-fill-loud);border-color:var(--wa-color-danger-fill-loud);color:var(--wa-color-danger-on-loud)}`,A=class extends l{constructor(...e){super(...e),this.controller=new O(this)}static{this.styles=u(k)}renderHeader(){let e=this.controller.items.length;return c`
      <header class="notification-popup__bar">
        <div class="notification-popup__title-group">
          <wa-icon
            class="notification-popup__bell"
            name="bell-solid-full"
          ></wa-icon>
          <span class="notification-popup__title">リマインダー通知</span>
          <wa-badge variant="brand" pill>${e}</wa-badge>
        </div>
        ${o({id:`popup-dismiss-all-btn`,icon:`xmark-solid-full`,buttonClass:`reminder-action-btn--notified`,label:`すべて閉じる`,disabled:e===0,onClick:()=>{this.controller.dismissAll()}})}
      </header>
    `}renderCardActions(e){return c`
      <div class="notification-card__actions">
        ${n({recordId:e.id,idPrefix:`popup-`,snoozeMinutes:this.controller.settings.snoozeMinutes,showSnooze:!0,onSnooze:()=>{this.controller.snooze(e.id)},onEdit:()=>{this.controller.openEditInBoard(e.id)},onDismiss:()=>{this.controller.dismiss(e.id)}})}
      </div>
    `}renderCard(e){let t=m(e.description),n=w(e.description),r=e.notifiedAt??e.scheduledAt,i=r===null?`日時未設定`:f(r);return c`
      <article class="notification-card">
        <div class="notification-card__header">
          <div class="notification-card__title">${t}</div>
          <div class="notification-card__meta">
            <span>${i}</span>
            ${e.snoozedCount>0?c`<wa-tag size="s" variant="warning">
                    スヌーズ ${e.snoozedCount}回
                  </wa-tag>`:``}
          </div>
        </div>
        <div class="notification-card__body">${n}</div>
        ${this.renderCardActions(e)}
      </article>
    `}renderEmpty(){return c`
      <div class="notification-popup__empty">
        未確認のリマインダー通知はありません。
      </div>
    `}render(){let{items:e}=this.controller;return c`
      <div class="notification-popup">
        ${this.renderHeader()}
        <main class="notification-popup__list">
          ${e.length===0?this.renderEmpty():e.map(e=>this.renderCard(e))}
        </main>
      </div>
    `}};A=s([d(`notification-popup-app`)],A);