const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/drawer.js","assets/chunk.L6CIKOFQ.js","assets/chunk.RMZ7BVDM.js","assets/extension-settings-view.js","assets/os-notification.js","assets/reminder-storage.js","assets/os-notification.css","assets/dialog.js","assets/datepicker-input.js"])))=>i.map(i=>d[i]);
import{a as e,c as t,d as n,i as r,n as i,o as a,s as o,t as s,u as c}from"./os-notification.js";import{F as l,M as u,N as d,R as f,k as p}from"./chunk.L6CIKOFQ.js";import{A as m,C as ee,D as h,E as g,O as _,S as v,_ as y,b,c as x,d as S,f as C,g as te,j as ne,m as w,n as re,p as T,s as E,u as D,v as O,w as k,y as A}from"./reminder-storage.js";import{r as j,t as M}from"./pending-draft-storage.js";var N=[`ResizeObserver loop completed with undelivered notifications`,`ResizeObserver loop limit exceeded`];function P(e){return typeof e!=`string`||e.length===0?!1:N.some(t=>e.includes(t))}function F(e=globalThis.window===void 0?void 0:globalThis.window){if(!e)return()=>{};let t=e=>{let t=e.message;P(t)&&(e.preventDefault(),e.stopImmediatePropagation())};return e.addEventListener(`error`,t,{capture:!0}),()=>{e.removeEventListener(`error`,t,{capture:!0})}}var I=class{constructor(e,t={}){this.unsubscribeStorage=null,this.unsubscribeDraft=null,this.unsubscribeEdit=null,this.isInitializing=!1,this.reminders=[],this.settings={...ne},this.themeMode=`system`,this.isSettingsOpen=!1,this.searchQuery=``,this.draggingId=null,this.draggingFromStatus=null,this.dropTargetStatus=null,this.dragOverlay=null,this.isEditorOpen=!1,this.editingId=null,this.editorDescription=``,this.editorDateTimeValue=``,this.editorError=``,this.host=e,this.deps=t,this.host.addController(this)}hostConnected(){this.unsubscribeStorage=A(()=>{this.refresh()},this.deps.onChanged),this.unsubscribeDraft=j(e=>{this.isInitializing||(M(this.deps.sessionStorage),this.openCreateEditor(e.text))},{onChanged:this.deps.onChanged,areaName:this.deps.pendingDraftAreaName}),this.unsubscribeEdit=r(e=>{this.isInitializing||(i(this.deps.sessionStorage),this.openEditById(e.id))},{onChanged:this.deps.onChanged,areaName:this.deps.pendingDraftAreaName}),this.initialize()}hostDisconnected(){this.unsubscribeStorage?.(),this.unsubscribeStorage=null,this.unsubscribeDraft?.(),this.unsubscribeDraft=null,this.unsubscribeEdit?.(),this.unsubscribeEdit=null}get storageArea(){return this.deps.localStorage}async initialize(){this.isInitializing=!0;try{let t=n(this.deps.localStorage),r=(this.deps.now??Date.now)(),[a,o,s,l,u]=await Promise.all([e(t),x(this.storageArea),E(this.storageArea),M(this.deps.sessionStorage),i(this.deps.sessionStorage)]),d=await w({storage:this.storageArea,now:r,settings:o,currentReminders:s});if(this.themeMode=a,c(a),this.settings=o,this.reminders=d,u?.id&&this.openEditById(u.id))return;if(l?.text){this.openCreateEditor(l.text);return}this.host.requestUpdate()}finally{this.isInitializing=!1}}async refresh(){let[e,t]=await Promise.all([x(this.storageArea),E(this.storageArea)]);this.settings=e,this.reminders=t,this.host.requestUpdate()}get scheduledReminders(){return m(this.reminders.filter(e=>e.status===`scheduled`),`scheduled`)}get notifiedReminders(){return m(this.reminders.filter(e=>e.status===`notified`),`notified`)}get deletedReminders(){return m(this.reminders.filter(e=>e.status===`deleted`),`deleted`)}get filteredScheduledReminders(){return k(this.scheduledReminders,this.searchQuery)}get filteredNotifiedReminders(){return k(this.notifiedReminders,this.searchQuery)}get filteredDeletedReminders(){return k(this.deletedReminders,this.searchQuery)}startDragging(e,t){this.draggingId=e,this.draggingFromStatus=t,this.dropTargetStatus=null,this.host.requestUpdate()}setDropTarget(e){let t=e!==null&&e!==this.draggingFromStatus?e:null;this.dropTargetStatus!==t&&(this.dropTargetStatus=t,this.host.requestUpdate())}setDragOverlay(e){this.dragOverlay=e,this.host.requestUpdate()}updateDragOffset(e,t){this.dragOverlay&&(this.dragOverlay={...this.dragOverlay,dx:e,dy:t},this.host.requestUpdate())}endDragging(){(this.draggingId!==null||this.draggingFromStatus!==null||this.dropTargetStatus!==null||this.dragOverlay!==null)&&(this.draggingId=null,this.draggingFromStatus=null,this.dropTargetStatus=null,this.dragOverlay=null,this.host.requestUpdate())}async handleDropOnColumn(e,t){let n=t||this.draggingId;this.endDragging(),n&&await this.moveReminderByDrop(n,e)}openSettings(){this.isSettingsOpen=!0,this.host.requestUpdate()}closeSettings(){this.isSettingsOpen=!1,this.host.requestUpdate()}toggleSettings(){this.isSettingsOpen=!this.isSettingsOpen,this.host.requestUpdate()}setSearchQuery(e){this.searchQuery=e,this.host.requestUpdate()}openCreateEditor(e=``){this.isSettingsOpen=!1,this.editingId=null,this.editorDescription=e,this.editorDateTimeValue=``,this.editorError=``,this.isEditorOpen=!0,this.host.requestUpdate()}openEditEditor(e,t){this.isSettingsOpen=!1,this.editingId=e.id,this.editorDescription=e.description,this.editorDateTimeValue=t,this.editorError=``,this.isEditorOpen=!0,this.host.requestUpdate()}openEditById(e){let t=this.reminders.find(t=>t.id===e);if(!t)return!1;let n=t.scheduledAt===null?``:g(t.scheduledAt);return this.openEditEditor(t,n),!0}closeEditor(){this.isEditorOpen=!1,this.editorError=``,this.host.requestUpdate()}setEditorDescription(e){this.editorDescription=e,this.editorError=``,this.host.requestUpdate()}setEditorDateTimeValue(e){this.editorDateTimeValue=e,this.editorError=``,this.host.requestUpdate()}applyEditorPresetMinutes(e){let t=(this.deps.now??Date.now)()+e*6e4;this.setEditorDateTimeValue(g(t))}applyEditorTomorrowNine(){let e=(this.deps.now??Date.now)(),t=new Date(e);t.setDate(t.getDate()+1),t.setHours(9,0,0,0),this.setEditorDateTimeValue(g(t.getTime()))}async saveReminderForm(e,t=this.editingId){let n=e.description.trim();if(!n)return this.editorError=`説明を入力してください`,this.host.requestUpdate(),!1;let r=e.dateTimeValue.trim(),i=r===``?null:_(r);if(r!==``&&i===null)return this.editorError=`有効な日時を選択してください`,this.host.requestUpdate(),!1;let a=(this.deps.now??Date.now)();return t?(await b(t,{description:n,scheduledAt:i},{storage:this.storageArea,now:a}),await this.syncEditedNotificationState(t)):await re({description:n,scheduledAt:i},{storage:this.storageArea,now:a}),this.isEditorOpen=!1,this.editorError=``,await this.refresh(),!0}async syncEditedNotificationState(e){await C(e,this.storageArea),await s(e,this.deps.clearNotification)}async snoozeByDefault(e){let t=(this.deps.now??Date.now)();await y(e,this.settings.snoozeMinutes,{storage:this.storageArea,now:t}),await this.refresh()}async moveReminderByDrop(e,t){let n=this.reminders.find(t=>t.id===e);if(!n||n.status===t)return`noop`;if(t===`deleted`)return await this.moveToTrash(e),`moved`;if(t===`notified`){let t=(this.deps.now??Date.now)();return await D(e,{storage:this.storageArea,now:t}),await this.refresh(),`moved`}let r=n.scheduledAt===null?``:g(n.scheduledAt);return this.openEditEditor(n,r),`edit`}async moveToTrash(e){let t=(this.deps.now??Date.now)();await O(e,{storage:this.storageArea,now:t}),await this.refresh()}async restoreFromTrash(e){let t=(this.deps.now??Date.now)();await T(e,{storage:this.storageArea,now:t}),await this.refresh()}async purgePermanently(e){await S(e,{storage:this.storageArea}),await this.refresh()}async updateSettings(e){let t=await te(e,this.storageArea);this.settings=t,this.reminders=await w({storage:this.storageArea,now:(this.deps.now??Date.now)()}),this.host.requestUpdate()}async setThemeMode(e){this.themeMode=e,c(e);let t=n(this.deps.localStorage);await a(e,t),this.host.requestUpdate()}};function L(e,t){return l`
    <div class="reminder-card__actions">
      <wa-button
        id="restore-${e.id}"
        size="s"
        appearance="outlined"
        variant="neutral"
        aria-label="復元"
        @click=${()=>t.onRestore(e.id)}
      >
        <wa-icon name="rotate-left-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for="restore-${e.id}" trigger="hover">
        完了から復元
      </wa-tooltip>
      <wa-button
        id="purge-${e.id}"
        size="s"
        appearance="outlined"
        variant="danger"
        aria-label="完全削除"
        @click=${()=>t.onPurge(e.id)}
      >
        <wa-icon name="trash-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for="purge-${e.id}" trigger="hover">
        完全に削除する
      </wa-tooltip>
    </div>
  `}function R(e,t){return l`
    <wa-button
      id="snooze-${e.id}"
      size="s"
      appearance="outlined"
      variant="neutral"
      aria-label="スヌーズ"
      @click=${()=>t.onSnooze(e.id)}
    >
      <wa-icon name="clock-rotate-left-solid-full"></wa-icon>
    </wa-button>
    <wa-tooltip for="snooze-${e.id}" trigger="hover">
      ${t.snoozeMinutes}分後にスヌーズ
    </wa-tooltip>
  `}function z(e,t){let n=t.status===`notified`;return l`
    <div class="reminder-card__actions">
      ${n?R(e,t):``}
      <wa-button
        id="edit-${e.id}"
        size="s"
        appearance="outlined"
        variant="neutral"
        aria-label="編集"
        @click=${()=>t.onEdit(e)}
      >
        <wa-icon name="pen-to-square-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for="edit-${e.id}" trigger="hover">編集</wa-tooltip>
      <wa-button
        id="delete-${e.id}"
        size="s"
        appearance="outlined"
        variant="neutral"
        aria-label="完了"
        @click=${()=>t.onDelete(e.id)}
      >
        <wa-icon name="calendar-check-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for="delete-${e.id}" trigger="hover">
        完了へ移動
      </wa-tooltip>
    </div>
  `}function B(e,t){return t.status===`deleted`?L(e,t):z(e,t)}function ie(e,t){if(t===`notified`){let t=e.notifiedAt??e.scheduledAt;return{label:t===null?`日時未設定`:`通知: ${h(t)}`,isPending:t===null}}if(t===`deleted`){let t=e.deletedAt??e.updatedAt;return{label:`完了: ${h(t)}`,isPending:!1}}return e.scheduledAt===null?{label:`日時未設定`,isPending:!0}:{label:h(e.scheduledAt),isPending:!1}}function V(e,t){let{label:n,isPending:r}=ie(e,t);return l`
    <div class="reminder-card__meta">
      <span class=${r?`reminder-card__date reminder-card__date--pending`:`reminder-card__date`}>${n}</span>
      ${e.snoozedCount>0?l`
              <wa-tag size="s" variant="warning">
                スヌーズ ${e.snoozedCount}回
              </wa-tag>
            `:``}
    </div>
  `}function H(e,t,n){let r=v(e.description),i=ee(e.description);return l`
    <div class="reminder-card__header">
      <h3 class="reminder-card__title">${r}</h3>
      ${n}
    </div>
    ${i?l`<p class="reminder-card__preview">${i}</p>`:``}
    ${V(e,t)}
  `}function U(e,t){let n=t.draggingId===e.id?`reminder-card reminder-card--dragging`:`reminder-card`;return l`
    <article
      class=${n}
      @pointerdown=${n=>t.onCardPointerDown?.(n,e,t.status)}
    >
      ${H(e,t.status,B(e,t))}
    </article>
  `}function W(e){let t=[`left: ${e.left}px`,`top: ${e.top}px`,`width: ${e.width}px`,`transform: translate3d(${e.dx}px, ${e.dy}px, 0) scale(1.02)`].join(`; `);return l`
    <article
      class="reminder-card reminder-card-overlay"
      aria-hidden="true"
      style=${t}
    >
      ${H(e.record,e.status,d)}
    </article>
  `}function G(e){return e===`notified`?`通知済みのリマインダーはありません。`:e===`deleted`?`完了したリマインダーはありません。`:`予定されているリマインダーはありません。`}function K(e,t,n){return t.length===0?d:l`
    <section class="reminder-list__group" aria-label=${e}>
      <h3 class="reminder-list__group-title">${e}</h3>
      <div class="reminder-list__group-items">
        ${t.map(e=>U(e,n))}
      </div>
    </section>
  `}function q(e){let t=e.items.filter(e=>e.scheduledAt===null);if(t.length===0)return l`
      <div class="reminder-list">
        ${e.items.map(t=>U(t,e))}
      </div>
    `;let n=e.items.filter(e=>e.scheduledAt!==null);return l`
    <div class="reminder-list">
      ${K(`未設定`,t,e)}
      ${K(`期日あり`,n,e)}
    </div>
  `}function J(e){return e.items.length===0?l`
      <div class="reminder-list__empty">
        <p class="reminder-list__empty-text">
          ${G(e.status)}
        </p>
      </div>
    `:e.status===`scheduled`?q(e):l`
    <div class="reminder-list">
      ${e.items.map(t=>U(t,e))}
    </div>
  `}var Y;function ae(){return Y??=Promise.all([o(()=>import(`./drawer.js`),__vite__mapDeps([0,1,2])),o(()=>import(`./extension-settings-view.js`),__vite__mapDeps([3,4,1,5,6]))]).then(()=>void 0),Y}var oe=`1.3.0`;function X(e){return l`
    <div class="settings-view__field">
      <label class="settings-view__label" for=${e.id}>
        ${e.label}
      </label>
      <input
        id=${e.id}
        class="settings-view__number-input"
        type="number"
        min="1"
        max=${String(e.max)}
        .value=${String(e.value)}
        @change=${t=>{let n=Number(t.target.value);Number.isFinite(n)&&e.onChange(n)}}
      />
    </div>
  `}function Z(e){return l`
    <div class="settings-view__switch-field">
      <wa-switch
        id=${e.id}
        class="settings-view__switch"
        size="s"
        ?checked=${e.checked}
        @change=${t=>{let n=t.target;e.onToggle(!!n?.checked)}}
      >
        ${e.label}
      </wa-switch>
    </div>
  `}function se(e){let{settings:t,onSaveSettings:n}=e;return l`
    <section slot="before-theme" class="settings-view__section">
      <h2 class="settings-view__heading">通知・削除サイクル設定</h2>
      ${X({id:`setting-snooze-minutes`,label:`スヌーズ時間（分）`,value:t.snoozeMinutes,max:1440,onChange:e=>n({...t,snoozeMinutes:e})})}
      ${X({id:`setting-auto-trash-days`,label:`通知後の自動完了までの日数（日）`,value:t.autoTrashDays,max:365,onChange:e=>n({...t,autoTrashDays:e})})}
      ${X({id:`setting-auto-purge-days`,label:`完了後の自動完全削除までの日数（日）`,value:t.autoPurgeDays,max:365,onChange:e=>n({...t,autoPurgeDays:e})})}
      ${Z({id:`setting-os-notification`,label:`OS通知を表示`,checked:t.osNotification,onToggle:e=>n({...t,osNotification:e})})}
      ${Z({id:`setting-persistent-popup`,label:`操作するまで閉じない通知ウィンドウを表示`,checked:t.persistentPopup,onToggle:e=>n({...t,persistentPopup:e})})}
    </section>
  `}function Q(e){let t=e.appVersion??oe;return l`
    <extension-settings-view
      theme-mode=${e.themeMode}
      app-name="Reminder"
      app-version=${t}
      @extension-theme-change=${t=>e.onChangeTheme(t.detail.mode)}
    >
      ${se(e)}
    </extension-settings-view>
  `}var ce=`:host{background-color:var(--wa-color-surface-lowered);width:100%;height:100%;color:var(--wa-color-text-normal);font-family:Segoe UI,BIZ UD Gothic,Yu Gothic UI,Meiryo,sans-serif;display:block}.reminder-shell{flex-direction:column;width:100%;height:100%;display:flex;position:relative}.reminder-shell--dragging{cursor:grabbing;-webkit-user-select:none;user-select:none}.reminder-shell__bar{box-sizing:content-box;justify-content:space-between;align-items:center;gap:var(--wa-space-s);height:54px;padding:0 var(--wa-space-s);border-bottom:var(--wa-border-width-s) solid var(--wa-color-surface-border);background-color:var(--wa-color-surface-default);flex-shrink:0;display:flex}.reminder-shell__title-group{align-items:center;gap:var(--wa-space-xs);flex-shrink:0;display:flex}.reminder-shell__app-icon{flex-shrink:0;width:24px;height:24px;display:block}.reminder-shell__title{font-size:var(--wa-font-size-l);font-weight:var(--wa-font-weight-semibold);flex-shrink:0}.reminder-shell__search{flex:1;min-width:160px;max-width:380px}.reminder-shell__bar-actions{justify-content:flex-start;align-items:center;gap:var(--wa-space-xs);flex-shrink:0;display:flex}.reminder-shell__body{background-color:var(--wa-color-surface-default);flex-direction:column;flex:1;min-height:0;display:flex}.reminder-shell__editor-dialog{--width:640px}.reminder-shell__settings-drawer{--size:min(440px, 100%);--spacing:var(--wa-space-m)}.reminder-board{gap:var(--wa-space-m);min-height:0;padding:var(--wa-space-m);--scrollbar-thumb-color:var(--wa-color-neutral-border-loud);--scrollbar-track-color:transparent;scrollbar-width:thin;scrollbar-color:var(--scrollbar-thumb-color) var(--scrollbar-track-color);flex:1;grid-template-columns:repeat(3,minmax(280px,1fr));display:grid;overflow-x:auto}@supports not (scrollbar-color:auto){.reminder-board{scrollbar-width:auto}.reminder-board::-webkit-scrollbar{width:6px;height:6px}.reminder-board::-webkit-scrollbar-track{background:var(--scrollbar-track-color)}.reminder-board::-webkit-scrollbar-thumb{background-color:var(--scrollbar-thumb-color);border-radius:var(--wa-border-radius-s)}}.kanban-column{background-color:var(--wa-color-surface-lowered);border:var(--wa-border-width-s) solid var(--wa-color-neutral-border-quiet);border-radius:var(--wa-border-radius-l);flex-direction:column;min-height:0;transition:border-color .15s,background-color .15s,box-shadow .15s;display:flex}.kanban-column--drop-target{border-color:var(--wa-color-brand-border-loud);background-color:var(--wa-color-brand-fill-quiet);box-shadow:0 0 0 var(--wa-border-width-s) var(--wa-color-brand-border-loud)}.kanban-column__header{justify-content:space-between;align-items:center;gap:var(--wa-space-xs);padding:var(--wa-space-s) var(--wa-space-m);border-bottom:var(--wa-border-width-s) solid var(--wa-color-surface-border);flex-shrink:0;display:flex}.kanban-column__title-group{align-items:center;gap:var(--wa-space-xs);min-width:0;display:flex}.kanban-column__icon{font-size:var(--wa-font-size-xl);color:var(--wa-color-text-quiet);flex-shrink:0}.kanban-column__icon--scheduled{color:var(--wa-color-brand-fill-loud)}.kanban-column__icon--notified{color:var(--wa-color-warning-fill-loud)}.kanban-column__icon--deleted{color:var(--wa-color-success-fill-loud)}.kanban-column__title{font-size:var(--wa-font-size-m);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-normal);margin:0}.kanban-column__count{font-size:var(--wa-font-size-2xs)}.kanban-column__body{min-height:0;padding:var(--wa-space-s);--scrollbar-thumb-color:var(--wa-color-neutral-border-loud);--scrollbar-track-color:transparent;scrollbar-width:thin;scrollbar-color:var(--scrollbar-thumb-color) var(--scrollbar-track-color);flex:1;overflow-y:auto}@supports not (scrollbar-color:auto){.kanban-column__body{scrollbar-width:auto}.kanban-column__body::-webkit-scrollbar{width:6px;height:6px}.kanban-column__body::-webkit-scrollbar-track{background:var(--scrollbar-track-color)}.kanban-column__body::-webkit-scrollbar-thumb{background-color:var(--scrollbar-thumb-color);border-radius:var(--wa-border-radius-s)}}.reminder-list{gap:var(--wa-space-s);flex-direction:column;display:flex}.reminder-list__empty{padding:var(--wa-space-xl) var(--wa-space-m);text-align:center;justify-content:center;align-items:center;display:flex}.reminder-list__empty-text{font-size:var(--wa-font-size-s);color:var(--wa-color-text-quiet);margin:0}.reminder-list__group{gap:var(--wa-space-xs);flex-direction:column;display:flex}.reminder-list__group-title{padding:0 var(--wa-space-2xs);font-size:var(--wa-font-size-xs);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-quiet);margin:0}.reminder-list__group-items{gap:var(--wa-space-s);flex-direction:column;display:flex}.reminder-card{gap:var(--wa-space-xs);padding:var(--wa-space-s);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);background-color:var(--wa-color-surface-raised);border-color:var(--wa-color-neutral-border-quiet);box-shadow:var(--wa-shadow-s);cursor:grab;flex-direction:column;transition:opacity .15s,border-color .15s,box-shadow .15s;display:flex}.reminder-card:hover{border-color:var(--wa-color-brand-border-normal);box-shadow:var(--wa-shadow-m)}.reminder-card--dragging{opacity:.35;box-shadow:none;cursor:grabbing;border-style:dashed}.reminder-card__header{justify-content:space-between;align-items:flex-start;gap:var(--wa-space-xs);display:flex}.reminder-card__title{font-size:var(--wa-font-size-m);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-normal);word-break:break-word;margin:0}.reminder-card__actions{justify-content:flex-start;align-items:center;gap:var(--wa-space-2xs);flex-shrink:0;display:flex}.reminder-card__preview{font-size:var(--wa-font-size-s);color:var(--wa-color-text-quiet);-webkit-line-clamp:2;-webkit-box-orient:vertical;margin:0;display:-webkit-box;overflow:hidden}.reminder-card__meta{justify-content:space-between;align-items:center;gap:var(--wa-space-xs);flex-wrap:wrap;display:flex}.reminder-card__date{font-size:var(--wa-font-size-s);color:var(--wa-color-text-quiet)}.reminder-card__date--pending{color:var(--wa-color-brand-fill-loud);font-weight:var(--wa-font-weight-medium)}.reminder-card-overlay{z-index:1000;pointer-events:none;opacity:1;background-color:var(--wa-color-surface-raised);border:var(--wa-border-width-m) solid var(--wa-color-brand-border-loud);box-shadow:var(--wa-shadow-l);cursor:grabbing;transform-origin:50%;margin:0;position:fixed}.reminder-editor{gap:var(--wa-space-m);flex-direction:column;display:flex}.reminder-editor__datetime{gap:var(--wa-space-xs);flex-direction:column;display:flex}.reminder-editor__presets{align-items:center;gap:var(--wa-space-xs);flex-wrap:wrap;display:flex}.reminder-editor__footer{justify-content:flex-end;align-items:center;gap:var(--wa-space-s);flex-shrink:0;display:flex}:is(wa-dialog:not(:defined),wa-drawer:not(:defined),extension-settings-view:not(:defined)){display:none}@media (prefers-reduced-motion:reduce){.kanban-column,.reminder-card{transition:none}}`,le=`.settings-view__section{gap:var(--wa-space-s);padding:var(--wa-space-s);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);flex-direction:column;display:flex}.settings-view__heading{font-size:var(--wa-font-size-s);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-normal);margin:0}.settings-view__field{justify-content:space-between;align-items:center;gap:var(--wa-space-s);display:flex}.settings-view__label{font-size:var(--wa-font-size-xs);color:var(--wa-color-text-normal)}.settings-view__number-input{width:84px;height:32px;padding:0 var(--wa-space-xs);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-s);background-color:var(--wa-color-surface-default);color:var(--wa-color-text-normal);font-family:inherit;font-size:var(--wa-font-size-s);text-align:right}.settings-view__number-input:focus-visible{outline:2px solid var(--wa-color-brand-border);outline-offset:1px}.settings-view__switch-field{padding-top:var(--wa-space-2xs)}.settings-view__switch{font-size:var(--wa-font-size-xs);color:var(--wa-color-text-normal)}`,ue=6,de=`wa-button, button, a, input, textarea`,$=class extends u{constructor(...e){super(...e),this.controller=new I(this),this.pendingDrag=null,this.listenersAttached=!1,this.onWindowPointerMove=e=>{let t=this.pendingDrag;if(!t||e.pointerId!==t.pointerId)return;let n=e.clientX-t.startX,r=e.clientY-t.startY;if(this.controller.draggingId===null){if(Math.hypot(n,r)<ue)return;typeof window<`u`&&window.getSelection()?.removeAllRanges(),this.controller.startDragging(t.record.id,t.status),this.controller.setDragOverlay({record:t.record,status:t.status,left:t.rect.left,top:t.rect.top,width:t.rect.width,dx:n,dy:r})}else this.controller.updateDragOffset(n,r);this.updateDropTargetAtPoint(e.clientX,e.clientY)},this.onWindowPointerUp=e=>{let t=this.pendingDrag;if(!t||e.pointerId!==t.pointerId)return;let n=this.controller.draggingId,r=this.controller.dropTargetStatus;this.cleanupDragSession(),n&&r&&this.controller.handleDropOnColumn(r,n)},this.onWindowKeyDown=e=>{e.key===`Escape`&&this.cleanupDragSession()}}static{this.styles=[f(ce),f(le)]}ensureEditorAssetsLoaded(){this.editorAssetsLoadPromise||=Promise.all([o(()=>import(`./dialog.js`),__vite__mapDeps([7,1,2])),o(()=>import(`./datepicker-input.js`),__vite__mapDeps([8,4,1,5,6]))]).then(()=>void 0)}willUpdate(e){super.willUpdate(e),this.controller.isSettingsOpen&&ae(),this.controller.isEditorOpen&&this.ensureEditorAssetsLoaded()}disconnectedCallback(){super.disconnectedCallback(),this.cleanupDragSession()}attachDragListeners(){this.listenersAttached||typeof window>`u`||(this.listenersAttached=!0,window.addEventListener(`pointermove`,this.onWindowPointerMove),window.addEventListener(`pointerup`,this.onWindowPointerUp),window.addEventListener(`pointercancel`,this.onWindowPointerUp),window.addEventListener(`keydown`,this.onWindowKeyDown))}detachDragListeners(){!this.listenersAttached||typeof window>`u`||(this.listenersAttached=!1,window.removeEventListener(`pointermove`,this.onWindowPointerMove),window.removeEventListener(`pointerup`,this.onWindowPointerUp),window.removeEventListener(`pointercancel`,this.onWindowPointerUp),window.removeEventListener(`keydown`,this.onWindowKeyDown))}cleanupDragSession(){this.pendingDrag=null,this.detachDragListeners(),this.controller.endDragging()}updateDropTargetAtPoint(e,t){let n=this.shadowRoot?.querySelectorAll(`.kanban-column`);if(!n)return;let r=null;for(let i of n){let n=i.getBoundingClientRect(),a=e>=n.left&&e<=n.right,o=t>=n.top&&t<=n.bottom;if(a&&o){r=i.dataset.status??null;break}}this.controller.setDropTarget(r)}handleCardPointerDown(e,t,n){if(e.button!==0||e.target instanceof Element&&e.target.closest(de)!==null)return;let r=e.currentTarget;if(!r)return;let i=r.getBoundingClientRect();this.pendingDrag={pointerId:e.pointerId,record:t,status:n,startX:e.clientX,startY:e.clientY,rect:{left:i.left,top:i.top,width:i.width}},this.attachDragListeners()}renderSettingsButton(e){return l`
      <wa-button
        id="reminder-settings-btn"
        size="s"
        variant=${e?`brand`:`neutral`}
        appearance=${e?`filled`:`outlined`}
        aria-label="設定"
        aria-pressed=${String(e)}
        @click=${()=>this.controller.toggleSettings()}
      >
        <wa-icon name="gear-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for="reminder-settings-btn" trigger="hover">設定</wa-tooltip>
    `}renderAddButton(){return l`
      <wa-button
        id="reminder-add-btn"
        size="s"
        variant="brand"
        aria-label="新規登録"
        @click=${()=>this.controller.openCreateEditor()}
      >
        <wa-icon slot="start" name="plus-solid-full"></wa-icon>
        新規登録
      </wa-button>
      <wa-tooltip for="reminder-add-btn" trigger="hover">
        新規リマインダー作成
      </wa-tooltip>
    `}renderHeader(){let e=this.controller.isSettingsOpen;return l`
      <header class="reminder-shell__bar">
        <div class="reminder-shell__title-group">
          <img
            class="reminder-shell__app-icon"
            src="icons/icon-48.png"
            alt=""
            aria-hidden="true"
            width="24"
            height="24"
          />
          <span class="reminder-shell__title">Re:Minder</span>
        </div>
        <search-input
          class="reminder-shell__search"
          placeholder="リマインドを検索..."
          .value=${this.controller.searchQuery}
          @search-input=${e=>{let t=e.detail;this.controller.setSearchQuery(t.value)}}
        ></search-input>
        <div class="reminder-shell__bar-actions">
          ${this.renderAddButton()} ${this.renderSettingsButton(e)}
        </div>
      </header>
    `}renderColumnList(e){return J({status:e.status,items:e.items,snoozeMinutes:this.controller.settings.snoozeMinutes,draggingId:this.controller.draggingId,onCardPointerDown:(e,t,n)=>this.handleCardPointerDown(e,t,n),onEdit:e=>this.controller.openEditEditor(e,e.scheduledAt===null?``:g(e.scheduledAt)),onSnooze:e=>void this.controller.snoozeByDefault(e),onDelete:e=>void this.controller.moveToTrash(e),onRestore:e=>void this.controller.restoreFromTrash(e),onPurge:e=>void this.controller.purgePermanently(e)})}renderKanbanColumn(e){let t=this.controller.draggingId!==null&&this.controller.draggingFromStatus!==e.status&&this.controller.dropTargetStatus===e.status?`kanban-column kanban-column--drop-target`:`kanban-column`,n=`kanban-column__icon kanban-column__icon--${e.status}`;return l`
      <section
        class=${t}
        data-status=${e.status}
        aria-label=${e.label}
      >
        <header class="kanban-column__header">
          <div class="kanban-column__title-group">
            <wa-icon class=${n} name=${e.icon}></wa-icon>
            <h2 class="kanban-column__title">${e.label}</h2>
          </div>
          <wa-badge class="kanban-column__count" variant="brand" pill>
            ${e.items.length}
          </wa-badge>
        </header>
        <div class="kanban-column__body">${this.renderColumnList(e)}</div>
      </section>
    `}renderBoard(){let e=[{status:`scheduled`,label:`予定`,icon:`calendar-solid-full`,items:this.controller.filteredScheduledReminders},{status:`notified`,label:`通知済`,icon:`bell-solid-full`,items:this.controller.filteredNotifiedReminders},{status:`deleted`,label:`完了`,icon:`calendar-check-solid-full`,items:this.controller.filteredDeletedReminders}];return l`
      <div class="reminder-board">
        ${e.map(e=>this.renderKanbanColumn(e))}
      </div>
    `}renderDragOverlay(){let e=this.controller.dragOverlay;return e?W({...e,snoozeMinutes:this.controller.settings.snoozeMinutes}):d}renderEditorPresets(){return l`
      <div class="reminder-editor__presets">
        <wa-button
          size="xs"
          appearance="outlined"
          variant="neutral"
          @click=${()=>this.controller.applyEditorPresetMinutes(10)}
        >
          10分後
        </wa-button>
        <wa-button
          size="xs"
          appearance="outlined"
          variant="neutral"
          @click=${()=>this.controller.applyEditorPresetMinutes(60)}
        >
          1時間後
        </wa-button>
        <wa-button
          size="xs"
          appearance="outlined"
          variant="neutral"
          @click=${()=>this.controller.applyEditorTomorrowNine()}
        >
          明日 9:00
        </wa-button>
      </div>
    `}renderEditorFields(){let{editorDescription:e,editorDateTimeValue:t,editorError:n}=this.controller;return l`
      <div class="reminder-editor">
        <div class="reminder-editor__datetime">
          <datepicker-input
            label="通知日時"
            enable-time
            default-now
            placeholder="未設定（メモとして保存可）"
            .value=${t}
            @datepicker-change=${e=>{let t=e.detail;this.controller.setEditorDateTimeValue(t.value)}}
          ></datepicker-input>
          ${this.renderEditorPresets()}
        </div>
        <wa-textarea
          label="説明"
          hint="1行目がタイトルとして表示されます"
          rows="6"
          resize="vertical"
          placeholder="リマインド内容を入力..."
          .value=${e}
          @input=${e=>{let t=e.target;this.controller.setEditorDescription(t.value)}}
        ></wa-textarea>
        ${n?l`
                <wa-callout variant="danger" size="s">
                  <wa-icon
                    slot="icon"
                    name="circle-exclamation-solid-full"
                  ></wa-icon>
                  ${n}
                </wa-callout>
              `:``}
      </div>
    `}renderEditorFooter(e){let t=e?`保存`:`登録`;return l`
      <div slot="footer" class="reminder-editor__footer">
        <wa-button
          id="reminder-editor-cancel-btn"
          size="s"
          appearance="outlined"
          variant="neutral"
          aria-label="キャンセル"
          @click=${()=>this.controller.closeEditor()}
        >
          <wa-icon name="xmark-solid-full"></wa-icon>
        </wa-button>
        <wa-tooltip for="reminder-editor-cancel-btn" trigger="hover">
          キャンセル
        </wa-tooltip>
        <wa-button
          id="reminder-editor-submit-btn"
          size="s"
          variant="brand"
          aria-label=${t}
          @click=${()=>void this.controller.saveReminderForm({description:this.controller.editorDescription,dateTimeValue:this.controller.editorDateTimeValue})}
        >
          <wa-icon name="floppy-disk-solid-full"></wa-icon>
        </wa-button>
        <wa-tooltip for="reminder-editor-submit-btn" trigger="hover">
          ${t}
        </wa-tooltip>
      </div>
    `}renderEditorDialog(){if(!this.controller.isEditorOpen)return d;let e=this.controller.editingId!==null;return l`
      <wa-dialog
        class="reminder-shell__editor-dialog"
        label=${e?`リマインダーを編集`:`リマインダーを新規登録`}
        ?open=${this.controller.isEditorOpen}
        @wa-after-hide=${e=>{e.target===e.currentTarget&&this.controller.closeEditor()}}
      >
        ${this.renderEditorFields()} ${this.renderEditorFooter(e)}
      </wa-dialog>
    `}renderSettingsDrawer(){return this.controller.isSettingsOpen?l`
      <wa-drawer
        class="reminder-shell__settings-drawer"
        label="設定"
        placement="end"
        light-dismiss
        ?open=${this.controller.isSettingsOpen}
        @wa-after-hide=${e=>{e.target===e.currentTarget&&this.controller.closeSettings()}}
      >
        ${Q({settings:this.controller.settings,themeMode:this.controller.themeMode,onSaveSettings:e=>void this.controller.updateSettings(e),onChangeTheme:e=>void this.controller.setThemeMode(e)})}
      </wa-drawer>
    `:d}renderBody(){return l`
      ${this.renderHeader()}
      <main class="reminder-shell__body">${this.renderBoard()}</main>
    `}render(){let e=this.controller.draggingId===null?`reminder-shell`:`reminder-shell reminder-shell--dragging`;return l`
      <div class=${e}>
        ${this.renderBody()} ${this.renderDragOverlay()}
        ${this.renderEditorDialog()} ${this.renderSettingsDrawer()}
      </div>
    `}};$=t([p(`reminder-app`)],$);var fe=F();typeof window<`u`&&window.addEventListener(`pagehide`,()=>{fe()});