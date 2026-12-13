import{a as e,i as t,o as n}from"./directive.js";import{a as r,c as i,d as a,f as o,i as s,n as c,r as l,t as u,u as d}from"./decorators.js";import{t as f}from"./event.utils.js";import{E as ee,O as p,_ as te,b as ne,d as m,f as h,g,h as re,l as ie,m as ae,t as _,u as oe,v as se,y as ce}from"./huboffice.js";import"./skeleton.js";import{r as le,t as ue}from"./tool-host.utils.js";function de(e){let t=(e,t=2)=>String(e).padStart(t,`0`),n=e.getFullYear().toString(),r=t(e.getMonth()+1),i=t(e.getDate()),a=t(e.getHours()),o=t(e.getMinutes()),s=t(e.getSeconds()),c=t(e.getMilliseconds(),3);return{"yyyy/MM/dd HH:mm:ss":()=>`${n}/${r}/${i} ${a}:${o}:${s}`,"yyyy-MM-dd HH:mm:ss":()=>`${n}-${r}-${i} ${a}:${o}:${s}`,"yyyy-MM-dd HH:mm:ss.SSS":()=>`${n}-${r}-${i} ${a}:${o}:${s}.${c}`,"yyyy/MM/dd":()=>`${n}/${r}/${i}`,"yyyy-MM-dd":()=>`${n}-${r}-${i}`,"yyyy/MM/dd (EEE)":()=>`${n}/${r}/${i} (${y(e,`short`)})`,"yyyy/MM/dd (EEE) HH:mm":()=>`${n}/${r}/${i} (${y(e,`short`)}) ${a}:${o}`,"yyyy-MM-dd (EEE)":()=>`${n}-${r}-${i} (${y(e,`short`)})`,yyyy年M月:()=>`${n}年${e.getMonth()+1}月`,yyyyMMdd:()=>`${n}${r}${i}`,yyyyMMdd_HHmmss:()=>`${n}${r}${i}_${a}${o}${s}`,yyyyMMddHHmmssSSS:()=>`${n}${r}${i}${a}${o}${s}${c}`,"HH:mm:ss":()=>`${a}:${o}:${s}`}}function v(e,t=`yyyy/MM/dd HH:mm:ss`){let n=de(e)[t];if(!n)throw Error(`Unsupported format: ${t}`);return n()}function y(e,t=`long`){return new Intl.DateTimeFormat(`ja-JP`,{weekday:t}).format(e)}function fe(e){return new Intl.DateTimeFormat(`ja-JP-u-ca-japanese`,{era:`long`,year:`numeric`}).format(e)}var pe=a`
  :host {
    --arrow-size: 0.375rem;
    --max-width: 25rem;
    --show-duration: var(--wa-transition-fast);
    --hide-duration: var(--wa-transition-fast);

    display: contents;

    /** Defaults for inherited CSS properties */
    font-size: var(--wa-font-size-m);
    line-height: var(--wa-line-height-normal);
    text-align: start;
    white-space: normal;
  }

  /* The native dialog element */
  .dialog {
    display: none;
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    padding: 0;
    border: none;
    background: transparent;
    overflow: visible;
    pointer-events: none;

    &:focus {
      outline: none;
    }

    &[open] {
      display: block;
    }
  }

  /* The <wa-popup> element */
  .popover {
    --arrow-size: inherit;
    --popup-border-width: var(--wa-panel-border-width);
    --show-duration: inherit;
    --hide-duration: inherit;

    pointer-events: auto;

    /* Inset box-shadow, not a border: Safari seams a clip-path edge that runs along a border. */
    &::part(arrow) {
      background-color: var(--wa-color-surface-default);
      border: none;
      box-shadow: inset calc(-1 * var(--wa-panel-border-width)) calc(-1 * var(--wa-panel-border-width)) 0 0
        var(--wa-color-surface-border);
    }
  }

  .popover[placement^='top']::part(popup) {
    transform-origin: bottom;
  }

  .popover[placement^='bottom']::part(popup) {
    transform-origin: top;
  }

  .popover[placement^='left']::part(popup) {
    transform-origin: right;
  }

  .popover[placement^='right']::part(popup) {
    transform-origin: left;
  }

  /* Body */
  .body {
    display: flex;
    flex-direction: column;
    width: auto;
    max-width: min(var(--max-width), 100vw);
    padding: var(--wa-space-l);
    background-color: var(--wa-color-surface-default);
    border: var(--wa-panel-border-width) solid var(--wa-color-surface-border);
    border-radius: var(--wa-panel-border-radius);
    border-style: var(--wa-panel-border-style);
    box-shadow: var(--wa-shadow-l);
    color: var(--wa-color-text-normal);
    user-select: none;
    -webkit-user-select: none;
  }
`,b=new Set,x=class extends t{constructor(){super(...arguments),this.anchor=null,this.placement=`top`,this.open=!1,this.distance=8,this.skidding=0,this.for=null,this.withoutArrow=!1,this.eventController=new AbortController,this.pressStartedInside=!1,this.handleAnchorClick=()=>{this.open=!this.open},this.handleBodyClick=e=>{e.target.closest(`[data-popover="close"]`)&&(e.stopPropagation(),this.open=!1)},this.handleDocumentKeyDown=e=>{e.key===`Escape`&&this.open&&ae(this)&&(e.preventDefault(),e.stopPropagation(),this.open=!1,this.anchor&&typeof this.anchor.focus==`function`&&this.anchor.focus({preventScroll:!0}))},this.handleDocumentPointerDown=e=>{this.pressStartedInside=e.composedPath().includes(this)},this.handleDocumentClick=e=>{let t=this.pressStartedInside;this.pressStartedInside=!1,!t&&(this.anchor&&e.composedPath().includes(this.anchor)||e.composedPath().includes(this)||(this.open=!1))}}connectedCallback(){super.connectedCallback(),this.id||=ie(`wa-popover-`),this.eventController.signal.aborted&&(this.eventController=new AbortController),this.for&&this.anchor&&(this.anchor=null,this.handleForChange())}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener(`keydown`,this.handleDocumentKeyDown),document.removeEventListener(`pointerdown`,this.handleDocumentPointerDown,{capture:!0}),g(this),this.eventController.abort()}firstUpdated(e){super.firstUpdated(e),this.open&&(this.dialog.show(),this.popup.active=!0,this.popup.reposition())}updated(e){e.has(`open`)&&this.customStates.set(`open`,this.open)}async handleOpenChange(){if(this.open){let e=new ne;if(this.dispatchEvent(e),e.defaultPrevented){this.open=!1;return}b.forEach(e=>e.open=!1),document.addEventListener(`keydown`,this.handleDocumentKeyDown,{signal:this.eventController.signal}),document.addEventListener(`pointerdown`,this.handleDocumentPointerDown,{capture:!0,signal:this.eventController.signal}),document.addEventListener(`click`,this.handleDocumentClick,{signal:this.eventController.signal}),this.dialog.setAttribute(`open`,``),this.popup.active=!0,b.add(this),re(this),requestAnimationFrame(()=>{let e=this.querySelector(`[autofocus]`);e&&typeof e.focus==`function`?e.focus({preventScroll:!0}):this.dialog.focus({preventScroll:!0})}),await m(this.popup.popup,`show-with-scale`),this.popup.reposition(),this.dispatchEvent(new te)}else{let e=new ce;if(this.dispatchEvent(e),e.defaultPrevented){this.open=!0;return}document.removeEventListener(`keydown`,this.handleDocumentKeyDown),document.removeEventListener(`pointerdown`,this.handleDocumentPointerDown,{capture:!0}),document.removeEventListener(`click`,this.handleDocumentClick),this.pressStartedInside=!1,b.delete(this),g(this),await m(this.popup.popup,`hide-with-scale`),this.popup.active=!1,this.dialog.close(),this.dispatchEvent(new se)}}handleForChange(){let e=this.getRootNode();if(!e)return;let t=this.for?e.getElementById(this.for):null,n=this.anchor;if(t===n)return;let{signal:r}=this.eventController;t&&t.addEventListener(`click`,this.handleAnchorClick,{signal:r}),n&&n.removeEventListener(`click`,this.handleAnchorClick),this.anchor=t,this.for&&!t&&console.warn(`A popover was assigned to an element with an ID of "${this.for}" but the element could not be found.`,this)}async handleOptionsChange(){this.hasUpdated&&(await this.updateComplete,this.popup.reposition())}async show(){if(!this.open)return this.open=!0,h(this,`wa-after-show`)}async hide(){if(this.open)return this.open=!1,h(this,`wa-after-hide`)}render(){return i`
      <dialog part="dialog" class="dialog">
        <wa-popup
          part="popup"
          exportparts="
            popup:popup__popup,
            arrow:popup__arrow
          "
          class=${ee({popover:!0,"popover-open":this.open})}
          placement=${this.placement}
          distance=${this.distance}
          skidding=${this.skidding}
          flip
          shift
          shift-padding="8"
          ?arrow=${!this.withoutArrow}
          .anchor=${this.anchor}
        >
          <div part="body" class="body" @click=${this.handleBodyClick}>
            <slot></slot>
          </div>
        </wa-popup>
      </dialog>
    `}};x.css=pe,x.dependencies={"wa-popup":oe},n([e(`dialog`)],x.prototype,`dialog`,2),n([e(`.body`)],x.prototype,`body`,2),n([e(`wa-popup`)],x.prototype,`popup`,2),n([u()],x.prototype,`anchor`,2),n([c()],x.prototype,`placement`,2),n([c({type:Boolean,reflect:!0})],x.prototype,`open`,2),n([c({type:Number})],x.prototype,`distance`,2),n([c({type:Number})],x.prototype,`skidding`,2),n([c()],x.prototype,`for`,2),n([c({attribute:`without-arrow`,type:Boolean,reflect:!0})],x.prototype,`withoutArrow`,2),n([p(`open`,{waitUntilFirstUpdate:!0})],x.prototype,`handleOpenChange`,1),n([p(`for`)],x.prototype,`handleForChange`,1),n([p([`distance`,`placement`,`skidding`])],x.prototype,`handleOptionsChange`,1),x=n([l(`wa-popover`)],x);var me=a`
  :host {
    --color: var(--wa-color-surface-border);
    --width: var(--wa-border-width-s);
    --spacing: var(--wa-space-m);
  }

  :host(:not([orientation='vertical'])) {
    display: block;
    border-top: solid var(--width) var(--color);
    margin: var(--spacing) 0;
  }

  :host([orientation='vertical']) {
    display: inline-block;
    height: 100%;
    border-inline-start: solid var(--width) var(--color);
    margin: 0 var(--spacing);
    min-block-size: 1lh;
  }
`,S=class extends t{constructor(){super(...arguments),this.orientation=`horizontal`}connectedCallback(){super.connectedCallback(),this.setAttribute(`role`,`separator`)}handleVerticalChange(){this.setAttribute(`aria-orientation`,this.orientation)}};S.css=me,n([c({reflect:!0})],S.prototype,`orientation`,2),n([p(`orientation`)],S.prototype,`handleVerticalChange`,1),S=n([l(`wa-divider`)],S);var he=`*,:before,:after{box-sizing:border-box}:host{--datepicker-weekend-color:var(--wa-color-pink-50,#c84382);width:100%;display:block}:host([borderless]){--wa-form-control-border-color:transparent;--wa-form-control-background-color:transparent}:host(.wa-dark),:host([data-theme=dark]){--datepicker-weekend-color:var(--wa-color-pink-60,#da6e74)}@media (prefers-color-scheme:dark){:host(:not([data-theme=light])){--datepicker-weekend-color:var(--wa-color-pink-60,#da6e74)}}.datepicker-input{width:100%;display:block}.datepicker-input__icon{font-size:var(--wa-font-size-m);color:var(--datepicker-icon-color,var(--wa-color-text-quiet))}.datepicker-popover::part(body){padding:var(--wa-space-xs)}.datepicker-calendar{width:min(320px, 100vw - 2 * var(--wa-space-m));color:var(--wa-color-text-normal,#1f2328);-webkit-user-select:none;user-select:none;padding:0;font-family:inherit}.datepicker-calendar__header{justify-content:space-between;align-items:center;gap:var(--wa-space-3xs);margin-block-end:var(--wa-space-2xs,4px);display:flex}.datepicker-calendar__title{align-items:center;gap:var(--wa-space-3xs);padding:var(--wa-space-3xs);border-radius:var(--wa-border-radius-s);font-family:inherit;font-weight:700;font-size:var(--wa-font-size-s);color:var(--wa-color-text-normal);white-space:nowrap;cursor:pointer;background:0 0;border:none;transition:background-color .15s,color .15s;display:inline-flex}.datepicker-calendar__title:hover{background-color:var(--wa-color-surface-hover);color:var(--wa-color-brand-default)}.datepicker-calendar__title:focus-visible{outline:2px solid var(--wa-color-brand-border);outline-offset:1px}.datepicker-calendar__title-caret{font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet);flex-shrink:0}.datepicker-calendar__era{font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet,#57606a);font-weight:400}.datepicker-calendar__actions{align-items:center;gap:var(--wa-space-3xs,2px);flex-shrink:0;display:flex}.datepicker-calendar__btn{border-radius:var(--wa-border-radius-s,4px);width:24px;height:24px;color:var(--wa-color-text-normal,#1f2328);cursor:pointer;background:0 0;border:none;justify-content:center;align-items:center;padding:0;transition:background-color .15s,color .15s;display:inline-flex}.datepicker-calendar__btn:hover{background-color:var(--wa-color-surface-hover,#80808026);color:var(--wa-color-brand-default,#1f6feb)}.datepicker-calendar__btn:focus-visible{outline:2px solid var(--wa-color-brand-border,#1f6feb);outline-offset:1px}.datepicker-calendar__btn-icon{font-size:var(--wa-font-size-s);color:currentColor;justify-content:center;align-items:center;display:inline-flex}.datepicker-calendar__divider{margin:var(--wa-space-2xs,4px) 0}.datepicker-calendar__weekdays{font-size:var(--wa-font-size-s,14px);text-align:center;grid-template-columns:repeat(7,1fr);margin-block-end:var(--wa-space-3xs,2px);display:grid}.datepicker-calendar__weekday{height:28px;color:var(--wa-color-text-quiet);justify-content:center;align-items:center;font-weight:600;display:flex}.datepicker-calendar__weekday--weekend{color:var(--datepicker-weekend-color,var(--wa-color-pink-50,#c84382))}.datepicker-calendar__grid{font-size:var(--wa-font-size-m);grid-template-columns:repeat(7,1fr);gap:2px;display:grid}.datepicker-calendar__cell{aspect-ratio:1;min-width:26px;min-height:26px;color:var(--wa-color-text-normal);font-size:var(--wa-font-size-s,14px);cursor:pointer;background:0 0;border:none;border-radius:50%;justify-content:center;align-items:center;transition:background-color .15s,color .15s;display:flex}.datepicker-calendar__cell:hover{background-color:var(--wa-color-surface-hover,#80808033)}.datepicker-calendar__cell:focus-visible{outline:2px solid var(--wa-color-brand-border,#1f6feb);outline-offset:1px}.datepicker-calendar__cell--other-month{color:var(--wa-color-text-quiet);opacity:.45}.datepicker-calendar__cell--weekend{color:var(--datepicker-weekend-color,var(--wa-color-pink-50,#c84382))}.datepicker-calendar__cell--today{border:1px solid var(--wa-color-brand-border,#1f6feb);font-weight:700}.datepicker-calendar__cell--current{background-color:var(--wa-color-brand-fill-loud,#1f6feb);color:var(--wa-color-brand-on-loud,#fff);font-weight:700}.datepicker-calendar__cell--current:hover{background-color:var(--wa-color-brand-fill-loud,#1f6feb);color:var(--wa-color-brand-on-loud,#fff)}.datepicker-calendar__months{gap:var(--wa-space-2xs);padding:var(--wa-space-2xs) 0;grid-template-columns:repeat(3,1fr);display:grid}.datepicker-calendar__month-cell{border-radius:var(--wa-border-radius-s);height:44px;color:var(--wa-color-text-normal);font-family:inherit;font-size:var(--wa-font-size-s);cursor:pointer;background:0 0;border:none;justify-content:center;align-items:center;font-weight:500;transition:background-color .15s,color .15s;display:flex}.datepicker-calendar__month-cell:hover{background-color:var(--wa-color-surface-hover)}.datepicker-calendar__month-cell:focus-visible{outline:2px solid var(--wa-color-brand-border);outline-offset:1px}.datepicker-calendar__month-cell--today{border:1px solid var(--wa-color-brand-border);font-weight:700}.datepicker-calendar__month-cell--current,.datepicker-calendar__month-cell--current:hover{background-color:var(--wa-color-brand-fill-loud);color:var(--wa-color-brand-on-loud);font-weight:700}.datepicker-calendar__years-panel{gap:var(--wa-space-2xs);flex-direction:column;padding-block-start:var(--wa-space-3xs);display:flex}.datepicker-calendar__eras{gap:var(--wa-space-3xs);grid-template-columns:repeat(5,1fr);display:grid}.datepicker-calendar__era-btn{height:26px;padding:0 var(--wa-space-3xs);border:1px solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-s);background-color:var(--wa-color-surface-lowered);color:var(--wa-color-text-normal);font-family:inherit;font-size:var(--wa-font-size-xs);cursor:pointer;justify-content:center;align-items:center;font-weight:500;transition:background-color .15s,border-color .15s,color .15s;display:inline-flex}.datepicker-calendar__era-btn:hover{background-color:var(--wa-color-surface-hover);border-color:var(--wa-color-brand-border);color:var(--wa-color-brand-default)}.datepicker-calendar__era-btn:focus-visible{outline:2px solid var(--wa-color-brand-border);outline-offset:1px}.datepicker-calendar__era-btn--active{border-color:var(--wa-color-brand-border);background-color:var(--wa-color-brand-fill-quiet);color:var(--wa-color-brand-on-quiet);font-weight:700}.datepicker-calendar__year-jump{align-items:center;gap:var(--wa-space-2xs);display:flex}.datepicker-calendar__year-input{min-width:0;height:28px;padding:0 var(--wa-space-xs);border:1px solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-s);background-color:var(--wa-color-surface-default);color:var(--wa-color-text-normal);font-family:inherit;font-size:var(--wa-font-size-xs);flex:1}.datepicker-calendar__year-input:focus-visible{outline:2px solid var(--wa-color-brand-border);outline-offset:1px}.datepicker-calendar__year-submit{height:28px;padding:0 var(--wa-space-s);border:1px solid var(--wa-color-brand-border);border-radius:var(--wa-border-radius-s);background-color:var(--wa-color-brand-fill-loud);color:var(--wa-color-brand-on-loud);font-family:inherit;font-size:var(--wa-font-size-xs);cursor:pointer;justify-content:center;align-items:center;font-weight:600;transition:opacity .15s;display:inline-flex}.datepicker-calendar__year-submit:hover{opacity:.9}.datepicker-calendar__year-submit:focus-visible{outline:2px solid var(--wa-color-brand-border);outline-offset:1px}.datepicker-calendar__year-error{color:var(--wa-color-danger-text);font-size:var(--wa-font-size-2xs);line-height:1.3}.datepicker-calendar__years{gap:var(--wa-space-2xs);grid-template-columns:repeat(3,1fr);display:grid}.datepicker-calendar__year-cell{min-height:44px;padding:var(--wa-space-3xs);border-radius:var(--wa-border-radius-s);color:var(--wa-color-text-normal);cursor:pointer;background:0 0;border:none;flex-direction:column;justify-content:center;align-items:center;gap:1px;font-family:inherit;transition:background-color .15s,color .15s;display:flex}.datepicker-calendar__year-cell:hover{background-color:var(--wa-color-surface-hover)}.datepicker-calendar__year-cell:focus-visible{outline:2px solid var(--wa-color-brand-border);outline-offset:1px}.datepicker-calendar__year-cell--today{border:1px solid var(--wa-color-brand-border)}.datepicker-calendar__year-cell--current,.datepicker-calendar__year-cell--current:hover{background-color:var(--wa-color-brand-fill-loud);color:var(--wa-color-brand-on-loud);font-weight:700}.datepicker-calendar__year-number{font-size:var(--wa-font-size-s);font-weight:600;line-height:1.2}.datepicker-calendar__year-era{font-size:var(--wa-font-size-2xs);color:var(--wa-color-text-quiet);line-height:1.1}.datepicker-calendar__year-cell--current .datepicker-calendar__year-era{color:var(--wa-color-brand-on-loud)}.datepicker-calendar__time{align-items:center;gap:var(--wa-space-s);padding:var(--wa-space-xs);flex-direction:column;display:flex}.datepicker-calendar__time-date{font-size:var(--wa-font-size-s);color:var(--wa-color-text-quiet);white-space:nowrap;font-weight:600}.datepicker-calendar__time-display{justify-content:center;align-items:center;gap:var(--wa-space-2xs);display:flex}.datepicker-calendar__time-digit{border:1px solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-lowered);width:60px;height:46px;color:var(--wa-color-text-normal);font-family:inherit;font-size:var(--wa-font-size-xl);text-align:center;font-variant-numeric:tabular-nums;cursor:text;-webkit-user-select:text;user-select:text;padding:0;font-weight:700;transition:background-color .15s,border-color .15s,color .15s,box-shadow .15s}.datepicker-calendar__time-digit:hover{border-color:var(--wa-color-brand-border-loud);background-color:var(--wa-color-neutral-fill-normal)}.datepicker-calendar__time-digit:focus{border-color:var(--wa-color-brand-border-loud);background-color:var(--wa-color-surface-default);box-shadow:0 0 0 2px var(--wa-color-brand-fill-normal);outline:none}.datepicker-calendar__time-digit:focus-visible{outline:2px solid var(--wa-color-brand-border-loud);outline-offset:1px}.datepicker-calendar__time-digit--active{border-color:var(--wa-color-brand-border-loud);background-color:var(--wa-color-brand-fill-quiet);color:var(--wa-color-brand-on-quiet)}.datepicker-calendar__time-digit--active:hover{background-color:var(--wa-color-brand-fill-normal)}.datepicker-calendar__time-digit--dragging{box-shadow:0 0 0 2px var(--wa-color-brand-fill-normal)}.datepicker-calendar__time-colon{font-size:var(--wa-font-size-xl);color:var(--wa-color-text-quiet);font-weight:700;line-height:1}.datepicker-calendar__clock{justify-content:center;align-items:center;width:100%;display:flex}.datepicker-calendar__clock-face{background-color:var(--wa-color-surface-lowered);border:1px solid var(--wa-color-surface-border);touch-action:none;cursor:pointer;border-radius:50%;width:220px;height:220px;position:relative}.datepicker-calendar__clock-face--dragging{cursor:grabbing;border-color:var(--wa-color-brand-border-loud)}.datepicker-calendar__clock-svg{pointer-events:none;width:100%;height:100%;position:absolute;inset:0}.datepicker-calendar__clock-hand{stroke:var(--wa-color-brand-fill-loud);stroke-width:1.4px;stroke-linecap:round}.datepicker-calendar__clock-center,.datepicker-calendar__clock-tip{fill:var(--wa-color-brand-fill-loud)}.datepicker-calendar__clock-drag-halo{fill:var(--wa-color-brand-fill-normal);stroke:var(--wa-color-brand-border-loud);stroke-width:.8px}.datepicker-calendar__clock-tip-dot{fill:var(--wa-color-brand-on-loud)}.datepicker-calendar__clock-hover-hand{stroke:var(--wa-color-brand-border-loud);stroke-width:1.1px;stroke-dasharray:2 2;stroke-linecap:round}.datepicker-calendar__clock-hover-tip{fill:var(--wa-color-brand-fill-normal);stroke:var(--wa-color-brand-border-loud);stroke-width:.7px}.datepicker-calendar__clock-hover-tip-dot{fill:var(--wa-color-brand-fill-loud)}.datepicker-calendar__clock-number{z-index:1;width:30px;height:30px;color:var(--wa-color-text-normal);font-family:inherit;font-size:var(--wa-font-size-s);font-variant-numeric:tabular-nums;cursor:pointer;background:0 0;border:none;border-radius:50%;justify-content:center;align-items:center;padding:0;font-weight:500;transition:background-color .15s,color .15s;display:inline-flex;position:absolute;transform:translate(-50%,-50%)}.datepicker-calendar__clock-number:hover{background-color:var(--wa-color-brand-fill-normal);color:var(--wa-color-brand-on-normal);font-weight:600}.datepicker-calendar__clock-number:focus-visible{outline:2px solid var(--wa-color-brand-border-loud);outline-offset:1px}.datepicker-calendar__clock-number--inner{width:26px;height:26px;font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet)}.datepicker-calendar__clock-number--hovered{background-color:var(--wa-color-brand-fill-normal);color:var(--wa-color-brand-on-normal);font-weight:600}.datepicker-calendar__clock-number--dragging{pointer-events:none;cursor:grabbing}.datepicker-calendar__clock-number--selected{background-color:var(--wa-color-brand-fill-loud);color:var(--wa-color-brand-on-loud);font-weight:700}.datepicker-calendar__clock-number--selected:hover{background-color:var(--wa-color-brand-fill-loud);color:var(--wa-color-brand-on-loud)}.datepicker-calendar__time-actions{width:100%;padding:var(--wa-space-2xs) var(--wa-space-s);justify-content:space-between;align-items:center;display:flex}.datepicker-calendar__time-clear,.datepicker-calendar__time-confirm{flex-shrink:0}`;function C(e){switch(e){case`small`:return`s`;case`medium`:return`m`;case`large`:return`l`;default:return e}}function w(e){let t=e.getAttribute(`data-theme`);if(t===`dark`)return!0;if(t===`light`)return!1;if(e.classList.contains(`wa-dark`))return!0;if(e.classList.contains(`wa-light`))return!1}function ge(e){if(!e)return null;if(e.parentElement)return e.parentElement;let t=e.getRootNode?.();return t&&t!==e&&`host`in t?t.host:null}function _e(e){let t=ge(e);for(;t;){let e=w(t);if(e!==void 0)return e;t=ge(t)}}function ve(){if(typeof document>`u`)return;let e=w(document.documentElement);if(e!==void 0)return e;if(document.body)return w(document.body)}function T(e){if(e){let t=_e(e);if(t!==void 0)return t}let t=ve();return t===void 0?typeof window<`u`&&window.matchMedia?window.matchMedia(`(prefers-color-scheme: dark)`).matches:!1:t}function ye(e){if(typeof document>`u`||typeof MutationObserver>`u`)return()=>{};let t=new MutationObserver(()=>{e(T())});return t.observe(document.documentElement,{attributes:!0,attributeFilter:[`data-theme`,`class`]}),()=>t.disconnect()}function be(e,t){let n=t?`dark`:`light`;typeof e.getAttribute==`function`&&e.getAttribute(`data-theme`)!==n&&e.setAttribute(`data-theme`,n),e.classList&&(t?(e.classList.add(`wa-dark`),e.classList.remove(`wa-light`)):(e.classList.remove(`wa-dark`),e.classList.add(`wa-light`)))}var xe=9988,Se=1868,Ce=[{id:`reiwa`,label:`令和`,startYear:2019},{id:`heisei`,label:`平成`,startYear:1989},{id:`showa`,label:`昭和`,startYear:1926},{id:`taisho`,label:`大正`,startYear:1912},{id:`meiji`,label:`明治`,startYear:1868}];function E(e){let t=Math.trunc(e);return t<1?1:t>9988?xe:t}function D(e){return E(Math.floor(e/10)*10)}function O(e,t){return E(e+t*12)}function k(e){return e<Se?``:fe(new Date(e,11,31))}function we(e,t,n){let r=E(e),i=[];for(let e=0;e<12;e++){let a=r+e;i.push({year:a,eraLabel:k(a),isCurrent:a===t,isToday:a===n})}return i}function Te(e,t,n,r){let i=[];for(let a=1;a<=12;a++)i.push({month:a,label:`${a}月`,isCurrent:a===t,isToday:e===n&&a===r});return i}function Ee(e){let t=e.trim().replace(/[０-９]/g,e=>String.fromCharCode(e.charCodeAt(0)-65248));if(!/^\d{1,4}$/.test(t))return null;let n=Number.parseInt(t,10);return n<1||n>9999?null:n}var A=e=>String(e).padStart(2,`0`),j=(e,t,n)=>{let r=Number.isFinite(e)?Math.trunc(e):t;return r<t?t:r>n?n:r};function M(e){let t=e.trim();if(!t)return null;let n=t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:\s+(\d{1,2}):(\d{1,2})(?::(\d{1,2})(?:\.(\d{1,3}))?)?)?$/);if(!n)return null;let r=Number.parseInt(n[1],10),i=Number.parseInt(n[2],10),a=Number.parseInt(n[3],10),o=n[4]===void 0?0:Number.parseInt(n[4],10),s=n[5]===void 0?0:Number.parseInt(n[5],10),c=n[6]===void 0?0:Number.parseInt(n[6],10);if(o<0||o>23||s<0||s>59||c<0||c>59)return null;let l=new Date(r,i-1,a);return l.setFullYear(r),l.getFullYear()!==r||l.getMonth()!==i-1||l.getDate()!==a?null:{dateStr:`${String(r).padStart(4,`0`)}-${A(i)}-${A(a)}`,year:r,month:i,day:a,hour:o,minute:s}}function De(e,t,n){let r=e.trim();if(!r)return``;let i=j(t,0,23),a=j(n,0,59);return`${r} ${A(i)}:${A(a)}`}function Oe(e,t){if(!e)return``;let n=M(e);if(!n)return e;let r=new Date(n.year,n.month-1,n.day);if(r.setFullYear(n.year),Number.isNaN(r.getTime()))return e;let i=v(r,`yyyy-MM-dd (EEE)`);return t?`${i} ${A(n.hour)}:${A(n.minute)}`:i}var N=39,ke=24,Ae=.63;function P(e,t){let n=e*Math.PI/180;return{xPercent:50+t*Math.sin(n),yPercent:50-t*Math.cos(n)}}function je(){let e=[];for(let t=0;t<24;t++){let n=t>=12,r=t%12*30,{xPercent:i,yPercent:a}=P(r,n?ke:N);e.push({value:t,label:t===0?`00`:String(t),angleDeg:r,isInner:n,xPercent:i,yPercent:a})}return e}function Me(){let e=[];for(let t=0;t<60;t+=5){let n=t*6,{xPercent:r,yPercent:i}=P(n,N);e.push({value:t,label:A(t),angleDeg:n,isInner:!1,xPercent:r,yPercent:i})}return e}function Ne(e,t,n){if(e===`hour`){let e=j(t,0,23),n=e>=12,r=e%12*30,i=n?ke:N,{xPercent:a,yPercent:o}=P(r,i);return{angleDeg:r,lengthPercent:i,tipXPercent:a,tipYPercent:o,isInner:n,isNonFiveMinute:!1}}let r=j(n,0,59),i=r*6,{xPercent:a,yPercent:o}=P(i,N);return{angleDeg:i,lengthPercent:N,tipXPercent:a,tipYPercent:o,isInner:!1,isNonFiveMinute:r%5!=0}}function Pe(e,t,n,r){if(r<=0)return 0;let i=r/2,a=t-i,o=n-i,s=Math.atan2(a,-o)*180/Math.PI,c=s<0?s+360:s;if(e===`minute`)return Math.round(c/6)%60;let l=Math.round(c/30)%12;return Math.hypot(a,o)/i<Ae?12+l:l}function Fe(e){return e?.inputType?.startsWith(`delete`)??!1}function Ie(e,t){if(!t)return!1;let n=t.value.length,r=t.selectionStart,i=t.selectionEnd;return n===0||r===null||i===null||r===0&&i===n?!0:e===`next`?r===n&&i===n:r===0&&i===0}function Le(e,t,n=!1){let r=e.replace(/[０-９]/g,e=>String.fromCharCode(e.charCodeAt(0)-65248)).replace(/\D/g,``).slice(0,2);if(!r)return{value:null,buffer:``,shouldAdvance:!1};let i=j(Number.parseInt(r,10),0,t),a=r.length>=2,o=!n&&a;return{value:i,buffer:o?null:r,shouldAdvance:o}}var Re=[`日`,`月`,`火`,`水`,`木`,`金`,`土`];function ze(e){let{id:t,label:n,icon:r,onClick:a,extraClass:o}=e;return i`
    <button
      type="button"
      id=${t}
      class="datepicker-calendar__btn ${o}"
      aria-label=${n}
      @click=${a}
    >
      <wa-tooltip for=${t} trigger="hover">${n}</wa-tooltip>
      <wa-icon
        class="datepicker-calendar__btn-icon"
        library="my-icons"
        name=${r}
      ></wa-icon>
    </button>
  `}function Be(e,t,n,r){return e===`months`?{text:`${t}年`,era:k(t),tooltip:`年を選択`,caretIcon:`angle-down-solid-full`}:e===`years`?{text:`${n}年 - ${n+12-1}年`,era:``,tooltip:`月選択に戻る`,caretIcon:`angle-up-solid-full`}:{text:r.western,era:r.japanese,tooltip:`月・年を選択`,caretIcon:`angle-down-solid-full`}}function Ve(e,t){let{text:n,era:r,tooltip:a,caretIcon:o}=e;return i`
    <button
      type="button"
      id="btn-view-title"
      class="datepicker-calendar__title"
      aria-label=${a}
      @click=${t}
    >
      <wa-tooltip for="btn-view-title" trigger="hover">${a}</wa-tooltip>
      <span>${n}</span>
      ${r?i`<span class="datepicker-calendar__era">(${r})</span>`:``}
      <wa-icon
        class="datepicker-calendar__title-caret"
        library="my-icons"
        name=${o}
      ></wa-icon>
    </button>
  `}function F(e,t,n,r,i){return{id:e,label:t,icon:n,onClick:r,extraClass:i}}function He(e){return{prevYear:F(`btn-prev-year`,`前年`,`angles-left-solid-full`,e.onPrevYear,`datepicker-calendar__btn-prev-year`),today:F(`btn-today`,`当日`,`location-dot-solid-full`,e.onToday,`datepicker-calendar__btn-today`),nextYear:F(`btn-next-year`,`翌年`,`angles-right-solid-full`,e.onNextYear,`datepicker-calendar__btn-next-year`)}}function Ue(e,t){let{prevYear:n,today:r,nextYear:i}=He(t);return e===`months`?[n,r,i]:e===`years`?[F(`btn-prev-year-range`,`前の12年`,`angles-left-solid-full`,t.onPrevYearRange,`datepicker-calendar__btn-prev-year-range`),r,F(`btn-next-year-range`,`次の12年`,`angles-right-solid-full`,t.onNextYearRange,`datepicker-calendar__btn-next-year-range`)]:[n,F(`btn-prev-month`,`前月`,`angle-left-solid-full`,t.onPrevMonth,`datepicker-calendar__btn-prev-month`),r,F(`btn-next-month`,`翌月`,`angle-right-solid-full`,t.onNextMonth,`datepicker-calendar__btn-next-month`),i]}function We(){return i`
    <div class="datepicker-calendar__weekdays">
      ${Re.map((e,t)=>i`
          <div
            class="datepicker-calendar__weekday ${t===0||t===6?`datepicker-calendar__weekday--weekend`:``}"
          >
            ${e}
          </div>
        `)}
    </div>
  `}function Ge(e,t,n){let r=[`datepicker-calendar__cell`,e.isCurrent?`datepicker-calendar__cell--current`:``,e.isToday?`datepicker-calendar__cell--today`:``,e.isOtherMonth?`datepicker-calendar__cell--other-month`:``,e.isWeekend?`datepicker-calendar__cell--weekend`:``].filter(Boolean).join(` `),a=t?`${e.dateStr} (クリックして日付をクリア)`:e.dateStr;return i`
    <button
      type="button"
      id=${t?`datepicker-cell-current`:void 0}
      class=${r}
      data-date=${e.dateStr}
      aria-label=${a}
      aria-selected=${e.isCurrent?`true`:`false`}
      @click=${()=>n(e.dateStr)}
    >
      ${t?i`<wa-tooltip for="datepicker-cell-current" trigger="hover"
              >クリックして日付をクリア</wa-tooltip
            >`:``}
      ${e.day}
    </button>
  `}function Ke(e,t,n){return i`
    <div class="datepicker-calendar__grid">
      ${e.map(e=>Ge(e,!t.enableTime&&e.isCurrent&&!t.required&&t.clearable,n))}
    </div>
  `}function qe(e,t,n){let r=new Date,a=Te(e,t,r.getFullYear(),r.getMonth()+1);return i`
    <div class="datepicker-calendar__months">
      ${a.map(e=>i`
          <button
            type="button"
            class="datepicker-calendar__month-cell ${e.isCurrent?`datepicker-calendar__month-cell--current`:``} ${e.isToday?`datepicker-calendar__month-cell--today`:``}"
            data-month=${e.month}
            aria-selected=${e.isCurrent?`true`:`false`}
            @click=${()=>n(e.month)}
          >
            ${e.label}
          </button>
        `)}
    </div>
  `}function Je(e,t){let n=e+12-1;return i`
    <div class="datepicker-calendar__eras" aria-label="元号クイックジャンプ">
      ${Ce.map(r=>{let a=`btn-era-${r.id}`,o=r.startYear>=e&&r.startYear<=n;return i`
          <button
            type="button"
            id=${a}
            class="datepicker-calendar__era-btn ${o?`datepicker-calendar__era-btn--active`:``}"
            aria-label="${r.label}（${r.startYear}年〜）へ移動"
            @click=${()=>t(r.startYear)}
          >
            <wa-tooltip for=${a} trigger="hover"
              >${r.label}（${r.startYear}年〜）</wa-tooltip
            >
            ${r.label}
          </button>
        `})}
    </div>
  `}function Ye(e,t,n,r){return i`
    <div class="datepicker-calendar__year-jump">
      <input
        type="text"
        inputmode="numeric"
        maxlength="4"
        class="datepicker-calendar__year-input"
        placeholder="西暦年 (例: 1985)"
        aria-label="西暦年を直接入力"
        .value=${e}
        @input=${e=>n(e.target.value)}
        @keydown=${e=>{e.key===`Enter`&&(e.preventDefault(),r())}}
      />
      <button
        type="button"
        class="datepicker-calendar__year-submit"
        @click=${r}
      >
        移動
      </button>
    </div>
    ${t?i`<div class="datepicker-calendar__year-error" role="alert">
            ${t}
          </div>`:``}
  `}function Xe(e,t){return i`
    <button
      type="button"
      class="datepicker-calendar__year-cell ${e.isCurrent?`datepicker-calendar__year-cell--current`:``} ${e.isToday?`datepicker-calendar__year-cell--today`:``}"
      data-year=${e.year}
      aria-selected=${e.isCurrent?`true`:`false`}
      @click=${()=>t(e.year)}
    >
      <span class="datepicker-calendar__year-number">${e.year}</span>
      ${e.eraLabel?i`<span class="datepicker-calendar__year-era"
              >${e.eraLabel}</span
            >`:``}
    </button>
  `}function Ze(e){let t=we(e.yearRangeStart,e.currentYear,new Date().getFullYear());return i`
    <div class="datepicker-calendar__years-panel">
      ${Je(e.yearRangeStart,e.onEraJump)}
      ${Ye(e.yearJumpInput,e.yearJumpError,e.onYearJumpInput,e.onYearJumpSubmit)}
      <div class="datepicker-calendar__years">
        ${t.map(t=>Xe(t,e.onYearSelect))}
      </div>
    </div>
  `}function Qe(e,t){let n=Oe(e||v(new Date,`yyyy-MM-dd`),!1);return i`
    <div class="datepicker-calendar__header">
      <wa-button
        id="btn-time-back"
        class="datepicker-calendar__time-back"
        size="s"
        appearance="plain"
        variant="neutral"
        aria-label="日付選択へ戻る"
        @click=${t}
      >
        <wa-icon
          slot="start"
          library="my-icons"
          name="angle-left-solid-full"
        ></wa-icon>
        日付選択へ
      </wa-button>
      <span class="datepicker-calendar__time-date">${n}</span>
    </div>
  `}function $e(e,t,n,r,i){let a=e===`hour`?r:i;if(a!==null)return a;let o=e===`hour`?t:n;return o===null?``:String(o).padStart(2,`0`)}function et(e){let t=e.unit===`hour`,n=[`datepicker-calendar__time-digit`,e.isActive?`datepicker-calendar__time-digit--active`:``,e.isDraggingActive?`datepicker-calendar__time-digit--dragging`:``].filter(Boolean).join(` `);return i`
    <input
      id=${t?`input-time-hour`:`input-time-minute`}
      type="text"
      inputmode="numeric"
      enterkeyhint=${t?`next`:`done`}
      autocomplete="off"
      aria-label=${t?`時`:`分`}
      placeholder="--"
      class=${n}
      .value=${e.displayText}
      ?disabled=${e.disabled}
      @pointerdown=${t=>e.onPointerDown(t.currentTarget)}
      @mouseup=${e.onMouseUp}
      @focus=${t=>e.onFocusSelect(e.unit,t.currentTarget)}
      @compositionstart=${e.onCompositionStart}
      @compositionend=${t=>e.onCompositionEnd(e.unit,t.currentTarget)}
      @input=${t=>e.onInput(t.currentTarget,t)}
      @blur=${()=>e.onBlur(e.unit)}
      @keydown=${e.onKeyDown}
    />
  `}function I(e,t,n,r){let i=Ne(e,t,n);return d`
    <line
      class="datepicker-calendar__clock-hand"
      x1="50"
      y1="50"
      x2=${i.tipXPercent}
      y2=${i.tipYPercent}
    />
    <circle class="datepicker-calendar__clock-center" cx="50" cy="50" r="2" />
    ${r?d`<circle
          class="datepicker-calendar__clock-drag-halo"
          cx=${i.tipXPercent}
          cy=${i.tipYPercent}
          r="10.5"
        />`:``}
    <circle
      class="datepicker-calendar__clock-tip"
      cx=${i.tipXPercent}
      cy=${i.tipYPercent}
      r="7.5"
    />
    ${i.isNonFiveMinute?d`<circle
          class="datepicker-calendar__clock-tip-dot"
          cx=${i.tipXPercent}
          cy=${i.tipYPercent}
          r="1.5"
        />`:``}
  `}function tt(e,t,n){if(t===null||t===n)return``;let r=Ne(e,e===`hour`?t:0,e===`minute`?t:0);return d`
    <line
      class="datepicker-calendar__clock-hover-hand"
      x1="50"
      y1="50"
      x2=${r.tipXPercent}
      y2=${r.tipYPercent}
    />
    <circle
      class="datepicker-calendar__clock-hover-tip"
      cx=${r.tipXPercent}
      cy=${r.tipYPercent}
      r="7.5"
    />
    ${r.isNonFiveMinute?d`<circle
          class="datepicker-calendar__clock-hover-tip-dot"
          cx=${r.tipXPercent}
          cy=${r.tipYPercent}
          r="1.5"
        />`:``}
  `}function nt(e,t){let n=e.draftHour!==null&&e.draftMinute!==null;return i`
    <svg
      class="datepicker-calendar__clock-svg"
      viewBox="0 0 100 100"
      aria-hidden="true"
    >
      ${tt(e.clockMode,e.hoverClockValue,t)}
      ${n?I(e.clockMode,e.draftHour,e.draftMinute,e.isDraggingClock):``}
    </svg>
  `}function rt(e,t,n){let r=n.clockMode===`hour`,a=t===e.value,o=!a&&n.hoverClockValue===e.value,s=[`datepicker-calendar__clock-number`,e.isInner?`datepicker-calendar__clock-number--inner`:``,o?`datepicker-calendar__clock-number--hovered`:``,n.isDraggingClock?`datepicker-calendar__clock-number--dragging`:``,a?`datepicker-calendar__clock-number--selected`:``].filter(Boolean).join(` `);return i`
    <button
      type="button"
      class=${s}
      style=${`left: ${e.xPercent}%; top: ${e.yPercent}%;`}
      data-value=${e.value}
      aria-label=${`${e.label}${r?`時`:`分`}`}
      aria-selected=${a?`true`:`false`}
      @click=${t=>{t.detail===0&&n.onClockSelect(e.value)}}
    >
      ${e.label}
    </button>
  `}function it(e){let t=e.clockMode===`hour`,n=t?je():Me(),r=t?e.draftHour:e.draftMinute;return i`
    <div class="datepicker-calendar__clock">
      <div
        class="datepicker-calendar__clock-face ${e.isDraggingClock?`datepicker-calendar__clock-face--dragging`:``}"
        role="listbox"
        aria-label=${t?`時を選択`:`分を選択`}
        @pointerdown=${e.onPointerDown}
        @pointermove=${e.onPointerMove}
        @pointerleave=${e.onPointerLeave}
        @pointerup=${e.onPointerUp}
        @pointercancel=${e.onPointerCancel}
      >
        ${nt(e,r)}
        ${n.map(t=>rt(t,r,e))}
      </div>
    </div>
  `}function at(e){return i`
    <div class="datepicker-calendar__time-actions">
      ${e.canClear?i`
              <wa-button
                id="btn-time-clear"
                class="datepicker-calendar__time-clear"
                size="s"
                variant="danger"
                aria-label="クリア"
                ?disabled=${e.disabled}
                @click=${e.onClear}
              >
                <wa-icon library="my-icons" name="xmark-solid-full"></wa-icon>
              </wa-button>
              <wa-tooltip for="btn-time-clear" trigger="hover"
                >クリア</wa-tooltip
              >
            `:i`<span></span>`}
      <wa-button
        id="btn-time-confirm"
        class="datepicker-calendar__time-confirm"
        size="s"
        variant="brand"
        aria-label="決定"
        ?disabled=${e.confirmDisabled}
        @click=${e.onConfirm}
      >
        <wa-icon library="my-icons" name="check-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for="btn-time-confirm" trigger="hover">決定</wa-tooltip>
    </div>
  `}function L(e,t,n,r,i,a){let o=e=>String(e).padStart(2,`0`),s=`${e}-${o(t)}-${o(n)}`,c=new Date(e,t-1,n).getDay();return{year:e,month:t,day:n,dateStr:s,isCurrent:s===i,isToday:s===a,isOtherMonth:r,isWeekend:c===0||c===6}}var R=class extends s{static{this.formAssociated=!0}static{this.styles=o(he)}constructor(){if(super(),this._internals=null,this._value=``,this.enableTime=!1,this.defaultNow=!1,this.required=!1,this.clearable=!0,this.size=`m`,this.placeholder=`日付を選択...`,this.disabled=!1,this.name=``,this.borderless=!1,this.icon=`calendar-solid-full`,this._currentYear=new Date().getFullYear(),this._currentMonth=new Date().getMonth()+1,this._viewMode=`days`,this._yearRangeStart=D(new Date().getFullYear()),this._yearJumpInput=``,this._yearJumpError=``,this._draftDate=``,this._draftHour=0,this._draftMinute=0,this._clockMode=`hour`,this._hourInputBuffer=null,this._minuteInputBuffer=null,this._hoverClockValue=null,this._isDraggingClock=!1,this._pendingSelectInput=null,this._isComposingDigitalInput=!1,this.handlePrevMonth=()=>{if(this._currentMonth===1){if(this._currentYear<=1)return;this._currentMonth=12,this._currentYear--}else this._currentMonth--},this.handleNextMonth=()=>{if(this._currentMonth===12){if(this._currentYear>=9999)return;this._currentMonth=1,this._currentYear++}else this._currentMonth++},this.handlePrevYear=()=>{this._currentYear>1&&this._currentYear--},this.handleNextYear=()=>{this._currentYear<9999&&this._currentYear++},this.handleTitleClick=()=>{if(this._viewMode===`days`){this._viewMode=`months`;return}if(this._viewMode===`months`){this._yearRangeStart=D(this._currentYear),this._yearJumpInput=``,this._yearJumpError=``,this._viewMode=`years`;return}this._viewMode=`months`},this.handleMonthSelect=e=>{this._currentMonth=e,this.resetViewToDays()},this.handleYearSelect=e=>{this._currentYear=e,this._yearRangeStart=D(e),this._yearJumpError=``,this._viewMode=`months`},this.handlePrevYearRange=()=>{this._yearRangeStart=O(this._yearRangeStart,-1)},this.handleNextYearRange=()=>{this._yearRangeStart=O(this._yearRangeStart,1)},this.handleEraJump=e=>{this._yearRangeStart=E(e),this._yearJumpError=``},this.handleYearJumpInput=e=>{this._yearJumpInput=e,this._yearJumpError=``},this.handleYearJumpSubmit=()=>{let e=Ee(this._yearJumpInput);if(e===null){this._yearJumpError=`1〜9999の西暦年を入力してください`;return}this._currentYear=e,this._yearRangeStart=D(e),this._yearJumpInput=``,this._yearJumpError=``,this._viewMode=`months`},this.handlePopoverAfterHide=e=>{e&&e.target!==e.currentTarget||(this.resetViewToDays(),this.syncStateFromValue(this._value))},this.handleToday=()=>{this.resetToCurrentYearMonth(),this.resetViewToDays()},this.handleClear=()=>{this.disabled||this.required||!this.clearable||this.commitValue(``,null)},this.handleDateClick=e=>{if(this.disabled)return;if(this.enableTime){if(this._draftDate=e,this._clockMode=`hour`,this._hourInputBuffer=null,this._minuteInputBuffer=null,!M(this._value)){let e=this.getDefaultDraftTime();this._draftHour=e.hour,this._draftMinute=e.minute}this._viewMode=`time`;return}if(this.value===e&&this.clearable&&!this.required){this.handleClear();return}let[t,n,r]=e.split(`-`).map(Number),i=new Date(t,n-1,r);this.commitValue(e,i)},this.handleBackToDays=()=>{this._viewMode=`days`,this._clockMode=`hour`,this._hourInputBuffer=null,this._minuteInputBuffer=null,this._hoverClockValue=null},this.handleTimeHourChange=e=>{if(this.disabled)return;let t=Number.isFinite(e)?Math.trunc(e):0;this._draftHour=Math.max(0,Math.min(23,t)),this._draftMinute===null&&(this._draftMinute=0)},this.handleTimeMinuteChange=e=>{if(this.disabled)return;let t=Number.isFinite(e)?Math.trunc(e):0;this._draftMinute=Math.max(0,Math.min(59,t)),this._draftHour===null&&(this._draftHour=0)},this.handleTimeClear=()=>{this.disabled||(this._draftHour=null,this._draftMinute=null,this._hourInputBuffer=null,this._minuteInputBuffer=null)},this.handleClockModeChange=e=>{this.disabled||(this._clockMode=e,this._hourInputBuffer=null,this._minuteInputBuffer=null,this._hoverClockValue=null)},this.handleClockSelect=e=>{this.disabled||(this._hoverClockValue=null,this.applyClockDraftValue(e),this._clockMode===`hour`&&(this._clockMode=`minute`))},this.handleClockPointerDown=e=>{this.disabled||(typeof e.button!=`number`||e.button===0)&&(e.preventDefault?.(),e.currentTarget?.setPointerCapture?.(e.pointerId),this._isDraggingClock=!0,this._hoverClockValue=null,this.updateClockFromPointer(e))},this.handleClockPointerMove=e=>{if(!this.disabled){if(this._isDraggingClock){if(typeof e.buttons==`number`&&!(e.buttons&1)){this._isDraggingClock=!1,this._hoverClockValue=this.resolvePointerClockValue(e);return}this._hoverClockValue=null,this.updateClockFromPointer(e);return}this._hoverClockValue=this.resolvePointerClockValue(e)}},this.handleClockPointerLeave=()=>{this._hoverClockValue=null},this.handleClockPointerUp=e=>{this._isDraggingClock&&!this.disabled&&(this._isDraggingClock=!1,this._hoverClockValue=null,this.updateClockFromPointer(e),this._clockMode===`hour`&&(this._clockMode=`minute`))},this.handleClockPointerCancel=()=>{this._isDraggingClock=!1,this._hoverClockValue=null},this.handleDigitalSegmentPointerDown=e=>{if(this.disabled)return;let t=this.shadowRoot?.activeElement;this._pendingSelectInput=t===e?null:e},this.handleDigitalSegmentMouseUp=e=>{this._pendingSelectInput&&(this._pendingSelectInput=null,e.preventDefault?.())},this.handleDigitalSegmentBlur=e=>{if(this._pendingSelectInput=null,this._isComposingDigitalInput=!1,e===`hour`){this._hourInputBuffer=null;return}this._minuteInputBuffer=null},this.handleDigitalHourInput=(e,t)=>{this.disabled||this.applyDigitalSegmentResult(`hour`,e,t)},this.handleDigitalMinuteInput=(e,t)=>{this.disabled||this.applyDigitalSegmentResult(`minute`,e,t)},this.handleDigitalHourKeyDown=e=>{this.handleDigitalSegmentKeyDown(`hour`,e)},this.handleDigitalMinuteKeyDown=e=>{this.handleDigitalSegmentKeyDown(`minute`,e)},this.handleTimeConfirm=()=>{if(this.disabled)return;if(this._draftHour===null||this._draftMinute===null){this.handleClear();return}let e=De(this._draftDate||v(new Date,`yyyy-MM-dd`),this._draftHour,this._draftMinute),t=M(e);if(!t)return;let n=new Date(t.year,t.month-1,t.day,t.hour,t.minute);n.setFullYear(t.year),this.commitValue(e,n)},typeof this.attachInternals==`function`)try{this._internals=this.attachInternals()}catch{this._internals=null}}connectedCallback(){super.connectedCallback(),be(this,T(this)),this.disconnectThemeObserver=ye(()=>{be(this,T(this))})}disconnectedCallback(){super.disconnectedCallback(),this.disconnectThemeObserver?.(),this.disconnectThemeObserver=void 0}get value(){return this._value}set value(e){let t=this._value;this._value=e,this.syncStateFromValue(e),this.requestUpdate(`value`,t)}getDefaultDraftTime(){if(this.defaultNow){let e=new Date;return{hour:e.getHours(),minute:e.getMinutes()}}return{hour:0,minute:0}}syncStateFromValue(e){let t=M(e);if(this._hourInputBuffer=null,this._minuteInputBuffer=null,!t){this._draftDate=``;let e=this.getDefaultDraftTime();this._draftHour=e.hour,this._draftMinute=e.minute;return}this._currentYear=t.year,this._currentMonth=t.month,this._yearRangeStart=D(t.year),this._draftDate=t.dateStr,this._draftHour=t.hour,this._draftMinute=t.minute}resetViewToDays(){this._viewMode=`days`,this._clockMode=`hour`,this._hourInputBuffer=null,this._minuteInputBuffer=null,this._hoverClockValue=null,this._isDraggingClock=!1,this._yearJumpInput=``,this._yearJumpError=``}resetToCurrentYearMonth(){let e=new Date;this._currentYear=e.getFullYear(),this._currentMonth=e.getMonth()+1,this._yearRangeStart=D(this._currentYear)}emitDatePickerChange(e,t){f(this,`datepicker-change`,{detail:{value:e,date:t},bubbles:!0,composed:!0,cancelable:!0})}commitValue(e,t){this.value=e,this.resetViewToDays(),this._internals?.setFormValue&&this._internals.setFormValue(e),this._calendarPopover&&(this._calendarPopover.open=!1),this.emitDatePickerChange(e,t)}applyClockDraftValue(e){if(this._clockMode===`hour`){this.handleTimeHourChange(e),this._hourInputBuffer=null;return}this.handleTimeMinuteChange(e),this._minuteInputBuffer=null}resolvePointerClockValue(e){let t=e.currentTarget;if(!t)return null;let n=t.getBoundingClientRect(),r=Math.min(n.width,n.height);return r<=0?null:Pe(this._clockMode,e.clientX-n.left,e.clientY-n.top,r)}updateClockFromPointer(e){let t=this.resolvePointerClockValue(e);t!==null&&this.applyClockDraftValue(t)}focusDigitalSegment(e){this.handleClockModeChange(e);let t=e===`hour`?`#input-time-hour`:`#input-time-minute`,n=this.shadowRoot?.querySelector(t);n?.focus(),n?.select()}applyDigitalSegmentResult(e,t,n){let r=Le(t,e===`hour`?23:59,Fe(n));if(e===`hour`){if(this._hourInputBuffer=r.value===null?``:r.buffer,r.value===null){this._draftHour=null;return}this.handleTimeHourChange(r.value),r.shouldAdvance&&this.focusDigitalSegment(`minute`);return}if(this._minuteInputBuffer=r.value===null?``:r.buffer,r.value===null){this._draftMinute=null;return}this.handleTimeMinuteChange(r.value)}handleDigitalSegmentInputElement(e,t,n){if(this.disabled||this._isComposingDigitalInput||n?.isComposing)return;this.applyDigitalSegmentResult(e,t.value,n);let r=$e(e,this._draftHour,this._draftMinute,this._hourInputBuffer,this._minuteInputBuffer);t.value!==r&&(t.value=r)}stepDigitalSegmentValue(e,t){let n=e===`hour`?24:60,r=((e===`hour`?this._draftHour??0:this._draftMinute??0)+t+n)%n;if(e===`hour`){this._hourInputBuffer=null,this.handleTimeHourChange(r);return}this._minuteInputBuffer=null,this.handleTimeMinuteChange(r)}tryMoveDigitalSegmentByKey(e,t){let n=t.target;return e===`hour`&&(t.key===`:`||t.key===`：`)||e===`hour`&&t.key===`ArrowRight`&&Ie(`next`,n)?(t.preventDefault(),this.focusDigitalSegment(`minute`),!0):e===`minute`&&t.key===`ArrowLeft`&&Ie(`prev`,n)?(t.preventDefault(),this.focusDigitalSegment(`hour`),!0):!1}handleDigitalSegmentKeyDown(e,t){if(!(this.disabled||t.isComposing||this._isComposingDigitalInput)){if(t.key===`Enter`){t.preventDefault(),this.handleTimeConfirm();return}this.tryMoveDigitalSegmentByKey(e,t)||(t.key===`ArrowUp`||t.key===`ArrowDown`)&&(t.preventDefault(),this.stepDigitalSegmentValue(e,t.key===`ArrowUp`?1:-1))}}getCalendarCells(){let e=this._currentYear,t=this._currentMonth,n=new Date(e,t-1,1).getDay(),r=new Date(e,t-1,0).getDate(),i=new Date(e,t,0).getDate(),a=v(new Date,`yyyy-MM-dd`),o=this.enableTime?this._draftDate:this.value,s=[],c=t===1?e-1:e,l=t===1?12:t-1;for(let e=n-1;e>=0;e--){let t=r-e;s.push(L(c,l,t,!0,o,a))}for(let n=1;n<=i;n++)s.push(L(e,t,n,!1,o,a));let u=t===12?e+1:e,d=t===12?1:t+1,f=42-s.length;for(let e=1;e<=f;e++)s.push(L(u,d,e,!0,o,a));return s}getDisplayValue(){return Oe(this.value,this.enableTime)}getYearMonthTitle(){let e=new Date(this._currentYear,this._currentMonth-1,1);return{western:`${this._currentYear}年${this._currentMonth}月`,japanese:fe(e)}}renderInput(){let e=i`
      <wa-icon
        slot="start"
        part="icon"
        class="datepicker-input__icon"
        library="my-icons"
        name="${this.icon}"
      ></wa-icon>
    `;return this.label?i`
        <wa-input
          id="input-date"
          exportparts="form-control-label, label, input"
          label=${this.label}
          ?required=${this.required}
          size=${C(this.size)}
          .value=${this.getDisplayValue()}
          placeholder=${this.placeholder}
          ?disabled=${this.disabled}
          readonly
        >
          ${e}
        </wa-input>
      `:i`
      <wa-input
        id="input-date"
        exportparts="form-control-label, label, input"
        ?required=${this.required}
        size=${C(this.size)}
        .value=${this.getDisplayValue()}
        placeholder=${this.placeholder}
        ?disabled=${this.disabled}
        readonly
      >
        ${e}
      </wa-input>
    `}renderCalendarActions(){let e=Ue(this._viewMode,{onPrevYear:this.handlePrevYear,onNextYear:this.handleNextYear,onPrevMonth:this.handlePrevMonth,onNextMonth:this.handleNextMonth,onPrevYearRange:this.handlePrevYearRange,onNextYearRange:this.handleNextYearRange,onToday:this.handleToday});return i`
      <div class="datepicker-calendar__actions">
        ${e.map(e=>ze(e))}
      </div>
    `}renderCalendarHeader(){if(this._viewMode===`time`)return Qe(this._draftDate,this.handleBackToDays);let e=Be(this._viewMode,this._currentYear,this._yearRangeStart,this.getYearMonthTitle());return i`
      <div class="datepicker-calendar__header">
        ${Ve(e,this.handleTitleClick)}
        ${this.renderCalendarActions()}
      </div>
    `}renderCalendarWeekdays(){return We()}renderCalendarGrid(e){return Ke(e,{enableTime:this.enableTime,required:this.required,clearable:this.clearable},e=>this.handleDateClick(e))}buildDigitalSegmentParams(e){return{unit:e,displayText:$e(e,this._draftHour,this._draftMinute,this._hourInputBuffer,this._minuteInputBuffer),isActive:this._clockMode===e,isDraggingActive:this._clockMode===e&&this._isDraggingClock,disabled:this.disabled,onPointerDown:this.handleDigitalSegmentPointerDown,onMouseUp:this.handleDigitalSegmentMouseUp,onFocusSelect:(e,t)=>{this.handleClockModeChange(e),t.select()},onCompositionStart:()=>{this._isComposingDigitalInput=!0},onCompositionEnd:(e,t)=>{this._isComposingDigitalInput=!1,this.handleDigitalSegmentInputElement(e,t)},onInput:(t,n)=>this.handleDigitalSegmentInputElement(e,t,n),onBlur:this.handleDigitalSegmentBlur,onKeyDown:e===`hour`?this.handleDigitalHourKeyDown:this.handleDigitalMinuteKeyDown}}renderDigitalTimeDisplay(){return i`
      <div class="datepicker-calendar__time-display">
        ${et(this.buildDigitalSegmentParams(`hour`))}
        <span class="datepicker-calendar__time-colon" aria-hidden="true"
          >:</span
        >
        ${et(this.buildDigitalSegmentParams(`minute`))}
      </div>
    `}renderClockHandElements(e,t){return I(this._clockMode,e,t,this._isDraggingClock)}renderTimeView(){let e=this.clearable&&!this.required,t=this._draftHour===null||this._draftMinute===null;return i`
      <div class="datepicker-calendar__time">
        ${this.renderDigitalTimeDisplay()}
        ${it({clockMode:this._clockMode,draftHour:this._draftHour,draftMinute:this._draftMinute,hoverClockValue:this._hoverClockValue,isDraggingClock:this._isDraggingClock,onPointerDown:this.handleClockPointerDown,onPointerMove:this.handleClockPointerMove,onPointerLeave:this.handleClockPointerLeave,onPointerUp:this.handleClockPointerUp,onPointerCancel:this.handleClockPointerCancel,onClockSelect:e=>this.handleClockSelect(e)})}
        ${at({canClear:e,confirmDisabled:this.disabled||!e&&t,disabled:this.disabled,onClear:this.handleClear,onConfirm:this.handleTimeConfirm})}
      </div>
    `}renderCalendarBody(){if(this._viewMode===`months`)return qe(this._currentYear,this._currentMonth,e=>this.handleMonthSelect(e));if(this._viewMode===`years`)return Ze({yearRangeStart:this._yearRangeStart,currentYear:this._currentYear,yearJumpInput:this._yearJumpInput,yearJumpError:this._yearJumpError,onEraJump:e=>this.handleEraJump(e),onYearJumpInput:e=>this.handleYearJumpInput(e),onYearJumpSubmit:this.handleYearJumpSubmit,onYearSelect:e=>this.handleYearSelect(e)});if(this._viewMode===`time`)return this.renderTimeView();let e=this.getCalendarCells();return i`
      ${this.renderCalendarWeekdays()} ${this.renderCalendarGrid(e)}
    `}renderCalendar(){return i`
      <wa-popover
        id="calendar-popover"
        class="datepicker-popover"
        for="input-date"
        placement="bottom-start"
        @wa-after-hide=${this.handlePopoverAfterHide}
      >
        <div class="datepicker-calendar">
          ${this.renderCalendarHeader()}
          <wa-divider class="datepicker-calendar__divider"></wa-divider>
          ${this.renderCalendarBody()}
        </div>
      </wa-popover>
    `}render(){return i`
      <div class="datepicker-input">
        ${this.renderInput()} ${this.renderCalendar()}
      </div>
    `}};_([c({type:String})],R.prototype,`value`,null),_([c({type:Boolean,attribute:`enable-time`})],R.prototype,`enableTime`,void 0),_([c({type:Boolean,attribute:`default-now`})],R.prototype,`defaultNow`,void 0),_([c({type:String})],R.prototype,`label`,void 0),_([c({type:Boolean})],R.prototype,`required`,void 0),_([c({type:Boolean})],R.prototype,`clearable`,void 0),_([c({type:String})],R.prototype,`size`,void 0),_([c({type:String})],R.prototype,`placeholder`,void 0),_([c({type:Boolean})],R.prototype,`disabled`,void 0),_([c({type:String})],R.prototype,`name`,void 0),_([c({type:Boolean,reflect:!0})],R.prototype,`borderless`,void 0),_([c({type:String})],R.prototype,`icon`,void 0),_([u()],R.prototype,`_currentYear`,void 0),_([u()],R.prototype,`_currentMonth`,void 0),_([u()],R.prototype,`_viewMode`,void 0),_([u()],R.prototype,`_yearRangeStart`,void 0),_([u()],R.prototype,`_yearJumpInput`,void 0),_([u()],R.prototype,`_yearJumpError`,void 0),_([u()],R.prototype,`_draftDate`,void 0),_([u()],R.prototype,`_draftHour`,void 0),_([u()],R.prototype,`_draftMinute`,void 0),_([u()],R.prototype,`_clockMode`,void 0),_([u()],R.prototype,`_hourInputBuffer`,void 0),_([u()],R.prototype,`_minuteInputBuffer`,void 0),_([u()],R.prototype,`_hoverClockValue`,void 0),_([u()],R.prototype,`_isDraggingClock`,void 0),_([e(`#calendar-popover`)],R.prototype,`_calendarPopover`,void 0),R=_([l(`datepicker-input`)],R);var z=[{code:`M`,kanji:`明治`,shortKanji:`明`,startYear:1868,startMonth:9,startDay:8,endYear:1912,endMonth:7,endDay:29},{code:`T`,kanji:`大正`,shortKanji:`大`,startYear:1912,startMonth:7,startDay:30,endYear:1926,endMonth:12,endDay:24},{code:`S`,kanji:`昭和`,shortKanji:`昭`,startYear:1926,startMonth:12,startDay:25,endYear:1989,endMonth:1,endDay:7},{code:`H`,kanji:`平成`,shortKanji:`平`,startYear:1989,startMonth:1,startDay:8,endYear:2019,endMonth:4,endDay:30},{code:`R`,kanji:`令和`,shortKanji:`令`,startYear:2019,startMonth:5,startDay:1}],ot={1912:`1912年は改元年です（〜7/29: 明治45年 / 7/30〜: 大正元年）`,1926:`1926年は改元年です（〜12/24: 大正15年 / 12/25〜: 昭和元年）`,1989:`1989年は改元年です（〜1/7: 昭和64年 / 1/8〜: 平成元年）`,2019:`2019年は改元年です（〜4/30: 平成31年 / 5/1〜: 令和元年）`},st={"1912-07":`1912年7月は月途中で改元があります（〜7/29: 明治45年7月 / 7/30〜: 大正元年7月）`,"1926-12":`1926年12月は月途中で改元があります（〜12/24: 大正15年12月 / 12/25〜: 昭和元年12月）`,"1989-01":`1989年1月は月途中で改元があります（〜1/7: 昭和64年1月 / 1/8〜: 平成元年1月）`};function B(e){return String(e).padStart(2,`0`)}function V(e,t,n){return e*1e4+t*100+n}function H(e,t){return e*100+t}function U(e){return e===1?`元`:String(e)}function W(e,t,n){if(t<1||t>12||n<1||n>31)return!1;let r=new Date(e,t-1,n);return r.getFullYear()===e&&r.getMonth()===t-1&&r.getDate()===n}function G(e,t,n){let r=V(e,t,n);for(let e=z.length-1;e>=0;e--){let t=z[e];if(r>=V(t.startYear,t.startMonth,t.startDay))return t}}function ct(e,t){let n=H(e,t);for(let e=z.length-1;e>=0;e--){let t=z[e];if(n>=H(t.startYear,t.startMonth))return t}}function K(e){for(let t=z.length-1;t>=0;t--)if(e>=z[t].startYear)return z[t]}function q(e){return z.find(t=>t.code===e)?.shortKanji??``}function J(e,t){let n=t<4?e-1:e,r=G(n,5,1)??K(n);if(!r)return{seireki:`${n}年度`};let i=n-r.startYear+1;return{seireki:`${n}年度`,wareki:`${r.kanji}${U(i)}年度`}}function lt(e,t){let n=J(e,t);return n.wareki?`${n.seireki}（${n.wareki}）`:n.seireki}function Y(e,t,n,r){let i=U(t);return n!==void 0&&r!==void 0?{full:`${e.kanji}${i}年${n}月${r}日`,short:`${e.code}${t}.${n}.${r}`}:n===void 0?{full:`${e.kanji}${i}年`,short:`${e.code}${t}`}:{full:`${e.kanji}${i}年${n}月`,short:`${e.code}${t}.${n}`}}function X(e,t,n,r){return e?Y(e,t-e.startYear+1,n,r).full:null}function ut(e,t,n,r){let i=V(t,n,r),a=V(e.startYear,e.startMonth,e.startDay),o=e.endYear!==void 0&&e.endMonth!==void 0&&e.endDay!==void 0?V(e.endYear,e.endMonth,e.endDay):void 0;if(i<a){let e=X(G(t,n,r),t,n,r);return e?`改元前の日付です（正しくは${e}）`:`明治以前の日付です`}if(o!==void 0&&i>o){let e=X(G(t,n,r),t,n,r);return e?`改元後の日付です（正しくは${e}）`:`改元後の日付です`}}function dt(e,t,n){let r=H(t,n),i=H(e.startYear,e.startMonth),a=e.endYear!==void 0&&e.endMonth!==void 0?H(e.endYear,e.endMonth):void 0;return r<i||a!==void 0&&r>a?{warning:`${r<i?`改元前の月です`:`改元後の月です`}（正しくは${X(ct(t,n),t,n)??`${t}年${n}月`}）`}:{note:st[`${t}-${B(n)}`]}}function ft(e,t){return e.endYear!==void 0&&t>e.endYear?{warning:`改元後の年です（正しくは${X(K(t),t)??`${t}年`}）`}:{note:ot[t]}}function pt(e,t,n,r,i,a){let o=Y(e,t,r,i),s=new Date(n,r-1,i);return{precision:`day`,year:n,month:r,day:i,isoDate:`${n}-${B(r)}-${B(i)}`,eraCode:e.code,eraKanji:e.kanji,eraYear:t,warekiFull:o.full,warekiShort:o.short,weekdayShort:y(s,`short`),fiscalYearLabel:lt(n,r),...a===void 0?{}:{warning:a}}}function mt(e,t,n,r,i){return W(n,r,i)?{ok:!0,value:pt(e,t,n,r,i,ut(e,n,r,i))}:{ok:!1,error:`存在しない日付です。`}}function ht(e,t,n,r){if(r<1||r>12)return{ok:!1,error:`月は 1〜12 の範囲で入力してください。`};let i=Y(e,t,r),a=dt(e,n,r);return{ok:!0,value:{precision:`month`,year:n,month:r,eraCode:e.code,eraKanji:e.kanji,eraYear:t,warekiFull:i.full,warekiShort:i.short,fiscalYearLabel:lt(n,r),warning:a.warning,note:a.note}}}function gt(e,t,n){let r=Y(e,t),i=ft(e,n);return{ok:!0,value:{precision:`year`,year:n,eraCode:e.code,eraKanji:e.kanji,eraYear:t,warekiFull:r.full,warekiShort:r.short,warning:i.warning,note:i.note}}}function _t(e,t,n){if(!W(e,t,n))return{ok:!1,error:`存在しない日付です。`};let r=G(e,t,n);return r?{ok:!0,value:pt(r,e-r.startYear+1,e,t,n)}:{ok:!1,error:`明治（1868年9月8日）以降の日付を指定してください。`}}function vt(e,t){if(t<1||t>12)return{ok:!1,error:`月は 1〜12 の範囲で入力してください。`};let n=ct(e,t);return n?ht(n,e-n.startYear+1,e,t):{ok:!1,error:`明治（1868年9月）以降の年月を指定してください。`}}function yt(e){let t=K(e);return t?gt(t,e-t.startYear+1,e):{ok:!1,error:`明治（1868年）以降の年を指定してください。`}}function bt(e){let t=B(e.eraYear),n=q(e.eraCode);return[{id:`seireki`,title:`西暦`,items:[{label:`日本語`,value:`${e.year}年`},{label:`数値`,value:`${e.year}`}]},{id:`wareki`,title:`和暦`,items:[{label:`日本語`,value:e.warekiFull},{label:`日本語（0埋め）`,value:`${e.eraKanji}${t}年`},{label:`英字略記`,value:e.warekiShort},{label:`英字（0埋め）`,value:`${e.eraCode}${t}`},{label:`漢字1文字略記`,value:`${n}${e.eraYear}年`}]}]}function xt(e,t,n,r){return[{label:`スラッシュ（0埋め）`,value:`${e.year}/${n}`},{label:`スラッシュ（0なし）`,value:`${e.year}/${t}`},{label:`ハイフン`,value:`${e.year}-${n}`},{label:`ドット`,value:`${e.year}.${n}`},{label:`6桁数値`,value:`${e.year}${n}`},{label:`日本語`,value:`${e.year}年${t}月`},{label:`年度`,value:r}]}function St(e,t,n,r){let i=B(e.eraYear),a=q(e.eraCode),o=[{label:`日本語`,value:e.warekiFull},{label:`日本語（0埋め）`,value:`${e.eraKanji}${i}年${n}月`},{label:`英字略記（ドット）`,value:e.warekiShort},{label:`英字（スラッシュ）`,value:`${e.eraCode}${i}/${n}`},{label:`英字4桁`,value:`${e.eraCode}${i}${n}`},{label:`漢字1文字略記`,value:`${a}${e.eraYear}.${t}`}];return r&&o.push({label:`年度`,value:r}),o}function Ct(e){let t=e.month??1,n=B(t),r=J(e.year,t);return[{id:`seireki`,title:`西暦`,items:xt(e,t,n,r.seireki)},{id:`wareki`,title:`和暦`,items:St(e,t,n,r.wareki)}]}var wt=[{label:`スラッシュ（0埋め）`,format:e=>`${e.value.year}/${e.mm}/${e.dd}`},{label:`スラッシュ（0なし）`,format:e=>`${e.value.year}/${e.month}/${e.day}`},{label:`ハイフン（ISO）`,format:e=>`${e.value.year}-${e.mm}-${e.dd}`},{label:`ドット`,format:e=>`${e.value.year}.${e.mm}.${e.dd}`},{label:`8桁数値`,format:e=>`${e.value.year}${e.mm}${e.dd}`},{label:`日本語（曜日あり）`,format:e=>`${e.value.year}年${e.month}月${e.day}日${e.wd}`},{label:`日本語（曜日なし）`,format:e=>`${e.value.year}年${e.month}月${e.day}日`},{label:`年度`,format:e=>e.fiscalSeireki}],Tt=[{label:`日本語（曜日あり）`,format:e=>`${e.value.warekiFull}${e.wd}`},{label:`日本語（曜日なし）`,format:e=>e.value.warekiFull},{label:`日本語（0埋め）`,format:e=>`${e.value.eraKanji}${e.yy}年${e.mm}月${e.dd}日`},{label:`英字略記（ドット）`,format:e=>e.value.warekiShort},{label:`英字（スラッシュ）`,format:e=>`${e.value.eraCode}${e.yy}/${e.mm}/${e.dd}`},{label:`英字（ハイフン）`,format:e=>`${e.value.eraCode}${e.yy}-${e.mm}-${e.dd}`},{label:`英字6桁`,format:e=>`${e.value.eraCode}${e.yy}${e.mm}${e.dd}`},{label:`漢字1文字略記`,format:e=>`${e.shortKanji}${e.value.eraYear}.${e.month}.${e.day}`},{label:`年度`,format:e=>e.fiscalWareki}];function Z(e,t){let n=[];for(let r of e){let e=r.format(t);e!==void 0&&n.push({label:r.label,value:e})}return n}function Et(e){let t=e.month??1,n=e.day??1,r=J(e.year,t),i={value:e,month:t,day:n,mm:B(t),dd:B(n),yy:B(e.eraYear),wd:e.weekdayShort?`(${e.weekdayShort})`:``,shortKanji:q(e.eraCode),fiscalSeireki:r.seireki,fiscalWareki:r.wareki};return[{id:`seireki`,title:`西暦`,items:Z(wt,i)},{id:`wareki`,title:`和暦`,items:Z(Tt,i)}]}function Dt(){return[{id:`seireki`,title:`西暦`,labels:wt.map(e=>e.label)},{id:`wareki`,title:`和暦`,labels:Tt.map(e=>e.label)}]}function Ot(e){return e.precision===`year`||e.month===void 0?bt(e):e.precision===`month`||e.day===void 0?Ct(e):Et(e)}function Q(e){return e.trim().replace(/[Ａ-Ｚａ-ｚ０-９．／－]/g,e=>String.fromCharCode(e.charCodeAt(0)-65248)).replace(/\u3000/g,` `).replace(/\s*[(\uff08]\s*[日月火水木金土](?:曜|曜日)?\s*[)\uff09]\s*$/,``).trim()}function kt(e){let t=e.match(/^(明治|大正|昭和|平成|令和|明|大|昭|平|令|[MTSHRmtshr])(.*)$/);if(!t)return;let n=t[1].toUpperCase(),r=z.find(e=>e.kanji===n||e.shortKanji===n||e.code===n);if(r)return{era:r,remainder:t[2].trim()}}function At(e){if(e===`元`)return 1;let t=Number(e);return Number.isInteger(t)&&t>=1?t:void 0}function jt(e){if(e.length===6)return{eraYear:Number(e.slice(0,2)),month:Number(e.slice(2,4)),day:Number(e.slice(4,6))};if(e.length===5)return{eraYear:Number(e.slice(0,1)),month:Number(e.slice(1,3)),day:Number(e.slice(3,5))};if(e.length===4){let t=Number(e.slice(0,2)),n=Number(e.slice(2,4));if(t>=1&&t<=64&&n>=1&&n<=12)return{eraYear:t,month:n}}}function Mt(e){if(!e)return;let t=At(e[1]);if(t)return{eraYear:t,month:e[2]?Number(e[2]):void 0,day:e[3]?Number(e[3]):void 0}}function Nt(e){let t=e.replace(/^\.\s*/,``);if(!t)return;let n=t.match(/^(元|\d{1,2})\s*年(?:\s*(\d{1,2})\s*月(?:\s*(\d{1,2})\s*日?)?)?$/);if(n)return Mt(n);if(/^\d{4,6}$/.test(t)){let e=jt(t);return e&&e.eraYear>=1?e:void 0}return Mt(t.match(/^(元|\d{1,2})(?:[\s./-]+(\d{1,2})(?:[\s./-]+(\d{1,2}))?)?$/))}function Pt(e){let t=Q(e);if(!t)return{ok:!1,error:`和暦を入力してください。`};let n=kt(t);if(!n)return{ok:!1,error:`元号（明治〜令和 / M,T,S,H,R）から入力してください。`};let r=Nt(n.remainder);if(!r)return{ok:!1,error:`日付の形式を解釈できません（例: 令和8年11月27日 / R8.11.27 / R081127）。`};let{era:i}=n,a=i.startYear+r.eraYear-1;return r.month!==void 0&&r.day!==void 0?mt(i,r.eraYear,a,r.month,r.day):r.month===void 0?gt(i,r.eraYear,a):ht(i,r.eraYear,a,r.month)}function Ft(e){let t=e.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);return t?_t(Number(t[1]),Number(t[2]),Number(t[3])):{ok:!1,error:`西暦日付を yyyy-MM-dd 形式で指定してください。`}}function It(e){let t=e.match(/^(\d{4})(\d{2})(\d{2})$/);if(t)return{year:Number(t[1]),month:Number(t[2]),day:Number(t[3])};let n=e.match(/^(\d{4})(\d{2})$/);if(n)return{year:Number(n[1]),month:Number(n[2])};let r=e.match(/^(\d{4})$/);if(r)return{year:Number(r[1])};let i=e.match(/^(\d{4})\s*年(?:\s*(\d{1,2})\s*月(?:\s*(\d{1,2})\s*日?)?)?$/);if(i)return{year:Number(i[1]),month:i[2]?Number(i[2]):void 0,day:i[3]?Number(i[3]):void 0};let a=e.match(/^(\d{4})[\s./-]+(\d{1,2})(?:[\s./-]+(\d{1,2}))?$/);if(a)return{year:Number(a[1]),month:Number(a[2]),day:a[3]?Number(a[3]):void 0}}function Lt(e){let t=Q(e);if(!t)return{ok:!1,error:`西暦日付を入力してください。`};let n=It(t);return n?n.month!==void 0&&n.day!==void 0?_t(n.year,n.month,n.day):n.month===void 0?yt(n.year):vt(n.year,n.month):{ok:!1,error:`西暦日付の形式を解釈できません（例: 2026/11/29・2026年11月・2026）。`}}function Rt(e){let t=e.trim(),n=Q(t);if(!n)return{ok:!1,error:`日付を入力してください。`};let r=kt(n)===void 0?Lt(n):Pt(n);return r.ok?r:{ok:!1,error:`「${t}」は日付として解釈できませんでした（${r.error}）`}}var zt=`:host{display:block;container-type:inline-size}.wareki-tool{gap:var(--wa-space-m);flex-direction:column;display:flex}.wareki-tool__direction{align-items:center;gap:var(--wa-space-xs);display:flex}.wareki-tool__direction-line{height:var(--wa-border-width-s);background-color:var(--wa-color-surface-border);flex:1}.wareki-tool__direction-badge{border-radius:var(--wa-border-radius-pill);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);background-color:var(--wa-color-surface-lowered);width:2.125rem;height:2.125rem;color:var(--wa-color-brand-on-quiet);font-size:var(--wa-font-size-m);justify-content:center;align-items:center;display:inline-flex}.wareki-tool{width:100%;max-width:1200px;margin-inline:auto}.wareki-tool__inputs{gap:var(--wa-space-s);padding:var(--wa-space-m);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);flex-direction:column;min-width:0;display:flex}.wareki-tool__field{gap:var(--wa-space-2xs);flex-direction:column;min-width:0;display:flex}.wareki-tool__label{font-size:var(--wa-font-size-xs);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-quiet);font-size:var(--wa-font-size-s);margin:0}.wareki-tool__results{gap:var(--wa-space-s);flex-direction:column;min-width:0;display:flex}.wareki-tool__results-header{justify-content:space-between;align-items:center;gap:var(--wa-space-xs);display:flex}.wareki-tool__section-heading{font-size:var(--wa-font-size-xs);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-quiet);font-size:var(--wa-font-size-s);margin:0}.wareki-tool__groups{gap:var(--wa-space-m);grid-template-columns:minmax(0,1fr);align-items:start;display:grid}.wareki-tool__group{gap:var(--wa-space-s);padding:var(--wa-space-m);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);flex-direction:column;min-width:0;display:flex}.wareki-tool__group-header{justify-content:space-between;align-items:center;gap:var(--wa-space-xs);display:flex}.wareki-tool__group-title{font-size:var(--wa-font-size-xs);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-normal);font-size:var(--wa-font-size-s);margin:0}.wareki-tool__group-count{font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet);font-variant-numeric:tabular-nums}.wareki-tool__copy-list{gap:var(--wa-space-xs);flex-direction:column;display:flex}.wareki-tool__copy-row{padding:var(--wa-space-xs) var(--wa-space-s);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);box-sizing:border-box;align-items:center;gap:var(--wa-space-xs);width:100%;min-width:0;color:var(--wa-color-text-normal);font:inherit;text-align:left;cursor:pointer;grid-template-columns:9.5rem minmax(0,1fr) auto;display:grid}.wareki-tool__copy-row:not(.wareki-tool__copy-row--skeleton):hover{background-color:var(--wa-color-surface-lowered);border-color:var(--wa-color-brand-border-normal)}.wareki-tool__copy-row--skeleton{cursor:default}.wareki-tool__skeleton-value{width:min(11rem,100%);min-width:0;height:1rem;display:block}.wareki-tool__skeleton-icon{width:var(--wa-font-size-xs);height:var(--wa-font-size-xs);display:block}.wareki-tool__skeleton-value::part(indicator),.wareki-tool__skeleton-icon::part(indicator){border-radius:var(--wa-border-radius-s)}.wareki-tool__copy-row:focus-visible{outline:var(--wa-focus-ring)}.wareki-tool__copy-label{font-size:var(--wa-font-size-s);color:var(--wa-color-text-quiet);white-space:nowrap}.wareki-tool__copy-value{font-size:var(--wa-font-size-s);font-weight:var(--wa-font-weight-semibold);font-variant-numeric:tabular-nums;text-align:left;text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.wareki-tool__copy-icon{font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet);flex-shrink:0}.wareki-tool__hint{padding:var(--wa-space-s);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-lowered);font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet);margin:0;line-height:1.5}@container (inline-size>=680px){.wareki-tool__inputs{align-items:end;gap:var(--wa-space-m);grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);display:grid}.wareki-tool__direction{height:var(--wa-form-control-height);flex-direction:row;justify-content:center;align-items:center}.wareki-tool__direction-line{width:var(--wa-space-s);flex:none}.wareki-tool__direction-badge{transform:rotate(90deg)}}@container (inline-size>=760px){.wareki-tool__groups{grid-template-columns:repeat(2,minmax(0,1fr))}}`,$=class extends s{constructor(...e){super(...e),this.externalRequest=null,this.seirekiValue=``,this.warekiInput=``,this.result=null,this.errorMessage=``,this.lastHandledRequestId=-1}static{this.styles=[o(zt)]}willUpdate(e){super.willUpdate(e),this.lastHandledRequestId=le(e,this.externalRequest,this.lastHandledRequestId,e=>this.applyExternalInput(e))}applyExternalInput(e){let t=Rt(e);if(!t.ok){this.seirekiValue=``,this.warekiInput=``,this.result=null,this.errorMessage=t.error;return}this.result=t.value,this.seirekiValue=t.value.isoDate??``,this.warekiInput=t.value.warekiFull,this.errorMessage=``}emitCopy(e,t){ue(this,`huboffice-copy-request`,{label:e,value:t})}handleSeirekiChange(e){let t=e.detail?.value??``;if(this.seirekiValue=t,!t){this.warekiInput=``,this.result=null,this.errorMessage=``;return}let n=Ft(t);if(!n.ok){this.result=null,this.errorMessage=n.error;return}this.result=n.value,this.warekiInput=n.value.warekiFull,this.errorMessage=``}handleWarekiInput(e){if(this.warekiInput=e,!e.trim()){this.seirekiValue=``,this.result=null,this.errorMessage=``;return}let t=Pt(e);if(!t.ok){this.result=null,this.seirekiValue=``,this.errorMessage=t.error;return}this.result=t.value,this.seirekiValue=t.value.isoDate??``,this.errorMessage=``}renderNotices(){if(this.errorMessage)return i`
        <wa-callout variant="danger" size="s">
          <wa-icon slot="icon" name="circle-exclamation-solid-full"></wa-icon>
          ${this.errorMessage}
        </wa-callout>
      `;let e=this.result?.warning,t=this.result?.note;return!e&&!t?r:i`
      ${e?i`
              <wa-callout variant="warning" size="s">
                <wa-icon
                  slot="icon"
                  name="triangle-exclamation-solid-full"
                ></wa-icon>
                ${e}
              </wa-callout>
            `:r}
      ${t?i`
              <wa-callout variant="neutral" size="s">
                <wa-icon slot="icon" name="circle-info-solid-full"></wa-icon>
                ${t}
              </wa-callout>
            `:r}
    `}renderCopyRow(e){return i`
      <button
        type="button"
        class="wareki-tool__copy-row"
        title="${e.label}をコピー"
        @click=${()=>this.emitCopy(e.label,e.value)}
      >
        <span class="wareki-tool__copy-label">${e.label}</span>
        <span class="wareki-tool__copy-value">${e.value}</span>
        <wa-icon
          class="wareki-tool__copy-icon"
          name="copy-solid-full"
        ></wa-icon>
      </button>
    `}renderSkeletonCopyRow(e){return i`
      <div class="wareki-tool__copy-row wareki-tool__copy-row--skeleton">
        <span class="wareki-tool__copy-label">${e}</span>
        <wa-skeleton
          effect="none"
          class="wareki-tool__skeleton-value"
        ></wa-skeleton>
        <wa-skeleton
          effect="none"
          class="wareki-tool__skeleton-icon"
        ></wa-skeleton>
      </div>
    `}renderGroupCardShell(e,t,n,a,o=!1){return i`
      <div class="wareki-tool__group" aria-label="${n}">
        <div class="wareki-tool__group-header">
          <h3 class="wareki-tool__group-title">${e}</h3>
          <span class="wareki-tool__group-count">${t}件</span>
        </div>
        <div
          class="wareki-tool__copy-list"
          aria-hidden=${o?`true`:r}
        >
          ${a}
        </div>
      </div>
    `}renderGroupCard(e){return this.renderGroupCardShell(e.title,e.items.length,`${e.title}の変換結果`,e.items.map(e=>this.renderCopyRow(e)))}renderSkeletonGroupCard(e){return this.renderGroupCardShell(e.title,e.labels.length,`${e.title}の変換パターン（未入力）`,e.labels.map(e=>this.renderSkeletonCopyRow(e)),!0)}renderResultSection(){let e=!this.result,t=e?`変換結果パターン（入力後にクリックでコピー）`:`変換結果（クリックでコピー）`,n=e?`変換パターンのプレビュー（未変換）`:`変換結果`,r=this.result?Ot(this.result).map(e=>this.renderGroupCard(e)):Dt().map(e=>this.renderSkeletonGroupCard(e));return i`
      <section class="wareki-tool__results" aria-label=${n}>
        <div class="wareki-tool__results-header">
          <h2 class="wareki-tool__section-heading">${t}</h2>
        </div>
        <div class="wareki-tool__groups">${r}</div>
      </section>
    `}render(){return i`
      <div class="wareki-tool">
        <section class="wareki-tool__inputs">
          <div class="wareki-tool__field">
            <label class="wareki-tool__label">西暦（カレンダー選択）</label>
            <datepicker-input
              size="m"
              placeholder="西暦日付を選択..."
              .value=${this.seirekiValue}
              @datepicker-change=${e=>this.handleSeirekiChange(e)}
            ></datepicker-input>
          </div>

          <div class="wareki-tool__direction" aria-hidden="true">
            <span class="wareki-tool__direction-line"></span>
            <span class="wareki-tool__direction-badge">
              <wa-icon name="up-down-solid-full"></wa-icon>
            </span>
            <span class="wareki-tool__direction-line"></span>
          </div>

          <div class="wareki-tool__field">
            <label class="wareki-tool__label" for="wareki-text-input"
              >和暦（明治〜令和）</label
            >
            <wa-input
              id="wareki-text-input"
              size="m"
              placeholder="例: 令和8年11月27日 / R8.11.27 / R081127"
              .value=${this.warekiInput}
              with-clear
              @input=${e=>{let t=e.target;this.handleWarekiInput(t.value)}}
              @wa-clear=${()=>this.handleWarekiInput(``)}
            ></wa-input>
          </div>
        </section>

        ${this.renderNotices()}
        <p class="wareki-tool__hint">
          西暦カレンダー選択、または和暦入力（例: 令和8年11月27日 / R8.11.27 /
          R081127 / 令8年4月 / S55）で即座に変換します。
        </p>
        ${this.renderResultSection()}
      </div>
    `}};_([c({attribute:!1})],$.prototype,`externalRequest`,void 0),_([u()],$.prototype,`seirekiValue`,void 0),_([u()],$.prototype,`warekiInput`,void 0),_([u()],$.prototype,`result`,void 0),_([u()],$.prototype,`errorMessage`,void 0),$=_([l(`wareki-converter-tool`)],$);export{$ as WarekiConverterTool};