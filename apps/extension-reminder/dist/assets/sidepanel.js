const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/extension-settings-view.js","assets/theme-storage.js","assets/chunk.L6CIKOFQ.js","assets/theme-storage.css","assets/dialog.js","assets/datepicker-input.js","assets/reminder-storage.js"])))=>i.map(i=>d[i]);
import{i as e,n as t,o as n,r,s as i,t as a}from"./theme-storage.js";import{F as o,M as s,N as c,R as l,k as u}from"./chunk.L6CIKOFQ.js";import{A as d,C as f,D as p,E as m,N as h,S as g,T as _,_ as v,c as y,f as ee,g as b,h as x,k as S,n as C,p as w,s as T,u as E,v as D,x as O,y as k}from"./reminder-storage.js";import{r as A,t as j}from"./pending-draft-storage.js";var M=[`ResizeObserver loop completed with undelivered notifications`,`ResizeObserver loop limit exceeded`];function N(e){return typeof e!=`string`||e.length===0?!1:M.some(t=>e.includes(t))}function P(e=globalThis.window===void 0?void 0:globalThis.window){if(!e)return()=>{};let t=e=>{let t=e.message;N(t)&&(e.preventDefault(),e.stopImmediatePropagation())};return e.addEventListener(`error`,t,{capture:!0}),()=>{e.removeEventListener(`error`,t,{capture:!0})}}function F(e){let t=globalThis.chrome;return{connect:e?.connect??t?.runtime?.connect?.bind(t.runtime),getCurrentWindow:e?.getCurrentWindow??t?.windows?.getCurrent?.bind(t.windows),closeWindow:e?.closeWindow??(()=>{globalThis.window!==void 0&&globalThis.window.close()})}}function te(e){return typeof e!=`object`||!e?!1:e.type===`close`}function I(e,t){let n=F(t);if(!n.connect)return()=>{};let r=!1,i=n.connect({name:e});return i.onMessage.addListener(e=>{!r&&te(e)&&n.closeWindow?.()}),n.getCurrentWindow&&n.getCurrentWindow().then(e=>{!r&&typeof e?.id==`number`&&i.postMessage({type:`register`,windowId:e.id})}).catch(()=>{}),()=>{r=!0;try{i.disconnect()}catch{}}}var L=class{constructor(e,t={}){this.unsubscribeStorage=null,this.unsubscribeDraft=null,this.isInitializing=!1,this.reminders=[],this.settings={...d},this.themeMode=`system`,this.activeView=`list`,this.activeTab=`scheduled`,this.searchQuery=``,this.isEditorOpen=!1,this.editingId=null,this.editorDescription=``,this.editorDateTimeValue=``,this.editorError=``,this.host=e,this.deps=t,this.host.addController(this)}hostConnected(){this.unsubscribeStorage=D(()=>{this.refresh()},this.deps.onChanged),this.unsubscribeDraft=A(e=>{this.isInitializing||(j(this.deps.sessionStorage),this.openCreateEditor(e.text))},{onChanged:this.deps.onChanged,areaName:this.deps.pendingDraftAreaName}),this.initialize()}hostDisconnected(){this.unsubscribeStorage?.(),this.unsubscribeStorage=null,this.unsubscribeDraft?.(),this.unsubscribeDraft=null}get storageArea(){return this.deps.localStorage}async initialize(){this.isInitializing=!0;try{let e=i(this.deps.localStorage),t=(this.deps.now??Date.now)(),[r,o,s,c]=await Promise.all([a(e),y(this.storageArea),T(this.storageArea),j(this.deps.sessionStorage)]),l=await w({storage:this.storageArea,now:t,settings:o,currentReminders:s});if(this.themeMode=r,n(r),this.settings=o,this.reminders=l,c?.text){this.openCreateEditor(c.text);return}this.host.requestUpdate()}finally{this.isInitializing=!1}}async refresh(){let[e,t]=await Promise.all([y(this.storageArea),T(this.storageArea)]);this.settings=e,this.reminders=t,this.host.requestUpdate()}get scheduledReminders(){return S(this.reminders.filter(e=>e.status===`scheduled`),`scheduled`)}get notifiedReminders(){return S(this.reminders.filter(e=>e.status===`notified`),`notified`)}get deletedReminders(){return S(this.reminders.filter(e=>e.status===`deleted`),`deleted`)}get filteredActiveReminders(){let e=this.activeTab===`scheduled`?this.scheduledReminders:this.activeTab===`notified`?this.notifiedReminders:this.deletedReminders;return f(e,this.searchQuery)}setActiveTab(e){this.activeTab=e,this.host.requestUpdate()}toggleSettings(){this.activeView=this.activeView===`settings`?`list`:`settings`,this.host.requestUpdate()}setSearchQuery(e){this.searchQuery=e,this.host.requestUpdate()}openCreateEditor(e=``){let t=(this.deps.now??Date.now)();this.activeView=`list`,this.editingId=null,this.editorDescription=e,this.editorDateTimeValue=_(t),this.editorError=``,this.isEditorOpen=!0,this.host.requestUpdate()}openEditEditor(e,t){this.editingId=e.id,this.editorDescription=e.description,this.editorDateTimeValue=t,this.editorError=``,this.isEditorOpen=!0,this.host.requestUpdate()}closeEditor(){this.isEditorOpen=!1,this.editorError=``,this.host.requestUpdate()}setEditorDescription(e){this.editorDescription=e,this.editorError=``,this.host.requestUpdate()}setEditorDateTimeValue(e){this.editorDateTimeValue=e,this.editorError=``,this.host.requestUpdate()}applyEditorPresetMinutes(e){let t=(this.deps.now??Date.now)()+e*6e4;this.setEditorDateTimeValue(_(t))}applyEditorTomorrowNine(){let e=(this.deps.now??Date.now)(),t=new Date(e);t.setDate(t.getDate()+1),t.setHours(9,0,0,0),this.setEditorDateTimeValue(_(t.getTime()))}async saveReminderForm(e,t=this.editingId){let n=e.description.trim();if(!n)return this.editorError=`説明を入力してください`,this.host.requestUpdate(),!1;let r=p(e.dateTimeValue);if(r===null)return this.editorError=`有効な日時を選択してください`,this.host.requestUpdate(),!1;let i=(this.deps.now??Date.now)();return t?await k(t,{description:n,scheduledAt:r},{storage:this.storageArea,now:i}):await C({description:n,scheduledAt:r},{storage:this.storageArea,now:i}),this.isEditorOpen=!1,this.editorError=``,await this.refresh(),!0}async snoozeByDefault(e){let t=(this.deps.now??Date.now)();await b(e,this.settings.snoozeMinutes,{storage:this.storageArea,now:t}),await this.refresh()}async moveToTrash(e){let t=(this.deps.now??Date.now)();await v(e,{storage:this.storageArea,now:t}),await this.refresh()}async restoreFromTrash(e){let t=(this.deps.now??Date.now)();await ee(e,{storage:this.storageArea,now:t}),await this.refresh()}async purgePermanently(e){await E(e,{storage:this.storageArea}),await this.refresh()}async updateSettings(e){let t=await x(e,this.storageArea);this.settings=t,this.reminders=await w({storage:this.storageArea,now:(this.deps.now??Date.now)()}),this.host.requestUpdate()}async setThemeMode(e){this.themeMode=e,n(e);let r=i(this.deps.localStorage);await t(e,r),this.host.requestUpdate()}};function R(e,t){return o`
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
  `}function z(e,t){return o`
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
  `}function B(e,t){let n=t.activeTab===`notified`;return o`
    <div class="reminder-card__actions">
      ${n?z(e,t):``}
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
  `}function V(e,t){return t.activeTab===`deleted`?R(e,t):B(e,t)}function H(e,t){let n=t===`notified`?e.notifiedAt??e.scheduledAt:t===`deleted`?e.deletedAt??e.updatedAt:e.scheduledAt,r=t===`notified`?`通知: ${m(n)}`:t===`deleted`?`削除: ${m(n)}`:m(n);return o`
    <div class="reminder-card__meta">
      <span class="reminder-card__date">${r}</span>
      ${e.snoozedCount>0?o`
              <wa-tag size="s" variant="warning">
                スヌーズ ${e.snoozedCount}回
              </wa-tag>
            `:``}
    </div>
  `}function U(e,t){let n=O(e.description),r=g(e.description);return o`
    <article class="reminder-card">
      <div class="reminder-card__header">
        <h3 class="reminder-card__title">${n}</h3>
        ${V(e,t)}
      </div>
      ${r?o`<p class="reminder-card__preview">${r}</p>`:``}
      ${H(e,t.activeTab)}
    </article>
  `}function W(e){return e===`notified`?`通知済みのリマインダーはありません。`:e===`deleted`?`ゴミ箱は空です。`:`予定されているリマインダーはありません。`}function G(e){return e.items.length===0?o`
      <div class="reminder-list__empty">
        <p class="reminder-list__empty-text">
          ${W(e.activeTab)}
        </p>
      </div>
    `:o`
    <div class="reminder-list">
      ${e.items.map(t=>U(t,e))}
    </div>
  `}var K;function q(){return K??=r(()=>import(`./extension-settings-view.js`).then(()=>void 0),__vite__mapDeps([0,1,2,3])),K}var J=`0.2.0`;function Y(e){return o`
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
  `}function X(e){return o`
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
  `}function Z(e){let{settings:t,onSaveSettings:n}=e;return o`
    <section slot="before-theme" class="settings-view__section">
      <h2 class="settings-view__heading">通知・削除サイクル設定</h2>
      ${Y({id:`setting-snooze-minutes`,label:`スヌーズ時間（分）`,value:t.snoozeMinutes,max:1440,onChange:e=>n({...t,snoozeMinutes:e})})}
      ${Y({id:`setting-auto-trash-days`,label:`通知後の自動論理削除までの日数（日）`,value:t.autoTrashDays,max:365,onChange:e=>n({...t,autoTrashDays:e})})}
      ${Y({id:`setting-auto-purge-days`,label:`論理削除後の自動完全削除までの日数（日）`,value:t.autoPurgeDays,max:365,onChange:e=>n({...t,autoPurgeDays:e})})}
      ${X({id:`setting-os-notification`,label:`OS通知を表示`,checked:t.osNotification,onToggle:e=>n({...t,osNotification:e})})}
      ${X({id:`setting-persistent-popup`,label:`操作するまで閉じない通知ウィンドウを表示`,checked:t.persistentPopup,onToggle:e=>n({...t,persistentPopup:e})})}
    </section>
  `}function Q(e){let t=e.appVersion??J;return o`
    <div class="settings-view">
      <extension-settings-view
        theme-mode=${e.themeMode}
        app-name="Reminder"
        app-version=${t}
        shortcut-key="Alt+Shift+R"
        shortcut-mode="compact"
        @extension-theme-change=${t=>e.onChangeTheme(t.detail.mode)}
      >
        ${Z(e)}
      </extension-settings-view>
    </div>
  `}var ne=`:host{background-color:var(--wa-color-surface-lowered);width:100%;height:100%;color:var(--wa-color-text-normal);font-family:Segoe UI,BIZ UD Gothic,Yu Gothic UI,Meiryo,sans-serif;display:block}.reminder-shell{flex-direction:column;width:100%;height:100%;display:flex;position:relative}.reminder-shell__bar{box-sizing:content-box;justify-content:space-between;align-items:center;gap:var(--wa-space-s);height:54px;padding:0 var(--wa-space-s);border-bottom:var(--wa-border-width-s) solid var(--wa-color-surface-border);background-color:var(--wa-color-surface-default);flex-shrink:0;display:flex}.reminder-shell__title{font-size:var(--wa-font-size-m);font-weight:var(--wa-font-weight-semibold)}.reminder-shell__bar-actions{justify-content:flex-start;align-items:center;gap:var(--wa-space-xs);flex-shrink:0;display:flex}.reminder-shell__body{flex-direction:column;flex:1;min-height:0;display:flex}.reminder-shell__toolbar{gap:var(--wa-space-2xs);padding:0 var(--wa-space-s) var(--wa-space-s);border-bottom:var(--wa-border-width-s) solid var(--wa-color-surface-border);background-color:var(--wa-color-surface-default);flex-direction:column;flex-shrink:0;display:flex}.reminder-shell__tabs-row{box-sizing:content-box;justify-content:space-between;align-items:center;gap:var(--wa-space-xs);height:54px;display:flex}.reminder-shell__tab-icon{margin-inline-end:var(--wa-space-3xs)}.reminder-shell__tab-badge{align-items:center;margin-inline-start:var(--wa-space-3xs);display:inline-flex}.reminder-shell__tab-count{font-size:var(--wa-font-size-3xs);padding:var(--wa-space-3xs) var(--wa-space-2xs);min-width:1em}.reminder-shell__fab{z-index:10;position:absolute;inset-block-end:var(--wa-space-m);inset-inline-end:var(--wa-space-m)}.reminder-shell__fab-button::part(base){box-shadow:var(--wa-shadow-l)}.reminder-shell__tabs{flex:1;min-width:0;display:flex}.reminder-shell__tabs::part(base){flex:1;width:100%}.reminder-shell__tab-button{--wa-form-control-padding-inline:calc(var(--wa-space-2xs) + var(--wa-space-3xs));flex:auto}.reminder-shell__tab-button[aria-pressed=true]{z-index:1}.reminder-shell__list-scroll{min-height:0;padding:var(--wa-space-m);flex:1;overflow-y:auto}.reminder-shell__list-scroll--with-fab{padding-bottom:var(--wa-space-4xl)}.reminder-list{gap:var(--wa-space-s);flex-direction:column;display:flex}.reminder-list__empty{padding:var(--wa-space-xl) var(--wa-space-m);text-align:center;justify-content:center;align-items:center;display:flex}.reminder-list__empty-text{font-size:var(--wa-font-size-s);color:var(--wa-color-text-quiet);margin:0}.reminder-card{gap:var(--wa-space-xs);padding:var(--wa-space-s);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);flex-direction:column;display:flex}.reminder-card__header{justify-content:space-between;align-items:flex-start;gap:var(--wa-space-xs);display:flex}.reminder-card__title{font-size:var(--wa-font-size-s);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-normal);word-break:break-word;margin:0}.reminder-card__actions{justify-content:flex-start;align-items:center;gap:var(--wa-space-2xs);flex-shrink:0;display:flex}.reminder-card__preview{font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet);-webkit-line-clamp:2;-webkit-box-orient:vertical;margin:0;display:-webkit-box;overflow:hidden}.reminder-card__meta{justify-content:space-between;align-items:center;gap:var(--wa-space-xs);flex-wrap:wrap;display:flex}.reminder-card__date{font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet)}.reminder-editor{gap:var(--wa-space-m);flex-direction:column;display:flex}.reminder-editor__datetime{gap:var(--wa-space-xs);flex-direction:column;display:flex}.reminder-editor__presets{align-items:center;gap:var(--wa-space-xs);flex-wrap:wrap;display:flex}.reminder-editor__footer{justify-content:flex-end;align-items:center;gap:var(--wa-space-s);flex-shrink:0;display:flex}:is(wa-dialog:not(:defined),extension-settings-view:not(:defined)){display:none}`,re=`.settings-view{padding:var(--wa-space-m);--extension-settings-gap:var(--wa-space-m)}.settings-view__section{gap:var(--wa-space-s);padding:var(--wa-space-s);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);flex-direction:column;display:flex}.settings-view__heading{font-size:var(--wa-font-size-s);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-normal);margin:0}.settings-view__field{justify-content:space-between;align-items:center;gap:var(--wa-space-s);display:flex}.settings-view__label{font-size:var(--wa-font-size-xs);color:var(--wa-color-text-normal)}.settings-view__number-input{width:84px;height:32px;padding:0 var(--wa-space-xs);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-s);background-color:var(--wa-color-surface-default);color:var(--wa-color-text-normal);font-family:inherit;font-size:var(--wa-font-size-s);text-align:right}.settings-view__number-input:focus-visible{outline:2px solid var(--wa-color-brand-border);outline-offset:1px}.settings-view__switch-field{padding-top:var(--wa-space-2xs)}.settings-view__switch{font-size:var(--wa-font-size-xs);color:var(--wa-color-text-normal)}`,$=class extends s{constructor(...e){super(...e),this.controller=new L(this)}static{this.styles=[l(ne),l(re)]}ensureEditorAssetsLoaded(){this.editorAssetsLoadPromise||=Promise.all([r(()=>import(`./dialog.js`),__vite__mapDeps([4,2])),r(()=>import(`./datepicker-input.js`),__vite__mapDeps([5,1,2,3,6]))]).then(()=>void 0)}willUpdate(e){super.willUpdate(e),this.controller.activeView===`settings`&&q(),this.controller.isEditorOpen&&this.ensureEditorAssetsLoaded()}renderHeaderActions(e){return o`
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
    `}renderFloatingAddButton(){return this.controller.activeView!==`list`||this.controller.activeTab!==`scheduled`?``:o`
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
    `}renderTabButton(e){let t=this.controller.activeTab===e.id;return o`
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
    `}renderTabsAndSearch(){let e=[{id:`scheduled`,label:`予定`,icon:`calendar-solid-full`,count:this.controller.scheduledReminders.length},{id:`notified`,label:`通知済`,icon:`bell-solid-full`,count:this.controller.notifiedReminders.length},{id:`deleted`,label:`ゴミ箱`,icon:`trash-solid-full`,count:this.controller.deletedReminders.length}];return o`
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
    `}renderEditorPresets(){return o`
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
    `}renderEditorFields(){let{editorDescription:e,editorDateTimeValue:t,editorError:n}=this.controller;return o`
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
        ${n?o`
                <wa-callout variant="danger" size="s">
                  <wa-icon
                    slot="icon"
                    name="circle-exclamation-solid-full"
                  ></wa-icon>
                  ${n}
                </wa-callout>
              `:``}
      </div>
    `}renderEditorFooter(e){let t=e?`保存`:`登録`;return o`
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
    `}renderEditorDialog(){if(!this.controller.isEditorOpen)return c;let e=this.controller.editingId!==null;return o`
      <wa-dialog
        label=${e?`リマインダーを編集`:`リマインダーを新規登録`}
        ?open=${this.controller.isEditorOpen}
        @wa-after-hide=${e=>{e.target===e.currentTarget&&this.controller.closeEditor()}}
      >
        ${this.renderEditorFields()} ${this.renderEditorFooter(e)}
      </wa-dialog>
    `}renderBody(){if(this.controller.activeView===`settings`)return o`
        <header class="reminder-shell__bar">
          <span class="reminder-shell__title">設定</span>
          ${this.renderHeaderActions(!0)}
        </header>
        <main class="reminder-shell__body">
          ${Q({settings:this.controller.settings,themeMode:this.controller.themeMode,onSaveSettings:e=>void this.controller.updateSettings(e),onChangeTheme:e=>void this.controller.setThemeMode(e)})}
        </main>
      `;let e=this.controller.activeTab===`scheduled`?`reminder-shell__list-scroll reminder-shell__list-scroll--with-fab`:`reminder-shell__list-scroll`;return o`
      <main class="reminder-shell__body">
        ${this.renderTabsAndSearch()}
        <div class=${e}>
          ${G({activeTab:this.controller.activeTab,items:this.controller.filteredActiveReminders,snoozeMinutes:this.controller.settings.snoozeMinutes,onEdit:e=>this.controller.openEditEditor(e,_(e.scheduledAt)),onSnooze:e=>void this.controller.snoozeByDefault(e),onDelete:e=>void this.controller.moveToTrash(e),onRestore:e=>void this.controller.restoreFromTrash(e),onPurge:e=>void this.controller.purgePermanently(e)})}
        </div>
      </main>
    `}render(){return o`
      <div class="reminder-shell">
        ${this.renderBody()} ${this.renderFloatingAddButton()}
        ${this.renderEditorDialog()}
      </div>
    `}};$=e([u(`reminder-app`)],$);var ie=I(h),ae=P();typeof window<`u`&&window.addEventListener(`pagehide`,()=>{ie(),ae()});