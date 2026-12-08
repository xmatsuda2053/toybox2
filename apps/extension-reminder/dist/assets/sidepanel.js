import{a as e,c as t,d as n,f as r,i,l as a,n as o,o as s,r as c,s as l,t as u,u as d}from"./theme-storage.js";import{A as f,C as p,D as m,E as h,N as g,S as _,T as v,_ as y,c as b,f as ee,g as x,h as S,k as C,n as w,p as T,s as E,u as D,v as O,x as k,y as A}from"./reminder-storage.js";import{r as j,t as M}from"./pending-draft-storage.js";var N=[`ResizeObserver loop completed with undelivered notifications`,`ResizeObserver loop limit exceeded`];function P(e){return typeof e!=`string`||e.length===0?!1:N.some(t=>e.includes(t))}function F(e=globalThis.window===void 0?void 0:globalThis.window){if(!e)return()=>{};let t=e=>{let t=e.message;P(t)&&(e.preventDefault(),e.stopImmediatePropagation())};return e.addEventListener(`error`,t,{capture:!0}),()=>{e.removeEventListener(`error`,t,{capture:!0})}}function I(e){let t=globalThis.chrome;return{connect:e?.connect??t?.runtime?.connect?.bind(t.runtime),getCurrentWindow:e?.getCurrentWindow??t?.windows?.getCurrent?.bind(t.windows),closeWindow:e?.closeWindow??(()=>{globalThis.window!==void 0&&globalThis.window.close()})}}function L(e){return typeof e!=`object`||!e?!1:e.type===`close`}function R(e,t){let n=I(t);if(!n.connect)return()=>{};let r=!1,i=n.connect({name:e});return i.onMessage.addListener(e=>{!r&&L(e)&&n.closeWindow?.()}),n.getCurrentWindow&&n.getCurrentWindow().then(e=>{!r&&typeof e?.id==`number`&&i.postMessage({type:`register`,windowId:e.id})}).catch(()=>{}),()=>{r=!0;try{i.disconnect()}catch{}}}var z=class{constructor(e,t={}){this.unsubscribeStorage=null,this.unsubscribeDraft=null,this.isInitializing=!1,this.reminders=[],this.settings={...f},this.themeMode=`system`,this.activeView=`list`,this.activeTab=`scheduled`,this.searchQuery=``,this.isEditorOpen=!1,this.editingId=null,this.editorDescription=``,this.editorDateTimeValue=``,this.editorError=``,this.host=e,this.deps=t,this.host.addController(this)}hostConnected(){this.unsubscribeStorage=O(()=>{this.refresh()},this.deps.onChanged),this.unsubscribeDraft=j(e=>{this.isInitializing||(M(this.deps.sessionStorage),this.openCreateEditor(e.text))},{onChanged:this.deps.onChanged,areaName:this.deps.pendingDraftAreaName}),this.initialize()}hostDisconnected(){this.unsubscribeStorage?.(),this.unsubscribeStorage=null,this.unsubscribeDraft?.(),this.unsubscribeDraft=null}get storageArea(){return this.deps.localStorage}async initialize(){this.isInitializing=!0;try{let t=e(this.deps.localStorage),[n,r,a,o]=await Promise.all([u(t),b(this.storageArea),T({storage:this.storageArea,now:(this.deps.now??Date.now)()}),M(this.deps.sessionStorage)]);if(this.themeMode=n,i(n),this.settings=r,this.reminders=a,o?.text){this.openCreateEditor(o.text);return}this.host.requestUpdate()}finally{this.isInitializing=!1}}async refresh(){let[e,t]=await Promise.all([b(this.storageArea),E(this.storageArea)]);this.settings=e,this.reminders=t,this.host.requestUpdate()}get scheduledReminders(){return C(this.reminders.filter(e=>e.status===`scheduled`),`scheduled`)}get notifiedReminders(){return C(this.reminders.filter(e=>e.status===`notified`),`notified`)}get deletedReminders(){return C(this.reminders.filter(e=>e.status===`deleted`),`deleted`)}get filteredActiveReminders(){let e=this.activeTab===`scheduled`?this.scheduledReminders:this.activeTab===`notified`?this.notifiedReminders:this.deletedReminders;return p(e,this.searchQuery)}setActiveTab(e){this.activeTab=e,this.host.requestUpdate()}toggleSettings(){this.activeView=this.activeView===`settings`?`list`:`settings`,this.host.requestUpdate()}setSearchQuery(e){this.searchQuery=e,this.host.requestUpdate()}openCreateEditor(e=``){let t=(this.deps.now??Date.now)();this.activeView=`list`,this.editingId=null,this.editorDescription=e,this.editorDateTimeValue=v(t),this.editorError=``,this.isEditorOpen=!0,this.host.requestUpdate()}openEditEditor(e,t){this.editingId=e.id,this.editorDescription=e.description,this.editorDateTimeValue=t,this.editorError=``,this.isEditorOpen=!0,this.host.requestUpdate()}closeEditor(){this.isEditorOpen=!1,this.editorError=``,this.host.requestUpdate()}setEditorDescription(e){this.editorDescription=e,this.editorError=``,this.host.requestUpdate()}setEditorDateTimeValue(e){this.editorDateTimeValue=e,this.editorError=``,this.host.requestUpdate()}applyEditorPresetMinutes(e){let t=(this.deps.now??Date.now)()+e*6e4;this.setEditorDateTimeValue(v(t))}applyEditorTomorrowNine(){let e=(this.deps.now??Date.now)(),t=new Date(e);t.setDate(t.getDate()+1),t.setHours(9,0,0,0),this.setEditorDateTimeValue(v(t.getTime()))}async saveReminderForm(e,t=this.editingId){let n=e.description.trim();if(!n)return this.editorError=`説明を入力してください`,this.host.requestUpdate(),!1;let r=m(e.dateTimeValue);if(r===null)return this.editorError=`有効な日時を選択してください`,this.host.requestUpdate(),!1;let i=(this.deps.now??Date.now)();return t?await A(t,{description:n,scheduledAt:r},{storage:this.storageArea,now:i}):await w({description:n,scheduledAt:r},{storage:this.storageArea,now:i}),this.isEditorOpen=!1,this.editorError=``,await this.refresh(),!0}async snoozeByDefault(e){let t=(this.deps.now??Date.now)();await x(e,this.settings.snoozeMinutes,{storage:this.storageArea,now:t}),await this.refresh()}async moveToTrash(e){let t=(this.deps.now??Date.now)();await y(e,{storage:this.storageArea,now:t}),await this.refresh()}async restoreFromTrash(e){let t=(this.deps.now??Date.now)();await ee(e,{storage:this.storageArea,now:t}),await this.refresh()}async purgePermanently(e){await D(e,{storage:this.storageArea}),await this.refresh()}async updateSettings(e){let t=await S(e,this.storageArea);this.settings=t,this.reminders=await T({storage:this.storageArea,now:(this.deps.now??Date.now)()}),this.host.requestUpdate()}async setThemeMode(t){this.themeMode=t,i(t);let n=e(this.deps.localStorage);await o(t,n),this.host.requestUpdate()}};function B(e,t){return n`
    <div class="reminder-card__actions">
      <wa-button
        id="restore-${e.id}"
        size="xs"
        appearance="outlined"
        variant="neutral"
        aria-label="復元"
        @click=${()=>t.onRestore(e.id)}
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
        @click=${()=>t.onPurge(e.id)}
      >
        <wa-icon name="trash-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for="purge-${e.id}" trigger="hover">
        完全に削除する
      </wa-tooltip>
    </div>
  `}function te(e,t){return n`
    <wa-button
      id="snooze-${e.id}"
      size="xs"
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
  `}function V(e,t){let r=t.activeTab===`notified`;return n`
    <div class="reminder-card__actions">
      ${r?te(e,t):``}
      <wa-button
        id="edit-${e.id}"
        size="xs"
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
        size="xs"
        appearance="outlined"
        variant="danger"
        aria-label="削除"
        @click=${()=>t.onDelete(e.id)}
      >
        <wa-icon name="trash-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for="delete-${e.id}" trigger="hover">
        ゴミ箱へ移動
      </wa-tooltip>
    </div>
  `}function H(e,t){return t.activeTab===`deleted`?B(e,t):V(e,t)}function U(e,t){let r=t===`notified`?e.notifiedAt??e.scheduledAt:t===`deleted`?e.deletedAt??e.updatedAt:e.scheduledAt,i=t===`notified`?`通知: ${h(r)}`:t===`deleted`?`削除: ${h(r)}`:h(r);return n`
    <div class="reminder-card__meta">
      <span class="reminder-card__date">${i}</span>
      ${e.snoozedCount>0?n`
              <wa-tag size="s" variant="warning">
                スヌーズ ${e.snoozedCount}回
              </wa-tag>
            `:``}
    </div>
  `}function W(e,t){let r=k(e.description),i=_(e.description);return n`
    <article class="reminder-card">
      <div class="reminder-card__header">
        <h3 class="reminder-card__title">${r}</h3>
        ${H(e,t)}
      </div>
      ${i?n`<p class="reminder-card__preview">${i}</p>`:``}
      ${U(e,t.activeTab)}
    </article>
  `}function G(e){return e===`notified`?`通知済みのリマインダーはありません。`:e===`deleted`?`ゴミ箱は空です。`:`予定されているリマインダーはありません。`}function K(e){return e.items.length===0?n`
      <div class="reminder-list__empty">
        <p class="reminder-list__empty-text">
          ${G(e.activeTab)}
        </p>
      </div>
    `:n`
    <div class="reminder-list">
      ${e.items.map(t=>W(t,e))}
    </div>
  `}var q=`:host{display:block}.extension-settings{gap:var(--extension-settings-gap,var(--wa-space-s));flex-direction:column;display:flex}.extension-settings__section{gap:var(--wa-space-xs);padding:var(--wa-space-m);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);flex-direction:column;display:flex}.extension-settings__theme-row{justify-content:space-between;align-items:center;gap:var(--wa-space-s);display:flex}.extension-settings__heading{font-size:var(--wa-font-size-m);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-normal);margin:0}.extension-settings__description{font-size:var(--wa-font-size-s);color:var(--wa-color-text-quiet);margin:0;line-height:1.5}.extension-settings__shortcut-code{padding:var(--wa-space-3xs) var(--wa-space-xs);border-radius:var(--wa-border-radius-s);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);background-color:var(--wa-color-surface-lowered);font-family:monospace;font-size:var(--wa-font-size-s);white-space:nowrap;display:inline-block}.extension-settings__nowrap{white-space:nowrap}.extension-settings__shortcut-list{padding-left:var(--wa-space-m);font-size:var(--wa-font-size-s);color:var(--wa-color-text-quiet);margin:0;line-height:1.6}.extension-settings__shortcut-url{font-family:monospace;font-size:var(--wa-font-size-xs);white-space:nowrap}.extension-settings__info-row{justify-content:space-between;align-items:center;gap:var(--wa-space-s);font-size:var(--wa-font-size-s);display:flex}.extension-settings__info-name{color:var(--wa-color-text-normal);font-weight:var(--wa-font-weight-medium)}.extension-settings__version{color:var(--wa-color-text-quiet);font-variant-numeric:tabular-nums}`,J=[{value:`light`,id:`theme-btn-light`,label:`ライト`,icon:`sun-solid-full`},{value:`dark`,id:`theme-btn-dark`,label:`ダーク`,icon:`moon-solid-full`},{value:`system`,id:`theme-btn-system`,label:`システム`,icon:`display-solid-full`}],Y=class extends a{constructor(...e){super(...e),this.themeMode=`system`,this.appName=``,this.appVersion=`0.0.0`,this.shortcutKey=``,this.shortcutMode=`full`}static{this.styles=r(q)}selectTheme(e){s(this,`extension-theme-change`,{detail:{mode:e}})}renderThemeButton(e){let t=this.themeMode===e.value;return n`
      <wa-button
        id=${e.id}
        size="s"
        variant="neutral"
        appearance=${t?`filled`:`plain`}
        aria-label=${e.label}
        aria-pressed=${t?`true`:`false`}
        @click=${()=>this.selectTheme(e.value)}
      >
        <wa-icon name=${e.icon}></wa-icon>
      </wa-button>
    `}renderThemeSection(){return n`
      <section class="extension-settings__section">
        <div class="extension-settings__theme-row">
          <h2 class="extension-settings__heading">カラーテーマ</h2>
          <wa-button-group label="テーマ切り替え">
            ${J.map(e=>this.renderThemeButton(e))}
          </wa-button-group>
        </div>
        ${J.map(e=>n`
            <wa-tooltip for=${e.id} trigger="hover">
              ${e.label}
            </wa-tooltip>
          `)}
      </section>
    `}renderFullShortcutSection(){return this.shortcutKey?n`
      <section class="extension-settings__section">
        <h2 class="extension-settings__heading">キーボードショートカット</h2>
        <p class="extension-settings__description">
          既定のショートカット
          <span class="extension-settings__shortcut-code"
            >${this.shortcutKey}</span
          >
          でどのタブからでも
          <span class="extension-settings__nowrap">${this.appName}</span>
          サイドパネルを開閉できます。
        </p>
        <p class="extension-settings__description">
          キー変更や未割り当て時の確認は、各ブラウザのショートカット設定画面から行えます。
        </p>
        <ul class="extension-settings__shortcut-list">
          <li>
            Chrome:
            <code class="extension-settings__shortcut-url"
              >chrome://extensions/shortcuts</code
            >
          </li>
          <li>
            Edge:
            <code class="extension-settings__shortcut-url"
              >edge://extensions/shortcuts</code
            >
          </li>
        </ul>
      </section>
    `:d}renderAppInfoSection(){return n`
      <section class="extension-settings__section">
        <h2 class="extension-settings__heading">アプリ情報</h2>
        <div class="extension-settings__info-row">
          <span class="extension-settings__info-name">${this.appName}</span>
          <span class="extension-settings__version">v${this.appVersion}</span>
        </div>
      </section>
    `}renderCompactInfoSection(){return n`
      <section class="extension-settings__section">
        <h2 class="extension-settings__heading">ショートカット・アプリ情報</h2>
        ${this.shortcutKey?n`
                <p class="extension-settings__description">
                  既定のショートカット
                  <code class="extension-settings__shortcut-code"
                    >${this.shortcutKey}</code
                  >
                  でサイドパネルを開閉できます（変更は
                  <code class="extension-settings__shortcut-url"
                    >chrome://extensions/shortcuts</code
                  >
                  ）。
                </p>
              `:d}
        <div class="extension-settings__info-row">
          <span class="extension-settings__info-name">${this.appName}</span>
          <span class="extension-settings__version">v${this.appVersion}</span>
        </div>
      </section>
    `}render(){return n`
      <div class="extension-settings">
        <slot name="before-theme"></slot>
        ${this.renderThemeSection()}
        <slot></slot>
        ${this.shortcutMode===`compact`?this.renderCompactInfoSection():n`
                ${this.renderFullShortcutSection()}
                ${this.renderAppInfoSection()}
              `}
      </div>
    `}};c([l({type:String,attribute:`theme-mode`})],Y.prototype,`themeMode`,void 0),c([l({type:String,attribute:`app-name`})],Y.prototype,`appName`,void 0),c([l({type:String,attribute:`app-version`})],Y.prototype,`appVersion`,void 0),c([l({type:String,attribute:`shortcut-key`})],Y.prototype,`shortcutKey`,void 0),c([l({type:String,attribute:`shortcut-mode`})],Y.prototype,`shortcutMode`,void 0),Y=c([t(`extension-settings-view`)],Y);var X=`0.2.0`;function Z(e){return n`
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
  `}function Q(e){return n`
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
  `}function ne(e){let{settings:t,onSaveSettings:r}=e;return n`
    <section slot="before-theme" class="settings-view__section">
      <h2 class="settings-view__heading">通知・削除サイクル設定</h2>
      ${Z({id:`setting-snooze-minutes`,label:`スヌーズ時間（分）`,value:t.snoozeMinutes,max:1440,onChange:e=>r({...t,snoozeMinutes:e})})}
      ${Z({id:`setting-auto-trash-days`,label:`通知後の自動論理削除までの日数（日）`,value:t.autoTrashDays,max:365,onChange:e=>r({...t,autoTrashDays:e})})}
      ${Z({id:`setting-auto-purge-days`,label:`論理削除後の自動完全削除までの日数（日）`,value:t.autoPurgeDays,max:365,onChange:e=>r({...t,autoPurgeDays:e})})}
      ${Q({id:`setting-os-notification`,label:`OS通知を表示`,checked:t.osNotification,onToggle:e=>r({...t,osNotification:e})})}
      ${Q({id:`setting-persistent-popup`,label:`操作するまで閉じない通知ウィンドウを表示`,checked:t.persistentPopup,onToggle:e=>r({...t,persistentPopup:e})})}
    </section>
  `}function re(e){let t=e.appVersion??X;return n`
    <div class="settings-view">
      <extension-settings-view
        theme-mode=${e.themeMode}
        app-name="Reminder"
        app-version=${t}
        shortcut-key="Alt+Shift+R"
        shortcut-mode="compact"
        @extension-theme-change=${t=>e.onChangeTheme(t.detail.mode)}
      >
        ${ne(e)}
      </extension-settings-view>
    </div>
  `}var ie=`:host{background-color:var(--wa-color-surface-lowered);width:100%;height:100%;color:var(--wa-color-text-normal);font-family:Segoe UI,BIZ UD Gothic,Yu Gothic UI,Meiryo,sans-serif;display:block}.reminder-shell{flex-direction:column;width:100%;height:100%;display:flex;position:relative}.reminder-shell__bar{box-sizing:content-box;justify-content:space-between;align-items:center;gap:var(--wa-space-s);height:54px;padding:0 var(--wa-space-s);border-bottom:var(--wa-border-width-s) solid var(--wa-color-surface-border);background-color:var(--wa-color-surface-default);flex-shrink:0;display:flex}.reminder-shell__title{font-size:var(--wa-font-size-m);font-weight:var(--wa-font-weight-semibold)}.reminder-shell__bar-actions{justify-content:flex-start;align-items:center;gap:var(--wa-space-xs);flex-shrink:0;display:flex}.reminder-shell__body{flex-direction:column;flex:1;min-height:0;display:flex}.reminder-shell__toolbar{gap:var(--wa-space-2xs);padding:0 var(--wa-space-s) var(--wa-space-s);border-bottom:var(--wa-border-width-s) solid var(--wa-color-surface-border);background-color:var(--wa-color-surface-default);flex-direction:column;flex-shrink:0;display:flex}.reminder-shell__tabs-row{box-sizing:content-box;justify-content:space-between;align-items:center;gap:var(--wa-space-xs);height:54px;display:flex}.reminder-shell__tab-icon{margin-inline-end:var(--wa-space-3xs)}.reminder-shell__tab-badge{align-items:center;margin-inline-start:var(--wa-space-3xs);display:inline-flex}.reminder-shell__tab-count{font-size:var(--wa-font-size-3xs);padding:var(--wa-space-3xs) var(--wa-space-2xs);min-width:1em}.reminder-shell__fab{z-index:10;position:absolute;inset-block-end:var(--wa-space-m);inset-inline-end:var(--wa-space-m)}.reminder-shell__fab-button::part(base){box-shadow:var(--wa-shadow-l)}.reminder-shell__tabs{flex:1;min-width:0;display:flex}.reminder-shell__tabs::part(base){flex:1;width:100%}.reminder-shell__tab-button{--wa-form-control-padding-inline:calc(var(--wa-space-2xs) + var(--wa-space-3xs));flex:auto}.reminder-shell__tab-button[aria-pressed=true]{z-index:1}.reminder-shell__list-scroll{min-height:0;padding:var(--wa-space-m);flex:1;overflow-y:auto}.reminder-shell__list-scroll--with-fab{padding-bottom:var(--wa-space-4xl)}.reminder-list{gap:var(--wa-space-s);flex-direction:column;display:flex}.reminder-list__empty{padding:var(--wa-space-xl) var(--wa-space-m);text-align:center;justify-content:center;align-items:center;display:flex}.reminder-list__empty-text{font-size:var(--wa-font-size-s);color:var(--wa-color-text-quiet);margin:0}.reminder-card{gap:var(--wa-space-xs);padding:var(--wa-space-s);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);flex-direction:column;display:flex}.reminder-card__header{justify-content:space-between;align-items:flex-start;gap:var(--wa-space-xs);display:flex}.reminder-card__title{font-size:var(--wa-font-size-s);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-normal);word-break:break-word;margin:0}.reminder-card__actions{justify-content:flex-start;align-items:center;gap:var(--wa-space-2xs);flex-shrink:0;display:flex}.reminder-card__preview{font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet);-webkit-line-clamp:2;-webkit-box-orient:vertical;margin:0;display:-webkit-box;overflow:hidden}.reminder-card__meta{justify-content:space-between;align-items:center;gap:var(--wa-space-xs);flex-wrap:wrap;display:flex}.reminder-card__date{font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet)}.reminder-editor{gap:var(--wa-space-m);flex-direction:column;display:flex}.reminder-editor__datetime{gap:var(--wa-space-xs);flex-direction:column;display:flex}.reminder-editor__presets{align-items:center;gap:var(--wa-space-xs);flex-wrap:wrap;display:flex}.reminder-editor__footer{justify-content:flex-end;align-items:center;gap:var(--wa-space-s);flex-shrink:0;display:flex}`,ae=`.settings-view{padding:var(--wa-space-m);--extension-settings-gap:var(--wa-space-m)}.settings-view__section{gap:var(--wa-space-s);padding:var(--wa-space-s);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);flex-direction:column;display:flex}.settings-view__heading{font-size:var(--wa-font-size-s);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-normal);margin:0}.settings-view__field{justify-content:space-between;align-items:center;gap:var(--wa-space-s);display:flex}.settings-view__label{font-size:var(--wa-font-size-xs);color:var(--wa-color-text-normal)}.settings-view__number-input{width:84px;height:32px;padding:0 var(--wa-space-xs);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-s);background-color:var(--wa-color-surface-default);color:var(--wa-color-text-normal);font-family:inherit;font-size:var(--wa-font-size-s);text-align:right}.settings-view__number-input:focus-visible{outline:2px solid var(--wa-color-brand-border);outline-offset:1px}.settings-view__switch-field{padding-top:var(--wa-space-2xs)}.settings-view__switch{font-size:var(--wa-font-size-xs);color:var(--wa-color-text-normal)}`,$=class extends a{constructor(...e){super(...e),this.controller=new z(this)}static{this.styles=[r(ie),r(ae)]}renderHeaderActions(e){return n`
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
    `}renderFloatingAddButton(){return this.controller.activeView!==`list`||this.controller.activeTab!==`scheduled`?``:n`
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
    `}renderTabButton(e){let t=this.controller.activeTab===e.id;return n`
      <wa-button
        class="reminder-shell__tab-button"
        size="s"
        variant=${t?`brand`:`neutral`}
        appearance=${t?`filled-outlined`:`outlined`}
        aria-pressed=${String(t)}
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
    `}renderTabsAndSearch(){let e=[{id:`scheduled`,label:`予定`,icon:`calendar-solid-full`,count:this.controller.scheduledReminders.length},{id:`notified`,label:`通知済`,icon:`bell-solid-full`,count:this.controller.notifiedReminders.length},{id:`deleted`,label:`ゴミ箱`,icon:`trash-solid-full`,count:this.controller.deletedReminders.length}];return n`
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
    `}renderEditorPresets(){return n`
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
    `}renderEditorFields(){let{editorDescription:e,editorDateTimeValue:t,editorError:r}=this.controller;return n`
      <div class="reminder-editor">
        <div class="reminder-editor__datetime">
          <datepicker-input
            label="通知日時"
            enable-time
            default-now
            required
            placeholder="日時を選択..."
            .value=${t}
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
        ${r?n`
                <wa-callout variant="danger" size="s">
                  <wa-icon
                    slot="icon"
                    name="circle-exclamation-solid-full"
                  ></wa-icon>
                  ${r}
                </wa-callout>
              `:``}
      </div>
    `}renderEditorFooter(e){let t=e?`保存`:`登録`;return n`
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
    `}renderEditorDialog(){let e=this.controller.editingId!==null;return n`
      <wa-dialog
        label=${e?`リマインダーを編集`:`リマインダーを新規登録`}
        ?open=${this.controller.isEditorOpen}
        @wa-after-hide=${e=>{e.target===e.currentTarget&&this.controller.closeEditor()}}
      >
        ${this.renderEditorFields()} ${this.renderEditorFooter(e)}
      </wa-dialog>
    `}renderBody(){if(this.controller.activeView===`settings`)return n`
        <header class="reminder-shell__bar">
          <span class="reminder-shell__title">設定</span>
          ${this.renderHeaderActions(!0)}
        </header>
        <main class="reminder-shell__body">
          ${re({settings:this.controller.settings,themeMode:this.controller.themeMode,onSaveSettings:e=>void this.controller.updateSettings(e),onChangeTheme:e=>void this.controller.setThemeMode(e)})}
        </main>
      `;let e=this.controller.activeTab===`scheduled`?`reminder-shell__list-scroll reminder-shell__list-scroll--with-fab`:`reminder-shell__list-scroll`;return n`
      <main class="reminder-shell__body">
        ${this.renderTabsAndSearch()}
        <div class=${e}>
          ${K({activeTab:this.controller.activeTab,items:this.controller.filteredActiveReminders,snoozeMinutes:this.controller.settings.snoozeMinutes,onEdit:e=>this.controller.openEditEditor(e,v(e.scheduledAt)),onSnooze:e=>void this.controller.snoozeByDefault(e),onDelete:e=>void this.controller.moveToTrash(e),onRestore:e=>void this.controller.restoreFromTrash(e),onPurge:e=>void this.controller.purgePermanently(e)})}
        </div>
      </main>
    `}render(){return n`
      <div class="reminder-shell">
        ${this.renderBody()} ${this.renderFloatingAddButton()}
        ${this.renderEditorDialog()}
      </div>
    `}};$=c([t(`reminder-app`)],$);var oe=R(g),se=F();typeof window<`u`&&window.addEventListener(`pagehide`,()=>{oe(),se()});