import{a as e,c as t,f as n,i as r,n as i,r as a,t as o}from"./decorators.js";import{r as s}from"./pending-tool-storage.js";import{t as c}from"./huboffice.js";import{n as l,r as u}from"./tool-host.utils.js";var d=/<br\s*\/?>/gi,f=/^:?-{1,}:?$/,p=3;function m(e){return e>=4352&&(e<=4447||e===9001||e===9002||e>=11904&&e<=12871&&e!==12351||e>=12880&&e<=19903||e>=19968&&e<=42182||e>=43360&&e<=43388||e>=44032&&e<=55203||e>=63744&&e<=64255||e>=65040&&e<=65049||e>=65072&&e<=65131||e>=65281&&e<=65376||e>=65504&&e<=65510||e>=127744&&e<=129791||e>=131072&&e<=262141)}function h(e){let t=0;for(let n of e){let e=n.codePointAt(0);e!==void 0&&(t+=m(e)?2:1)}return t}function g(e){return e.trim().replace(/\\\|/g,`|`).replace(d,`
`)}function _(e){return e.replace(/\r\n|\r|\n/g,`<br>`).replace(/\|/g,`\\|`)}function v(e){let t=e.trim();t.startsWith(`|`)&&(t=t.slice(1)),t.endsWith(`|`)&&!t.endsWith(`\\|`)&&(t=t.slice(0,-1));let n=[],r=``;for(let e=0;e<t.length;e++){let i=t[e];if(i===`\\`&&t[e+1]===`|`){r+=`\\|`,e++;continue}if(i===`|`){n.push(r),r=``;continue}r+=i}return n.push(r),n}function y(e){let t=e.trim();if(!f.test(t))return null;let n=t.startsWith(`:`),r=t.endsWith(`:`);return n&&r?`center`:r?`right`:`left`}function b(e){if(!e.includes(`|`)&&!e.includes(`-`))return null;let t=v(e);if(t.length===0)return null;let n=[];for(let e of t){let t=y(e);if(!t)return null;n.push(t)}return n}function x(e,t){let n=e.slice(0,t);for(;n.length<t;)n.push(``);return n}function S(e,t){let n=e.slice(0,t);for(;n.length<t;)n.push(`left`);return n}function C(e,t){let n=t+1;if((e.length+1)%n!==0)return!1;for(let r=t;r<e.length;r+=n)if(e[r].trim().length>0)return!1;return!0}function w(e){let t=Math.floor((e.length-1)/2);for(let n=1;n<=t;n++)if(C(e,n)&&e.slice(n+1,n*2+1).every(e=>y(e)!==null))return n;return null}function T(e){let t=e.trim();if(!t||/[\r\n]/.test(t)||!t.startsWith(`|`)||!t.endsWith(`|`)||t.endsWith(`\\|`))return e;let n=v(t);if(n.length<3)return e;let r=w(n);if(r===null)return e;let i=r+1,a=[];for(let e=0;e<n.length;e+=i){let t=n.slice(e,e+r);a.push(`|${t.join(`|`)}|`)}return a.join(`
`)}function E(e){let t=T(e).replace(/\r\n?/g,`
`).split(`
`).map(e=>e.trim()).filter(e=>e.length>0);if(t.length<2)return{ok:!1,error:`Markdown テーブルの形式として解釈できません（ヘッダー行と区切り行が必要です）。`};let n=b(t[1]);if(!n||!t[0].includes(`|`))return{ok:!1,error:`有効な Markdown テーブルの区切り行（| --- | ...）が見つかりません。`};let r=v(t[0]).map(g),i=t.slice(2).map(e=>v(e).map(g)),a=Math.max(r.length,n.length,...i.map(e=>e.length));return{ok:!0,value:{headers:x(r,a),alignments:S(n,a),rows:i.map(e=>x(e,a))}}}function D(e,t,n){if(!n)return e===`center`?`:---:`:e===`right`?`---:`:`---`;let r=Math.max(p,t);return e===`center`?`:${`-`.repeat(r-2)}:`:e===`right`?`${`-`.repeat(r-1)}:`:`-`.repeat(r)}function O(e,t){let n=Math.max(0,t-h(e));return`${e}${` `.repeat(n)}`}function k(e,t){return e.map((e,n)=>{let r=Math.max(p,h(e));for(let e of t)r=Math.max(r,h(e[n]??``));return r})}function A(e,t={}){let n=t.padColumns??!0,r=e.headers.map(_),i=e.rows.map(e=>e.map(_)),a=k(r,i),o=e=>`| ${e.map((e,t)=>n?O(e,a[t]):e).join(` | `)} |`,s=`| ${e.alignments.map((e,t)=>D(e,a[t],n)).join(` | `)} |`;return[o(r),s,...i.map(o)].join(`
`)}function j(e){let t=e.replace(/\r\n?/g,`
`);return/[\t\n"]/.test(t)?`"${t.replace(/"/g,`""`)}"`:t}function M(e){return[e.headers,...e.rows].map(e=>e.map(j).join(`	`)).join(`
`)}function N(e,t,n){let r=t[n];return r===`"`?t[n+1]===`"`?(e.currentCell+=`"`,n+1):(e.inQuotes=!1,n):(e.currentCell+=r,n)}function P(e,t){if(t===`"`&&e.currentCell.length===0){e.inQuotes=!0;return}if(t===`	`){e.currentRow.push(e.currentCell),e.currentCell=``;return}if(t===`
`){e.currentRow.push(e.currentCell),e.rows.push(e.currentRow),e.currentRow=[],e.currentCell=``;return}e.currentCell+=t}function F(e){let t=e.replace(/\r\n?/g,`
`).replace(/\n+$/,``),n={rows:[],currentRow:[],currentCell:``,inQuotes:!1};for(let e=0;e<t.length;e++)n.inQuotes?e=N(n,t,e):P(n,t[e]);return n.inQuotes?{ok:!1,error:`TSV 内のダブルクォート（"）が閉じられていません。`}:(n.currentRow.push(n.currentCell),n.rows.push(n.currentRow),{ok:!0,value:n.rows})}function I(e,t={}){if(!e.trim())return{ok:!1,error:`変換する Excel（TSV）データを入力してください。`};let n=F(e);if(!n.ok)return n;let r=n.value,i=Math.max(1,...r.map(e=>e.length)),a=r.map(e=>x(e,i)),o=Array.from({length:i}).fill(`left`);if(!(t.firstRowAsHeader??!0))return{ok:!0,value:{headers:Array.from({length:i}).fill(``),alignments:o,rows:a}};let[s,...c]=a;return{ok:!0,value:{headers:s,alignments:o,rows:c}}}function L(e){let t=E(e);return t.ok?{ok:!0,value:{table:t.value,tsv:M(t.value)}}:t}function R(e,t={}){let n=I(e,t);return n.ok?{ok:!0,value:{table:n.value,markdown:A(n.value,t)}}:n}function z(){return{headers:[`列1`,`列2`],alignments:[`left`,`left`],rows:[[``,``]]}}function B(e,t,n){if(t<0||t>=e.headers.length)return e;let r=e.headers.map((e,r)=>r===t?n:e);return{...e,headers:r}}function V(e,t,n,r){if(t<0||t>=e.rows.length||n<0||n>=e.headers.length)return e;let i=e.rows.map((e,i)=>i===t?e.map((e,t)=>t===n?r:e):e);return{...e,rows:i}}function H(e){let t=Array.from({length:e.headers.length}).fill(``);return{...e,rows:[...e.rows,t]}}function U(e,t){return t<0||t>=e.rows.length?e:{...e,rows:e.rows.filter((e,n)=>n!==t)}}function W(e){return{headers:[...e.headers,``],alignments:[...e.alignments,`left`],rows:e.rows.map(e=>[...e,``])}}function G(e,t){return e.headers.length<=1||t<0||t>=e.headers.length?e:{headers:e.headers.filter((e,n)=>n!==t),alignments:e.alignments.filter((e,n)=>n!==t),rows:e.rows.map(e=>e.filter((e,n)=>n!==t))}}var K=`:host{display:block;container-type:inline-size}.table-tool{gap:var(--wa-space-m);flex-direction:column;display:flex}.table-tool__direction{align-items:center;gap:var(--wa-space-xs);display:flex}.table-tool__direction-line{height:var(--wa-border-width-s);background-color:var(--wa-color-surface-border);flex:1}.table-tool__direction-badge{border-radius:var(--wa-border-radius-pill);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);background-color:var(--wa-color-surface-lowered);width:2.125rem;height:2.125rem;color:var(--wa-color-brand-on-quiet);font-size:var(--wa-font-size-m);justify-content:center;align-items:center;display:inline-flex}.table-tool{width:100%;max-width:1200px;margin-inline:auto}.table-tool__inputs{gap:var(--wa-space-s);padding:var(--wa-space-m);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);flex-direction:column;display:flex}.table-tool__field{gap:var(--wa-space-2xs);flex-direction:column;min-width:0;display:flex}.table-tool__field-header{justify-content:space-between;align-items:center;gap:var(--wa-space-xs);display:flex}.table-tool__label{font-size:var(--wa-font-size-xs);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-quiet);font-size:var(--wa-font-size-m);margin:0}.table-tool__field-actions{align-items:center;gap:var(--wa-space-2xs);display:inline-flex}.table-tool__textarea{flex-direction:column;flex:1;width:100%;min-width:0;display:flex}.table-tool__textarea::part(textarea-wrapper){flex:1;grid-template-columns:minmax(0,1fr);align-items:stretch;width:100%;min-width:0}.table-tool__textarea::part(textarea){width:100%;height:100%;min-height:160px;font-family:var(--wa-font-family-code);font-size:var(--wa-font-size-s);white-space:pre;line-height:1.5;overflow-x:auto}.table-tool__options{justify-content:space-between;align-items:center;gap:var(--wa-space-s);padding:var(--wa-space-s) var(--wa-space-m);border-radius:var(--wa-border-radius-s);background-color:var(--wa-color-surface-lowered);flex-wrap:wrap;grid-column:1/-1;display:flex}.table-tool__option-switch{font-size:var(--wa-font-size-s);color:var(--wa-color-text-normal)}.table-tool__actions{justify-content:flex-end;display:flex}.table-tool__preview{gap:var(--wa-space-s);padding:var(--wa-space-m);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);flex-direction:column;min-width:0;display:flex}.table-tool__preview-header{justify-content:space-between;align-items:center;gap:var(--wa-space-xs);flex-wrap:wrap;display:flex}.table-tool__preview-title-group{align-items:center;gap:var(--wa-space-s);display:inline-flex}.table-tool__preview-actions{align-items:center;gap:var(--wa-space-xs);display:inline-flex}.table-tool__section-heading{font-size:var(--wa-font-size-xs);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-quiet);font-size:var(--wa-font-size-m);margin:0}.table-tool__preview-meta{font-size:var(--wa-font-size-s);color:var(--wa-color-text-quiet);font-variant-numeric:tabular-nums}.table-tool__preview-scroll{scrollbar-width:thin;border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);max-block-size:clamp(240px,40dvh,480px);overflow:auto}.table-tool__preview-scroll:focus-visible{outline:var(--wa-focus-ring)}.table-tool__table{border-collapse:collapse;width:100%;font-size:var(--wa-font-size-s);color:var(--wa-color-text-normal)}.table-tool__th,.table-tool__td{padding:var(--wa-space-2xs);border-bottom:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-right:var(--wa-border-width-s) solid var(--wa-color-surface-border);word-break:break-word;vertical-align:top;line-height:1.45}.table-tool__th-inner{align-items:center;gap:var(--wa-space-3xs);display:flex}.table-tool__remove-col-btn{flex-shrink:0}.table-tool__cell-input{width:100%;min-width:6rem;min-height:2rem;padding:var(--wa-space-2xs) var(--wa-space-xs);border:var(--wa-border-width-s) solid transparent;border-radius:var(--wa-border-radius-s);color:var(--wa-color-text-normal);font:inherit;resize:none;field-sizing:content;box-sizing:border-box;background:0 0;line-height:1.45;display:block}.table-tool__cell-input:hover{border-color:var(--wa-color-surface-border);background-color:var(--wa-color-surface-default)}.table-tool__cell-input:focus-visible{outline:var(--wa-focus-ring);border-color:var(--wa-color-brand-border-normal);background-color:var(--wa-color-surface-default)}.table-tool__cell-input--header{font-weight:var(--wa-font-weight-semibold)}.table-tool__th--row-action,.table-tool__td--row-action{text-align:center;vertical-align:middle;width:3rem}.table-tool__td--empty{padding:var(--wa-space-m);text-align:center;color:var(--wa-color-text-quiet)}.table-tool__empty-state{justify-content:space-between;align-items:center;gap:var(--wa-space-s);padding:var(--wa-space-s);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-lowered);flex-wrap:wrap;display:flex}.table-tool__empty-state .table-tool__hint{background-color:#0000;flex:320px;padding:0}.table-tool__th:last-child,.table-tool__td:last-child{border-right:none}.table-tool__tr:last-child .table-tool__td{border-bottom:none}.table-tool__th{z-index:1;background-color:var(--wa-color-surface-lowered);font-weight:var(--wa-font-weight-semibold);position:sticky;top:0}.table-tool__cell--left{text-align:left}.table-tool__cell--center{text-align:center}.table-tool__cell--right{text-align:right}.table-tool__hint{padding:var(--wa-space-s);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-lowered);font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet);line-height:1.5;font-size:var(--wa-font-size-s);margin:0}@container (inline-size>=820px){.table-tool__inputs{align-items:stretch;gap:var(--wa-space-m);grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);display:grid}.table-tool__direction{padding-top:var(--wa-space-l);flex-direction:column;justify-content:center}.table-tool__direction-line{width:var(--wa-border-width-s);height:auto;min-height:var(--wa-space-m)}.table-tool__direction-badge{transform:rotate(90deg)}.table-tool__textarea::part(textarea){min-height:clamp(220px,32dvh,360px)}}`,q=class extends r{constructor(...e){super(...e),this.externalRequest=null,this.markdownText=``,this.tsvText=``,this.previewTable=null,this.errorMessage=``,this.firstRowAsHeader=!0,this.lastHandledRequestId=-1}static{this.styles=[n(K)]}willUpdate(e){super.willUpdate(e),this.lastHandledRequestId=u(e,this.externalRequest,this.lastHandledRequestId,e=>this.applyExternalInput(e))}applyExternalInput(e){let t=s(e);this.handleMarkdownInput(T(t))}emitToast(e,t){l(this,e,t)}resetAll(){this.markdownText=``,this.tsvText=``,this.previewTable=null,this.errorMessage=``}handleMarkdownInput(e){if(this.markdownText=e,!e.trim()){this.resetAll();return}let t=L(e);if(!t.ok){this.tsvText=``,this.previewTable=null,this.errorMessage=t.error;return}this.tsvText=t.value.tsv,this.previewTable=t.value.table,this.errorMessage=``}handleTsvInput(e){if(this.tsvText=e,!e.trim()){this.resetAll();return}let t=R(e,{firstRowAsHeader:this.firstRowAsHeader,padColumns:!0});if(!t.ok){this.markdownText=``,this.previewTable=null,this.errorMessage=t.error;return}this.markdownText=t.value.markdown,this.previewTable=t.value.table,this.errorMessage=``}handleFirstRowAsHeaderChange(e){this.firstRowAsHeader=e,this.tsvText.trim()&&this.handleTsvInput(this.tsvText)}formatMarkdown(){this.previewTable&&(this.markdownText=A(this.previewTable,{padColumns:!0}),this.emitToast(`Markdownテーブルを整形しました。`,`success`))}applyTableEdit(e){this.previewTable=e,this.tsvText=M(e),this.markdownText=A(e,{padColumns:!0}),this.errorMessage=``}startEmptyTable(){this.applyTableEdit(z())}handlePreviewHeaderInput(e,t){this.previewTable&&this.applyTableEdit(B(this.previewTable,e,t))}handlePreviewCellInput(e,t,n){this.previewTable&&this.applyTableEdit(V(this.previewTable,e,t,n))}handleAddRow(){this.previewTable&&this.applyTableEdit(H(this.previewTable))}handleRemoveRow(e){this.previewTable&&this.applyTableEdit(U(this.previewTable,e))}handleAddColumn(){this.previewTable&&this.applyTableEdit(W(this.previewTable))}handleRemoveColumn(e){this.previewTable&&this.applyTableEdit(G(this.previewTable,e))}async copyFieldText(e,t){if(t)try{await navigator.clipboard.writeText(t),this.emitToast(`${e}をコピーしました。`,`success`)}catch{this.emitToast(`クリップボードへのコピーに失敗しました。`,`danger`)}}renderFormatAction(e){let n=`${e}-format-btn`;return t`
      <wa-button
        id=${n}
        size="s"
        variant="neutral"
        appearance="outlined"
        aria-label="整形"
        ?disabled=${!this.previewTable}
        @click=${()=>this.formatMarkdown()}
      >
        <wa-icon name="wand-magic-sparkles-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for=${n} trigger="hover">整形</wa-tooltip>
    `}renderFieldHeader(n,r,i,a,o=!1){let s=`${r}-copy-btn`;return t`
      <div class="table-tool__field-header">
        <label class="table-tool__label" for=${r}>${n}</label>
        <div class="table-tool__field-actions">
          ${o?this.renderFormatAction(r):e}
          <wa-button
            id=${s}
            size="s"
            variant="neutral"
            appearance="outlined"
            aria-label="${i}をコピー"
            ?disabled=${!a}
            @click=${()=>void this.copyFieldText(i,a)}
          >
            <wa-icon name="copy-solid-full"></wa-icon>
          </wa-button>
          <wa-tooltip for=${s} trigger="hover"
            >${i}をコピー</wa-tooltip
          >
        </div>
      </div>
    `}renderClearAction(){let e=!!(this.markdownText||this.tsvText);return t`
      <div class="table-tool__actions">
        <wa-button
          id="table-clear-btn"
          size="s"
          variant="danger"
          appearance="outlined"
          aria-label="クリア"
          ?disabled=${!e}
          @click=${()=>this.resetAll()}
        >
          <wa-icon name="trash-solid-full"></wa-icon>
        </wa-button>
        <wa-tooltip for="table-clear-btn" trigger="hover">クリア</wa-tooltip>
      </div>
    `}renderOptionsBar(){return t`
      <div class="table-tool__options">
        <wa-switch
          class="table-tool__option-switch"
          size="m"
          ?checked=${this.firstRowAsHeader}
          @change=${e=>{let t=e.target;this.handleFirstRowAsHeaderChange(!!t.checked)}}
        >
          先頭行をヘッダーにする
        </wa-switch>
        ${this.renderClearAction()}
      </div>
    `}renderNotice(){return this.errorMessage?t`
      <wa-callout variant="danger" size="m">
        <wa-icon slot="icon" name="circle-exclamation-solid-full"></wa-icon>
        ${this.errorMessage}
      </wa-callout>
    `:e}getAlignmentClass(e){return e===`center`?`table-tool__cell--center`:e===`right`?`table-tool__cell--right`:`table-tool__cell--left`}renderPreviewHeaderCell(e,n,r){let i=r.headers.length>1,a=this.getAlignmentClass(r.alignments[n]);return t`
      <th class="table-tool__th ${a}">
        <div class="table-tool__th-inner">
          <textarea
            class="table-tool__cell-input table-tool__cell-input--header ${a}"
            rows="1"
            aria-label="列${n+1}のヘッダー"
            placeholder="見出し"
            .value=${e}
            @input=${e=>{let t=e.target;this.handlePreviewHeaderInput(n,t.value)}}
          ></textarea>
          <wa-button
            class="table-tool__remove-col-btn"
            size="s"
            variant="neutral"
            appearance="plain"
            aria-label="列${n+1}を削除"
            title=${i?`この列を削除`:`最後の 1 列は削除できません`}
            ?disabled=${!i}
            @click=${()=>this.handleRemoveColumn(n)}
          >
            <wa-icon name="xmark-solid-full"></wa-icon>
          </wa-button>
        </div>
      </th>
    `}renderPreviewBodyRow(e,n,r){return t`
      <tr class="table-tool__tr">
        ${e.map((e,i)=>{let a=this.getAlignmentClass(r.alignments[i]);return t`
            <td class="table-tool__td ${a}">
              <textarea
                class="table-tool__cell-input ${a}"
                rows="1"
                aria-label="${n+1}行目 ${i+1}列目のセル"
                .value=${e}
                @input=${e=>{let t=e.target;this.handlePreviewCellInput(n,i,t.value)}}
              ></textarea>
            </td>
          `})}
        <td class="table-tool__td table-tool__td--row-action">
          <wa-button
            size="s"
            variant="neutral"
            appearance="plain"
            aria-label="${n+1}行目を削除"
            title="この行を削除"
            @click=${()=>this.handleRemoveRow(n)}
          >
            <wa-icon name="trash-solid-full"></wa-icon>
          </wa-button>
        </td>
      </tr>
    `}renderPreviewTable(e){return t`
      <div
        class="table-tool__preview-scroll"
        tabindex="0"
        role="region"
        aria-label="変換結果テーブルプレビュー"
      >
        <table class="table-tool__table">
          <thead>
            <tr class="table-tool__tr">
              ${e.headers.map((t,n)=>this.renderPreviewHeaderCell(t,n,e))}
              <th
                class="table-tool__th table-tool__th--row-action"
                aria-label="行操作"
              ></th>
            </tr>
          </thead>
          <tbody>
            ${e.rows.length>0?e.rows.map((t,n)=>this.renderPreviewBodyRow(t,n,e)):t`
                    <tr class="table-tool__tr">
                      <td
                        class="table-tool__td table-tool__td--empty"
                        colspan=${e.headers.length+1}
                      >
                        データ行がありません。「行追加」から追加できます。
                      </td>
                    </tr>
                  `}
          </tbody>
        </table>
      </div>
    `}renderEmptyPreviewState(){return t`
      <div class="table-tool__empty-state">
        <p class="table-tool__hint">
          Excel からコピーしたセル範囲（TSV）または Markdown
          テーブルを貼り付けると即座に相互変換します。セル内改行（改行 ⇔
          &lt;br&gt;）やパイプ文字（|）も自動エスケープします。
        </p>
        <wa-button
          id="table-create-empty-btn"
          size="s"
          variant="neutral"
          appearance="outlined"
          @click=${()=>this.startEmptyTable()}
        >
          <wa-icon slot="start" name="plus-solid-full"></wa-icon>
          空の表から作成
        </wa-button>
      </div>
    `}renderPreviewHeader(e){return t`
      <div class="table-tool__preview-header">
        <div class="table-tool__preview-title-group">
          <h2 class="table-tool__section-heading">
            テーブルプレビュー（編集可）
          </h2>
          <span class="table-tool__preview-meta">
            ${e.headers.length}列 × ${e.rows.length}行
          </span>
        </div>
        <div class="table-tool__preview-actions">
          <wa-button
            id="table-add-row-btn"
            size="s"
            variant="neutral"
            appearance="outlined"
            @click=${()=>this.handleAddRow()}
          >
            <wa-icon slot="start" name="plus-solid-full"></wa-icon>
            行追加
          </wa-button>
          <wa-button
            id="table-add-col-btn"
            size="s"
            variant="neutral"
            appearance="outlined"
            @click=${()=>this.handleAddColumn()}
          >
            <wa-icon slot="start" name="plus-solid-full"></wa-icon>
            列追加
          </wa-button>
        </div>
      </div>
    `}renderPreviewSection(){let e=this.previewTable;return e?t`
      <section class="table-tool__preview" aria-label="変換結果プレビュー">
        ${this.renderPreviewHeader(e)} ${this.renderPreviewTable(e)}
      </section>
    `:this.renderEmptyPreviewState()}renderMarkdownField(){return t`
      <div class="table-tool__field">
        ${this.renderFieldHeader(`Markdown テーブル`,`table-markdown-input`,`Markdownテーブル`,this.markdownText,!0)}
        <wa-textarea
          id="table-markdown-input"
          class="table-tool__textarea"
          size="m"
          rows="6"
          resize="vertical"
          placeholder="| 項目 | 金額 |&#10;| --- | ---: |&#10;| りんご | 120 |"
          .value=${this.markdownText}
          @input=${e=>{let t=e.target;this.handleMarkdownInput(t.value)}}
        ></wa-textarea>
      </div>
    `}renderTsvField(){return t`
      <div class="table-tool__field">
        ${this.renderFieldHeader(`Excel 形式（TSV / タブ区切り）`,`table-tsv-input`,`Excel形式（TSV）`,this.tsvText)}
        <wa-textarea
          id="table-tsv-input"
          class="table-tool__textarea"
          size="m"
          rows="6"
          resize="vertical"
          placeholder="Excel からコピーしたセル範囲を貼り付け..."
          .value=${this.tsvText}
          @input=${e=>{let t=e.target;this.handleTsvInput(t.value)}}
        ></wa-textarea>
      </div>
    `}render(){return t`
      <div class="table-tool">
        <section class="table-tool__inputs">
          ${this.renderTsvField()}

          <div class="table-tool__direction" aria-hidden="true">
            <span class="table-tool__direction-line"></span>
            <span class="table-tool__direction-badge">
              <wa-icon name="up-down-solid-full"></wa-icon>
            </span>
            <span class="table-tool__direction-line"></span>
          </div>

          ${this.renderMarkdownField()} ${this.renderOptionsBar()}
        </section>

        ${this.renderNotice()} ${this.renderPreviewSection()}
      </div>
    `}};c([i({attribute:!1})],q.prototype,`externalRequest`,void 0),c([o()],q.prototype,`markdownText`,void 0),c([o()],q.prototype,`tsvText`,void 0),c([o()],q.prototype,`previewTable`,void 0),c([o()],q.prototype,`errorMessage`,void 0),c([o()],q.prototype,`firstRowAsHeader`,void 0),q=c([a(`table-converter-tool`)],q);export{q as TableConverterTool};