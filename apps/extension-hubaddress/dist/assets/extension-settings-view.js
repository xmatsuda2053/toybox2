import{C as e,S as t,_ as n,b as r,g as i,h as a,m as o,t as s,v as c,w as l,x as u,y as d}from"./sidepanel.js";function f(e,t={}){let{detail:n,bubbles:r=!0,composed:i=!0,cancelable:a=!0}=t;return new CustomEvent(e,{detail:n,bubbles:r,composed:i,cancelable:a})}function p(e,t,n={}){let r=f(t,n);return e.dispatchEvent(r)}var m=e`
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
`,h=class extends o{constructor(){super(...arguments),this.disableRole=!1,this.hasOutlined=!1,this.label=``,this.orientation=`horizontal`}updated(e){super.updated(e),e.has(`orientation`)&&this.setAttribute(`aria-orientation`,this.orientation)}handleFocus(e){g(e.target)?.classList.add(`button-focus`)}handleBlur(e){g(e.target)?.classList.remove(`button-focus`)}handleMouseOver(e){g(e.target)?.classList.add(`button-hover`)}handleMouseOut(e){g(e.target)?.classList.remove(`button-hover`)}render(){return t`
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
    `}};h.css=[m],d([a(`slot`)],h.prototype,`defaultSlot`,2),d([i()],h.prototype,`disableRole`,2),d([i()],h.prototype,`hasOutlined`,2),d([n()],h.prototype,`label`,2),d([n({reflect:!0})],h.prototype,`orientation`,2),h=d([c(`wa-button-group`)],h);function g(e){let t=`wa-button, wa-radio-button`;return e.closest(t)??e.querySelector(t)}var _=`:host{display:block}.extension-settings{gap:var(--extension-settings-gap,var(--wa-space-s));flex-direction:column;display:flex}.extension-settings__section{gap:var(--wa-space-xs);padding:var(--wa-space-m);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);flex-direction:column;display:flex}.extension-settings__theme-row{justify-content:space-between;align-items:center;gap:var(--wa-space-s);display:flex}.extension-settings__heading{font-size:var(--wa-font-size-m);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-normal);margin:0}.extension-settings__description{font-size:var(--wa-font-size-s);color:var(--wa-color-text-quiet);margin:0;line-height:1.5}.extension-settings__shortcut-code{padding:var(--wa-space-3xs) var(--wa-space-xs);border-radius:var(--wa-border-radius-s);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);background-color:var(--wa-color-surface-lowered);font-family:monospace;font-size:var(--wa-font-size-s);white-space:nowrap;display:inline-block}.extension-settings__nowrap{white-space:nowrap}.extension-settings__shortcut-list{padding-left:var(--wa-space-m);font-size:var(--wa-font-size-s);color:var(--wa-color-text-quiet);margin:0;line-height:1.6}.extension-settings__shortcut-url{font-family:monospace;font-size:var(--wa-font-size-xs);white-space:nowrap}.extension-settings__info-row{justify-content:space-between;align-items:center;gap:var(--wa-space-s);font-size:var(--wa-font-size-s);display:flex}.extension-settings__info-name{color:var(--wa-color-text-normal);font-weight:var(--wa-font-weight-medium)}.extension-settings__version{color:var(--wa-color-text-quiet);font-variant-numeric:tabular-nums}`,v=[{value:`light`,id:`theme-btn-light`,label:`ライト`,icon:`sun-solid-full`},{value:`dark`,id:`theme-btn-dark`,label:`ダーク`,icon:`moon-solid-full`},{value:`system`,id:`theme-btn-system`,label:`システム`,icon:`display-solid-full`}],y=class extends r{constructor(...e){super(...e),this.themeMode=`system`,this.appName=``,this.appVersion=`0.0.0`,this.shortcutKey=``,this.shortcutMode=`full`}static{this.styles=l(_)}selectTheme(e){p(this,`extension-theme-change`,{detail:{mode:e}})}renderThemeButton(e){let n=this.themeMode===e.value;return t`
      <wa-button
        id=${e.id}
        size="s"
        variant="neutral"
        appearance=${n?`filled`:`plain`}
        aria-label=${e.label}
        aria-pressed=${n?`true`:`false`}
        @click=${()=>this.selectTheme(e.value)}
      >
        <wa-icon name=${e.icon}></wa-icon>
      </wa-button>
    `}renderThemeSection(){return t`
      <section class="extension-settings__section">
        <div class="extension-settings__theme-row">
          <h2 class="extension-settings__heading">カラーテーマ</h2>
          <wa-button-group label="テーマ切り替え">
            ${v.map(e=>this.renderThemeButton(e))}
          </wa-button-group>
        </div>
        ${v.map(e=>t`
            <wa-tooltip for=${e.id} trigger="hover">
              ${e.label}
            </wa-tooltip>
          `)}
      </section>
    `}renderFullShortcutSection(){return this.shortcutKey?t`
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
    `:u}renderAppInfoSection(){return t`
      <section class="extension-settings__section">
        <h2 class="extension-settings__heading">アプリ情報</h2>
        <div class="extension-settings__info-row">
          <span class="extension-settings__info-name">${this.appName}</span>
          <span class="extension-settings__version">v${this.appVersion}</span>
        </div>
      </section>
    `}renderCompactInfoSection(){return t`
      <section class="extension-settings__section">
        <h2 class="extension-settings__heading">ショートカット・アプリ情報</h2>
        ${this.shortcutKey?t`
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
              `:u}
        <div class="extension-settings__info-row">
          <span class="extension-settings__info-name">${this.appName}</span>
          <span class="extension-settings__version">v${this.appVersion}</span>
        </div>
      </section>
    `}render(){return t`
      <div class="extension-settings">
        <slot name="before-theme"></slot>
        ${this.renderThemeSection()}
        <slot></slot>
        ${this.shortcutMode===`compact`?this.renderCompactInfoSection():t`
                ${this.renderFullShortcutSection()}
                ${this.renderAppInfoSection()}
              `}
      </div>
    `}};s([n({type:String,attribute:`theme-mode`})],y.prototype,`themeMode`,void 0),s([n({type:String,attribute:`app-name`})],y.prototype,`appName`,void 0),s([n({type:String,attribute:`app-version`})],y.prototype,`appVersion`,void 0),s([n({type:String,attribute:`shortcut-key`})],y.prototype,`shortcutKey`,void 0),s([n({type:String,attribute:`shortcut-mode`})],y.prototype,`shortcutMode`,void 0),y=s([c(`extension-settings-view`)],y);