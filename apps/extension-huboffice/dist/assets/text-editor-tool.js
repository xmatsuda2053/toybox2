import{a as e,c as t,f as n,i as r,r as i,t as a}from"./decorators.js";import{t as o}from"./huboffice.js";import{n as s}from"./tool-host.utils.js";var c=[{id:`grid-paper-tsv`,name:`Excel方眼紙TSV → シンプルTSV`,description:`連続するTabを1つのTabに集約し、行頭・行末のTabと空白行をすべて削除します。`}];function l(e){return c.find(t=>t.id===e)}function u(e){if(!e)return``;let t=e.replace(/\r\n?/g,`
`).split(`
`),n=[];for(let e of t){let t=e.replace(/\t+/g,`	`).replace(/^\t+|\t+$/g,``);/^\s*$/.test(t)||n.push(t)}return n.join(`
`)}var d={"grid-paper-tsv":u};function f(e){return e===``?0:e.replace(/\r\n?/g,`
`).split(`
`).length}function p(e,t){let n=d[t],r=n(e);return{outputText:r,inputLineCount:f(e),outputLineCount:f(r)}}var m=`:host{display:block;container-type:inline-size}.text-editor-tool{gap:var(--wa-space-m);flex-direction:column;display:flex}.text-editor-tool__direction{align-items:center;gap:var(--wa-space-xs);display:flex}.text-editor-tool__direction-line{height:var(--wa-border-width-s);background-color:var(--wa-color-surface-border);flex:1}.text-editor-tool__direction-badge{border-radius:var(--wa-border-radius-pill);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);background-color:var(--wa-color-surface-lowered);width:2.125rem;height:2.125rem;color:var(--wa-color-brand-on-quiet);font-size:var(--wa-font-size-m);justify-content:center;align-items:center;display:inline-flex}.text-editor-tool{width:100%;max-width:1200px;margin-inline:auto}.text-editor-tool__direction-badge{transform:rotate(-90deg)}.text-editor-tool__card{gap:var(--wa-space-m);padding:var(--wa-space-m);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);flex-direction:column;display:flex}.text-editor-tool__controls{gap:var(--wa-space-s);padding:var(--wa-space-s) var(--wa-space-m);border-radius:var(--wa-border-radius-s);background-color:var(--wa-color-surface-lowered);flex-direction:column;display:flex}.text-editor-tool__select-row{gap:var(--wa-space-2xs);flex-direction:column;min-width:0;display:flex}.text-editor-tool__preset-desc{font-size:var(--wa-font-size-s);color:var(--wa-color-text-quiet);margin:0;line-height:1.5}.text-editor-tool__actions{flex-shrink:0;justify-content:flex-end;display:flex}.text-editor-tool__panes{gap:var(--wa-space-m);grid-template-columns:minmax(0,1fr);display:grid}.text-editor-tool__field{gap:var(--wa-space-2xs);flex-direction:column;min-width:0;display:flex}.text-editor-tool__field-header{justify-content:space-between;align-items:center;gap:var(--wa-space-xs);display:flex}.text-editor-tool__label{font-size:var(--wa-font-size-xs);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-quiet);font-size:var(--wa-font-size-m);margin:0}.text-editor-tool__field-actions{align-items:center;gap:var(--wa-space-xs);display:inline-flex}.text-editor-tool__meta{font-size:var(--wa-font-size-s);color:var(--wa-color-text-quiet);font-variant-numeric:tabular-nums}.text-editor-tool__textarea{flex-direction:column;flex:1;width:100%;min-width:0;display:flex}.text-editor-tool__textarea::part(textarea-wrapper){flex:1;grid-template-columns:minmax(0,1fr);align-items:stretch;width:100%;min-width:0}.text-editor-tool__textarea::part(textarea){width:100%;height:100%;min-height:180px;font-family:var(--wa-font-family-code);font-size:var(--wa-font-size-s);white-space:pre;line-height:1.5;overflow-x:auto}.text-editor-tool__hint{padding:var(--wa-space-s);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-lowered);font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet);line-height:1.5;font-size:var(--wa-font-size-s);margin:0}@container (inline-size>=760px){.text-editor-tool__controls{align-items:end;gap:var(--wa-space-m);grid-template-columns:minmax(260px,340px) minmax(0,1fr) auto;display:grid}.text-editor-tool__preset-desc{min-height:var(--wa-form-control-height);align-items:center;display:flex}.text-editor-tool__panes{align-items:stretch;gap:var(--wa-space-s);grid-template-columns:minmax(0,1fr) auto minmax(0,1fr)}.text-editor-tool__direction{padding-top:var(--wa-space-l);flex-direction:column;justify-content:center}.text-editor-tool__direction-line{width:var(--wa-border-width-s);height:auto;min-height:var(--wa-space-m)}.text-editor-tool__direction-badge{transform:rotate(180deg)}.text-editor-tool__textarea::part(textarea){min-height:clamp(280px,46dvh,520px)}}`,h=class extends r{constructor(...e){super(...e),this.inputText=``,this.outputText=``,this.selectedPresetId=`grid-paper-tsv`,this.inputLineCount=0,this.outputLineCount=0,this.hasTransformed=!1}static{this.styles=[n(m)]}emitToast(e,t){s(this,e,t)}executeTransform(){let e=p(this.inputText,this.selectedPresetId);this.outputText=e.outputText,this.inputLineCount=e.inputLineCount,this.outputLineCount=e.outputLineCount,this.hasTransformed=!0,this.emitToast(`テキストを変換しました。`,`success`)}resetAll(){this.inputText=``,this.outputText=``,this.inputLineCount=0,this.outputLineCount=0,this.hasTransformed=!1}async copyOutput(){if(this.outputText)try{await navigator.clipboard.writeText(this.outputText),this.emitToast(`変換結果をコピーしました。`,`success`)}catch{this.emitToast(`クリップボードへのコピーに失敗しました。`,`danger`)}}handlePresetChange(e){let t=l(e);t&&(this.selectedPresetId=t.id)}renderInputField(){let e=!!(this.inputText||this.outputText);return t`
      <div class="text-editor-tool__field">
        <div class="text-editor-tool__field-header">
          <label class="text-editor-tool__label" for="text-editor-input">
            入力テキスト
          </label>
          <div class="text-editor-tool__field-actions">
            <wa-button
              id="text-editor-clear-btn"
              size="s"
              variant="danger"
              appearance="outlined"
              aria-label="クリア"
              ?disabled=${!e}
              @click=${()=>this.resetAll()}
            >
              <wa-icon name="trash-solid-full"></wa-icon>
            </wa-button>
            <wa-tooltip for="text-editor-clear-btn" trigger="hover">
              クリア
            </wa-tooltip>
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
            <wa-button
              id="text-editor-copy-btn"
              size="s"
              variant="neutral"
              appearance="outlined"
              aria-label="変換結果をコピー"
              ?disabled=${!this.outputText}
              @click=${()=>void this.copyOutput()}
            >
              <wa-icon name="copy-solid-full"></wa-icon>
            </wa-button>
            <wa-tooltip for="text-editor-copy-btn" trigger="hover">
              変換結果をコピー
            </wa-tooltip>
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
        Excel 方眼紙からコピーした TSV を入力し「変換実行」を押すと、連続タブを
        1 つにまとめ、行頭・行末タブと空白行を取り除いたシンプルな TSV
        を生成します。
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
    `}};o([a()],h.prototype,`inputText`,void 0),o([a()],h.prototype,`outputText`,void 0),o([a()],h.prototype,`selectedPresetId`,void 0),o([a()],h.prototype,`inputLineCount`,void 0),o([a()],h.prototype,`outputLineCount`,void 0),o([a()],h.prototype,`hasTransformed`,void 0),h=o([i(`text-editor-tool`)],h);export{h as TextEditorTool};