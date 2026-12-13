import{a as e,c as t,f as n,i as r,r as i,t as a}from"./decorators.js";import{t as o}from"./huboffice.js";import{n as s}from"./tool-host.utils.js";var c=[{id:`grid-paper-tsv`,name:`Excel方眼紙TSV → シンプルTSV`,description:`連続するTabを1つのTabに集約し、行頭・行末のTabと空白行をすべて削除します。`},{id:`remove-blank-lines`,name:`空白行を削除`,description:`空行およびスペース（半角・全角）・タブのみで構成された行をすべて削除します。`}];function l(e){return c.find(t=>t.id===e)}function u(e){return e.replace(/\r\n?/g,`
`).split(`
`)}function d(e){if(!e)return``;let t=u(e),n=[];for(let e of t){let t=e.replace(/\t+/g,`	`).replace(/^\t+|\t+$/g,``);/^\s*$/.test(t)||n.push(t)}return n.join(`
`)}function f(e){return e?u(e).filter(e=>!/^\s*$/.test(e)).join(`
`):``}var p={"grid-paper-tsv":d,"remove-blank-lines":f};function m(e){return e===``?0:u(e).length}function h(e,t){let n=p[t],r=n(e);return{outputText:r,inputLineCount:m(e),outputLineCount:m(r)}}var g=`:host{flex-direction:column;flex:1;min-height:0;display:flex;container-type:inline-size}.text-editor-tool{gap:var(--wa-space-m);flex-direction:column;display:flex}.text-editor-tool__direction{align-items:center;gap:var(--wa-space-xs);display:flex}.text-editor-tool__direction-line{height:var(--wa-border-width-s);background-color:var(--wa-color-surface-border);flex:1}.text-editor-tool__direction-badge{border-radius:var(--wa-border-radius-pill);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);background-color:var(--wa-color-surface-lowered);width:2.125rem;height:2.125rem;color:var(--wa-color-brand-on-quiet);font-size:var(--wa-font-size-m);justify-content:center;align-items:center;display:inline-flex}.text-editor-tool{flex:1;width:100%;max-width:1200px;min-height:0;margin-inline:auto}.text-editor-tool__direction-badge{transform:rotate(-90deg)}.text-editor-tool__card{gap:var(--wa-space-m);padding:var(--wa-space-m);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);flex-direction:column;flex:1;min-height:0;display:flex}.text-editor-tool__controls{gap:var(--wa-space-s);padding:var(--wa-space-s) var(--wa-space-m);border-radius:var(--wa-border-radius-s);background-color:var(--wa-color-surface-lowered);flex-direction:column;display:flex}.text-editor-tool__select-row{gap:var(--wa-space-2xs);flex-direction:column;min-width:0;display:flex}.text-editor-tool__preset-desc{font-size:var(--wa-font-size-s);color:var(--wa-color-text-quiet);margin:0;line-height:1.5}.text-editor-tool__actions{flex-shrink:0;justify-content:flex-end;display:flex}.text-editor-tool__panes{gap:var(--wa-space-m);flex:1;grid-template-columns:minmax(0,1fr);min-height:0;display:grid}.text-editor-tool__field{gap:var(--wa-space-2xs);flex-direction:column;flex:1;min-width:0;min-height:0;display:flex}.text-editor-tool__field-header{justify-content:space-between;align-items:center;gap:var(--wa-space-xs);display:flex}.text-editor-tool__label{font-size:var(--wa-font-size-xs);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-quiet);font-size:var(--wa-font-size-m);margin:0}.text-editor-tool__field-actions{align-items:center;gap:var(--wa-space-xs);display:inline-flex}.text-editor-tool__meta{font-size:var(--wa-font-size-s);color:var(--wa-color-text-quiet);font-variant-numeric:tabular-nums}.text-editor-tool__textarea{flex-direction:column;flex:1;width:100%;min-width:0;min-height:0;display:flex}.text-editor-tool__textarea::part(textarea-wrapper){flex:1;grid-template-rows:minmax(0,1fr);grid-template-columns:minmax(0,1fr);align-items:stretch;width:100%;min-width:0;min-height:0}.text-editor-tool__textarea::part(textarea){width:100%;height:100%;min-height:180px;font-family:var(--wa-font-family-code);font-size:var(--wa-font-size-s);white-space:pre;line-height:1.5;overflow-x:auto}.text-editor-tool__hint{padding:var(--wa-space-s);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-lowered);font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet);line-height:1.5;font-size:var(--wa-font-size-s);margin:0}@container (inline-size>=760px){.text-editor-tool__controls{align-items:end;gap:var(--wa-space-m);grid-template-columns:minmax(260px,340px) minmax(0,1fr) auto;display:grid}.text-editor-tool__preset-desc{min-height:var(--wa-form-control-height);align-items:center;display:flex}.text-editor-tool__panes{align-items:stretch;gap:var(--wa-space-s);grid-template-rows:minmax(0,1fr);grid-template-columns:minmax(0,1fr) auto minmax(0,1fr)}.text-editor-tool__direction{padding-top:var(--wa-space-l);flex-direction:column;justify-content:center}.text-editor-tool__direction-line{width:var(--wa-border-width-s);height:auto;min-height:var(--wa-space-m)}.text-editor-tool__direction-badge{transform:rotate(180deg)}.text-editor-tool__textarea::part(textarea){min-height:240px}}`,_=class extends r{constructor(...e){super(...e),this.inputText=``,this.outputText=``,this.selectedPresetId=`grid-paper-tsv`,this.inputLineCount=0,this.outputLineCount=0,this.hasTransformed=!1}static{this.styles=[n(g)]}emitToast(e,t){s(this,e,t)}executeTransform(){let e=h(this.inputText,this.selectedPresetId);this.outputText=e.outputText,this.inputLineCount=e.inputLineCount,this.outputLineCount=e.outputLineCount,this.hasTransformed=!0,this.emitToast(`テキストを変換しました。`,`success`)}resetAll(){this.inputText=``,this.outputText=``,this.inputLineCount=0,this.outputLineCount=0,this.hasTransformed=!1}copyOutputToInput(){this.outputText&&(this.inputText=this.outputText,this.emitToast(`変換結果を入力テキストにコピーしました。`,`success`))}async copyOutput(){if(this.outputText)try{await navigator.clipboard.writeText(this.outputText),this.emitToast(`変換結果をコピーしました。`,`success`)}catch{this.emitToast(`クリップボードへのコピーに失敗しました。`,`danger`)}}handlePresetChange(e){let t=l(e);t&&(this.selectedPresetId=t.id)}renderActionIconButton(e){return t`
      <wa-button
        id=${e.id}
        size="s"
        variant=${e.variant}
        appearance="outlined"
        aria-label=${e.label}
        ?disabled=${e.disabled}
        @click=${e.onClick}
      >
        <wa-icon name=${e.icon}></wa-icon>
      </wa-button>
      <wa-tooltip for=${e.id} trigger="hover">
        ${e.label}
      </wa-tooltip>
    `}renderInputField(){let e=!!(this.inputText||this.outputText);return t`
      <div class="text-editor-tool__field">
        <div class="text-editor-tool__field-header">
          <label class="text-editor-tool__label" for="text-editor-input">
            入力テキスト
          </label>
          <div class="text-editor-tool__field-actions">
            ${this.renderActionIconButton({id:`text-editor-clear-btn`,label:`クリア`,icon:`trash-solid-full`,variant:`danger`,disabled:!e,onClick:()=>this.resetAll()})}
          </div>
        </div>
        <wa-textarea
          id="text-editor-input"
          class="text-editor-tool__textarea"
          size="m"
          rows="8"
          resize="vertical"
          placeholder="Excel 方眼紙など整形したいテキストを貼り付け..."
          .value=${this.inputText}
          @input=${e=>{let t=e.target;this.inputText=t.value}}
        ></wa-textarea>
      </div>
    `}renderPresetControls(){let n=l(this.selectedPresetId);return t`
      <div class="text-editor-tool__controls">
        <div class="text-editor-tool__select-row">
          <label class="text-editor-tool__label" for="text-editor-preset">
            変換処理
          </label>
          <wa-select
            id="text-editor-preset"
            class="text-editor-tool__select"
            size="m"
            .value=${this.selectedPresetId}
            @change=${e=>{let t=e.target;this.handlePresetChange(String(t.value??``))}}
          >
            ${c.map(e=>t`
                <wa-option value=${e.id}>${e.name}</wa-option>
              `)}
          </wa-select>
        </div>
        ${n?t`<p class="text-editor-tool__preset-desc">
                ${n.description}
              </p>`:e}
        <div class="text-editor-tool__actions">
          <wa-button
            size="m"
            variant="brand"
            appearance="filled"
            ?disabled=${!this.inputText}
            @click=${()=>this.executeTransform()}
          >
            <wa-icon
              slot="start"
              name="wand-magic-sparkles-solid-full"
            ></wa-icon>
            変換実行
          </wa-button>
        </div>
      </div>
    `}renderOutputMeta(){return this.hasTransformed?t`
      <span class="text-editor-tool__meta">
        ${this.inputLineCount}行 → ${this.outputLineCount}行
      </span>
    `:e}renderOutputField(){return t`
      <div class="text-editor-tool__field">
        <div class="text-editor-tool__field-header">
          <label class="text-editor-tool__label" for="text-editor-output">
            変換結果
          </label>
          <div class="text-editor-tool__field-actions">
            ${this.renderOutputMeta()}
            ${this.renderActionIconButton({id:`text-editor-copy-to-input-btn`,label:`入力テキストへコピー`,icon:`angles-left-solid-full`,variant:`neutral`,disabled:!this.outputText,onClick:()=>this.copyOutputToInput()})}
            ${this.renderActionIconButton({id:`text-editor-copy-btn`,label:`変換結果をコピー`,icon:`copy-solid-full`,variant:`neutral`,disabled:!this.outputText,onClick:()=>void this.copyOutput()})}
          </div>
        </div>
        <wa-textarea
          id="text-editor-output"
          class="text-editor-tool__textarea"
          size="m"
          rows="8"
          resize="vertical"
          readonly
          placeholder="変換結果がここに表示されます..."
          .value=${this.outputText}
        ></wa-textarea>
      </div>
    `}renderHint(){return this.hasTransformed?e:t`
      <p class="text-editor-tool__hint">
        入力テキストに文字列を貼り付けて「変換実行」を押すと変換結果が生成されます。変換結果は「入力テキストへコピー」から別の変換処理へ続けて適用できます。
      </p>
    `}render(){return t`
      <div class="text-editor-tool">
        <section class="text-editor-tool__card">
          ${this.renderPresetControls()}
          <div class="text-editor-tool__panes">
            ${this.renderInputField()}
            <div class="text-editor-tool__direction" aria-hidden="true">
              <span class="text-editor-tool__direction-line"></span>
              <span class="text-editor-tool__direction-badge">
                <wa-icon name="arrow-left-solid-full"></wa-icon>
              </span>
              <span class="text-editor-tool__direction-line"></span>
            </div>
            ${this.renderOutputField()}
          </div>
        </section>
        ${this.renderHint()}
      </div>
    `}};o([a()],_.prototype,`inputText`,void 0),o([a()],_.prototype,`outputText`,void 0),o([a()],_.prototype,`selectedPresetId`,void 0),o([a()],_.prototype,`inputLineCount`,void 0),o([a()],_.prototype,`outputLineCount`,void 0),o([a()],_.prototype,`hasTransformed`,void 0),_=o([i(`text-editor-tool`)],_);export{_ as TextEditorTool};