import{_ as e,a as t,b as n,c as r,d as i,f as a,g as o,h as s,i as c,l,m as u,n as ee,p as d,r as f,t as p,u as m,v as h,x as g,y as _}from"./decorate.js";import{n as te,t as v}from"./messages.js";import{SIDEPANEL_PORT_NAME as y}from"../background.js";function b(e,t){let n=URL.createObjectURL(t),r=document.createElement(`a`);r.href=n,r.download=e,document.body.appendChild(r),r.click(),document.body.removeChild(r),URL.revokeObjectURL(n)}function x(e,t,n){let r=typeof t==`string`?t:new Uint8Array(t);b(e,new Blob([r],{type:n}))}function S(e,t={}){let{detail:n,bubbles:r=!0,composed:i=!0,cancelable:a=!0}=t;return new CustomEvent(e,{detail:n,bubbles:r,composed:i,cancelable:a})}function C(e,t,n={}){let r=S(t,n);return e.dispatchEvent(r)}var w=[`ResizeObserver loop completed with undelivered notifications`,`ResizeObserver loop limit exceeded`];function T(e){return typeof e!=`string`||e.length===0?!1:w.some(t=>e.includes(t))}function E(e=globalThis.window===void 0?void 0:globalThis.window){if(!e)return()=>{};let t=e=>{let t=e.message;T(t)&&(e.preventDefault(),e.stopImmediatePropagation())};return e.addEventListener(`error`,t,{capture:!0}),()=>{e.removeEventListener(`error`,t,{capture:!0})}}function ne(e){let t=globalThis.chrome;return{connect:e?.connect??t?.runtime?.connect?.bind(t.runtime),getCurrentWindow:e?.getCurrentWindow??t?.windows?.getCurrent?.bind(t.windows),closeWindow:e?.closeWindow??(()=>{globalThis.window!==void 0&&globalThis.window.close()})}}function re(e){return typeof e!=`object`||!e?!1:e.type===`close`}function ie(e,t){let n=ne(t);if(!n.connect)return()=>{};let r=!1,i=n.connect({name:e});return i.onMessage.addListener(e=>{!r&&re(e)&&n.closeWindow?.()}),n.getCurrentWindow&&n.getCurrentWindow().then(e=>{!r&&typeof e?.id==`number`&&i.postMessage({type:`register`,windowId:e.id})}).catch(()=>{}),()=>{r=!0;try{i.disconnect()}catch{}}}function ae(e){return`${e}:sync`}function oe(){try{return globalThis.localStorage===void 0?void 0:globalThis.localStorage}catch{return}}function D(e,t,n=oe()){if(n)try{n.setItem(ae(e),t)}catch{}}function O(e){if(e)return e;let t=globalThis.chrome?.storage?.local;if(t)return t;if(globalThis.localStorage!==void 0)return{get:async e=>{let t=globalThis.localStorage.getItem(e);return t?{[e]:JSON.parse(t)}:{}},set:async e=>{for(let[t,n]of Object.entries(e))globalThis.localStorage.setItem(t,JSON.stringify(n))}}}function se(e){return e===`light`||e===`dark`||e===`system`}function k(e,t){return{loadTheme:async n=>{let r=O(n);if(!r)return`system`;try{let n=(await r.get(e))[e],i=se(n)?n:`system`;return D(e,i,t?.syncStorage),i}catch{return`system`}},saveTheme:async(n,r)=>{D(e,n,t?.syncStorage);let i=O(r);i&&await i.set({[e]:n})}}}function A(e,t){return e===`system`?t?`dark`:`light`:e}function j(){return globalThis.window===void 0||typeof globalThis.window.matchMedia!=`function`?!1:globalThis.window.matchMedia(`(prefers-color-scheme: dark)`).matches}function M(e,t=typeof document<`u`?document.documentElement:void 0,n=j()){if(t){if(A(e,n)===`dark`){t.classList.remove(`wa-light`),t.classList.add(`wa-dark`),t.setAttribute(`data-theme`,`dark`);return}t.classList.remove(`wa-dark`),t.classList.add(`wa-light`),t.setAttribute(`data-theme`,`light`)}}var N=n`
  :host {
    display: inline-flex;
  }

  .button-group {
    display: flex;
    position: relative;
    isolation: isolate;
    flex-wrap: wrap;

    @media (hover: hover) {
      > :hover,
      &::slotted(:hover) {
        z-index: 1;
      }
    }

    /* Focus and checked are always on top */
    > :focus,
    &::slotted(:focus),
    > [aria-checked='true'],
    &::slotted([aria-checked='true']),
    > [checked],
    &::slotted([checked]) {
      z-index: 2 !important;
    }

    :host([orientation='horizontal']) & {
      flex-direction: row;
    }

    :host([orientation='vertical']) & {
      flex-direction: column;
    }
  }

  /* Set custom properties to be inherited by slotted buttons */
  :host([orientation='horizontal']) {
    --_button-horizontal-indent: var(--wa-form-control-border-width);
    --_button-horizontal-indent-outlined: calc(var(--wa-form-control-border-width) * -1);

    ::slotted(:first-child) {
      --_button-horizontal-indent: 0;
      --_button-horizontal-indent-outlined: 0;
    }
  }

  :host([orientation='vertical']) {
    --_button-vertical-indent: var(--wa-form-control-border-width);
    --_button-vertical-indent-outlined: calc(var(--wa-form-control-border-width) * -1);

    ::slotted(:first-child) {
      --_button-vertical-indent: 0;
      --_button-vertical-indent-outlined: 0;
    }
  }

  /* All buttons that are not in front or at the end get their border radius removed */
  ::slotted(:not(:first-child):not(:last-child)) {
    --_button-start-start-radius: 0;
    --_button-start-end-radius: 0;
    --_button-end-start-radius: 0;
    --_button-end-end-radius: 0;
  }

  /* Remove leading and trailing buttons border radius individually */
  :host([orientation='horizontal']) {
    ::slotted(:first-child:not(:last-child)) {
      --_button-start-end-radius: 0;
      --_button-end-end-radius: 0;
    }

    ::slotted(:last-child:not(:first-child)) {
      --_button-start-start-radius: 0;
      --_button-end-start-radius: 0;
    }
  }

  :host([orientation='vertical']) {
    ::slotted(:first-child:not(:last-child)) {
      --_button-end-start-radius: 0;
      --_button-end-end-radius: 0;
    }

    ::slotted(:last-child:not(:first-child)) {
      --_button-start-start-radius: 0;
      --_button-start-end-radius: 0;
    }
  }
`,P=class extends i{constructor(){super(...arguments),this.disableRole=!1,this.hasOutlined=!1,this.label=``,this.orientation=`horizontal`}updated(e){super.updated(e),e.has(`orientation`)&&this.setAttribute(`aria-orientation`,this.orientation)}handleFocus(e){F(e.target)?.classList.add(`button-focus`)}handleBlur(e){F(e.target)?.classList.remove(`button-focus`)}handleMouseOver(e){F(e.target)?.classList.add(`button-hover`)}handleMouseOut(e){F(e.target)?.classList.remove(`button-hover`)}render(){return _`
      <slot
        part="base"
        class="button-group"
        role="${this.disableRole?`presentation`:`group`}"
        aria-label=${this.label}
        aria-orientation=${this.orientation}
        @focusout=${this.handleBlur}
        @focusin=${this.handleFocus}
        @mouseover=${this.handleMouseOver}
        @mouseout=${this.handleMouseOut}
      ></slot>
    `}};P.css=[N],o([a(`slot`)],P.prototype,`defaultSlot`,2),o([d()],P.prototype,`disableRole`,2),o([d()],P.prototype,`hasOutlined`,2),o([u()],P.prototype,`label`,2),o([u({reflect:!0})],P.prototype,`orientation`,2),P=o([s(`wa-button-group`)],P);function F(e){let t=`wa-button, wa-radio-button`;return e.closest(t)??e.querySelector(t)}var I=`:host{display:block}.extension-settings{gap:var(--extension-settings-gap,var(--wa-space-s));flex-direction:column;display:flex}.extension-settings__section{gap:var(--wa-space-xs);padding:var(--wa-space-m);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);flex-direction:column;display:flex}.extension-settings__theme-row{justify-content:space-between;align-items:center;gap:var(--wa-space-s);display:flex}.extension-settings__heading{font-size:var(--wa-font-size-m);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-normal);margin:0}.extension-settings__description{font-size:var(--wa-font-size-s);color:var(--wa-color-text-quiet);margin:0;line-height:1.5}.extension-settings__shortcut-code{padding:var(--wa-space-3xs) var(--wa-space-xs);border-radius:var(--wa-border-radius-s);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);background-color:var(--wa-color-surface-lowered);font-family:monospace;font-size:var(--wa-font-size-s);white-space:nowrap;display:inline-block}.extension-settings__nowrap{white-space:nowrap}.extension-settings__shortcut-list{padding-left:var(--wa-space-m);font-size:var(--wa-font-size-s);color:var(--wa-color-text-quiet);margin:0;line-height:1.6}.extension-settings__shortcut-url{font-family:monospace;font-size:var(--wa-font-size-xs);white-space:nowrap}.extension-settings__info-row{justify-content:space-between;align-items:center;gap:var(--wa-space-s);font-size:var(--wa-font-size-s);display:flex}.extension-settings__info-name{color:var(--wa-color-text-normal);font-weight:var(--wa-font-weight-medium)}.extension-settings__version{color:var(--wa-color-text-quiet);font-variant-numeric:tabular-nums}`,L=[{value:`light`,id:`theme-btn-light`,label:`ライト`,icon:`sun-solid-full`},{value:`dark`,id:`theme-btn-dark`,label:`ダーク`,icon:`moon-solid-full`},{value:`system`,id:`theme-btn-system`,label:`システム`,icon:`display-solid-full`}],R=class extends e{constructor(...e){super(...e),this.themeMode=`system`,this.appName=``,this.appVersion=`0.0.0`,this.shortcutKey=``,this.shortcutMode=`full`}static{this.styles=g(I)}selectTheme(e){C(this,`extension-theme-change`,{detail:{mode:e}})}renderThemeButton(e){let t=this.themeMode===e.value;return _`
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
    `}renderThemeSection(){return _`
      <section class="extension-settings__section">
        <div class="extension-settings__theme-row">
          <h2 class="extension-settings__heading">カラーテーマ</h2>
          <wa-button-group label="テーマ切り替え">
            ${L.map(e=>this.renderThemeButton(e))}
          </wa-button-group>
        </div>
        ${L.map(e=>_`
            <wa-tooltip for=${e.id} trigger="hover">
              ${e.label}
            </wa-tooltip>
          `)}
      </section>
    `}renderFullShortcutSection(){return this.shortcutKey?_`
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
    `:h}renderAppInfoSection(){return _`
      <section class="extension-settings__section">
        <h2 class="extension-settings__heading">アプリ情報</h2>
        <div class="extension-settings__info-row">
          <span class="extension-settings__info-name">${this.appName}</span>
          <span class="extension-settings__version">v${this.appVersion}</span>
        </div>
      </section>
    `}renderCompactInfoSection(){return _`
      <section class="extension-settings__section">
        <h2 class="extension-settings__heading">ショートカット・アプリ情報</h2>
        ${this.shortcutKey?_`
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
              `:h}
        <div class="extension-settings__info-row">
          <span class="extension-settings__info-name">${this.appName}</span>
          <span class="extension-settings__version">v${this.appVersion}</span>
        </div>
      </section>
    `}render(){return _`
      <div class="extension-settings">
        <slot name="before-theme"></slot>
        ${this.renderThemeSection()}
        <slot></slot>
        ${this.shortcutMode===`compact`?this.renderCompactInfoSection():_`
                ${this.renderFullShortcutSection()}
                ${this.renderAppInfoSection()}
              `}
      </div>
    `}};p([u({type:String,attribute:`theme-mode`})],R.prototype,`themeMode`,void 0),p([u({type:String,attribute:`app-name`})],R.prototype,`appName`,void 0),p([u({type:String,attribute:`app-version`})],R.prototype,`appVersion`,void 0),p([u({type:String,attribute:`shortcut-key`})],R.prototype,`shortcutKey`,void 0),p([u({type:String,attribute:`shortcut-mode`})],R.prototype,`shortcutMode`,void 0),R=p([s(`extension-settings-view`)],R);var z=`anchornote_scenarios`,B=`anchornote_settings`,V={autoShowOnLoad:!0,defaultDisplayMode:`hover`,blockedOrigins:[]};async function H(e){let t=O(e);if(!t)return[];try{let e=(await t.get(z))[z];return Array.isArray(e)?e:[]}catch{return[]}}async function U(e,t){let n=O(t);n&&await n.set({[z]:[...e]})}async function W(e){let t=O(e);if(!t)return{...V};try{let e=(await t.get(B))[B];if(typeof e!=`object`||!e||Array.isArray(e))return{...V};let n=e;return{autoShowOnLoad:typeof n.autoShowOnLoad==`boolean`?n.autoShowOnLoad:V.autoShowOnLoad,defaultDisplayMode:te(n.defaultDisplayMode)?n.defaultDisplayMode:V.defaultDisplayMode,blockedOrigins:Array.isArray(n.blockedOrigins)?n.blockedOrigins.filter(e=>typeof e==`string`):[]}}catch{return{...V}}}async function G(e,t){let n=O(t);n&&await n.set({[B]:e})}var K=[`image/png`,`image/jpeg`,`image/webp`];function q(e){return typeof e==`object`&&!!e&&!Array.isArray(e)}function ce(e){return q(e)?typeof e.id==`string`&&e.id.length>0&&typeof e.title==`string`&&typeof e.enabled==`boolean`&&q(e.urlRule)&&typeof e.urlRule.pattern==`string`&&Array.isArray(e.steps):!1}function le(e){return q(e)?typeof e.id==`string`&&e.id.length>0&&typeof e.mimeType==`string`&&K.includes(e.mimeType)&&typeof e.sha256==`string`&&e.encoding===`base64`&&typeof e.data==`string`:!1}function ue(e){let t=new Set;for(let n of e)for(let e of n.steps)for(let n of e.attachments??[])n.assetId&&t.add(n.assetId);return t}function de(e,t){let n=t?.scenarioIds?e.filter(e=>t.scenarioIds?.includes(e.id)):[...e],r=ue(n),i=(t?.assets??[]).filter(e=>r.has(e.id));return{schemaVersion:1,app:`AnchorNote`,exportedAt:t?.exportedAt??new Date().toISOString(),scenarios:n,assets:i}}function fe(e){let t;try{t=JSON.parse(e)}catch{return{ok:!1,error:`JSON の構文解析に失敗しました。`}}if(!q(t))return{ok:!1,error:`設定データのルート形式が不正です。`};if(t.app!==`AnchorNote`||t.schemaVersion!==1)return{ok:!1,error:`非対応のアプリ形式またはスキーマバージョンです。`};if(!Array.isArray(t.scenarios)||!t.scenarios.every(ce))return{ok:!1,error:`シナリオ配列の形式が不正です。`};let n=t.assets??[];return!Array.isArray(n)||!n.every(le)?{ok:!1,error:`許可されていない形式のアセットが含まれています。`}:{ok:!0,envelope:{schemaVersion:1,app:`AnchorNote`,exportedAt:typeof t.exportedAt==`string`?t.exportedAt:new Date().toISOString(),scenarios:t.scenarios,assets:n}}}function pe(e,t){let n=1,r=`${e}-copy-${n}`;for(;t.has(r);)n+=1,r=`${e}-copy-${n}`;return r}function me(e,t,n){let r=[...e],i=new Map(r.map((e,t)=>[e.id,t])),a=new Set(r.map(e=>e.id)),o=0,s=0,c=0;for(let e of t){let t=i.get(e.id);if(t===void 0){r.push(e),i.set(e.id,r.length-1),a.add(e.id),o+=1;continue}if(n===`skip`){c+=1;continue}if(n===`overwrite`){r[t]=e,s+=1;continue}let l=pe(e.id,a);r.push({...e,id:l}),i.set(l,r.length-1),a.add(l),o+=1}return{merged:r,addedCount:o,updatedCount:s,skippedCount:c}}var J=k(`anchornote_theme`);function he(){return{loadScenarios:()=>H(),saveScenarios:e=>U(e),loadSettings:()=>W(),saveSettings:e=>G(e),loadTheme:()=>J.loadTheme(),saveTheme:e=>J.saveTheme(e),getActiveTab:()=>c(),hasSitePermission:e=>t(e),requestSitePermission:e=>r(e),sendToTab:(e,t)=>f(e,t),notifyTabRefresh:async e=>{await f(e,{type:v.REFRESH_GUIDES})},consumePendingPick:()=>ee()}}function Y(e){let t=Math.random().toString(36).slice(2,8);return`${e}_${Date.now().toString(36)}_${t}`}function X(e){return e.map((e,t)=>({...e,order:t+1}))}var ge=class{constructor(e=he(),t){this.deps=e,this.host=t,this.state={loading:!0,scenarios:[],matchingScenarioIds:[],selectedScenarioId:null,settings:{...V},themeMode:`system`,activeTab:null,sitePermitted:!1,lastPicked:null,toastMessage:null},this.host?.addController(this)}hostConnected(){this.initialize()}async initialize(){this.updateState({loading:!0});let[e,t,n,r,i]=await Promise.all([this.deps.loadScenarios(),this.deps.loadSettings(),this.deps.loadTheme(),this.deps.getActiveTab(),this.deps.consumePendingPick()]);M(n);let a=r?.url?await this.deps.hasSitePermission(r.url):!1,o=r?.url?m(r.url,e,!0):[],s=this.state.selectedScenarioId&&e.some(e=>e.id===this.state.selectedScenarioId)?this.state.selectedScenarioId:o[0]?.id??e[0]?.id??null;this.updateState({loading:!1,scenarios:e,matchingScenarioIds:o.map(e=>e.id),selectedScenarioId:s,settings:t,themeMode:n,activeTab:r,sitePermitted:a,lastPicked:i??this.state.lastPicked})}async createScenario(e,t,n=`hover`){let r=new Date().toISOString(),i=t?.trim()||this.state.activeTab?.url||`https://example.com/`,a={id:Y(`sc`),title:e.trim()||`無題のガイド`,description:``,enabled:!0,urlRule:{type:`prefix`,pattern:i,ignoreQuery:!0,ignoreHash:!0},defaultDisplayMode:n,autoShowOnLoad:!0,steps:[],createdAt:r,updatedAt:r},o=[...this.state.scenarios,a];return await this.commitScenarios(o,a.id),a}async updateScenario(e){let t=this.state.scenarios.map(t=>t.id===e.id?{...e,updatedAt:new Date().toISOString()}:t);await this.commitScenarios(t,e.id)}async deleteScenario(e){let t=this.state.scenarios.filter(t=>t.id!==e),n=this.state.selectedScenarioId===e?t[0]?.id??null:this.state.selectedScenarioId;await this.commitScenarios(t,n)}selectScenario(e){this.updateState({selectedScenarioId:e})}async addStep(e,t){let n=this.state.scenarios.find(t=>t.id===e);if(!n)return;let r={id:Y(`st`),order:n.steps.length+1,title:t.title.trim()||`新規ステップ`,memoMarkdown:t.memoMarkdown,anchor:t.anchor,tone:t.tone,highlightBorder:t.highlightBorder,showArrowFromPrev:t.showArrowFromPrev,attachments:[]};await this.updateScenario({...n,steps:[...n.steps,r]})}async updateStep(e,t){let n=this.state.scenarios.find(t=>t.id===e);n&&await this.updateScenario({...n,steps:n.steps.map(e=>e.id===t.id?t:e)})}async deleteStep(e,t){let n=this.state.scenarios.find(t=>t.id===e);if(!n)return;let r=X(n.steps.filter(e=>e.id!==t));await this.updateScenario({...n,steps:r})}async moveStepOrder(e,t,n){let r=this.state.scenarios.find(t=>t.id===e);if(!r)return;let i=r.steps.findIndex(e=>e.id===t),a=n===`up`?i-1:i+1;if(i<0||a<0||a>=r.steps.length)return;let o=[...r.steps],s=o[i];o[i]=o[a],o[a]=s,await this.updateScenario({...r,steps:X(o)})}async startElementPicker(){let e=this.state.activeTab?.tabId;typeof e==`number`&&(await this.deps.sendToTab(e,{type:v.START_PICKER}),this.showToast(`Web 画面上で登録したい要素をクリックしてください。`))}receivePickedElement(e){this.updateState({lastPicked:e,toastMessage:`要素を取得しました: ${e.selector}`})}exportScenariosJson(e){let t=de(this.state.scenarios,{scenarioIds:e});return JSON.stringify(t,null,2)}async previewImportJson(e){let t=fe(e);if(!t.ok)return t;let n=new Set;for(let e of t.envelope.scenarios){let t=l(e.urlRule.pattern);t&&n.add(t)}let r=[];for(let e of n){let t=e.replace(/\*$/,``);await this.deps.hasSitePermission(t)||r.push(e)}return{ok:!0,envelope:t.envelope,unpermittedOrigins:r}}async commitImport(e,t){let n=me(this.state.scenarios,e.scenarios,t);return await this.commitScenarios(n.merged,this.state.selectedScenarioId),this.showToast(`インポート完了（追加 ${n.addedCount} / 更新 ${n.updatedCount} / スキップ ${n.skippedCount}）`),n}async enableUrlPermission(e){let t=await this.deps.requestSitePermission(e);return t&&this.state.activeTab?.url===e&&(this.updateState({sitePermitted:!0}),await this.deps.notifyTabRefresh(this.state.activeTab.tabId)),t}async updateSettings(e){await this.deps.saveSettings(e),this.updateState({settings:e}),typeof this.state.activeTab?.tabId==`number`&&await this.deps.notifyTabRefresh(this.state.activeTab.tabId)}async setThemeMode(e){M(e),await this.deps.saveTheme(e),this.updateState({themeMode:e})}showToast(e){this.updateState({toastMessage:e})}async commitScenarios(e,t){await this.deps.saveScenarios(e);let n=this.state.activeTab?.url?m(this.state.activeTab.url,e,!0):[];this.updateState({scenarios:[...e],matchingScenarioIds:n.map(e=>e.id),selectedScenarioId:t}),typeof this.state.activeTab?.tabId==`number`&&this.state.sitePermitted&&await this.deps.notifyTabRefresh(this.state.activeTab.tabId)}updateState(e){this.state={...this.state,...e},this.host?.requestUpdate()}};function _e(e,t,n,r,i){return _`
    <div class="sp-shell__step-item">
      <div class="sp-shell__row">
        <strong>${t.order}. ${t.title}</strong>
        <div class="sp-shell__actions">
          <wa-button
            size="s"
            variant="neutral"
            appearance="plain"
            ?disabled=${n===0}
            aria-label="上へ移動"
            @click=${()=>i.onMoveStep(e,t.id,`up`)}
          >
            <wa-icon name="angle-up-solid-full"></wa-icon>
          </wa-button>
          <wa-button
            size="s"
            variant="neutral"
            appearance="plain"
            ?disabled=${n>=r-1}
            aria-label="下へ移動"
            @click=${()=>i.onMoveStep(e,t.id,`down`)}
          >
            <wa-icon name="angle-down-solid-full"></wa-icon>
          </wa-button>
          <wa-button
            size="s"
            variant="danger"
            appearance="plain"
            aria-label="手順削除"
            @click=${()=>i.onDeleteStep(e,t.id)}
          >
            <wa-icon name="trash-solid-full"></wa-icon>
          </wa-button>
        </div>
      </div>
      <span class="sp-shell__code">${t.anchor.primary}</span>
    </div>
  `}function ve(e,t){return _`
    <wa-input
      size="s"
      label="ステップ名"
      .value=${e.title}
      @input=${e=>t.onStepDraftChange({title:e.target.value})}
    ></wa-input>
    <wa-input
      size="s"
      label="アンカー (ID / CSS セレクタ)"
      .value=${e.selector}
      @input=${e=>t.onStepDraftChange({selector:e.target.value})}
    ></wa-input>
    <wa-textarea
      size="s"
      rows="3"
      label="操作メモ（簡易 Markdown 可）"
      .value=${e.memoMarkdown}
      @input=${e=>t.onStepDraftChange({memoMarkdown:e.target.value})}
    ></wa-textarea>
  `}function ye(e,t,n){return _`
    <div class="sp-shell__card">
      <div class="sp-shell__row">
        <strong>ステップを追加</strong>
        <wa-button
          id="sp-pick-element-btn"
          size="s"
          variant="brand"
          appearance="outlined"
          @click=${n.onStartPicker}
        >
          <wa-icon slot="start" name="wand-magic-sparkles-solid-full"></wa-icon>
          画面から選択
        </wa-button>
        <wa-tooltip for="sp-pick-element-btn" trigger="hover">
          Web画面の要素をクリックしてアンカーを取得します
        </wa-tooltip>
      </div>
      ${ve(t,n)}
      <div class="sp-shell__row">
        <select
          class="sp-shell__select"
          aria-label="強調トーン"
          .value=${t.tone}
          @change=${e=>n.onStepDraftChange({tone:e.target.value})}
        >
          <option value="info">通常 (Info)</option>
          <option value="warning">注意 (Warning)</option>
          <option value="required">必須 (Required)</option>
        </select>
        <wa-button
          size="s"
          variant="brand"
          @click=${()=>n.onAddStep(e)}
        >
          <wa-icon slot="start" name="plus-solid-full"></wa-icon>
          手順を追加
        </wa-button>
      </div>
    </div>
  `}function be(e){let t=e.fallbacksText.split(/\r?\n/).map(e=>e.trim()).filter(e=>e.length>0);return{title:e.title,memoMarkdown:e.memoMarkdown,anchor:{primary:e.selector.trim()||`body`,fallbacks:t},tone:e.tone,highlightBorder:e.highlightBorder,showArrowFromPrev:e.showArrowFromPrev}}function xe(e,t,n){return e||!t.startsWith(`http`)?h:_`
    <div class="sp-shell__card">
      <p class="sp-shell__muted">
        現在のサイトは未許可です。ガイド表示・要素選択を有効化してください。
      </p>
      <wa-button size="s" variant="brand" @click=${n}>
        このサイトを許可する
      </wa-button>
    </div>
  `}function Se(e,t,n){return _`
    <div class="sp-shell__card">
      <strong>新規ガイド（シナリオ）作成</strong>
      <wa-input
        size="s"
        label="タイトル"
        placeholder="例: 経費申請の手順"
        .value=${e}
        @input=${e=>n.onNewTitleInput(e.target.value)}
      ></wa-input>
      <wa-input
        size="s"
        label="対象 URL パターン（前方一致）"
        .value=${t}
        @input=${e=>n.onNewPatternInput(e.target.value)}
      ></wa-input>
      <wa-button size="s" variant="brand" @click=${n.onCreateScenario}>
        <wa-icon slot="start" name="plus-solid-full"></wa-icon>
        シナリオを作成
      </wa-button>
    </div>
  `}function Ce(e,t,n,r){return _`
    <div class="sp-shell__card">
      <strong>登録済みシナリオ（${e.length}件）</strong>
      <div class="sp-shell__actions">
        ${e.map(e=>_`
            <wa-button
              size="s"
              variant=${n===e.id?`brand`:`neutral`}
              appearance=${n===e.id?`filled`:`outlined`}
              @click=${()=>r(e.id)}
            >
              ${t.includes(e.id)?`● `:``}${e.title}
            </wa-button>
          `)}
      </div>
    </div>
  `}function we(e,t,n){return e?_`
    <div class="sp-shell__card">
      <div class="sp-shell__row">
        <strong>${e.title}</strong>
        <div class="sp-shell__actions">
          <wa-button
            size="s"
            variant="neutral"
            @click=${()=>n.onToggleEnabled(e)}
          >
            ${e.enabled?`有効`:`無効`}
          </wa-button>
          <wa-button
            size="s"
            variant="danger"
            appearance="plain"
            aria-label="シナリオ削除"
            @click=${()=>n.onDeleteScenario(e.id)}
          >
            <wa-icon name="trash-solid-full"></wa-icon>
          </wa-button>
        </div>
      </div>
      <p class="sp-shell__code">${e.urlRule.pattern}</p>
      ${e.steps.map((t,r)=>_e(e.id,t,r,e.steps.length,n))}
    </div>
    ${ye(e.id,t,n)}
  `:h}function Te(e){return _`
    ${xe(e.sitePermitted,e.activeUrl,e.handlers.onEnableCurrentSite)}
    ${Se(e.newTitle,e.newPattern,e.handlers)}
    ${Ce(e.scenarios,e.matchingIds,e.selectedScenario?.id??null,e.handlers.onSelectScenario)}
    ${we(e.selectedScenario,e.draft,e.handlers)}
  `}function Ee(e,t,n){return e?e.ok?_`
    <p class="sp-shell__muted">
      検証OK: ${e.envelope.scenarios.length}件のシナリオを検出
    </p>
    ${e.unpermittedOrigins.map(e=>_`
        <div class="sp-shell__row">
          <span class="sp-shell__code">${e}</span>
          <wa-button
            size="s"
            variant="neutral"
            @click=${()=>n(e)}
          >
            許可する
          </wa-button>
        </div>
      `)}
    <wa-button size="s" variant="brand" @click=${t}>
      インポートを実行
    </wa-button>
  `:_`<p class="sp-shell__muted">${e.error}</p>`:h}function De(e,t,n,r){return _`
    <div class="sp-shell__card">
      <strong>設定データのエクスポート</strong>
      <p class="sp-shell__muted">
        作成済みのシナリオ（${e}件）を JSON として保存します。
      </p>
      <div class="sp-shell__actions">
        <wa-button size="s" variant="brand" @click=${n}>
          <wa-icon slot="start" name="download-solid-full"></wa-icon>
          全件エクスポート
        </wa-button>
        <wa-button
          size="s"
          variant="neutral"
          ?disabled=${!t}
          @click=${r}
        >
          選択中のみ出力
        </wa-button>
      </div>
    </div>
  `}function Oe(e,t,n,r,i,a){return _`
    <div class="sp-shell__card">
      <strong>設定データのインポート</strong>
      <div class="sp-shell__actions">
        <select
          class="sp-shell__select"
          aria-label="衝突時の処理"
          .value=${e}
          @change=${e=>r(e.target.value)}
        >
          <option value="overwrite">同IDは上書き</option>
          <option value="skip">同IDはスキップ</option>
          <option value="duplicate">別IDとして複製</option>
        </select>
        <wa-button size="s" variant="neutral" @click=${n}>
          <wa-icon slot="start" name="upload-solid-full"></wa-icon>
          JSON を選択
        </wa-button>
      </div>
      ${Ee(t,i,a)}
    </div>
  `}function ke(e){return _`
    ${De(e.scenarioCount,e.selectedScenarioId,e.onExportAll,e.onExportSelected)}
    ${Oe(e.mergeStrategy,e.importPreview,e.onTriggerFileSelect,e.onStrategyChange,e.onCommitImport,e.onGrantOrigin)}
  `}function Z(e,t,n){return _`
    <div slot="before-theme" class="sp-shell__card">
      <strong>動作設定</strong>
      <div class="sp-shell__row">
        <span class="sp-shell__muted">ページ読込時の自動表示</span>
        <wa-button
          size="s"
          variant=${e.autoShowOnLoad?`brand`:`neutral`}
          @click=${t}
        >
          ${e.autoShowOnLoad?`ON`:`OFF`}
        </wa-button>
      </div>
      <div class="sp-shell__row">
        <span class="sp-shell__muted">既定の表示モード</span>
        <select
          class="sp-shell__select"
          aria-label="既定の表示モード"
          .value=${e.defaultDisplayMode}
          @change=${e=>n(e.target.value)}
        >
          <option value="hover">Hover待機</option>
          <option value="overview">全体俯瞰(矢印)</option>
          <option value="step">ステップ進行</option>
        </select>
      </div>
    </div>
  `}function Ae(e){return _`
    <extension-settings-view
      app-name="AnchorNote"
      app-version=${e.appVersion}
      theme-mode=${e.themeMode}
      shortcut-key="Alt+Shift+A"
      shortcut-mode="full"
      @extension-theme-change=${t=>e.onThemeChange(t.detail.mode)}
    >
      ${Z(e.settings,e.onToggleAutoShow,e.onChangeDefaultMode)}
    </extension-settings-view>
  `}var je=`:host{background-color:var(--wa-color-surface-default);width:100%;height:100%;color:var(--wa-color-text-normal);flex-direction:column;transition:background-color .2s,color .2s;display:flex}.sp-shell__header{justify-content:space-between;align-items:center;gap:var(--wa-space-xs);padding:var(--wa-space-xs) var(--wa-space-s);border-bottom:var(--wa-border-width-s) solid var(--wa-color-surface-border);flex-shrink:0;display:flex}.sp-shell__title{align-items:center;gap:var(--wa-space-xs);font-weight:700;font-size:var(--wa-font-size-m);display:inline-flex}.sp-shell__tabs{justify-content:space-between;align-items:center;gap:var(--wa-space-xs);padding:var(--wa-space-xs) var(--wa-space-s);border-bottom:var(--wa-border-width-s) solid var(--wa-color-surface-border);gap:var(--wa-space-2xs);flex-shrink:0;display:flex}.sp-shell__body{min-height:0;padding:var(--wa-space-s);gap:var(--wa-space-s);flex-direction:column;flex:1;display:flex;overflow:auto}.sp-shell__card{gap:var(--wa-space-xs);padding:var(--wa-space-m);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);flex-direction:column;display:flex}.sp-shell__row{justify-content:space-between;align-items:center;gap:var(--wa-space-xs);display:flex}.sp-shell__actions{align-items:center;gap:var(--wa-space-xs);flex-wrap:wrap;flex-shrink:0;display:inline-flex}.sp-shell__muted{font-size:var(--wa-font-size-s);color:var(--wa-color-text-quiet);word-break:break-word;margin:0}.sp-shell__step-item{gap:var(--wa-space-2xs);padding:var(--wa-space-xs);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-s);background-color:var(--wa-color-surface-subtle);flex-direction:column;display:flex}.sp-shell__code{font-family:monospace;font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet);word-break:break-all}.sp-shell__toast{left:var(--wa-space-s);right:var(--wa-space-s);bottom:var(--wa-space-s);z-index:100;padding:var(--wa-space-xs) var(--wa-space-s);border-radius:var(--wa-border-radius-m);border:var(--wa-border-width-s) solid var(--wa-color-brand-border-normal);background-color:var(--wa-color-surface-raised);color:var(--wa-color-text-normal);font-size:var(--wa-font-size-s);box-shadow:var(--wa-shadow-m);position:fixed}.sp-shell__file-input{display:none}.sp-shell__select{padding:var(--wa-space-2xs) var(--wa-space-xs);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-s);background-color:var(--wa-color-surface-default);color:var(--wa-color-text-normal);font:inherit;font-size:var(--wa-font-size-s)}`,Q={title:``,selector:``,fallbacksText:``,memoMarkdown:``,tone:`info`,highlightBorder:!0,showArrowFromPrev:!0},$=class extends e{constructor(...e){super(...e),this.controller=new ge(void 0,this),this.activeTab=`guides`,this.newScenarioTitle=``,this.newScenarioPattern=``,this.stepDraft={...Q},this.importPreview=null,this.mergeStrategy=`overwrite`,this.messageListener=e=>{if(typeof e!=`object`||!e)return;let t=e;if(t.type===v.PICKER_SELECTED&&typeof t.selector==`string`){let e=Array.isArray(t.fallbacks)?t.fallbacks.filter(e=>typeof e==`string`):[];this.stepDraft={...this.stepDraft,selector:t.selector,fallbacksText:e.join(`
`)},this.controller.receivePickedElement({selector:t.selector,fallbacks:e})}}}static{this.styles=g(je)}connectedCallback(){super.connectedCallback(),(globalThis.chrome?.runtime)?.onMessage?.addListener(this.messageListener)}async handleCreateScenario(){await this.controller.createScenario(this.newScenarioTitle,this.newScenarioPattern),this.newScenarioTitle=``}async handleAddStep(e){await this.controller.addStep(e,be(this.stepDraft)),this.stepDraft={...Q}}async handleFileChange(e){let t=e.target,n=t.files?.[0];if(!n)return;let r=await n.text();this.importPreview=await this.controller.previewImportJson(r),t.value=``}handleExport(e){let t=this.controller.state.selectedScenarioId;x(`anchornote-guides.json`,this.controller.exportScenariosJson(e&&t?[t]:void 0),`application/json`)}renderTabHeader(){return _`
      <nav class="sp-shell__tabs" aria-label="メニュー">
        ${[{id:`guides`,label:`ガイド編集`},{id:`portability`,label:`入出力`},{id:`settings`,label:`設定`}].map(e=>_`
            <wa-button
              size="s"
              variant=${this.activeTab===e.id?`brand`:`neutral`}
              appearance=${this.activeTab===e.id?`filled`:`plain`}
              @click=${()=>{this.activeTab=e.id}}
            >
              ${e.label}
            </wa-button>
          `)}
      </nav>
    `}renderPortabilityBody(){let{state:e}=this.controller;return ke({scenarioCount:e.scenarios.length,selectedScenarioId:e.selectedScenarioId,importPreview:this.importPreview,mergeStrategy:this.mergeStrategy,onExportAll:()=>this.handleExport(!1),onExportSelected:()=>this.handleExport(!0),onTriggerFileSelect:()=>{this.shadowRoot?.querySelector(`#an-import-file`)?.click()},onStrategyChange:e=>{this.mergeStrategy=e},onCommitImport:()=>{this.importPreview?.ok&&this.controller.commitImport(this.importPreview.envelope,this.mergeStrategy).then(()=>{this.importPreview=null})},onGrantOrigin:e=>{this.controller.enableUrlPermission(e.replace(/\*$/,``))}})}renderSettingsBody(){let{state:e}=this.controller;return Ae({settings:e.settings,themeMode:e.themeMode,appVersion:`0.1.0`,onThemeChange:e=>void this.controller.setThemeMode(e),onToggleAutoShow:()=>void this.controller.updateSettings({...e.settings,autoShowOnLoad:!e.settings.autoShowOnLoad}),onChangeDefaultMode:t=>void this.controller.updateSettings({...e.settings,defaultDisplayMode:t})})}renderGuidesBody(){let{state:e}=this.controller,t=e.scenarios.find(t=>t.id===e.selectedScenarioId)??null;return Te({scenarios:e.scenarios,matchingIds:e.matchingScenarioIds,selectedScenario:t,sitePermitted:e.sitePermitted,activeUrl:e.activeTab?.url??``,newTitle:this.newScenarioTitle,newPattern:this.newScenarioPattern||e.activeTab?.url||``,draft:this.stepDraft,handlers:{onCreateScenario:()=>void this.handleCreateScenario(),onNewTitleInput:e=>{this.newScenarioTitle=e},onNewPatternInput:e=>{this.newScenarioPattern=e},onSelectScenario:e=>this.controller.selectScenario(e),onDeleteScenario:e=>void this.controller.deleteScenario(e),onToggleEnabled:e=>void this.controller.updateScenario({...e,enabled:!e.enabled}),onStartPicker:()=>void this.controller.startElementPicker(),onStepDraftChange:e=>{this.stepDraft={...this.stepDraft,...e}},onAddStep:e=>void this.handleAddStep(e),onMoveStep:(e,t,n)=>void this.controller.moveStepOrder(e,t,n),onDeleteStep:(e,t)=>void this.controller.deleteStep(e,t),onEnableCurrentSite:()=>{let t=e.activeTab?.url;t&&this.controller.enableUrlPermission(t)}}})}renderBody(){return this.activeTab===`portability`?this.renderPortabilityBody():this.activeTab===`settings`?this.renderSettingsBody():this.renderGuidesBody()}render(){return _`
      <header class="sp-shell__header">
        <span class="sp-shell__title">
          <wa-icon name="location-dot-solid-full"></wa-icon>
          AnchorNote 管理パネル
        </span>
        <wa-button
          id="sp-refresh-btn"
          size="s"
          variant="neutral"
          appearance="plain"
          aria-label="最新状態を取得"
          @click=${()=>void this.controller.initialize()}
        >
          <wa-icon name="clock-rotate-left-solid-full"></wa-icon>
        </wa-button>
        <wa-tooltip for="sp-refresh-btn" trigger="hover">
          現在のタブ情報とシナリオを再読込します
        </wa-tooltip>
      </header>
      ${this.renderTabHeader()}
      <main class="sp-shell__body">${this.renderBody()}</main>
      <input
        id="an-import-file"
        class="sp-shell__file-input"
        type="file"
        accept="application/json,.json"
        @change=${e=>void this.handleFileChange(e)}
      />
      ${this.controller.state.toastMessage?_`
              <div class="sp-shell__toast" role="status">
                ${this.controller.state.toastMessage}
              </div>
            `:h}
    `}};p([d()],$.prototype,`activeTab`,void 0),p([d()],$.prototype,`newScenarioTitle`,void 0),p([d()],$.prototype,`newScenarioPattern`,void 0),p([d()],$.prototype,`stepDraft`,void 0),p([d()],$.prototype,`importPreview`,void 0),p([d()],$.prototype,`mergeStrategy`,void 0),$=p([s(`anchornote-sidepanel-app`)],$);var Me=ie(y),Ne=E();typeof window<`u`&&window.addEventListener(`pagehide`,()=>{Me(),Ne()});