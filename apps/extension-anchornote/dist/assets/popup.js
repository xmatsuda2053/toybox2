import{_ as e,a as t,c as n,h as r,i,l as a,o,r as s,s as c,t as l,x as u,y as d}from"./decorate.js";import{t as f}from"./messages.js";function p(){return{getActiveTab:()=>i(),hasSitePermission:e=>t(e),requestSitePermission:e=>n(e),sendToTab:(e,t)=>s(e,t),openSidePanel:e=>c(e)}}var m=class{constructor(e=p(),t){this.deps=e,this.host=t,this.state={loading:!0,activeTab:null,supportedUrl:!1,sitePermitted:!1,status:null,errorMessage:null},this.host?.addController(this)}hostConnected(){this.initialize()}async initialize(){this.updateState({loading:!0,errorMessage:null});let e=await this.deps.getActiveTab();if(!e||!a(e.url)){this.updateState({loading:!1,activeTab:e,supportedUrl:!1,sitePermitted:!1,status:null});return}if(!await this.deps.hasSitePermission(e.url)){this.updateState({loading:!1,activeTab:e,supportedUrl:!0,sitePermitted:!1,status:null});return}let t=await this.deps.sendToTab(e.tabId,{type:f.GET_TAB_STATUS});this.updateState({loading:!1,activeTab:e,supportedUrl:!0,sitePermitted:!0,status:t})}async enableCurrentSite(){let e=this.state.activeTab;if(!e||!await this.deps.requestSitePermission(e.url))return!1;await o();let t=await this.deps.sendToTab(e.tabId,{type:f.REFRESH_GUIDES});return this.updateState({sitePermitted:!0,status:t}),!0}async setDisplayMode(e){let t=this.state.activeTab;if(!t)return;let n=await this.deps.sendToTab(t.tabId,{type:f.SET_DISPLAY_MODE,mode:e});n&&this.updateState({status:n})}async toggleOverlay(){let e=this.state.activeTab;if(!e)return;let t=await this.deps.sendToTab(e.tabId,{type:f.TOGGLE_OVERLAY});t&&this.updateState({status:t})}async selectScenario(e){let t=this.state.activeTab;if(!t)return;let n=await this.deps.sendToTab(t.tabId,{type:f.SET_ACTIVE_SCENARIO,scenarioId:e});n&&this.updateState({status:n})}async openSidePanel(){let e=this.state.activeTab?.windowId;typeof e==`number`&&await this.deps.openSidePanel(e)}updateState(e){this.state={...this.state,...e},this.host?.requestUpdate()}},h=`:host{background-color:var(--wa-color-surface-default);width:100%;height:100%;color:var(--wa-color-text-normal);flex-direction:column;width:340px;min-height:220px;transition:background-color .2s,color .2s;display:block}.popup-shell{gap:var(--wa-space-s);padding:var(--wa-space-m);flex-direction:column;display:flex}.popup-shell__header{justify-content:space-between;align-items:center;gap:var(--wa-space-xs);padding-bottom:var(--wa-space-xs);border-bottom:var(--wa-border-width-s) solid var(--wa-color-surface-border);display:flex}.popup-shell__title{align-items:center;gap:var(--wa-space-xs);font-weight:700;font-size:var(--wa-font-size-m);display:inline-flex}.popup-shell__card{gap:var(--wa-space-xs);padding:var(--wa-space-m);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);flex-direction:column;display:flex}.popup-shell__muted{font-size:var(--wa-font-size-s);color:var(--wa-color-text-quiet);word-break:break-all;margin:0}.popup-shell__modes{gap:var(--wa-space-xs);grid-template-columns:repeat(2,1fr);display:grid}.popup-shell__scenarios{gap:var(--wa-space-2xs);flex-direction:column;display:flex}.popup-shell__footer{justify-content:space-between;align-items:center;gap:var(--wa-space-xs);padding-top:var(--wa-space-xs);border-top:var(--wa-border-width-s) solid var(--wa-color-surface-border);display:flex}`,g=[{mode:`hover`,label:`Hover待機`},{mode:`overview`,label:`全体俯瞰(矢印)`},{mode:`step`,label:`ステップ進行`},{mode:`hidden`,label:`非表示`}],_=class extends e{constructor(...e){super(...e),this.controller=new m(void 0,this)}static{this.styles=u(h)}renderPermissionSection(){let{activeTab:e}=this.controller.state;return d`
      <div class="popup-shell__card">
        <p class="popup-shell__muted">
          このサイト（${e?.url??``}）での表示・操作補助はまだ有効化されていません。
        </p>
        <wa-button
          variant="brand"
          size="s"
          @click=${()=>void this.controller.enableCurrentSite()}
        >
          <wa-icon slot="start" name="circle-check-solid-full"></wa-icon>
          このサイトで有効化
        </wa-button>
      </div>
    `}renderModeButtons(e){return d`
      <div class="popup-shell__modes">
        ${g.map(t=>d`
            <wa-button
              size="s"
              variant=${e===t.mode?`brand`:`neutral`}
              appearance=${e===t.mode?`filled`:`outlined`}
              @click=${()=>void this.controller.setDisplayMode(t.mode)}
            >
              ${t.label}
            </wa-button>
          `)}
      </div>
    `}renderScenarioSelector(){let e=this.controller.state.status;return!e||e.matchingScenarios.length===0?d`
        <p class="popup-shell__muted">
          このページに一致する有効なガイドはまだありません。
        </p>
      `:d`
      <div class="popup-shell__scenarios">
        ${e.matchingScenarios.map(t=>d`
            <wa-button
              size="s"
              variant=${t.id===e.activeScenarioId?`brand`:`neutral`}
              appearance=${t.id===e.activeScenarioId?`filled`:`plain`}
              @click=${()=>void this.controller.selectScenario(t.id)}
            >
              ${t.title}（${t.stepCount}手順）
            </wa-button>
          `)}
      </div>
    `}renderActiveContent(){let{loading:e,supportedUrl:t,sitePermitted:n,status:r}=this.controller.state;if(e)return d`<wa-spinner></wa-spinner>`;if(!t)return d`
        <div class="popup-shell__card">
          <p class="popup-shell__muted">
            このページ（ブラウザ内部ページ等）にはガイドを表示できません。
          </p>
        </div>
      `;if(!n)return this.renderPermissionSection();let i=r?.displayMode??`hidden`,a=r?.matchedStepCount??0,o=r?.totalStepCount??0;return d`
      <div class="popup-shell__card">
        <p class="popup-shell__muted">検出要素: ${a} / ${o}</p>
        ${this.renderModeButtons(i)} ${this.renderScenarioSelector()}
      </div>
    `}render(){let e=this.controller.state.status;return d`
      <div class="popup-shell">
        <header class="popup-shell__header">
          <span class="popup-shell__title">
            <wa-icon name="location-dot-solid-full"></wa-icon>
            AnchorNote
          </span>
          <wa-tag size="s" variant="neutral">
            ${e?.displayMode??`待機`}
          </wa-tag>
        </header>
        ${this.renderActiveContent()}
        <footer class="popup-shell__footer">
          <wa-button
            id="popup-open-sidepanel-btn"
            variant="neutral"
            size="s"
            @click=${()=>void this.controller.openSidePanel()}
          >
            <wa-icon slot="start" name="pen-to-square-solid-full"></wa-icon>
            編集パネルを開く
          </wa-button>
          <wa-tooltip for="popup-open-sidepanel-btn" trigger="hover">
            サイドパネルでシナリオ・手順を編集します
          </wa-tooltip>
        </footer>
      </div>
    `}};_=l([r(`anchornote-popup-app`)],_);