import{a as e,c as t,i as n,l as r,n as i,o as a,r as o,s,t as c}from"./theme-storage.js";import{A as l,C as u,D as d,E as f,N as ee,S as p,T as m,_ as h,c as g,f as _,g as v,h as y,k as b,n as x,p as S,s as C,u as w,v as T,x as E,y as D}from"./reminder-storage.js";import{r as O,t as k}from"./pending-draft-storage.js";var A=[`ResizeObserver loop completed with undelivered notifications`,`ResizeObserver loop limit exceeded`];function j(e){return typeof e!=`string`||e.length===0?!1:A.some(t=>e.includes(t))}function M(e=globalThis.window===void 0?void 0:globalThis.window){if(!e)return()=>{};let t=e=>{let t=e.message;j(t)&&(e.preventDefault(),e.stopImmediatePropagation())};return e.addEventListener(`error`,t,{capture:!0}),()=>{e.removeEventListener(`error`,t,{capture:!0})}}function N(e){let t=globalThis.chrome;return{connect:e?.connect??t?.runtime?.connect?.bind(t.runtime),getCurrentWindow:e?.getCurrentWindow??t?.windows?.getCurrent?.bind(t.windows),closeWindow:e?.closeWindow??(()=>{globalThis.window!==void 0&&globalThis.window.close()})}}function P(e){return typeof e!=`object`||!e?!1:e.type===`close`}function F(e,t){let n=N(t);if(!n.connect)return()=>{};let r=!1,i=n.connect({name:e});return i.onMessage.addListener(e=>{!r&&P(e)&&n.closeWindow?.()}),n.getCurrentWindow&&n.getCurrentWindow().then(e=>{!r&&typeof e?.id==`number`&&i.postMessage({type:`register`,windowId:e.id})}).catch(()=>{}),()=>{r=!0;try{i.disconnect()}catch{}}}var I=class{constructor(e,t={}){this.unsubscribeStorage=null,this.unsubscribeDraft=null,this.isInitializing=!1,this.reminders=[],this.settings={...l},this.themeMode=`system`,this.activeView=`list`,this.activeTab=`scheduled`,this.searchQuery=``,this.isEditorOpen=!1,this.editingId=null,this.editorDescription=``,this.editorDateTimeValue=``,this.editorError=``,this.host=e,this.deps=t,this.host.addController(this)}hostConnected(){this.unsubscribeStorage=T(()=>{this.refresh()},this.deps.onChanged),this.unsubscribeDraft=O(e=>{this.isInitializing||(k(this.deps.sessionStorage),this.openCreateEditor(e.text))},{onChanged:this.deps.onChanged,areaName:this.deps.pendingDraftAreaName}),this.initialize()}hostDisconnected(){this.unsubscribeStorage?.(),this.unsubscribeStorage=null,this.unsubscribeDraft?.(),this.unsubscribeDraft=null}get storageArea(){return this.deps.localStorage}async initialize(){this.isInitializing=!0;try{let t=e(this.deps.localStorage),[r,i,a,o]=await Promise.all([c(t),g(this.storageArea),S({storage:this.storageArea,now:(this.deps.now??Date.now)()}),k(this.deps.sessionStorage)]);if(this.themeMode=r,n(r),this.settings=i,this.reminders=a,o?.text){this.openCreateEditor(o.text);return}this.host.requestUpdate()}finally{this.isInitializing=!1}}async refresh(){let[e,t]=await Promise.all([g(this.storageArea),C(this.storageArea)]);this.settings=e,this.reminders=t,this.host.requestUpdate()}get scheduledReminders(){return b(this.reminders.filter(e=>e.status===`scheduled`),`scheduled`)}get notifiedReminders(){return b(this.reminders.filter(e=>e.status===`notified`),`notified`)}get deletedReminders(){return b(this.reminders.filter(e=>e.status===`deleted`),`deleted`)}get filteredActiveReminders(){let e=this.activeTab===`scheduled`?this.scheduledReminders:this.activeTab===`notified`?this.notifiedReminders:this.deletedReminders;return u(e,this.searchQuery)}setActiveTab(e){this.activeTab=e,this.host.requestUpdate()}toggleSettings(){this.activeView=this.activeView===`settings`?`list`:`settings`,this.host.requestUpdate()}setSearchQuery(e){this.searchQuery=e,this.host.requestUpdate()}openCreateEditor(e=``){let t=(this.deps.now??Date.now)();this.activeView=`list`,this.editingId=null,this.editorDescription=e,this.editorDateTimeValue=m(t),this.editorError=``,this.isEditorOpen=!0,this.host.requestUpdate()}openEditEditor(e,t){this.editingId=e.id,this.editorDescription=e.description,this.editorDateTimeValue=t,this.editorError=``,this.isEditorOpen=!0,this.host.requestUpdate()}closeEditor(){this.isEditorOpen=!1,this.editorError=``,this.host.requestUpdate()}setEditorDescription(e){this.editorDescription=e,this.editorError=``,this.host.requestUpdate()}setEditorDateTimeValue(e){this.editorDateTimeValue=e,this.editorError=``,this.host.requestUpdate()}applyEditorPresetMinutes(e){let t=(this.deps.now??Date.now)()+e*6e4;this.setEditorDateTimeValue(m(t))}applyEditorTomorrowNine(){let e=(this.deps.now??Date.now)(),t=new Date(e);t.setDate(t.getDate()+1),t.setHours(9,0,0,0),this.setEditorDateTimeValue(m(t.getTime()))}async saveReminderForm(e,t=this.editingId){let n=e.description.trim();if(!n)return this.editorError=`説明を入力してください`,this.host.requestUpdate(),!1;let r=d(e.dateTimeValue);if(r===null)return this.editorError=`有効な日時を選択してください`,this.host.requestUpdate(),!1;let i=(this.deps.now??Date.now)();return t?await D(t,{description:n,scheduledAt:r},{storage:this.storageArea,now:i}):await x({description:n,scheduledAt:r},{storage:this.storageArea,now:i}),this.isEditorOpen=!1,this.editorError=``,await this.refresh(),!0}async snoozeByDefault(e){let t=(this.deps.now??Date.now)();await v(e,this.settings.snoozeMinutes,{storage:this.storageArea,now:t}),await this.refresh()}async moveToTrash(e){let t=(this.deps.now??Date.now)();await h(e,{storage:this.storageArea,now:t}),await this.refresh()}async restoreFromTrash(e){let t=(this.deps.now??Date.now)();await _(e,{storage:this.storageArea,now:t}),await this.refresh()}async purgePermanently(e){await w(e,{storage:this.storageArea}),await this.refresh()}async updateSettings(e){let t=await y(e,this.storageArea);this.settings=t,this.reminders=await S({storage:this.storageArea,now:(this.deps.now??Date.now)()}),this.host.requestUpdate()}async setThemeMode(t){this.themeMode=t,n(t);let r=e(this.deps.localStorage);await i(t,r),this.host.requestUpdate()}};function te(e,n){return t`
    <div class="reminder-card__actions">
      <wa-button
        id="restore-${e.id}"
        size="xs"
        appearance="outlined"
        variant="neutral"
        aria-label="復元"
        @click=${()=>n.onRestore(e.id)}
      >
        <wa-icon name="rotate-left-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for="restore-${e.id}" trigger="hover">
        ゴミ箱から復元
      </wa-tooltip>
      <wa-button
        id="purge-${e.id}"
        size="xs"
        appearance="outlined"
        variant="danger"
        aria-label="完全削除"
        @click=${()=>n.onPurge(e.id)}
      >
        <wa-icon name="trash-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for="purge-${e.id}" trigger="hover">
        完全に削除する
      </wa-tooltip>
    </div>
  `}function L(e,n){return t`
    <wa-button
      id="snooze-${e.id}"
      size="xs"
      appearance="outlined"
      variant="neutral"
      aria-label="スヌーズ"
      @click=${()=>n.onSnooze(e.id)}
    >
      <wa-icon name="clock-rotate-left-solid-full"></wa-icon>
    </wa-button>
    <wa-tooltip for="snooze-${e.id}" trigger="hover">
      ${n.snoozeMinutes}分後にスヌーズ
    </wa-tooltip>
  `}function R(e,n){let r=n.activeTab===`notified`;return t`
    <div class="reminder-card__actions">
      ${r?L(e,n):``}
      <wa-button
        id="edit-${e.id}"
        size="xs"
        appearance="outlined"
        variant="neutral"
        aria-label="編集"
        @click=${()=>n.onEdit(e)}
      >
        <wa-icon name="pen-to-square-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for="edit-${e.id}" trigger="hover">編集</wa-tooltip>
      <wa-button
        id="delete-${e.id}"
        size="xs"
        appearance="outlined"
        variant="danger"
        aria-label="削除"
        @click=${()=>n.onDelete(e.id)}
      >
        <wa-icon name="trash-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for="delete-${e.id}" trigger="hover">
        ゴミ箱へ移動
      </wa-tooltip>
    </div>
  `}function z(e,t){return t.activeTab===`deleted`?te(e,t):R(e,t)}function B(e,n){let r=n===`notified`?e.notifiedAt??e.scheduledAt:n===`deleted`?e.deletedAt??e.updatedAt:e.scheduledAt,i=n===`notified`?`通知: ${f(r)}`:n===`deleted`?`削除: ${f(r)}`:f(r);return t`
    <div class="reminder-card__meta">
      <span class="reminder-card__date">${i}</span>
      ${e.snoozedCount>0?t`
              <wa-tag size="s" variant="warning">
                スヌーズ ${e.snoozedCount}回
              </wa-tag>
            `:``}
    </div>
  `}function V(e,n){let r=E(e.description),i=p(e.description);return t`
    <article class="reminder-card">
      <div class="reminder-card__header">
        <h3 class="reminder-card__title">${r}</h3>
        ${z(e,n)}
      </div>
      ${i?t`<p class="reminder-card__preview">${i}</p>`:``}
      ${B(e,n.activeTab)}
    </article>
  `}function H(e){return e===`notified`?`通知済みのリマインダーはありません。`:e===`deleted`?`ゴミ箱は空です。`:`予定されているリマインダーはありません。`}function U(e){return e.items.length===0?t`
      <div class="reminder-list__empty">
        <p class="reminder-list__empty-text">
          ${H(e.activeTab)}
        </p>
      </div>
    `:t`
    <div class="reminder-list">
      ${e.items.map(t=>V(t,e))}
    </div>
  `}var W=`0.1.0`,G=[{value:`light`,id:`theme-btn-light`,label:`ライト`,icon:`sun-solid-full`},{value:`dark`,id:`theme-btn-dark`,label:`ダーク`,icon:`moon-solid-full`},{value:`system`,id:`theme-btn-system`,label:`システム`,icon:`display-solid-full`}];function K(e){return t`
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
  `}function q(e){return t`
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
  `}function J(e){let{settings:n,onSaveSettings:r}=e;return t`
    <section class="settings-view__section">
      <h2 class="settings-view__heading">通知・削除サイクル設定</h2>
      ${K({id:`setting-snooze-minutes`,label:`スヌーズ時間（分）`,value:n.snoozeMinutes,max:1440,onChange:e=>r({...n,snoozeMinutes:e})})}
      ${K({id:`setting-auto-trash-days`,label:`通知後の自動論理削除までの日数（日）`,value:n.autoTrashDays,max:365,onChange:e=>r({...n,autoTrashDays:e})})}
      ${K({id:`setting-auto-purge-days`,label:`論理削除後の自動完全削除までの日数（日）`,value:n.autoPurgeDays,max:365,onChange:e=>r({...n,autoPurgeDays:e})})}
      ${q({id:`setting-os-notification`,label:`OS通知を表示`,checked:n.osNotification,onToggle:e=>r({...n,osNotification:e})})}
      ${q({id:`setting-persistent-popup`,label:`操作するまで閉じない通知ウィンドウを表示`,checked:n.persistentPopup,onToggle:e=>r({...n,persistentPopup:e})})}
    </section>
  `}function Y(e,n){return t`
    <section class="settings-view__section">
      <div class="settings-view__theme-row">
        <h2 class="settings-view__heading">カラーテーマ</h2>
        <wa-button-group label="テーマ切り替え">
          ${G.map(r=>{let i=e===r.value;return t`
              <wa-button
                id=${r.id}
                size="s"
                variant="neutral"
                appearance=${i?`filled`:`plain`}
                aria-label=${r.label}
                aria-pressed=${i?`true`:`false`}
                @click=${()=>n(r.value)}
              >
                <wa-icon name=${r.icon}></wa-icon>
              </wa-button>
            `})}
        </wa-button-group>
      </div>
      ${G.map(e=>t`
          <wa-tooltip for=${e.id} trigger="hover">
            ${e.label}
          </wa-tooltip>
        `)}
    </section>
  `}function X(e){return t`
    <section class="settings-view__section">
      <h2 class="settings-view__heading">ショートカット・アプリ情報</h2>
      <p class="settings-view__description">
        既定のショートカット
        <code class="settings-view__code">Alt+Shift+R</code>
        でサイドパネルを開閉できます（変更は
        <code class="settings-view__code">chrome://extensions/shortcuts</code>
        ）。
      </p>
      <div class="settings-view__info-row">
        <span class="settings-view__info-name">Reminder</span>
        <span class="settings-view__version">v${e}</span>
      </div>
    </section>
  `}function Z(e){let n=e.appVersion??W;return t`
    <div class="settings-view">
      ${J(e)}
      ${Y(e.themeMode,e.onChangeTheme)}
      ${X(n)}
    </div>
  `}var Q=`:host{background-color:var(--wa-color-surface-lowered);width:100%;height:100%;color:var(--wa-color-text-normal);font-family:Segoe UI,BIZ UD Gothic,Yu Gothic UI,Meiryo,sans-serif;display:block}.reminder-shell{flex-direction:column;width:100%;height:100%;display:flex;position:relative}.reminder-shell__bar{box-sizing:content-box;justify-content:space-between;align-items:center;gap:var(--wa-space-s);height:54px;padding:0 var(--wa-space-s);border-bottom:var(--wa-border-width-s) solid var(--wa-color-surface-border);background-color:var(--wa-color-surface-default);flex-shrink:0;display:flex}.reminder-shell__title{font-size:var(--wa-font-size-m);font-weight:var(--wa-font-weight-semibold)}.reminder-shell__bar-actions{align-items:center;gap:var(--wa-space-xs);flex-shrink:0;display:flex}.reminder-shell__body{flex-direction:column;flex:1;min-height:0;display:flex}.reminder-shell__toolbar{gap:var(--wa-space-2xs);padding:0 var(--wa-space-s) var(--wa-space-s);border-bottom:var(--wa-border-width-s) solid var(--wa-color-surface-border);background-color:var(--wa-color-surface-default);flex-direction:column;flex-shrink:0;display:flex}.reminder-shell__tabs-row{box-sizing:content-box;justify-content:space-between;align-items:center;gap:var(--wa-space-xs);height:54px;display:flex}.reminder-shell__tab-icon{margin-inline-end:var(--wa-space-3xs)}.reminder-shell__tab-badge{align-items:center;margin-inline-start:var(--wa-space-3xs);display:inline-flex}.reminder-shell__tab-count{font-size:var(--wa-font-size-3xs);padding:var(--wa-space-3xs) var(--wa-space-2xs);min-width:1em}.reminder-shell__fab{z-index:10;position:absolute;inset-block-end:var(--wa-space-m);inset-inline-end:var(--wa-space-m)}.reminder-shell__fab-button::part(base){box-shadow:var(--wa-shadow-l)}.reminder-shell__tabs{flex:1;min-width:0;display:flex}.reminder-shell__tabs::part(base){flex:1;width:100%}.reminder-shell__tab-button{--wa-form-control-padding-inline:calc(var(--wa-space-2xs) + var(--wa-space-3xs));flex:auto}.reminder-shell__tab-button[aria-pressed=true]{z-index:1}.reminder-shell__list-scroll{min-height:0;padding:var(--wa-space-m);flex:1;overflow-y:auto}.reminder-shell__list-scroll--with-fab{padding-bottom:var(--wa-space-4xl)}.reminder-list{gap:var(--wa-space-s);flex-direction:column;display:flex}.reminder-list__empty{padding:var(--wa-space-xl) var(--wa-space-m);text-align:center;justify-content:center;align-items:center;display:flex}.reminder-list__empty-text{font-size:var(--wa-font-size-s);color:var(--wa-color-text-quiet);margin:0}.reminder-card{gap:var(--wa-space-xs);padding:var(--wa-space-s);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);flex-direction:column;display:flex}.reminder-card__header{justify-content:space-between;align-items:flex-start;gap:var(--wa-space-xs);display:flex}.reminder-card__title{font-size:var(--wa-font-size-s);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-normal);word-break:break-word;margin:0}.reminder-card__actions{align-items:center;gap:var(--wa-space-2xs);flex-shrink:0;display:flex}.reminder-card__preview{font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet);-webkit-line-clamp:2;-webkit-box-orient:vertical;margin:0;display:-webkit-box;overflow:hidden}.reminder-card__meta{justify-content:space-between;align-items:center;gap:var(--wa-space-xs);flex-wrap:wrap;display:flex}.reminder-card__date{font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet)}.reminder-editor{gap:var(--wa-space-m);flex-direction:column;display:flex}.reminder-editor__datetime{gap:var(--wa-space-xs);flex-direction:column;display:flex}.reminder-editor__presets{align-items:center;gap:var(--wa-space-xs);flex-wrap:wrap;display:flex}.reminder-editor__footer{justify-content:flex-end;align-items:center;gap:var(--wa-space-s);display:flex}`,ne=`.settings-view{gap:var(--wa-space-m);padding:var(--wa-space-m);flex-direction:column;display:flex}.settings-view__section{gap:var(--wa-space-s);padding:var(--wa-space-s);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);flex-direction:column;display:flex}.settings-view__heading{font-size:var(--wa-font-size-s);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-normal);margin:0}.settings-view__field{justify-content:space-between;align-items:center;gap:var(--wa-space-s);display:flex}.settings-view__label{font-size:var(--wa-font-size-xs);color:var(--wa-color-text-normal)}.settings-view__number-input{width:84px;height:32px;padding:0 var(--wa-space-xs);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-s);background-color:var(--wa-color-surface-default);color:var(--wa-color-text-normal);font-family:inherit;font-size:var(--wa-font-size-s);text-align:right}.settings-view__number-input:focus-visible{outline:2px solid var(--wa-color-brand-border);outline-offset:1px}.settings-view__switch-field{padding-top:var(--wa-space-2xs)}.settings-view__switch{font-size:var(--wa-font-size-xs);color:var(--wa-color-text-normal)}.settings-view__theme-row{justify-content:space-between;align-items:center;gap:var(--wa-space-s);display:flex}.settings-view__description{font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet);margin:0;line-height:1.5}.settings-view__code{padding:1px var(--wa-space-2xs);border-radius:var(--wa-border-radius-s);background-color:var(--wa-color-surface-lowered);font-size:var(--wa-font-size-xs);color:var(--wa-color-text-normal)}.settings-view__info-row{padding-top:var(--wa-space-xs);border-top:var(--wa-border-width-s) solid var(--wa-color-surface-border);justify-content:space-between;align-items:center;display:flex}.settings-view__info-name{font-size:var(--wa-font-size-s);font-weight:var(--wa-font-weight-semibold)}.settings-view__version{font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet)}`,$=class extends s{constructor(...e){super(...e),this.controller=new I(this)}static{this.styles=[r(Q),r(ne)]}renderHeaderActions(e){return t`
      <div class="reminder-shell__bar-actions">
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
        <wa-tooltip for="reminder-settings-btn" trigger="hover"
          >設定</wa-tooltip
        >
      </div>
    `}renderFloatingAddButton(){return this.controller.activeView!==`list`||this.controller.activeTab!==`scheduled`?``:t`
      <div class="reminder-shell__fab">
        <wa-button
          id="reminder-add-btn"
          class="reminder-shell__fab-button"
          pill
          size="l"
          variant="brand"
          aria-label="新規リマインダー作成"
          @click=${()=>this.controller.openCreateEditor()}
        >
          <wa-icon name="plus-solid-full"></wa-icon>
        </wa-button>
        <wa-tooltip for="reminder-add-btn" trigger="hover" placement="left">
          新規登録
        </wa-tooltip>
      </div>
    `}renderTabButton(e){let n=this.controller.activeTab===e.id;return t`
      <wa-button
        class="reminder-shell__tab-button"
        size="s"
        variant=${n?`brand`:`neutral`}
        appearance=${n?`filled-outlined`:`outlined`}
        aria-pressed=${String(n)}
        @click=${()=>this.controller.setActiveTab(e.id)}
      >
        <wa-icon
          class="reminder-shell__tab-icon"
          slot="start"
          name=${e.icon}
        ></wa-icon>
        ${e.label}
        <span slot="end" class="reminder-shell__tab-badge">
          <wa-badge class="reminder-shell__tab-count" variant="neutral" pill>
            ${e.count}
          </wa-badge>
        </span>
      </wa-button>
    `}renderTabsAndSearch(){let e=[{id:`scheduled`,label:`予定`,icon:`calendar-solid-full`,count:this.controller.scheduledReminders.length},{id:`notified`,label:`通知済`,icon:`bell-solid-full`,count:this.controller.notifiedReminders.length},{id:`deleted`,label:`ゴミ箱`,icon:`trash-solid-full`,count:this.controller.deletedReminders.length}];return t`
      <div class="reminder-shell__toolbar">
        <div class="reminder-shell__tabs-row">
          <wa-button-group class="reminder-shell__tabs" label="一覧切り替え">
            ${e.map(e=>this.renderTabButton(e))}
          </wa-button-group>
          ${this.renderHeaderActions(!1)}
        </div>
        <search-input
          placeholder="リマインドを検索..."
          .value=${this.controller.searchQuery}
          @search-input=${e=>{let t=e.detail;this.controller.setSearchQuery(t.value)}}
        ></search-input>
      </div>
    `}renderEditorPresets(){return t`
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
    `}renderEditorFields(){let{editorDescription:e,editorDateTimeValue:n,editorError:r}=this.controller;return t`
      <div class="reminder-editor">
        <div class="reminder-editor__datetime">
          <datepicker-input
            label="通知日時"
            enable-time
            default-now
            required
            placeholder="日時を選択..."
            .value=${n}
            @datepicker-change=${e=>{let t=e.detail;this.controller.setEditorDateTimeValue(t.value)}}
          ></datepicker-input>
          ${this.renderEditorPresets()}
        </div>
        <wa-textarea
          label="説明"
          hint="1行目がタイトルとして表示されます"
          rows="4"
          resize="vertical"
          placeholder="リマインド内容を入力..."
          .value=${e}
          @input=${e=>{let t=e.target;this.controller.setEditorDescription(t.value)}}
        ></wa-textarea>
        ${r?t`
                <wa-callout variant="danger" size="s">
                  <wa-icon
                    slot="icon"
                    name="circle-exclamation-solid-full"
                  ></wa-icon>
                  ${r}
                </wa-callout>
              `:``}
      </div>
    `}renderEditorFooter(e){let n=e?`保存`:`登録`;return t`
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
          aria-label=${n}
          @click=${()=>void this.controller.saveReminderForm({description:this.controller.editorDescription,dateTimeValue:this.controller.editorDateTimeValue})}
        >
          <wa-icon name="floppy-disk-solid-full"></wa-icon>
        </wa-button>
        <wa-tooltip for="reminder-editor-submit-btn" trigger="hover">
          ${n}
        </wa-tooltip>
      </div>
    `}renderEditorDialog(){let e=this.controller.editingId!==null;return t`
      <wa-dialog
        label=${e?`リマインダーを編集`:`リマインダーを新規登録`}
        ?open=${this.controller.isEditorOpen}
        @wa-after-hide=${e=>{e.target===e.currentTarget&&this.controller.closeEditor()}}
      >
        ${this.renderEditorFields()} ${this.renderEditorFooter(e)}
      </wa-dialog>
    `}renderBody(){if(this.controller.activeView===`settings`)return t`
        <header class="reminder-shell__bar">
          <span class="reminder-shell__title">設定</span>
          ${this.renderHeaderActions(!0)}
        </header>
        <main class="reminder-shell__body">
          ${Z({settings:this.controller.settings,themeMode:this.controller.themeMode,onSaveSettings:e=>void this.controller.updateSettings(e),onChangeTheme:e=>void this.controller.setThemeMode(e)})}
        </main>
      `;let e=this.controller.activeTab===`scheduled`?`reminder-shell__list-scroll reminder-shell__list-scroll--with-fab`:`reminder-shell__list-scroll`;return t`
      <main class="reminder-shell__body">
        ${this.renderTabsAndSearch()}
        <div class=${e}>
          ${U({activeTab:this.controller.activeTab,items:this.controller.filteredActiveReminders,snoozeMinutes:this.controller.settings.snoozeMinutes,onEdit:e=>this.controller.openEditEditor(e,m(e.scheduledAt)),onSnooze:e=>void this.controller.snoozeByDefault(e),onDelete:e=>void this.controller.moveToTrash(e),onRestore:e=>void this.controller.restoreFromTrash(e),onPurge:e=>void this.controller.purgePermanently(e)})}
        </div>
      </main>
    `}render(){return t`
      <div class="reminder-shell">
        ${this.renderBody()} ${this.renderFloatingAddButton()}
        ${this.renderEditorDialog()}
      </div>
    `}};$=o([a(`reminder-app`)],$);var re=F(ee),ie=M();typeof window<`u`&&window.addEventListener(`pagehide`,()=>{re(),ie()});