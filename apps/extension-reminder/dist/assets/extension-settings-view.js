import{c as e,i as t}from"./theme-storage.js";import{F as n,M as r,N as i,O as a,R as o,k as s}from"./chunk.L6CIKOFQ.js";var c=`:host{display:block}.extension-settings{gap:var(--extension-settings-gap,var(--wa-space-s));flex-direction:column;display:flex}.extension-settings__section{gap:var(--wa-space-xs);padding:var(--wa-space-m);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);flex-direction:column;display:flex}.extension-settings__theme-row{justify-content:space-between;align-items:center;gap:var(--wa-space-s);display:flex}.extension-settings__heading{font-size:var(--wa-font-size-m);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-normal);margin:0}.extension-settings__description{font-size:var(--wa-font-size-s);color:var(--wa-color-text-quiet);margin:0;line-height:1.5}.extension-settings__shortcut-code{padding:var(--wa-space-3xs) var(--wa-space-xs);border-radius:var(--wa-border-radius-s);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);background-color:var(--wa-color-surface-lowered);font-family:monospace;font-size:var(--wa-font-size-s);white-space:nowrap;display:inline-block}.extension-settings__nowrap{white-space:nowrap}.extension-settings__shortcut-list{padding-left:var(--wa-space-m);font-size:var(--wa-font-size-s);color:var(--wa-color-text-quiet);margin:0;line-height:1.6}.extension-settings__shortcut-url{font-family:monospace;font-size:var(--wa-font-size-xs);white-space:nowrap}.extension-settings__info-row{justify-content:space-between;align-items:center;gap:var(--wa-space-s);font-size:var(--wa-font-size-s);display:flex}.extension-settings__info-name{color:var(--wa-color-text-normal);font-weight:var(--wa-font-weight-medium)}.extension-settings__version{color:var(--wa-color-text-quiet);font-variant-numeric:tabular-nums}`,l=[{value:`light`,id:`theme-btn-light`,label:`ライト`,icon:`sun-solid-full`},{value:`dark`,id:`theme-btn-dark`,label:`ダーク`,icon:`moon-solid-full`},{value:`system`,id:`theme-btn-system`,label:`システム`,icon:`display-solid-full`}],u=class extends r{constructor(...e){super(...e),this.themeMode=`system`,this.appName=``,this.appVersion=`0.0.0`,this.shortcutKey=``,this.shortcutMode=`full`}static{this.styles=o(c)}selectTheme(t){e(this,`extension-theme-change`,{detail:{mode:t}})}renderThemeButton(e){let t=this.themeMode===e.value;return n`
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
            ${l.map(e=>this.renderThemeButton(e))}
          </wa-button-group>
        </div>
        ${l.map(e=>n`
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
    `:i}renderAppInfoSection(){return n`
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
              `:i}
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
    `}};t([a({type:String,attribute:`theme-mode`})],u.prototype,`themeMode`,void 0),t([a({type:String,attribute:`app-name`})],u.prototype,`appName`,void 0),t([a({type:String,attribute:`app-version`})],u.prototype,`appVersion`,void 0),t([a({type:String,attribute:`shortcut-key`})],u.prototype,`shortcutKey`,void 0),t([a({type:String,attribute:`shortcut-mode`})],u.prototype,`shortcutMode`,void 0),u=t([s(`extension-settings-view`)],u);