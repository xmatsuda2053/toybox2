import{n as e,o as t,r as n,t as r}from"./pending-tool-storage.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var i=()=>({checkValidity(e){let t=e.input,n={message:``,isValid:!0,invalidKeys:[]};if(!t)return n;let r=!0;if(`checkValidity`in t&&(r=t.checkValidity()),r)return n;if(n.isValid=!1,`validationMessage`in t&&(n.message=t.validationMessage),!(`validity`in t))return n.invalidKeys.push(`customError`),n;for(let e in t.validity){if(e===`valid`)continue;let r=e;t.validity[r]&&n.invalidKeys.push(r)}return n}}),a=class extends Event{constructor(){super(`wa-invalid`,{bubbles:!0,cancelable:!1,composed:!0})}},o=Object.defineProperty,s=Object.getOwnPropertyDescriptor,c=e=>{throw TypeError(e)},l=(e,t,n,r)=>{for(var i=r>1?void 0:r?s(t,n):t,a=e.length-1,c;a>=0;a--)(c=e[a])&&(i=(r?c(t,n,i):c(i))||i);return r&&i&&o(t,n,i),i},u=(e,t,n)=>t.has(e)||c(`Cannot `+n),d=(e,t,n)=>(u(e,t,`read from private field`),n?n.call(e):t.get(e)),f=(e,t,n)=>t.has(e)?c(`Cannot add the same private member more than once`):t instanceof WeakSet?t.add(e):t.set(e,n),p=(e,t,n,r)=>(u(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),m=globalThis,h=m.ShadowRoot&&(m.ShadyCSS===void 0||m.ShadyCSS.nativeShadow)&&`adoptedStyleSheets`in Document.prototype&&`replace`in CSSStyleSheet.prototype,g=Symbol(),_=new WeakMap,v=class{constructor(e,t,n){if(this._$cssResult$=!0,n!==g)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(h&&e===void 0){let n=t!==void 0&&t.length===1;n&&(e=_.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),n&&_.set(t,e))}return e}toString(){return this.cssText}},y=e=>new v(typeof e==`string`?e:e+``,void 0,g),b=(e,...t)=>new v(e.length===1?e[0]:t.reduce((t,n,r)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if(typeof e==`number`)return e;throw Error(`Value passed to 'css' function must be a 'css' function result: `+e+`. Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.`)})(n)+e[r+1],e[0]),e,g),x=(e,t)=>{if(h)e.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let n of t){let t=document.createElement(`style`),r=m.litNonce;r!==void 0&&t.setAttribute(`nonce`,r),t.textContent=n.cssText,e.appendChild(t)}},S=h?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t=``;for(let n of e.cssRules)t+=n.cssText;return y(t)})(e):e,{is:C,defineProperty:w,getOwnPropertyDescriptor:T,getOwnPropertyNames:E,getOwnPropertySymbols:ee,getPrototypeOf:te}=Object,D=globalThis,ne=D.trustedTypes,re=ne?ne.emptyScript:``,ie=D.reactiveElementPolyfillSupport,ae=(e,t)=>e,oe={toAttribute(e,t){switch(t){case Boolean:e=e?re:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},se=(e,t)=>!C(e,t),ce={attribute:!0,type:String,converter:oe,reflect:!1,useDefault:!1,hasChanged:se};Symbol.metadata??=Symbol(`metadata`),D.litPropertyMetadata??=new WeakMap;var le=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=ce){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let n=Symbol(),r=this.getPropertyDescriptor(e,n,t);r!==void 0&&w(this.prototype,e,r)}}static getPropertyDescriptor(e,t,n){let{get:r,set:i}=T(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:r,set(t){let a=r?.call(this);i?.call(this,t),this.requestUpdate(e,a,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??ce}static _$Ei(){if(this.hasOwnProperty(ae(`elementProperties`)))return;let e=te(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(ae(`finalized`)))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(ae(`properties`))){let e=this.properties,t=[...E(e),...ee(e)];for(let n of t)this.createProperty(n,e[n])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[e,n]of t)this.elementProperties.set(e,n)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let n=new Set(e.flat(1/0).reverse());for(let e of n)t.unshift(S(e))}else e!==void 0&&t.push(S(e));return t}static _$Eu(e,t){let n=t.attribute;return!1===n?void 0:typeof n==`string`?n:typeof e==`string`?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let n of t.keys())this.hasOwnProperty(n)&&(e.set(n,this[n]),delete this[n]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return x(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,n){this._$AK(e,n)}_$ET(e,t){let n=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,n);if(r!==void 0&&!0===n.reflect){let i=(n.converter?.toAttribute===void 0?oe:n.converter).toAttribute(t,n.type);this._$Em=e,i==null?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(e,t){let n=this.constructor,r=n._$Eh.get(e);if(r!==void 0&&this._$Em!==r){let e=n.getPropertyOptions(r),i=typeof e.converter==`function`?{fromAttribute:e.converter}:e.converter?.fromAttribute===void 0?oe:e.converter;this._$Em=r;let a=i.fromAttribute(t,e.type);this[r]=a??this._$Ej?.get(r)??a,this._$Em=null}}requestUpdate(e,t,n,r=!1,i){if(e!==void 0){let a=this.constructor;if(!1===r&&(i=this[e]),n??=a.getPropertyOptions(e),!((n.hasChanged??se)(i,t)||n.useDefault&&n.reflect&&i===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,n))))return;this.C(e,t,n)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:n,reflect:r,wrapped:i},a){n&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),!0!==i||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||n||(t=void 0),this._$AL.set(e,t)),!0===r&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[t,n]of e){let{wrapped:e}=n,r=this[t];!0!==e||this._$AL.has(t)||r===void 0||this.C(t,void 0,n,r)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(e){}firstUpdated(e){}};le.elementStyles=[],le.shadowRootOptions={mode:`open`},le[ae(`elementProperties`)]=new Map,le[ae(`finalized`)]=new Map,ie?.({ReactiveElement:le}),(D.reactiveElementVersions??=[]).push(`2.1.2`);var ue=globalThis,de=e=>e,fe=ue.trustedTypes,pe=fe?fe.createPolicy(`lit-html`,{createHTML:e=>e}):void 0,me=`$lit$`,he=`lit$${Math.random().toFixed(9).slice(2)}$`,ge=`?`+he,_e=`<${ge}>`,ve=document,ye=()=>ve.createComment(``),be=e=>e===null||typeof e!=`object`&&typeof e!=`function`,xe=Array.isArray,Se=e=>xe(e)||typeof e?.[Symbol.iterator]==`function`,Ce=`[ 	
\f\r]`,we=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Te=/-->/g,Ee=/>/g,De=RegExp(`>|${Ce}(?:([^\\s"'>=/]+)(${Ce}*=${Ce}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,`g`),Oe=/'/g,ke=/"/g,Ae=/^(?:script|style|textarea|title)$/i,je=e=>(t,...n)=>({_$litType$:e,strings:t,values:n}),O=je(1),Me=je(2),k=Symbol.for(`lit-noChange`),A=Symbol.for(`lit-nothing`),Ne=new WeakMap,Pe=ve.createTreeWalker(ve,129);function Fe(e,t){if(!xe(e)||!e.hasOwnProperty(`raw`))throw Error(`invalid template strings array`);return pe===void 0?t:pe.createHTML(t)}var Ie=(e,t)=>{let n=e.length-1,r=[],i,a=t===2?`<svg>`:t===3?`<math>`:``,o=we;for(let t=0;t<n;t++){let n=e[t],s,c,l=-1,u=0;for(;u<n.length&&(o.lastIndex=u,c=o.exec(n),c!==null);)u=o.lastIndex,o===we?c[1]===`!--`?o=Te:c[1]===void 0?c[2]===void 0?c[3]!==void 0&&(o=De):(Ae.test(c[2])&&(i=RegExp(`</`+c[2],`g`)),o=De):o=Ee:o===De?c[0]===`>`?(o=i??we,l=-1):c[1]===void 0?l=-2:(l=o.lastIndex-c[2].length,s=c[1],o=c[3]===void 0?De:c[3]===`"`?ke:Oe):o===ke||o===Oe?o=De:o===Te||o===Ee?o=we:(o=De,i=void 0);let d=o===De&&e[t+1].startsWith(`/>`)?` `:``;a+=o===we?n+_e:l>=0?(r.push(s),n.slice(0,l)+me+n.slice(l)+he+d):n+he+(l===-2?t:d)}return[Fe(e,a+(e[n]||`<?>`)+(t===2?`</svg>`:t===3?`</math>`:``)),r]},Le=class e{constructor({strings:t,_$litType$:n},r){let i;this.parts=[];let a=0,o=0,s=t.length-1,c=this.parts,[l,u]=Ie(t,n);if(this.el=e.createElement(l,r),Pe.currentNode=this.el.content,n===2||n===3){let e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;(i=Pe.nextNode())!==null&&c.length<s;){if(i.nodeType===1){if(i.hasAttributes())for(let e of i.getAttributeNames())if(e.endsWith(me)){let t=u[o++],n=i.getAttribute(e).split(he),r=/([.?@])?(.*)/.exec(t);c.push({type:1,index:a,name:r[2],strings:n,ctor:r[1]===`.`?He:r[1]===`?`?Ue:r[1]===`@`?We:Ve}),i.removeAttribute(e)}else e.startsWith(he)&&(c.push({type:6,index:a}),i.removeAttribute(e));if(Ae.test(i.tagName)){let e=i.textContent.split(he),t=e.length-1;if(t>0){i.textContent=fe?fe.emptyScript:``;for(let n=0;n<t;n++)i.append(e[n],ye()),Pe.nextNode(),c.push({type:2,index:++a});i.append(e[t],ye())}}}else if(i.nodeType===8){if(i.data===ge)c.push({type:2,index:a});else{let e=-1;for(;(e=i.data.indexOf(he,e+1))!==-1;)c.push({type:7,index:a}),e+=he.length-1}}a++}}static createElement(e,t){let n=ve.createElement(`template`);return n.innerHTML=e,n}};function Re(e,t,n=e,r){if(t===k)return t;let i=r===void 0?n._$Cl:n._$Co?.[r],a=be(t)?void 0:t._$litDirective$;return i?.constructor!==a&&(i?._$AO?.(!1),a===void 0?i=void 0:(i=new a(e),i._$AT(e,n,r)),r===void 0?n._$Cl=i:(n._$Co??=[])[r]=i),i!==void 0&&(t=Re(e,i._$AS(e,t.values),i,r)),t}var ze=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:n}=this._$AD,r=(e?.creationScope??ve).importNode(t,!0);Pe.currentNode=r;let i=Pe.nextNode(),a=0,o=0,s=n[0];for(;s!==void 0;){if(a===s.index){let t;s.type===2?t=new Be(i,i.nextSibling,this,e):s.type===1?t=new s.ctor(i,s.name,s.strings,this,e):s.type===6&&(t=new Ge(i,this,e)),this._$AV.push(t),s=n[++o]}a!==s?.index&&(i=Pe.nextNode(),a++)}return Pe.currentNode=ve,r}p(e){let t=0;for(let n of this._$AV)n!==void 0&&(n.strings===void 0?n._$AI(e[t]):(n._$AI(e,n,t),t+=n.strings.length-2)),t++}},Be=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,n,r){this.type=2,this._$AH=A,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=n,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=Re(this,e,t),be(e)?e===A||e==null||e===``?(this._$AH!==A&&this._$AR(),this._$AH=A):e!==this._$AH&&e!==k&&this._(e):e._$litType$===void 0?e.nodeType===void 0?Se(e)?this.k(e):this._(e):this.T(e):this.$(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==A&&be(this._$AH)?this._$AA.nextSibling.data=e:this.T(ve.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:n}=e,r=typeof n==`number`?this._$AC(e):(n.el===void 0&&(n.el=Le.createElement(Fe(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===r)this._$AH.p(t);else{let e=new ze(r,this),n=e.u(this.options);e.p(t),this.T(n),this._$AH=e}}_$AC(e){let t=Ne.get(e.strings);return t===void 0&&Ne.set(e.strings,t=new Le(e)),t}k(t){xe(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,r,i=0;for(let a of t)i===n.length?n.push(r=new e(this.O(ye()),this.O(ye()),this,this.options)):r=n[i],r._$AI(a),i++;i<n.length&&(this._$AR(r&&r._$AB.nextSibling,i),n.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let t=de(e).nextSibling;de(e).remove(),e=t}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},Ve=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,n,r,i){this.type=1,this._$AH=A,this._$AN=void 0,this.element=e,this.name=t,this._$AM=r,this.options=i,n.length>2||n[0]!==``||n[1]!==``?(this._$AH=Array(n.length-1).fill(new String),this.strings=n):this._$AH=A}_$AI(e,t=this,n,r){let i=this.strings,a=!1;if(i===void 0)e=Re(this,e,t,0),a=!be(e)||e!==this._$AH&&e!==k,a&&(this._$AH=e);else{let r=e,o,s;for(e=i[0],o=0;o<i.length-1;o++)s=Re(this,r[n+o],t,o),s===k&&(s=this._$AH[o]),a||=!be(s)||s!==this._$AH[o],s===A?e=A:e!==A&&(e+=(s??``)+i[o+1]),this._$AH[o]=s}a&&!r&&this.j(e)}j(e){e===A?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??``)}},He=class extends Ve{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===A?void 0:e}},Ue=class extends Ve{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==A)}},We=class extends Ve{constructor(e,t,n,r,i){super(e,t,n,r,i),this.type=5}_$AI(e,t=this){if((e=Re(this,e,t,0)??A)===k)return;let n=this._$AH,r=e===A&&n!==A||e.capture!==n.capture||e.once!==n.once||e.passive!==n.passive,i=e!==A&&(n===A||r);r&&this.element.removeEventListener(this.name,this,n),i&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH==`function`?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},Ge=class{constructor(e,t,n){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(e){Re(this,e)}},Ke={M:me,P:he,A:ge,C:1,L:Ie,R:ze,D:Se,V:Re,I:Be,H:Ve,N:Ue,U:We,B:He,F:Ge},qe=ue.litHtmlPolyfillSupport;qe?.(Le,Be),(ue.litHtmlVersions??=[]).push(`3.3.3`);var Je=(e,t,n)=>{let r=n?.renderBefore??t,i=r._$litPart$;if(i===void 0){let e=n?.renderBefore??null;r._$litPart$=i=new Be(t.insertBefore(ye(),e),e,void 0,n??{})}return i._$AI(e),i},Ye=globalThis,j=class extends le{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Je(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return k}};j._$litElement$=!0,j.finalized=!0,Ye.litElementHydrateSupport?.({LitElement:j});var Xe=Ye.litElementPolyfillSupport;Xe?.({LitElement:j}),(Ye.litElementVersions??=[]).push(`4.2.2`);var M=e=>(t,n)=>{n===void 0?customElements.define(e,t):n.addInitializer(()=>{customElements.define(e,t)})},Ze={attribute:!0,type:String,converter:oe,reflect:!1,hasChanged:se},Qe=(e=Ze,t,n)=>{let{kind:r,metadata:i}=n,a=globalThis.litPropertyMetadata.get(i);if(a===void 0&&globalThis.litPropertyMetadata.set(i,a=new Map),r===`setter`&&((e=Object.create(e)).wrapped=!0),a.set(n.name,e),r===`accessor`){let{name:r}=n;return{set(n){let i=t.get.call(this);t.set.call(this,n),this.requestUpdate(r,i,e,!0,n)},init(t){return t!==void 0&&this.C(r,void 0,e,t),t}}}if(r===`setter`){let{name:r}=n;return function(n){let i=this[r];t.call(this,n),this.requestUpdate(r,i,e,!0,n)}}throw Error(`Unsupported decorator location: `+r)};function N(e){return(t,n)=>typeof n==`object`?Qe(e,t,n):((e,t,n)=>{let r=t.hasOwnProperty(n);return t.constructor.createProperty(n,e),r?Object.getOwnPropertyDescriptor(t,n):void 0})(e,t,n)}function P(e){return N({...e,state:!0,attribute:!1})}var $e=(e,t,n)=>(n.configurable=!0,n.enumerable=!0,Reflect.decorate&&typeof t!=`object`&&Object.defineProperty(e,t,n),n);function F(e,t){return(n,r,i)=>{let a=t=>t.renderRoot?.querySelector(e)??null;if(t){let{get:e,set:t}=typeof r==`object`?n:i??(()=>{let e=Symbol();return{get(){return this[e]},set(t){this[e]=t}}})();return $e(n,r,{get(){let n=e.call(this);return n===void 0&&(n=a(this),(n!==null||this.hasUpdated)&&t.call(this,n)),n}})}return $e(n,r,{get(){return a(this)}})}}var et=b`
  :host {
    box-sizing: border-box;
  }

  :host *,
  :host *::before,
  :host *::after {
    box-sizing: inherit;
  }

  [hidden],
  :host([hidden]) {
    display: none !important;
  }
`,tt=/;\s+$/;function nt(e){return e.replace(/[A-Z]/g,e=>`-${e.toLowerCase()}`)}function rt(e){let{property:t,value:n,element:r}=e;if(n){let e=r.getAttribute(`style`)||``;e&&(e.match(tt)||(e+=`;`),e+=` `);let i=`${t}: ${n}`;return e.includes(i)?void 0:`${e}${i};`}return null}var it,I=class extends j{constructor(){super(),f(this,it,!1),this.initialReflectedProperties=new Map,this.didSSR=!!this.shadowRoot,this.customStates={set:(e,t)=>{if(this.internals?.states)try{t?this.internals.states.add(e):this.internals.states.delete(e)}catch(e){if(String(e).includes(`must start with '--'`))console.error(`Your browser implements an outdated version of CustomStateSet. Consider using a polyfill`);else throw e}},has:e=>{if(!this.internals?.states)return!1;try{return this.internals.states.has(e)}catch{return!1}}};try{this.internals=this.attachInternals()}catch{console.error(`Element internals are not supported in your browser. Consider using a polyfill`)}this.customStates.set(`wa-defined`,!0);let e=this.constructor;for(let[t,n]of e.elementProperties)n.default===`inherit`&&n.initial!==void 0&&typeof t==`string`&&this.customStates.set(`initial-${t}-${n.initial}`,!0)}static get styles(){return[et,...Array.isArray(this.css)?this.css:this.css?[this.css]:[]]}connectedCallback(){super.connectedCallback(),this.didSSR||this.shadowRoot?.prepend(document.createComment(` Web Awesome: https://webawesome.com/docs/components/${this.localName.replace(`wa-`,``)} `)),this.didSSR&&this.updateComplete.then(()=>{this.shadowRoot?.prepend(document.createComment(` Web Awesome: https://webawesome.com/docs/components/${this.localName.replace(`wa-`,``)} `))})}attributeChangedCallback(e,t,n){d(this,it)||(this.constructor.elementProperties.forEach((e,t)=>{e.reflect&&this[t]!=null&&this.initialReflectedProperties.set(t,this[t])}),p(this,it,!0)),super.attributeChangedCallback(e,t,n)}willUpdate(e){super.willUpdate(e),this.initialReflectedProperties.forEach((t,n)=>{e.has(n)&&this[n]==null&&(this[n]=t)})}firstUpdated(e){super.firstUpdated(e),this.didSSR&&this.shadowRoot?.querySelectorAll(`slot`).forEach(e=>{e.dispatchEvent(new Event(`slotchange`,{bubbles:!0,composed:!1,cancelable:!1}))})}update(e){try{super.update(e)}catch(e){if(this.didSSR&&!this.hasUpdated){let t=new Event(`lit-hydration-error`,{bubbles:!0,composed:!0,cancelable:!1});t.error=e,this.dispatchEvent(t)}throw e}}setStyle(e,t){if(!this.style){let n=rt({property:nt(e),value:t,element:this});n&&this.setAttribute(`style`,n);return}this.style[e]=t}setStyleProperty(e,t){if(!this.style){let n=rt({property:e,value:t,element:this});n&&this.setAttribute(`style`,n);return}this.style.setProperty(e,t)}relayNativeEvent(e,t){e.stopImmediatePropagation(),this.dispatchEvent(new e.constructor(e.type,{...e,...t}))}};it=new WeakMap,l([N()],I.prototype,`dir`,2),l([N()],I.prototype,`lang`,2),l([N({type:Boolean,reflect:!0,attribute:`did-ssr`})],I.prototype,`didSSR`,2);var at=()=>({observedAttributes:[`custom-error`],checkValidity(e){let t={message:``,isValid:!0,invalidKeys:[]};return e.customError&&(t.message=e.customError,t.isValid=!1,t.invalidKeys=[`customError`]),t}}),L=class extends I{constructor(){super(),this.name=null,this.disabled=!1,this.required=!1,this.assumeInteractionOn=[`input`],this.validators=[],this.valueHasChanged=!1,this.hasInteracted=!1,this.customError=null,this.emittedEvents=[],this.emitInvalid=e=>{e.target===this&&(this.hasInteracted=!0,this.dispatchEvent(new a))},this.handleInteraction=e=>{let t=this.emittedEvents;t.includes(e.type)||t.push(e.type),t.length===this.assumeInteractionOn?.length&&(this.hasInteracted=!0)},`addEventListener`in this&&this.addEventListener(`invalid`,this.emitInvalid)}static get validators(){return[at()]}static get observedAttributes(){let e=new Set(super.observedAttributes||[]);for(let t of this.validators)if(t.observedAttributes)for(let n of t.observedAttributes)e.add(n);return[...e]}connectedCallback(){super.connectedCallback(),this.didSSR&&!this.hasUpdated?this.updateComplete.then(()=>{this.updateValidity()}):this.updateValidity(),this.assumeInteractionOn.forEach(e=>{this.addEventListener?.(e,this.handleInteraction)})}firstUpdated(...e){super.firstUpdated(...e),this.updateValidity()}willUpdate(e){if(e.has(`customError`)&&(this.customError||=null,this.setCustomValidity(this.customError||``)),e.has(`value`)||e.has(`disabled`)||e.has(`defaultValue`)){let e=this.value;this.updateFormValue(e)}e.has(`disabled`)&&(this.customStates.set(`disabled`,this.disabled),(this.hasAttribute(`disabled`)||!this.matches(`:disabled`))&&this.toggleAttribute(`disabled`,this.disabled)),super.willUpdate(e),this.didSSR&&!this.hasUpdated?this.updateComplete.then(()=>this.updateValidity()):this.updateValidity()}updateFormValue(e){if(Array.isArray(e)){if(this.name){let t=new FormData;for(let n of e)t.append(this.name,n);this.setValue(t,t)}}else this.setValue(e,e)}get labels(){return this.internals.labels}getForm(){return this.internals.form}set form(e){e?this.setAttribute(`form`,e):this.removeAttribute(`form`)}get form(){return this.internals.form}get validity(){return this.internals.validity}get willValidate(){return this.internals.willValidate}get validationMessage(){return this.internals.validationMessage}checkValidity(){return this.updateValidity(),this.internals.checkValidity()}reportValidity(){return this.updateValidity(),this.hasInteracted=!0,this.internals.reportValidity()}get validationTarget(){return this.input||void 0}setValidity(...e){let t=e[0],n=e[1],r=e[2];r||=this.validationTarget,this.internals.setValidity(t,n,r||void 0),this.requestUpdate(`validity`),this.setCustomStates()}setCustomStates(){let e=!!this.required,t=this.internals.validity.valid,n=this.hasInteracted;this.customStates.set(`required`,e),this.customStates.set(`optional`,!e),this.customStates.set(`invalid`,!t),this.customStates.set(`valid`,t),this.customStates.set(`user-invalid`,!t&&n),this.customStates.set(`user-valid`,t&&n)}setCustomValidity(e){if(!e){this.customError=null,this.setValidity({});return}this.customError=e,this.setValidity({customError:!0},e,this.validationTarget)}formResetCallback(){this.resetValidity(),this.hasInteracted=!1,this.valueHasChanged=!1,this.emittedEvents=[],this.updateValidity()}formDisabledCallback(e){this.disabled=e,this.updateValidity()}formStateRestoreCallback(e,t){this.didSSR&&!this.hasUpdated?this.updateComplete.then(()=>{this.value=e,t===`restore`&&this.resetValidity(),this.updateValidity()}):(this.value=e,t===`restore`&&this.resetValidity(),this.updateValidity())}setValue(...e){let[t,n]=e;this.internals.setFormValue(t,n)}get allValidators(){let e=this.constructor.validators||[],t=this.validators||[];return[...e,...t]}resetValidity(){this.setCustomValidity(``),this.setValidity({})}updateValidity(){if(this.disabled||this.hasAttribute(`disabled`)||!this.willValidate){this.resetValidity();return}let e=this.allValidators;if(!e?.length)return;let t={customError:!!this.customError},n=this.validationTarget||this.input||void 0,r=``;for(let n of e){let{isValid:e,message:i,invalidKeys:a}=n.checkValidity(this);e||(r||=i,a?.length>=0&&a.forEach(e=>t[e]=!0))}r||=this.validationMessage,this.setValidity(t,r,n)}};L.formAssociated=!0,l([N({reflect:!0})],L.prototype,`name`,2),l([N({type:Boolean})],L.prototype,`disabled`,2),l([N({state:!0,attribute:!1})],L.prototype,`valueHasChanged`,2),l([N({state:!0,attribute:!1})],L.prototype,`hasInteracted`,2),l([N({attribute:`custom-error`,reflect:!0})],L.prototype,`customError`,2),l([N({attribute:!1,state:!0,type:Object})],L.prototype,`validity`,1);var ot=class{constructor(e,...t){this.slotNames=[],this.handleSlotChange=e=>{let t=e.target;(this.slotNames.includes(`[default]`)&&!t.name||t.name&&this.slotNames.includes(t.name))&&this.host.requestUpdate()},(this.host=e).addController(this),this.slotNames=t}hasDefaultSlot(){return this.host.childNodes?[...this.host.childNodes].some(e=>{if(e.nodeType===Node.TEXT_NODE&&e.textContent.trim()!==``)return!0;if(e.nodeType===Node.ELEMENT_NODE){let t=e;if(t.tagName.toLowerCase()===`wa-visually-hidden`)return!1;if(!t.hasAttribute(`slot`))return!0}return!1}):!1}hasNamedSlot(e){return this.host.querySelector?.(`:scope > [slot="${e}"]`)!==null}test(e,t){return t&&this.host.didSSR&&!this.host.hasUpdated?!!this.host[t]:e===`[default]`?this.hasDefaultSlot():this.hasNamedSlot(e)}hostConnected(){let e=this.host.shadowRoot;e&&`addEventListener`in e&&e.addEventListener(`slotchange`,this.handleSlotChange)}hostDisconnected(){let e=this.host.shadowRoot;e&&`removeEventListener`in e&&e.removeEventListener(`slotchange`,this.handleSlotChange)}},st=b`
  @layer wa-component {
    :host {
      display: inline-block;

      /* Workaround because Chrome doesn't like :host(:has()) below
       * https://issues.chromium.org/issues/40062355
       * Firefox doesn't like this nested rule, so both are needed */
      &:has(wa-badge) {
        position: relative;
      }
    }

    /* Apply relative positioning only when needed to position wa-badge
     * This avoids creating a new stacking context for every button */
    :host(:has(wa-badge)) {
      position: relative;
    }
  }

  .button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    text-decoration: none;
    user-select: none;
    -webkit-user-select: none;
    white-space: nowrap;
    vertical-align: middle;
    transition-property: background, border, box-shadow, color, opacity, transform;
    transition-duration: var(--wa-transition-fast);
    transition-timing-function: var(--wa-transition-easing);
    transform-origin: center;
    cursor: pointer;
    padding: 0 var(--wa-form-control-padding-inline);
    font-family: inherit;
    font-size: inherit;
    font-weight: var(--wa-font-weight-action);
    height: var(--wa-form-control-height);
    width: 100%;

    background-color: var(--wa-color-fill-loud, var(--wa-color-neutral-fill-loud));

    border-color: transparent;
    color: var(--wa-color-on-loud, var(--wa-color-neutral-on-loud));
    border-start-start-radius: var(--_button-start-start-radius, var(--wa-form-control-border-radius));
    border-start-end-radius: var(--_button-start-end-radius, var(--wa-form-control-border-radius));
    border-end-start-radius: var(--_button-end-start-radius, var(--wa-form-control-border-radius));
    border-end-end-radius: var(--_button-end-end-radius, var(--wa-form-control-border-radius));
    border-style: var(--wa-form-control-border-style);
    border-width: var(--wa-form-control-border-width);
  }

  /* Hover and active transforms */
  .button:not(.disabled):not(.loading) {
    @media (hover: hover) {
      &:hover {
        transform: var(--wa-button-transform-hover);
      }
    }
    &:active {
      transform: var(--wa-button-transform-active);
    }

    @media (prefers-reduced-motion: reduce) {
      &:hover,
      &:active {
        transform: none;
      }
    }
  }

  /* Appearance modifiers */
  :host([appearance='plain']) {
    /* Indentation overrides for grouping */
    margin-inline-start: var(--_button-horizontal-indent);
    margin-block-start: var(--_button-vertical-indent);

    .button {
      color: var(--wa-color-on-quiet, var(--wa-color-neutral-on-quiet));
      background-color: transparent;
      border-color: transparent;
    }
    @media (hover: hover) {
      .button:not(.disabled):not(.loading):hover {
        color: var(--wa-color-on-quiet, var(--wa-color-neutral-on-quiet));
        background-color: var(--wa-color-fill-quiet, var(--wa-color-neutral-fill-quiet));
      }
    }
    .button:not(.disabled):not(.loading):active {
      color: var(--wa-color-on-quiet, var(--wa-color-neutral-on-quiet));
      background-color: color-mix(
        in oklab,
        var(--wa-color-fill-quiet, var(--wa-color-neutral-fill-quiet)),
        var(--wa-color-mix-active)
      );
    }
  }

  :host([appearance='outlined']) {
    /* Indentation overrides for grouping outlined */
    margin-inline-start: var(--_button-horizontal-indent-outlined);
    margin-block-start: var(--_button-vertical-indent-outlined);

    .button {
      color: var(--wa-color-on-quiet, var(--wa-color-neutral-on-quiet));
      background-color: transparent;
      border-color: var(--wa-color-border-loud, var(--wa-color-neutral-border-loud));
    }
    @media (hover: hover) {
      .button:not(.disabled):not(.loading):hover {
        color: var(--wa-color-on-quiet, var(--wa-color-neutral-on-quiet));
        background-color: var(--wa-color-fill-quiet, var(--wa-color-neutral-fill-quiet));
      }
    }
    .button:not(.disabled):not(.loading):active {
      color: var(--wa-color-on-quiet, var(--wa-color-neutral-on-quiet));
      background-color: color-mix(
        in oklab,
        var(--wa-color-fill-quiet, var(--wa-color-neutral-fill-quiet)),
        var(--wa-color-mix-active)
      );
    }
  }

  :host([appearance='filled']) {
    /* Indentation overrides for grouping */
    margin-inline-start: var(--_button-horizontal-indent);
    margin-block-start: var(--_button-vertical-indent);

    .button {
      color: var(--wa-color-on-normal, var(--wa-color-neutral-on-normal));
      background-color: var(--wa-color-fill-normal, var(--wa-color-neutral-fill-normal));
      border-color: transparent;
    }
    @media (hover: hover) {
      .button:not(.disabled):not(.loading):hover {
        color: var(--wa-color-on-normal, var(--wa-color-neutral-on-normal));
        background-color: color-mix(
          in oklab,
          var(--wa-color-fill-normal, var(--wa-color-neutral-fill-normal)),
          var(--wa-color-mix-hover)
        );
      }
    }
    .button:not(.disabled):not(.loading):active {
      color: var(--wa-color-on-normal, var(--wa-color-neutral-on-normal));
      background-color: color-mix(
        in oklab,
        var(--wa-color-fill-normal, var(--wa-color-neutral-fill-normal)),
        var(--wa-color-mix-active)
      );
    }
  }

  :host([appearance='filled-outlined']) {
    /* Indentation overrides for grouping outlined */
    margin-inline-start: var(--_button-horizontal-indent-outlined);
    margin-block-start: var(--_button-vertical-indent-outlined);

    .button {
      color: var(--wa-color-on-normal, var(--wa-color-neutral-on-normal));
      background-color: var(--wa-color-fill-normal, var(--wa-color-neutral-fill-normal));
      border-color: var(--wa-color-border-normal, var(--wa-color-neutral-border-normal));
    }
    @media (hover: hover) {
      .button:not(.disabled):not(.loading):hover {
        color: var(--wa-color-on-normal, var(--wa-color-neutral-on-normal));
        background-color: color-mix(
          in oklab,
          var(--wa-color-fill-normal, var(--wa-color-neutral-fill-normal)),
          var(--wa-color-mix-hover)
        );
      }
    }
    .button:not(.disabled):not(.loading):active {
      color: var(--wa-color-on-normal, var(--wa-color-neutral-on-normal));
      background-color: color-mix(
        in oklab,
        var(--wa-color-fill-normal, var(--wa-color-neutral-fill-normal)),
        var(--wa-color-mix-active)
      );
    }
  }

  :host([appearance='accent']) {
    /* Indentation overrides for grouping */
    margin-inline-start: var(--_button-horizontal-indent);
    margin-block-start: var(--_button-vertical-indent);

    .button {
      color: var(--wa-color-on-loud, var(--wa-color-neutral-on-loud));
      background-color: var(--wa-color-fill-loud, var(--wa-color-neutral-fill-loud));
      border-color: transparent;
    }
    @media (hover: hover) {
      .button:not(.disabled):not(.loading):hover {
        background-color: color-mix(
          in oklab,
          var(--wa-color-fill-loud, var(--wa-color-neutral-fill-loud)),
          var(--wa-color-mix-hover)
        );
      }
    }
    .button:not(.disabled):not(.loading):active {
      background-color: color-mix(
        in oklab,
        var(--wa-color-fill-loud, var(--wa-color-neutral-fill-loud)),
        var(--wa-color-mix-active)
      );
    }
  }

  /* Focus states */
  .button:focus {
    outline: none;
  }

  .button:focus-visible {
    outline: var(--wa-focus-ring);
    outline-offset: var(--wa-focus-ring-offset);
  }

  /* Disabled state */
  :host([disabled]) {
    opacity: 0.5;
    cursor: not-allowed;

    /* When disabled, prevent mouse events from bubbling up from children */
    .button {
      pointer-events: none;
    }
  }

  /* Keep it last so Safari doesn't stop parsing this block */
  .button::-moz-focus-inner {
    border: 0;
  }

  /* Icon buttons */
  .button.is-icon-button {
    outline-offset: 2px;
    width: var(--wa-form-control-height);
    aspect-ratio: 1;
  }

  /* Icon buttons with a caret need to grow to fit both the icon and the caret */
  .button.is-icon-button.caret {
    width: auto;
    aspect-ratio: auto;
    min-width: var(--wa-form-control-height);
  }

  /* Pill modifier */
  :host([pill]) .button {
    border-start-start-radius: var(--_button-start-start-radius, var(--wa-border-radius-pill));
    border-start-end-radius: var(--_button-start-end-radius, var(--wa-border-radius-pill));
    border-end-start-radius: var(--_button-end-start-radius, var(--wa-border-radius-pill));
    border-end-end-radius: var(--_button-end-end-radius, var(--wa-border-radius-pill));
  }

  /*
   * Label
   */

  .start,
  .end {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    pointer-events: none;
  }

  .label {
    display: inline-block;
  }

  .is-icon-button .label {
    display: flex;
    justify-content: center;
  }

  .label::slotted(wa-icon) {
    align-self: center;
  }

  /*
   * Caret modifier
   */

  wa-icon[part='caret'] {
    display: flex;
    align-self: center;
    align-items: center;

    &::part(svg) {
      width: 0.875em;
      height: 0.875em;
    }

    .button:has(&) .end {
      display: none;
    }
  }

  /*
   * Loading modifier
   */

  .loading {
    position: relative;
    cursor: wait;

    .start,
    .label,
    .end,
    .caret {
      /* Hidden with opacity, not visibility, so the label stays in the accessibility tree */
      opacity: 0;

      /* Unlike visibility: hidden, opacity leaves the content clickable */
      pointer-events: none;
    }

    wa-spinner {
      --indicator-color: currentColor;
      --track-color: color-mix(in oklab, currentColor, transparent 90%);

      position: absolute;
      font-size: 1em;
      height: 1em;
      width: 1em;
      top: calc(50% - 0.5em);
      left: calc(50% - 0.5em);
    }
  }

  /*
   * Badges
   */

  .button ::slotted(wa-badge) {
    border-color: var(--wa-color-surface-default);
    position: absolute;
    inset-block-start: 0;
    inset-inline-end: 0;
    translate: 50% -50%;
    pointer-events: none;
  }

  :host(:dir(rtl)) ::slotted(wa-badge) {
    translate: -50% -50%;
  }

  /*
  * Button spacing
  */

  slot[name='start']::slotted(*) {
    margin-inline-end: 0.75em;
  }

  slot[name='end']::slotted(*),
  .button:not(.visually-hidden-label) [part='caret'] {
    margin-inline-start: 0.75em;
  }
`,ct={small:`s`,medium:`m`,large:`l`},lt=new Set;function ut(e,t){t in ct&&!lt.has(`${e}:${t}`)&&(lt.add(`${e}:${t}`),console.warn(`[${e}] size="${t}" is deprecated. Use size="${ct[t]}" instead. The long-form value will be removed in the next major version.`))}var dt=b`
  :host([size='xs']) {
    font-size: var(--wa-font-size-xs);
  }

  :host([size='s']),
  :host([size='small']) {
    font-size: var(--wa-font-size-s);
  }

  :host([size='m']),
  :host([size='medium']) {
    font-size: var(--wa-font-size-m);
  }

  :host([size='l']),
  :host([size='large']) {
    font-size: var(--wa-font-size-l);
  }

  :host([size='xl']) {
    font-size: var(--wa-font-size-xl);
  }
`,ft=b`
  :where(:root),
  .wa-neutral,
  :host([variant='neutral']) {
    --wa-color-fill-loud: var(--wa-color-neutral-fill-loud);
    --wa-color-fill-normal: var(--wa-color-neutral-fill-normal);
    --wa-color-fill-quiet: var(--wa-color-neutral-fill-quiet);
    --wa-color-border-loud: var(--wa-color-neutral-border-loud);
    --wa-color-border-normal: var(--wa-color-neutral-border-normal);
    --wa-color-border-quiet: var(--wa-color-neutral-border-quiet);
    --wa-color-on-loud: var(--wa-color-neutral-on-loud);
    --wa-color-on-normal: var(--wa-color-neutral-on-normal);
    --wa-color-on-quiet: var(--wa-color-neutral-on-quiet);
  }

  .wa-brand,
  :host([variant='brand']) {
    --wa-color-fill-loud: var(--wa-color-brand-fill-loud);
    --wa-color-fill-normal: var(--wa-color-brand-fill-normal);
    --wa-color-fill-quiet: var(--wa-color-brand-fill-quiet);
    --wa-color-border-loud: var(--wa-color-brand-border-loud);
    --wa-color-border-normal: var(--wa-color-brand-border-normal);
    --wa-color-border-quiet: var(--wa-color-brand-border-quiet);
    --wa-color-on-loud: var(--wa-color-brand-on-loud);
    --wa-color-on-normal: var(--wa-color-brand-on-normal);
    --wa-color-on-quiet: var(--wa-color-brand-on-quiet);
  }

  .wa-success,
  :host([variant='success']) {
    --wa-color-fill-loud: var(--wa-color-success-fill-loud);
    --wa-color-fill-normal: var(--wa-color-success-fill-normal);
    --wa-color-fill-quiet: var(--wa-color-success-fill-quiet);
    --wa-color-border-loud: var(--wa-color-success-border-loud);
    --wa-color-border-normal: var(--wa-color-success-border-normal);
    --wa-color-border-quiet: var(--wa-color-success-border-quiet);
    --wa-color-on-loud: var(--wa-color-success-on-loud);
    --wa-color-on-normal: var(--wa-color-success-on-normal);
    --wa-color-on-quiet: var(--wa-color-success-on-quiet);
  }

  .wa-warning,
  :host([variant='warning']) {
    --wa-color-fill-loud: var(--wa-color-warning-fill-loud);
    --wa-color-fill-normal: var(--wa-color-warning-fill-normal);
    --wa-color-fill-quiet: var(--wa-color-warning-fill-quiet);
    --wa-color-border-loud: var(--wa-color-warning-border-loud);
    --wa-color-border-normal: var(--wa-color-warning-border-normal);
    --wa-color-border-quiet: var(--wa-color-warning-border-quiet);
    --wa-color-on-loud: var(--wa-color-warning-on-loud);
    --wa-color-on-normal: var(--wa-color-warning-on-normal);
    --wa-color-on-quiet: var(--wa-color-warning-on-quiet);
  }

  .wa-danger,
  :host([variant='danger']) {
    --wa-color-fill-loud: var(--wa-color-danger-fill-loud);
    --wa-color-fill-normal: var(--wa-color-danger-fill-normal);
    --wa-color-fill-quiet: var(--wa-color-danger-fill-quiet);
    --wa-color-border-loud: var(--wa-color-danger-border-loud);
    --wa-color-border-normal: var(--wa-color-danger-border-normal);
    --wa-color-border-quiet: var(--wa-color-danger-border-quiet);
    --wa-color-on-loud: var(--wa-color-danger-on-loud);
    --wa-color-on-normal: var(--wa-color-danger-on-normal);
    --wa-color-on-quiet: var(--wa-color-danger-on-quiet);
  }
`;function R(e,t){let n={waitUntilFirstUpdate:!1,...t};return(t,r)=>{let{update:i}=t,a=Array.isArray(e)?e:[e];t.update=function(e){a.forEach(t=>{let i=t;if(e.has(i)){let t=e.get(i),a=this[i];t!==a&&(!n.waitUntilFirstUpdate||this.hasUpdated)&&this[r](t,a)}}),i.call(this,e)}}}var pt=new Set,mt=new Map,ht,gt=`ltr`,_t=`en`,vt=typeof MutationObserver<`u`&&typeof document<`u`&&document.documentElement!==void 0;if(vt){let e=new MutationObserver(bt);gt=document.documentElement.dir||`ltr`,_t=document.documentElement.lang||navigator.language,e.observe(document.documentElement,{attributes:!0,attributeFilter:[`dir`,`lang`]})}function yt(...e){e.map(e=>{let t=e.$code.toLowerCase();mt.has(t)?mt.set(t,Object.assign(Object.assign({},mt.get(t)),e)):mt.set(t,e),ht||=e}),bt()}function bt(){vt&&(gt=document.documentElement.dir||`ltr`,_t=document.documentElement.lang||navigator.language),[...pt.keys()].map(e=>{typeof e.requestUpdate==`function`&&e.requestUpdate()})}var xt=class{constructor(e){this.host=e,this.host.addController(this)}hostConnected(){pt.add(this.host)}hostDisconnected(){pt.delete(this.host)}dir(){return`${this.host.dir||gt}`.toLowerCase()}lang(){let e=`${this.host.lang||_t}`.toLowerCase().replace(/_/g,`-`);try{return new Intl.Locale(e),e}catch{return ht?ht.$code.toLowerCase():`en`}}getTranslationData(e){let t;try{t=new Intl.Locale(e.replace(/_/g,`-`))}catch{return{locale:void 0,language:``,region:``,primary:void 0,secondary:void 0}}let n=t.language.toLowerCase(),r=t.region?.toLowerCase()??``,i=mt.get(`${n}-${r}`),a=mt.get(n);return{locale:t,language:n,region:r,primary:i,secondary:a}}exists(e,t){let{primary:n,secondary:r}=this.getTranslationData(t.lang??this.lang());return t=Object.assign({includeFallback:!1},t),!!(n&&n[e]||r&&r[e]||t.includeFallback&&ht&&ht[e])}term(e,...t){let{primary:n,secondary:r}=this.getTranslationData(this.lang()),i;if(n&&n[e])i=n[e];else if(r&&r[e])i=r[e];else if(ht&&ht[e])i=ht[e];else return console.error(`No translation found for: ${String(e)}`),String(e);return typeof i==`function`?i(...t):i}date(e,t){return e=new Date(e),new Intl.DateTimeFormat(this.lang(),t).format(e)}number(e,t){return e=Number(e),isNaN(e)?``:new Intl.NumberFormat(this.lang(),t).format(e)}relativeTime(e,t,n){return new Intl.RelativeTimeFormat(this.lang(),n).format(e,t)}},St={$code:`en`,$name:`English`,$dir:`ltr`,allTagsRemoved:`All tags removed`,am:`AM`,autosizeColumn:`Autosize column`,captions:`Captions`,carousel:`Carousel`,chooseDate:`Choose date`,chooseDecade:`Choose decade`,chooseMonth:`Choose month`,chooseTime:`Choose time`,chooseYear:`Choose year`,clearEntry:`Clear entry`,clearFilter:`Clear filter`,clearSort:`Clear sort`,close:`Close`,closeCalendar:`Close calendar`,closeTimeInput:`Close time picker`,collapseRow:`Collapse row`,columnMenu:`Column options`,columnMovedToPosition:(e,t,n)=>`${e} moved to position ${t} of ${n}`,columns:`Columns`,compactPageXOfY:(e,t)=>`${e} of ${t}`,copied:`Copied`,copy:`Copy`,createOption:e=>`Create "${e}"`,currentlyPlaying:`currently playing`,currentValue:`Current value`,date:`Date`,datePickerKeyboardHelp:`Use arrow keys to change values; press Alt+Down Arrow to open the calendar.`,day:`Day`,dayPeriod:`AM/PM`,decrement:`Decrement`,deselectAllRows:`Deselect all rows`,dropFileHere:`Drop file here or click to browse`,dropFilesHere:`Drop files here or click to browse`,empty:`Empty`,endDate:`End date`,enterFullscreen:`Enter fullscreen`,error:`Error`,exitFullscreen:`Exit fullscreen`,expandRow:`Expand row`,filterByColumn:e=>`Filter by ${e}`,filterFrom:`From`,filterMax:`Max`,filterMin:`Min`,filterTo:`To`,firstPage:`First page`,goToSlide:(e,t)=>`Go to slide ${e} of ${t}`,hideColumn:`Hide column`,hidePassword:`Hide password`,hour:`Hour`,incompleteDate:`Enter a valid date.`,increment:`Increment`,jumpBackwardX:e=>`Jump back ${e} pages`,jumpForwardX:e=>`Jump forward ${e} pages`,lastPage:`Last page`,loading:`Loading`,minute:`Minute`,month:`Month`,moreOptions:`More Options`,mute:`Mute`,nextDecade:`Next decade`,nextMonth:`Next month`,nextPage:`Next page`,nextSlide:`Next slide`,nextVideo:`Next Video`,nextYear:`Next year`,noData:`No data`,noResults:`No matching results`,now:`Now`,numCharacters:e=>e===1?`1 character`:`${e} characters`,numCharactersRemaining:e=>e===1?`1 character remaining`:`${e} characters remaining`,numOptionsSelected:e=>e===0?`No options selected`:e===1?`1 option selected`:`${e} options selected`,numRowsCopied:e=>e===1?`1 row copied`:`${e} rows copied`,numRowsSelected:e=>e===1?`1 row selected`:`${e} rows selected`,pageXOfY:(e,t)=>`Page ${e} of ${t}`,pagination:`Pagination`,pause:`Pause`,pauseAnimation:`Pause animation`,pictureInPicture:`Picture in picture`,pinLeft:`Pin left`,pinRight:`Pin right`,play:`Play`,playAnimation:`Play animation`,playbackSpeed:`Playback speed`,playlist:`Playlist`,pm:`PM`,previousDecade:`Previous decade`,previousMonth:`Previous month`,previousPage:`Previous page`,previousSlide:`Previous slide`,previousVideo:`Previous video`,previousYear:`Previous year`,progress:`Progress`,rangeTooLong:e=>e===1?`Select a range no longer than 1 day`:`Select a range no longer than ${e} days`,rangeTooShort:e=>e===1?`Select a range at least 1 day long`:`Select a range at least ${e} days long`,readonly:`Read-only`,remove:`Remove`,resetColumns:`Reset columns`,resize:`Resize`,resizeColumn:`Resize column`,rowsPerPage:`Rows per page`,scrollableRegion:`Scrollable region`,scrollToEnd:`Scroll to end`,scrollToStart:`Scroll to start`,search:`Search`,second:`Second`,seek:`Seek`,seekProgress:(e,t)=>`${e} of ${t}`,selectAColorFromTheScreen:`Select a color from the screen`,selectAllRows:`Select all rows`,selected:`Selected`,selectedDateLabel:e=>`Selected: ${e}`,selectedRangeLabel:e=>`Selected range: ${e}`,selectGroup:`Select group`,selectionCleared:`Selection cleared`,selectRow:`Select row`,showingNofMRows:(e,t)=>`Showing ${e} of ${t} rows`,showingXtoYofZ:(e,t,n)=>`${e}\u2013${t} of ${n}`,showPassword:`Show password`,slideNum:e=>`Slide ${e}`,sortAscending:`Sort ascending`,sortColumn:`Sort column`,sortDescending:`Sort descending`,startDate:`Start date`,tagAdded:e=>`${e} added`,tagAlreadyAdded:e=>`${e} is already added`,tagInputKeyboardHelp:`Press Backspace or Delete to remove this tag.`,tagRemoved:e=>`${e} removed`,time:`Time`,timeInputKeyboardHelp:`Use arrow keys to change values; press Alt+Down Arrow to open the time picker.`,today:`Today`,toggleColorFormat:`Toggle color format`,tooFewTags:e=>e===1?`Add at least 1 tag`:`Add at least ${e} tags`,tooManyTags:e=>e===1?`Add no more than 1 tag`:`Add no more than ${e} tags`,unmute:`Unmute`,unpin:`Unpin`,unpinColumn:`Unpin column`,videoPlayer:`Video player`,volume:`Volume`,year:`Year`,zoomIn:`Zoom in`,zoomOut:`Zoom out`};yt(St);var Ct=St,wt=class extends xt{lang(){return this.host.didSSR&&!this.host.hasUpdated?this.host.lang||`en`:super.lang()}};yt(Ct);var Tt={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},Et=e=>(...t)=>({_$litDirective$:e,values:t}),Dt=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,n){this._$Ct=e,this._$AM=t,this._$Ci=n}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}},z=Et(class extends Dt{constructor(e){if(super(e),e.type!==Tt.ATTRIBUTE||e.name!==`class`||e.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(e){return` `+Object.keys(e).filter(t=>e[t]).join(` `)+` `}update(e,[t]){if(this.st===void 0){this.st=new Set,e.strings!==void 0&&(this.nt=new Set(e.strings.join(` `).split(/\s/).filter(e=>e!==``)));for(let e in t)t[e]&&!this.nt?.has(e)&&this.st.add(e);return this.render(t)}let n=e.element.classList;for(let e of this.st)e in t||(n.remove(e),this.st.delete(e));for(let e in t){let r=!!t[e];r===this.st.has(e)||this.nt?.has(e)||(r?(n.add(e),this.st.add(e)):(n.remove(e),this.st.delete(e)))}return k}}),B=e=>e??A,Ot=Symbol.for(``),kt=e=>{if(e?.r===Ot)return e?._$litStatic$},At=(e,...t)=>({_$litStatic$:t.reduce((t,n,r)=>t+(e=>{if(e._$litStatic$!==void 0)return e._$litStatic$;throw Error(`Value passed to 'literal' function must be a 'literal' result: ${e}. Use 'unsafeStatic' to pass non-literal values, but\n            take care to ensure page security.`)})(n)+e[r+1],e[0]),r:Ot}),jt=new Map,Mt=(e=>(t,...n)=>{let r=n.length,i,a,o=[],s=[],c,l=0,u=!1;for(;l<r;){for(c=t[l];l<r&&(a=n[l],(i=kt(a))!==void 0);)c+=i+t[++l],u=!0;l!==r&&s.push(a),o.push(c),l++}if(l===r&&o.push(t[r]),u){let e=o.join(`$$lit$$`);(t=jt.get(e))===void 0&&(o.raw=o,jt.set(e,t=o)),n=s}return e(t,...n)})(O),V=class extends L{constructor(){super(...arguments),this.assumeInteractionOn=[`click`],this.hasSlotController=new ot(this,`[default]`,`start`,`end`),this.localize=new wt(this),this.invalid=!1,this.isIconButton=!1,this.title=``,this.variant=`neutral`,this.appearance=`accent`,this.size=`m`,this.withCaret=!1,this.withStart=!1,this.withEnd=!1,this.disabled=!1,this.loading=!1,this.pill=!1,this.type=`button`}static get validators(){return[...super.validators,i()]}handleSizeChange(){ut(this.localName,this.size)}constructLightDOMButton(){let e=document.createElement(`button`);for(let t of this.attributes)t.name!==`style`&&e.setAttribute(t.name,t.value);return e.type=this.type,e.style.position=`absolute !important`,e.style.width=`0 !important`,e.style.height=`0 !important`,e.style.clipPath=`inset(50%) !important`,e.style.overflow=`hidden !important`,e.style.whiteSpace=`nowrap !important`,this.name&&(e.name=this.name),e.value=this.value||``,e}handleClick(e){if(this.disabled||this.loading){e.preventDefault(),e.stopImmediatePropagation();return}if(this.type!==`submit`&&this.type!==`reset`||!this.getForm())return;let t=this.constructLightDOMButton();this.parentElement?.append(t),t.click(),t.remove()}handleInvalid(){this.dispatchEvent(new a)}handleLabelSlotChange(){let e=this.labelSlot.assignedNodes({flatten:!0}),t=!1,n=!1,r=!1,i=!1;[...e].forEach(e=>{if(e.nodeType===Node.ELEMENT_NODE){let r=e;r.localName===`wa-icon`?(n=!0,t||=r.label!==void 0):i=!0}else e.nodeType===Node.TEXT_NODE&&(e.textContent?.trim()||``).length>0&&(r=!0)}),this.isIconButton=n&&!r&&!i,this.customStates.set(`icon-button`,this.isIconButton),this.isIconButton&&!t&&console.warn(`Icon buttons must have a label for screen readers. Add <wa-icon label="..."> to remove this warning.`,this)}isButton(){return!this.href}isLink(){return!!this.href}handleDisabledChange(){this.customStates.set(`disabled`,this.disabled),this.updateValidity()}handleHrefChange(){this.customStates.set(`link`,this.isLink())}handleLoadingChange(){this.customStates.set(`loading`,this.loading)}setValue(...e){}click(){this.button.click()}focus(e){this.button.focus(e)}blur(){this.button.blur()}render(){let e=this.isLink(),t=e?At`a`:At`button`;return Mt`
      <${t}
        part="base button"
        class=${z({button:!0,caret:this.withCaret,disabled:this.disabled,loading:this.loading,rtl:this.localize.dir()===`rtl`,"has-label":this.hasSlotController.test(`[default]`),"has-start":this.hasSlotController.test(`start`,`withStart`),"has-end":this.hasSlotController.test(`end`,`withEnd`),"is-icon-button":this.isIconButton})}
        ?disabled=${B(e?void 0:this.disabled)}
        type=${B(e?void 0:this.type)}
        title=${this.title}
        name=${B(e?void 0:this.name)}
        value=${B(e?void 0:this.value)}
        href=${B(e?this.href:void 0)}
        target=${B(e?this.target:void 0)}
        download=${B(e?this.download:void 0)}
        rel=${B(e&&this.rel?this.rel:void 0)}
        role=${B(e?void 0:`button`)}
        aria-disabled=${B(e&&this.disabled?`true`:void 0)}
        aria-busy=${this.loading?`true`:`false`}
        tabindex=${this.disabled?`-1`:`0`}
        @invalid=${this.isButton()?this.handleInvalid:null}
        @click=${this.handleClick}
      >
        <slot name="start" part="start" class="start"></slot>
        <slot part="label" class="label" @slotchange=${this.handleLabelSlotChange}></slot>
        <slot name="end" part="end" class="end"></slot>
        ${this.withCaret?Mt`
                <wa-icon part="caret" class="caret" library="system" name="chevron-down" variant="solid"></wa-icon>
              `:``}
        ${this.loading?Mt`<wa-spinner part="spinner"></wa-spinner>`:``}
      </${t}>
    `}};V.shadowRootOptions={...L.shadowRootOptions,delegatesFocus:!0},V.css=[st,ft,dt],l([F(`.button`)],V.prototype,`button`,2),l([F(`slot:not([name])`)],V.prototype,`labelSlot`,2),l([P()],V.prototype,`invalid`,2),l([P()],V.prototype,`isIconButton`,2),l([N()],V.prototype,`title`,2),l([N({reflect:!0})],V.prototype,`variant`,2),l([N({reflect:!0})],V.prototype,`appearance`,2),l([N({reflect:!0})],V.prototype,`size`,2),l([R(`size`)],V.prototype,`handleSizeChange`,1),l([N({attribute:`with-caret`,type:Boolean,reflect:!0})],V.prototype,`withCaret`,2),l([N({attribute:`with-start`,type:Boolean})],V.prototype,`withStart`,2),l([N({attribute:`with-end`,type:Boolean})],V.prototype,`withEnd`,2),l([N({type:Boolean})],V.prototype,`disabled`,2),l([N({type:Boolean,reflect:!0})],V.prototype,`loading`,2),l([N({type:Boolean,reflect:!0})],V.prototype,`pill`,2),l([N()],V.prototype,`type`,2),l([N({reflect:!0})],V.prototype,`name`,2),l([N({reflect:!0})],V.prototype,`value`,2),l([N({reflect:!0})],V.prototype,`href`,2),l([N()],V.prototype,`target`,2),l([N()],V.prototype,`rel`,2),l([N()],V.prototype,`download`,2),l([N({attribute:`formaction`})],V.prototype,`formAction`,2),l([N({attribute:`formenctype`})],V.prototype,`formEnctype`,2),l([N({attribute:`formmethod`})],V.prototype,`formMethod`,2),l([N({attribute:`formnovalidate`,type:Boolean})],V.prototype,`formNoValidate`,2),l([N({attribute:`formtarget`})],V.prototype,`formTarget`,2),l([R(`disabled`,{waitUntilFirstUpdate:!0})],V.prototype,`handleDisabledChange`,1),l([R(`href`)],V.prototype,`handleHrefChange`,1),l([R(`loading`,{waitUntilFirstUpdate:!0})],V.prototype,`handleLoadingChange`,1),V=l([M(`wa-button`)],V),V.disableWarning?.(`change-in-update`);var Nt=b`
  :host {
    --track-width: 2px;
    --track-color: var(--wa-color-neutral-fill-normal);
    --indicator-color: var(--wa-color-brand-fill-loud);
    --speed: 2s;
    --size: 1em;

    /*
      Resizing a spinner element using anything but font-size will break the animation because the animation uses em
      units. Therefore, if a spinner is used in a flex container without \`flex: none\` applied, the spinner can
      grow/shrink and break the animation. The use of \`flex: none\` on the host element prevents this by always having
      the spinner sized according to its actual dimensions.
    */
    flex: none;
    display: inline-flex;
    width: var(--size);
    height: var(--size);
  }

  svg {
    width: 100%;
    height: 100%;
    aspect-ratio: 1;
    animation: spin var(--speed) linear infinite;
  }

  .track,
  .indicator {
    --radius: calc(var(--size) / 2 - var(--track-width) / 2);
    --circumference: calc(var(--radius) * 2 * 3.141592654);

    cx: calc(var(--size) / 2);
    cy: calc(var(--size) / 2);
    r: var(--radius);
    fill: none;
    stroke-width: var(--track-width);
  }

  .track {
    stroke: var(--track-color);
  }

  .indicator {
    stroke: var(--indicator-color);
    stroke-linecap: round;
    stroke-dasharray: calc(0.597 * var(--circumference)), calc(0.796 * var(--circumference));
    stroke-dashoffset: calc(-0.04 * var(--circumference));
    animation: dash 1.5s ease-in-out infinite;
  }

  @keyframes spin {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }

  @keyframes dash {
    0% {
      stroke-dasharray: calc(0.008 * var(--circumference)), calc(1.194 * var(--circumference));
      stroke-dashoffset: 0;
    }
    50% {
      stroke-dasharray: calc(0.716 * var(--circumference)), calc(1.194 * var(--circumference));
      stroke-dashoffset: calc(-0.278 * var(--circumference));
    }
    100% {
      stroke-dasharray: calc(0.716 * var(--circumference)), calc(1.194 * var(--circumference));
      stroke-dashoffset: calc(-0.987 * var(--circumference));
    }
  }
`,Pt=class extends I{constructor(){super(...arguments),this.localize=new wt(this)}render(){return O`
      <svg
        part="base spinner"
        role="progressbar"
        aria-label=${this.localize.term(`loading`)}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle class="track" />
        <circle class="indicator" />
      </svg>
    `}};Pt.css=Nt,Pt=l([M(`wa-spinner`)],Pt);var Ft=class extends Event{constructor(){super(`wa-error`,{bubbles:!0,cancelable:!1,composed:!0})}},It=class extends Event{constructor(){super(`wa-load`,{bubbles:!0,cancelable:!1,composed:!0})}},Lt=b`
  :host {
    --primary-color: currentColor;
    --primary-opacity: 1;
    --secondary-color: currentColor;
    --secondary-opacity: 0.4;
    --rotate-angle: 0deg;

    box-sizing: content-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    vertical-align: -0.125em;
  }

  /* #region Canvas — the box the icon is centered within (mirrors Font Awesome's icon canvas). Orthogonal to font-size. */

  /* Fixed width (default): 1.25em × 1em (20 × 16px) */
  :host(:not([canvas])),
  :host([canvas='fixed']) {
    width: 1.25em;
    height: 1em;
    min-width: 1.25em; /* <-- this is what Safari respects for intrinsic */
    min-height: 1em;
  }

  /* Auto: hug the icon's width. \`auto-width\` is the deprecated alias for canvas="auto". */
  :host([canvas='auto']),
  :host([auto-width]:not([canvas])) {
    width: auto;
    height: 1em;
  }

  /* Square: 1.25em × 1.25em (20 × 20px) */
  :host([canvas='square']) {
    width: 1.25em;
    height: 1.25em;
    min-width: 1.25em;
    min-height: 1.25em;
  }

  /* Roomy: 1.5em × 1.5em (24 × 24px) */
  :host([canvas='roomy']) {
    width: 1.5em;
    height: 1.5em;
    min-width: 1.5em;
    min-height: 1.5em;
  }

  /* #endregion */

  svg {
    /* NOTE: Avoid setting fill here. A stylesheet rule beats SVG presentation attributes, breaking stroke-based
       libraries like Lucide (fill="none" stroke="currentColor") and attribute-based mutators (issue #1733). The default
       library applies fill="currentColor" in its mutator instead. */
    height: 1em;
    overflow: visible;
    width: auto;

    /* Duotone colors with path-specific opacity fallback */
    path[data-duotone-primary] {
      color: var(--primary-color);
      opacity: var(--path-opacity, var(--primary-opacity));
    }

    path[data-duotone-secondary] {
      color: var(--secondary-color);
      opacity: var(--path-opacity, var(--secondary-opacity));
    }
  }

  /* Rotation */
  :host([rotate]) {
    transform: rotate(var(--rotate-angle, 0deg));
  }

  /* Flipping */
  :host([flip='x']) {
    transform: scaleX(-1);
  }
  :host([flip='y']) {
    transform: scaleY(-1);
  }
  :host([flip='both']) {
    transform: scale(-1, -1);
  }

  /* Rotation and Flipping combined */
  :host([rotate][flip='x']) {
    transform: rotate(var(--rotate-angle, 0deg)) scaleX(-1);
  }
  :host([rotate][flip='y']) {
    transform: rotate(var(--rotate-angle, 0deg)) scaleY(-1);
  }
  :host([rotate][flip='both']) {
    transform: rotate(var(--rotate-angle, 0deg)) scale(-1, -1);
  }

  /* #region Animations — ported from Font Awesome 7.3 (--fa-* props mapped to wa-icon's --* names) */

  :host([animation='beat']) {
    animation-name: beat;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 1s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, ease-in-out);
  }

  :host([animation='bounce']) {
    animation-name: bounce;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 1s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, cubic-bezier(0.28, 0.84, 0.42, 1));
  }

  :host([animation='fade']) {
    animation-name: fade;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 1s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, ease-in-out);
  }

  :host([animation='beat-fade']) {
    animation-name: beat-fade;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 1s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, ease-in-out);
  }

  :host([animation='flip']) {
    animation-name: flip;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 1.5s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, ease-in-out);
  }

  :host([animation='flip-360']) {
    animation-name: flip-360;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 1s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, ease-in-out);
  }

  :host([animation='shake']) {
    animation-name: shake;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 0.75s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, ease-in-out);
  }

  :host([animation='spin']) {
    animation-name: spin;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 2s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, linear);
  }

  :host([animation='spin-pulse']) {
    animation-name: spin;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 1s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, steps(8));
  }

  /* spin-reverse is FA's reverse modifier expressed as a standalone value; reverse any spin via --animation-direction: reverse */
  :host([animation='spin-reverse']) {
    animation-name: spin;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, reverse);
    animation-duration: var(--animation-duration, 2s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, linear);
  }

  :host([animation='spin-snap']) {
    animation-name: spin-snap;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 3s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, linear);
  }

  :host([animation='spin-snap-4']) {
    animation-name: spin-snap-4;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 2.4s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, linear);
  }

  :host([animation='spin-snap-8']) {
    animation-name: spin-snap-8;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 4s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, linear);
  }

  :host([animation='buzz']) {
    animation-name: buzz;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 0.6s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, linear);
  }

  :host([animation='wag']) {
    animation-name: wag;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 0.9s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, ease-out);
    transform-origin: bottom center;
  }

  :host([animation='float']) {
    animation-name: float;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 3s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, ease-in-out);
    will-change: transform;
  }

  :host([animation='swing']) {
    animation-name: swing;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 1.2s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, ease-out);
    transform-origin: top center;
  }

  :host([animation='jello']) {
    animation-name: jello;
    animation-delay: var(--animation-delay, 0s);
    animation-direction: var(--animation-direction, normal);
    animation-duration: var(--animation-duration, 0.9s);
    animation-iteration-count: var(--animation-iteration-count, infinite);
    animation-timing-function: var(--animation-timing, ease-out);
  }

  @media (prefers-reduced-motion: reduce) {
    :host([animation='beat']),
    :host([animation='bounce']),
    :host([animation='fade']),
    :host([animation='beat-fade']),
    :host([animation='flip']),
    :host([animation='flip-360']),
    :host([animation='shake']),
    :host([animation='spin']),
    :host([animation='spin-pulse']),
    :host([animation='spin-reverse']),
    :host([animation='spin-snap']),
    :host([animation='spin-snap-4']),
    :host([animation='spin-snap-8']),
    :host([animation='buzz']),
    :host([animation='wag']),
    :host([animation='float']),
    :host([animation='swing']),
    :host([animation='jello']) {
      animation: none !important;
      transition: none !important;
    }
  }

  /* #endregion */

  /* #region Keyframes — ported verbatim from Font Awesome 7.3 */

  @keyframes beat {
    0% {
      transform: scale(1);
    }
    25% {
      transform: scale(calc(1.25 * var(--beat-scale, 1.25)));
    }
    45% {
      transform: scale(calc(1.22 * var(--beat-scale, 1.22)));
    }
    65% {
      transform: scale(calc(1.25 * var(--beat-scale, 1.25)));
    }
    90% {
      transform: scale(1);
    }
  }

  @keyframes bounce {
    0% {
      transform: scale(1, 1) translateY(0);
      /* No fallback by design (ported from FA 7.3): the first segment uses the user's --animation-timing or the CSS
         initial ease, while the explicit cubic-beziers on later stops drive the bounce physics. */
      animation-timing-function: var(--animation-timing);
    }
    14% {
      transform: scale(var(--bounce-start-scale-x, 1.06), var(--bounce-start-scale-y, 0.94))
        translateY(var(--bounce-anticipation, 3px));
      animation-timing-function: cubic-bezier(0.33, 0, 0.66, 0.33);
    }
    32% {
      transform: scale(var(--bounce-jump-scale-x, 0.94), var(--bounce-jump-scale-y, 1.12))
        translateY(calc(-1 * var(--bounce-height, 0.5em)));
      animation-timing-function: cubic-bezier(0.33, 0.66, 0.66, 1);
    }
    52% {
      transform: scale(1, 1) translateY(calc(-1 * var(--bounce-height, 0.5em) * 1.1));
      animation-timing-function: cubic-bezier(0.5, 0, 1, 0.5);
    }
    70% {
      transform: scale(var(--bounce-land-scale-x, 1.06), var(--bounce-land-scale-y, 0.92)) translateY(0);
      animation-timing-function: cubic-bezier(0.33, 0.33, 0.66, 1);
    }
    85% {
      transform: scale(0.98, 1.04) translateY(calc(-2px * var(--bounce-rebound, 1)));
      animation-timing-function: cubic-bezier(0.33, 0, 0.66, 1);
    }
    100% {
      transform: scale(1, 1) translateY(0);
    }
  }

  @keyframes fade {
    0% {
      opacity: 1;
      transform: scale(1);
      animation-timing-function: cubic-bezier(0.2, 0, 0.4, 1);
    }
    40% {
      opacity: var(--fade-opacity, 0.4);
      transform: scale(0.98);
      animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
    }
    100% {
      opacity: 1;
      transform: scale(1);
    }
  }

  @keyframes beat-fade {
    0% {
      opacity: var(--beat-fade-opacity, 0.4);
      transform: scale(1);
      animation-timing-function: cubic-bezier(0.2, 0, 0.4, 1);
    }
    25% {
      opacity: calc(var(--beat-fade-opacity, 0.4) + 0.4);
      transform: scale(var(--beat-fade-scale, 1.28));
      animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
    }
    45% {
      opacity: 1;
      transform: scale(var(--beat-fade-scale, 1.25));
      animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
    }
    65% {
      opacity: calc(var(--beat-fade-opacity, 0.4) + 0.4);
      transform: scale(var(--beat-fade-scale, 1.28));
      animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
    }
    100% {
      opacity: var(--beat-fade-opacity, 0.4);
      transform: scale(1);
    }
  }

  @keyframes flip {
    0% {
      transform: perspective(2em) scale(1) rotate3d(var(--flip-x, 0), var(--flip-y, 1), var(--flip-z, 0), 0deg);
      animation-timing-function: cubic-bezier(0.2, 0, 0.4, 1);
    }
    8% {
      transform: perspective(2em) scale(var(--flip-anticipation-scale, 0.95))
        rotate3d(var(--flip-x, 0), var(--flip-y, 1), var(--flip-z, 0), 0deg);
      animation-timing-function: cubic-bezier(0.33, 0, 0.66, 0.33);
    }
    35% {
      transform: perspective(2em) scale(1)
        rotate3d(var(--flip-x, 0), var(--flip-y, 1), var(--flip-z, 0), calc(var(--flip-angle, -360deg) * 0.6));
      animation-timing-function: linear;
    }
    65% {
      transform: perspective(2em) scale(1)
        rotate3d(var(--flip-x, 0), var(--flip-y, 1), var(--flip-z, 0), calc(var(--flip-angle, -360deg) * 0.5));
      animation-timing-function: cubic-bezier(0.33, 0.66, 0.66, 1);
    }
    92% {
      transform: perspective(2em) scale(1)
        rotate3d(
          var(--flip-x, 0),
          var(--flip-y, 1),
          var(--flip-z, 0),
          calc(var(--flip-angle, -360deg) * var(--flip-overshoot, 1.04))
        );
      animation-timing-function: cubic-bezier(0.33, 0, 0.66, 1);
    }
    100% {
      transform: perspective(2em) scale(1)
        rotate3d(var(--flip-x, 0), var(--flip-y, 1), var(--flip-z, 0), var(--flip-angle, -360deg));
    }
  }

  @keyframes flip-360 {
    0% {
      transform: perspective(2em) scale(1) rotate3d(var(--flip-x, 0), var(--flip-y, 1), var(--flip-z, 0), 0deg);
      animation-timing-function: cubic-bezier(0.2, 0, 0.4, 1);
    }
    8% {
      transform: perspective(2em) scale(var(--flip-anticipation-scale, 0.95))
        rotate3d(var(--flip-x, 0), var(--flip-y, 1), var(--flip-z, 0), 0deg);
      animation-timing-function: cubic-bezier(0.33, 0, 0.66, 0.33);
    }
    50% {
      transform: perspective(2em) scale(1)
        rotate3d(var(--flip-x, 0), var(--flip-y, 1), var(--flip-z, 0), calc(var(--flip-angle, -360deg) * 0.6));
      animation-timing-function: cubic-bezier(0.33, 0.66, 0.66, 1);
    }
    80% {
      transform: perspective(2em) scale(1)
        rotate3d(
          var(--flip-x, 0),
          var(--flip-y, 1),
          var(--flip-z, 0),
          calc(var(--flip-angle, -360deg) * var(--flip-overshoot, 1.04))
        );
      animation-timing-function: cubic-bezier(0.33, 0, 0.66, 1);
    }
    100% {
      transform: perspective(2em) scale(1)
        rotate3d(var(--flip-x, 0), var(--flip-y, 1), var(--flip-z, 0), var(--flip-angle, -360deg));
    }
  }

  @keyframes shake {
    0% {
      transform: rotate(0deg);
      animation-timing-function: cubic-bezier(0.2, 0, 0.8, 1);
    }
    8% {
      transform: rotate(35deg) translateX(1px);
      animation-timing-function: cubic-bezier(0.3, 0, 0.7, 1);
    }
    20% {
      transform: rotate(-22deg) translateX(-1px);
      animation-timing-function: cubic-bezier(0.3, 0, 0.7, 1);
    }
    35% {
      transform: rotate(15deg) translateX(1px);
      animation-timing-function: cubic-bezier(0.3, 0, 0.7, 1);
    }
    50% {
      transform: rotate(-9deg);
      animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
    }
    65% {
      transform: rotate(5deg);
      animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
    }
    78% {
      transform: rotate(-3deg);
      animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
    }
    90% {
      transform: rotate(1deg);
      animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
    }
    100% {
      transform: rotate(0deg);
    }
  }

  @keyframes spin {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }

  @keyframes spin-snap {
    0% {
      transform: rotate(0deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    12% {
      transform: rotate(60deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    16.67% {
      transform: rotate(60deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    28.67% {
      transform: rotate(120deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    33.33% {
      transform: rotate(120deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    45.33% {
      transform: rotate(180deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    50% {
      transform: rotate(180deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    62% {
      transform: rotate(240deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    66.67% {
      transform: rotate(240deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    78.67% {
      transform: rotate(300deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    83.33% {
      transform: rotate(300deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    95.33% {
      transform: rotate(360deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    100% {
      transform: rotate(360deg);
    }
  }

  @keyframes spin-snap-4 {
    0% {
      transform: rotate(0deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    15% {
      transform: rotate(90deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    25% {
      transform: rotate(90deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    40% {
      transform: rotate(180deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    50% {
      transform: rotate(180deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    65% {
      transform: rotate(270deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    75% {
      transform: rotate(270deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    90% {
      transform: rotate(360deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    100% {
      transform: rotate(360deg);
    }
  }

  @keyframes spin-snap-8 {
    0% {
      transform: rotate(0deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    9% {
      transform: rotate(45deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    12.5% {
      transform: rotate(45deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    21.5% {
      transform: rotate(90deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    25% {
      transform: rotate(90deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    34% {
      transform: rotate(135deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    37.5% {
      transform: rotate(135deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    46.5% {
      transform: rotate(180deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    50% {
      transform: rotate(180deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    59% {
      transform: rotate(225deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    62.5% {
      transform: rotate(225deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    71.5% {
      transform: rotate(270deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    75% {
      transform: rotate(270deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    84% {
      transform: rotate(315deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    87.5% {
      transform: rotate(315deg);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
    96.5% {
      transform: rotate(360deg);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    100% {
      transform: rotate(360deg);
    }
  }

  @keyframes buzz {
    0% {
      transform: translateX(0) rotate(0deg);
      animation-timing-function: cubic-bezier(0.1, 0, 0.9, 1);
    }
    5% {
      transform: translateX(var(--buzz-distance, 4px)) rotate(0.5deg);
    }
    10% {
      transform: translateX(calc(-1 * var(--buzz-distance, 4px))) rotate(-0.5deg);
    }
    15% {
      transform: translateX(var(--buzz-distance, 4px)) rotate(0.3deg);
    }
    20% {
      transform: translateX(calc(-1 * var(--buzz-distance, 4px))) rotate(-0.3deg);
    }
    25% {
      transform: translateX(calc(var(--buzz-distance, 4px) * 0.7)) rotate(0.2deg);
    }
    30% {
      transform: translateX(calc(-1 * var(--buzz-distance, 4px) * 0.7)) rotate(-0.2deg);
    }
    35% {
      transform: translateX(calc(var(--buzz-distance, 4px) * 0.4)) rotate(0.1deg);
    }
    40% {
      transform: translateX(0) rotate(0deg);
    }
    100% {
      transform: translateX(0) rotate(0deg);
    }
  }

  @keyframes wag {
    0% {
      transform: rotate(0deg);
      animation-timing-function: cubic-bezier(0.2, 0, 0.6, 1);
    }
    12% {
      transform: rotate(var(--wag-angle, 12deg));
      animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
    }
    24% {
      transform: rotate(2deg);
      animation-timing-function: cubic-bezier(0.2, 0, 0.6, 1);
    }
    36% {
      transform: rotate(calc(var(--wag-angle, 12deg) * 0.85));
      animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
    }
    48% {
      transform: rotate(1deg);
      animation-timing-function: cubic-bezier(0.2, 0, 0.6, 1);
    }
    58% {
      transform: rotate(calc(var(--wag-angle, 12deg) * 0.6));
      animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
    }
    68% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(0deg);
    }
  }

  @keyframes float {
    0% {
      transform: translateY(0) translateX(0) rotate(0deg)
        scale(var(--float-squash-x, 1.02), var(--float-squash-y, 0.98));
      animation-timing-function: cubic-bezier(0.33, 0, 0.66, 0.33);
    }
    15% {
      transform: translateY(calc(-0.4 * var(--float-height, 6px))) translateX(var(--float-drift, 1px))
        rotate(var(--float-tilt, 1deg)) scale(1, 1);
      animation-timing-function: cubic-bezier(0.33, 0.66, 0.66, 1);
    }
    35% {
      transform: translateY(calc(-1 * var(--float-height, 6px))) translateX(0) rotate(0deg)
        scale(var(--float-stretch-x, 0.98), var(--float-stretch-y, 1.03));
      animation-timing-function: cubic-bezier(0.5, 0, 0.5, 0);
    }
    50% {
      transform: translateY(calc(-0.92 * var(--float-height, 6px))) translateX(calc(-0.5 * var(--float-drift, 1px)))
        rotate(calc(-0.5 * var(--float-tilt, 1deg))) scale(0.995, 1.01);
      animation-timing-function: cubic-bezier(0.33, 0, 0.66, 0.33);
    }
    70% {
      transform: translateY(calc(-0.3 * var(--float-height, 6px))) translateX(calc(-1 * var(--float-drift, 1px)))
        rotate(calc(-1 * var(--float-tilt, 1deg))) scale(1, 1);
      animation-timing-function: cubic-bezier(0.33, 0.66, 0.66, 1);
    }
    90% {
      transform: translateY(calc(0.05 * var(--float-height, 6px))) translateX(0) rotate(0deg)
        scale(var(--float-squash-x, 1.02), var(--float-squash-y, 0.98));
      animation-timing-function: cubic-bezier(0.33, 0, 0.66, 1);
    }
    100% {
      transform: translateY(0) translateX(0) rotate(0deg)
        scale(var(--float-squash-x, 1.02), var(--float-squash-y, 0.98));
    }
  }

  @keyframes swing {
    0% {
      transform: rotate(0deg);
      animation-timing-function: cubic-bezier(0.2, 0, 0.8, 1);
    }
    8% {
      transform: rotate(var(--swing-angle, 22deg));
      animation-timing-function: cubic-bezier(0.3, 0, 0.7, 1);
    }
    18% {
      transform: rotate(calc(-1 * var(--swing-angle, 22deg) * 0.85));
      animation-timing-function: cubic-bezier(0.3, 0, 0.7, 1);
    }
    28% {
      transform: rotate(calc(var(--swing-angle, 22deg) * 0.65));
      animation-timing-function: cubic-bezier(0.35, 0, 0.65, 1);
    }
    38% {
      transform: rotate(calc(-1 * var(--swing-angle, 22deg) * 0.45));
      animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
    }
    48% {
      transform: rotate(calc(var(--swing-angle, 22deg) * 0.25));
      animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
    }
    56% {
      transform: rotate(calc(-1 * var(--swing-angle, 22deg) * 0.1));
      animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
    }
    64% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(0deg);
    }
  }

  @keyframes jello {
    0% {
      transform: scale(1, 1);
      animation-timing-function: cubic-bezier(0.2, 0, 0.8, 1);
    }
    12% {
      transform: scale(var(--jello-scale-x, 1.15), calc(2 - var(--jello-scale-x, 1.15)));
      animation-timing-function: cubic-bezier(0.3, 0, 0.7, 1);
    }
    24% {
      transform: scale(calc(2 - var(--jello-scale-y, 1.12)), var(--jello-scale-y, 1.12));
      animation-timing-function: cubic-bezier(0.3, 0, 0.7, 1);
    }
    36% {
      transform: scale(
        calc(1 + (var(--jello-scale-x, 1.15) - 1) * 0.5),
        calc(2 - (1 + (var(--jello-scale-x, 1.15) - 1) * 0.5))
      );
      animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
    }
    48% {
      transform: scale(
        calc(2 - (1 + (var(--jello-scale-y, 1.12) - 1) * 0.3)),
        calc(1 + (var(--jello-scale-y, 1.12) - 1) * 0.3)
      );
      animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
    }
    58% {
      transform: scale(1.02, 0.98);
      animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
    }
    68% {
      transform: scale(1, 1);
    }
    100% {
      transform: scale(1, 1);
    }
  }

  /* #endregion */
`,Rt=``,zt=``,Bt=``;function Vt(e){Rt=e}function Ht(e=``){if(!Rt){let e=document.querySelector(`[data-webawesome]`);if(e?.hasAttribute(`data-webawesome`)){let t=new URL(e.getAttribute(`data-webawesome`)??``,window.location.href).pathname;Vt(t)}else{let e=[...document.getElementsByTagName(`script`)].find(e=>e.src.endsWith(`webawesome.js`)||e.src.endsWith(`webawesome.loader.js`)||e.src.endsWith(`webawesome.ssr-loader.js`));e&&Vt(String(e.getAttribute(`src`)).split(`/`).slice(0,-1).join(`/`))}}return Rt.replace(/\/$/,``)+(e?`/${e.replace(/^\//,``)}`:``)}function Ut(){return zt.replace(/\/$/,``)}function Wt(e){Bt=e}function Gt(){if(!Bt){let e=document.querySelector(`[data-fa-kit-code]`);e&&Wt(e.getAttribute(`data-fa-kit-code`)||``)}return Bt}var Kt=`7.3.0`;function qt(e,t,n){let r=`solid`;return t===`chisel`&&(r=`chisel-regular`),t===`etch`&&(r=`etch-solid`),t===`graphite`&&(r=`graphite-thin`),t===`jelly`&&(r=`jelly-regular`,n===`duo-regular`&&(r=`jelly-duo-regular`),n===`fill-regular`&&(r=`jelly-fill-regular`)),t===`jelly-duo`&&(r=`jelly-duo-regular`),t===`jelly-fill`&&(r=`jelly-fill-regular`),t===`notdog`&&(n===`solid`&&(r=`notdog-solid`),n===`duo-solid`&&(r=`notdog-duo-solid`)),t===`notdog-duo`&&(r=`notdog-duo-solid`),t===`slab`&&((n===`solid`||n===`regular`)&&(r=`slab-regular`),n===`press-regular`&&(r=`slab-press-regular`)),t===`slab-press`&&(r=`slab-press-regular`),t===`slab-duo`&&(r=`slab-duo-regular`),t===`slab-press-duo`&&(r=`slab-press-duo-regular`),t===`thumbprint`&&(r=`thumbprint-light`),t===`utility`&&(r=`utility-semibold`),t===`utility-duo`&&(r=`utility-duo-semibold`),t===`utility-fill`&&(r=`utility-fill-semibold`),t===`whiteboard`&&(r=`whiteboard-semibold`),t===`mosaic`&&(r=`mosaic-solid`),t===`pixel`&&(r=`pixel-regular`),t===`vellum`&&(r=`vellum-solid`),t===`classic`&&(n===`thin`&&(r=`thin`),n===`light`&&(r=`light`),n===`regular`&&(r=`regular`),n===`solid`&&(r=`solid`)),t===`duotone`&&(n===`thin`&&(r=`duotone-thin`),n===`light`&&(r=`duotone-light`),n===`regular`&&(r=`duotone-regular`),n===`solid`&&(r=`duotone`)),t===`sharp`&&(n===`thin`&&(r=`sharp-thin`),n===`light`&&(r=`sharp-light`),n===`regular`&&(r=`sharp-regular`),n===`solid`&&(r=`sharp-solid`)),t===`sharp-duotone`&&(n===`thin`&&(r=`sharp-duotone-thin`),n===`light`&&(r=`sharp-duotone-light`),n===`regular`&&(r=`sharp-duotone-regular`),n===`solid`&&(r=`sharp-duotone-solid`)),t===`brands`&&(r=`brands`),r}function Jt(e,t,n){let r=qt(e,t,n),i=Ut();if(i)return`${i}/${r}/${e}.svg`;let a=Gt();return a.length>0?`https://ka-p.fontawesome.com/releases/v${Kt}/svgs/${r}/${e}.svg?token=${encodeURIComponent(a)}`:`https://ka-f.fontawesome.com/releases/v${Kt}/svgs/${r}/${e}.svg`}var Yt={name:`default`,resolver:(e,t=`classic`,n=`solid`)=>Jt(e,t,n),mutator:(e,t)=>{if(e.hasAttribute(`fill`)||e.setAttribute(`fill`,`currentColor`),t?.family&&!e.hasAttribute(`data-duotone-initialized`)){let{family:n,variant:r}=t;if(n===`duotone`||n===`sharp-duotone`||n===`notdog-duo`||n===`notdog`&&r===`duo-solid`||n===`jelly-duo`||n===`jelly`&&r===`duo-regular`||n===`utility-duo`||n===`slab-duo`||n===`slab-press-duo`||n===`thumbprint`){let n=[...e.querySelectorAll(`path`)],r=n.find(e=>!e.hasAttribute(`opacity`)),i=n.find(e=>e.hasAttribute(`opacity`));if(!r||!i)return;if(r.setAttribute(`data-duotone-primary`,``),i.setAttribute(`data-duotone-secondary`,``),t.swapOpacity&&r&&i){let e=i.getAttribute(`opacity`)||`0.4`;r.style.setProperty(`--path-opacity`,e),i.style.setProperty(`--path-opacity`,`1`)}e.setAttribute(`data-duotone-initialized`,``)}}}};function Xt(e){return`data:image/svg+xml,${encodeURIComponent(e)}`}var Zt={solid:{"arrow-down":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M169.4 502.6c12.5 12.5 32.8 12.5 45.3 0l160-160c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L224 402.7 224 32c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 370.7-105.4-105.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l160 160z"/></svg>`,"arrow-up":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M214.6 9.4c-12.5-12.5-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L160 109.3 160 480c0 17.7 14.3 32 32 32s32-14.3 32-32l0-370.7 105.4 105.4c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-160-160z"/></svg>`,backward:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M236.3 107.1C247.9 96 265 92.9 279.7 99.2C294.4 105.5 304 120 304 136L304 272.3L476.3 107.2C487.9 96 505 92.9 519.7 99.2C534.4 105.5 544 120 544 136L544 504C544 520 534.4 534.5 519.7 540.8C505 547.1 487.9 544 476.3 532.9L304 367.7L304 504C304 520 294.4 534.5 279.7 540.8C265 547.1 247.9 544 236.3 532.9L44.3 348.9C36.5 341.3 32 330.9 32 320C32 309.1 36.5 298.7 44.3 291.1L236.3 107.1z"/></svg>`,"backward-step":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M491 100.8C478.1 93.8 462.3 94.5 450 102.6L192 272.1L192 128C192 110.3 177.7 96 160 96C142.3 96 128 110.3 128 128L128 512C128 529.7 142.3 544 160 544C177.7 544 192 529.7 192 512L192 367.9L450 537.5C462.3 545.6 478 546.3 491 539.3C504 532.3 512 518.8 512 504.1L512 136.1C512 121.4 503.9 107.9 491 100.9z"/></svg>`,"angles-left":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M77.3 256 214.7 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L77.3 256zm192 0L406.7 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L269.3 256z"/></svg>`,"angles-right":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M434.7 256 297.3 118.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l160 160c12.5 12.5 12.5 32.8 0 45.3l-160 160c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L434.7 256zm-192 0L105.3 118.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l160 160c12.5 12.5 12.5 32.8 0 45.3l-160 160c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L242.7 256z"/></svg>`,check:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M434.8 70.1c14.3 10.4 17.5 30.4 7.1 44.7l-256 352c-5.5 7.6-14 12.3-23.4 13.1s-18.5-2.7-25.1-9.3l-128-128c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l101.5 101.5 234-321.7c10.4-14.3 30.4-17.5 44.7-7.1z"/></svg>`,"chevron-down":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M201.4 406.6c12.5 12.5 32.8 12.5 45.3 0l192-192c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L224 338.7 54.6 169.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l192 192z"/></svg>`,"chevron-left":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M9.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l192 192c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L77.3 256 246.6 86.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-192 192z"/></svg>`,"chevron-right":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M311.1 233.4c12.5 12.5 12.5 32.8 0 45.3l-192 192c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L243.2 256 73.9 86.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l192 192z"/></svg>`,circle:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0z"/></svg>`,"closed-captioning":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M64 192C64 156.7 92.7 128 128 128L512 128C547.3 128 576 156.7 576 192L576 448C576 483.3 547.3 512 512 512L128 512C92.7 512 64 483.3 64 448L64 192zM216 272L248 272C252.4 272 256 275.6 256 280C256 293.3 266.7 304 280 304C293.3 304 304 293.3 304 280C304 249.1 278.9 224 248 224L216 224C185.1 224 160 249.1 160 280L160 360C160 390.9 185.1 416 216 416L248 416C278.9 416 304 390.9 304 360C304 346.7 293.3 336 280 336C266.7 336 256 346.7 256 360C256 364.4 252.4 368 248 368L216 368C211.6 368 208 364.4 208 360L208 280C208 275.6 211.6 272 216 272zM384 280C384 275.6 387.6 272 392 272L424 272C428.4 272 432 275.6 432 280C432 293.3 442.7 304 456 304C469.3 304 480 293.3 480 280C480 249.1 454.9 224 424 224L392 224C361.1 224 336 249.1 336 280L336 360C336 390.9 361.1 416 392 416L424 416C454.9 416 480 390.9 480 360C480 346.7 469.3 336 456 336C442.7 336 432 346.7 432 360C432 364.4 428.4 368 424 368L392 368C387.6 368 384 364.4 384 360L384 280z"/></svg>`,"closed-captioning-slash":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M39 39.1C48.4 29.7 63.6 29.7 72.9 39.1L161.8 128L512 128C547.3 128 576 156.7 576 192L576 448C576 473.5 561.1 495.4 539.6 505.8L601 567.1C610.4 576.5 610.4 591.7 601 601C591.6 610.3 576.4 610.4 567.1 601L39 73.1C29.7 63.7 29.7 48.5 39 39.1zM384 350.1L384 279.9C384 275.5 387.6 271.9 392 271.9L424 271.9C428.4 271.9 432 275.5 432 279.9C432 293.2 442.7 303.9 456 303.9C469.3 303.9 480 293.2 480 279.9C480 249 454.9 223.9 424 223.9L392 223.9C361.1 223.9 336 249 336 279.9L336 302.1L384 350.1zM445.5 411.6C465.7 403.2 480 383.2 480 359.9C480 346.6 469.3 335.9 456 335.9C442.7 335.9 432 346.6 432 359.9C432 364.3 428.4 367.9 424 367.9L401.8 367.9L445.5 411.6zM162.3 264.1C160.8 269.1 160 274.5 160 280L160 360C160 390.9 185.1 416 216 416L248 416C266.1 416 282.1 407.5 292.4 394.2L410.2 512L128 512C92.7 512 64 483.3 64 448L64 192C64 184.2 65.4 176.7 68 169.8L162.3 264.1zM256.1 357.9C256 358.6 256 359.3 256 360C256 364.4 252.4 368 248 368L216 368C211.6 368 208 364.4 208 360L208 309.8L256.1 357.9z"/></svg>`,compress:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M160 64c0-17.7-14.3-32-32-32S96 46.3 96 64l0 64-64 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l96 0c17.7 0 32-14.3 32-32l0-96zM32 320c-17.7 0-32 14.3-32 32s14.3 32 32 32l64 0 0 64c0 17.7 14.3 32 32 32s32-14.3 32-32l0-96c0-17.7-14.3-32-32-32l-96 0zM352 64c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 96c0 17.7 14.3 32 32 32l96 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-64 0 0-64zM320 320c-17.7 0-32 14.3-32 32l0 96c0 17.7 14.3 32 32 32s32-14.3 32-32l0-64 64 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-96 0z"/></svg>`,ellipsis:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.3.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M96 320C96 289.1 121.1 264 152 264C182.9 264 208 289.1 208 320C208 350.9 182.9 376 152 376C121.1 376 96 350.9 96 320zM264 320C264 289.1 289.1 264 320 264C350.9 264 376 289.1 376 320C376 350.9 350.9 376 320 376C289.1 376 264 350.9 264 320zM488 264C518.9 264 544 289.1 544 320C544 350.9 518.9 376 488 376C457.1 376 432 350.9 432 320C432 289.1 457.1 264 488 264z"/></svg>`,"ellipsis-vertical":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M320 208C289.1 208 264 182.9 264 152C264 121.1 289.1 96 320 96C350.9 96 376 121.1 376 152C376 182.9 350.9 208 320 208zM320 432C350.9 432 376 457.1 376 488C376 518.9 350.9 544 320 544C289.1 544 264 518.9 264 488C264 457.1 289.1 432 320 432zM376 320C376 350.9 350.9 376 320 376C289.1 376 264 350.9 264 320C264 289.1 289.1 264 320 264C350.9 264 376 289.1 376 320z"/></svg>`,expand:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 96C110.3 96 96 110.3 96 128L96 224C96 241.7 110.3 256 128 256C145.7 256 160 241.7 160 224L160 160L224 160C241.7 160 256 145.7 256 128C256 110.3 241.7 96 224 96L128 96zM160 416C160 398.3 145.7 384 128 384C110.3 384 96 398.3 96 416L96 512C96 529.7 110.3 544 128 544L224 544C241.7 544 256 529.7 256 512C256 494.3 241.7 480 224 480L160 480L160 416zM416 96C398.3 96 384 110.3 384 128C384 145.7 398.3 160 416 160L480 160L480 224C480 241.7 494.3 256 512 256C529.7 256 544 241.7 544 224L544 128C544 110.3 529.7 96 512 96L416 96zM544 416C544 398.3 529.7 384 512 384C494.3 384 480 398.3 480 416L480 480L416 480C398.3 480 384 494.3 384 512C384 529.7 398.3 544 416 544L512 544C529.7 544 544 529.7 544 512L544 416z"/></svg>`,eyedropper:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M341.6 29.2l-101.6 101.6-9.4-9.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-9.4-9.4 101.6-101.6c39-39 39-102.2 0-141.1s-102.2-39-141.1 0zM55.4 323.3c-15 15-23.4 35.4-23.4 56.6l0 42.4-26.6 39.9c-8.5 12.7-6.8 29.6 4 40.4s27.7 12.5 40.4 4l39.9-26.6 42.4 0c21.2 0 41.6-8.4 56.6-23.4l109.4-109.4-45.3-45.3-109.4 109.4c-3 3-7.1 4.7-11.3 4.7l-36.1 0 0-36.1c0-4.2 1.7-8.3 4.7-11.3l109.4-109.4-45.3-45.3-109.4 109.4z"/></svg>`,filter:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M32 64C19.1 64 7.4 71.8 2.4 83.8S.2 109.5 9.4 118.6L192 301.3 192 416c0 8.5 3.4 16.6 9.4 22.6l64 64c9.2 9.2 22.9 11.9 34.9 6.9S320 492.9 320 480l0-178.7 182.6-182.6c9.2-9.2 11.9-22.9 6.9-34.9S492.9 64 480 64L32 64z"/></svg>`,forward:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M403.7 107.1C392.1 96 375 92.9 360.3 99.2C345.6 105.5 336 120 336 136L336 272.3L163.7 107.2C152.1 96 135 92.9 120.3 99.2C105.6 105.5 96 120 96 136L96 504C96 520 105.6 534.5 120.3 540.8C135 547.1 152.1 544 163.7 532.9L336 367.7L336 504C336 520 345.6 534.5 360.3 540.8C375 547.1 392.1 544 403.7 532.9L595.7 348.9C603.6 341.4 608 330.9 608 320C608 309.1 603.5 298.7 595.7 291.1L403.7 107.1z"/></svg>`,file:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M192 64C156.7 64 128 92.7 128 128L128 512C128 547.3 156.7 576 192 576L448 576C483.3 576 512 547.3 512 512L512 234.5C512 217.5 505.3 201.2 493.3 189.2L386.7 82.7C374.7 70.7 358.5 64 341.5 64L192 64zM453.5 240L360 240C346.7 240 336 229.3 336 216L336 122.5L453.5 240z"/></svg>`,"file-audio":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM389.8 307.7C380.7 301.4 368.3 303.6 362 312.7C355.7 321.8 357.9 334.2 367 340.5C390.9 357.2 406.4 384.8 406.4 416C406.4 447.2 390.8 474.9 367 491.5C357.9 497.8 355.7 510.3 362 519.3C368.3 528.3 380.8 530.6 389.8 524.3C423.9 500.5 446.4 460.8 446.4 416C446.4 371.2 424 331.5 389.8 307.7zM208 376C199.2 376 192 383.2 192 392L192 440C192 448.8 199.2 456 208 456L232 456L259.2 490C262.2 493.8 266.8 496 271.7 496L272 496C280.8 496 288 488.8 288 480L288 352C288 343.2 280.8 336 272 336L271.7 336C266.8 336 262.2 338.2 259.2 342L232 376L208 376zM336 448.2C336 458.9 346.5 466.4 354.9 459.8C367.8 449.5 376 433.7 376 416C376 398.3 367.8 382.5 354.9 372.2C346.5 365.5 336 373.1 336 383.8L336 448.3z"/></svg>`,"file-code":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM282.2 359.6C290.8 349.5 289.7 334.4 279.6 325.8C269.5 317.2 254.4 318.3 245.8 328.4L197.8 384.4C190.1 393.4 190.1 406.6 197.8 415.6L245.8 471.6C254.4 481.7 269.6 482.8 279.6 474.2C289.6 465.6 290.8 450.4 282.2 440.4L247.6 400L282.2 359.6zM394.2 328.4C385.6 318.3 370.4 317.2 360.4 325.8C350.4 334.4 349.2 349.6 357.8 359.6L392.4 400L357.8 440.4C349.2 450.5 350.3 465.6 360.4 474.2C370.5 482.8 385.6 481.7 394.2 471.6L442.2 415.6C449.9 406.6 449.9 393.4 442.2 384.4L394.2 328.4z"/></svg>`,"file-excel":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM292 330.7C284.6 319.7 269.7 316.7 258.7 324C247.7 331.3 244.7 346.3 252 357.3L291.2 416L252 474.7C244.6 485.7 247.6 500.6 258.7 508C269.8 515.4 284.6 512.4 292 501.3L320 459.3L348 501.3C355.4 512.3 370.3 515.3 381.3 508C392.3 500.7 395.3 485.7 388 474.7L348.8 416L388 357.3C395.4 346.3 392.4 331.4 381.3 324C370.2 316.6 355.4 319.6 348 330.7L320 372.7L292 330.7z"/></svg>`,"file-image":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM256 320C256 302.3 241.7 288 224 288C206.3 288 192 302.3 192 320C192 337.7 206.3 352 224 352C241.7 352 256 337.7 256 320zM220.6 512L419.4 512C435.2 512 448 499.2 448 483.4C448 476.1 445.2 469 440.1 463.7L343.3 361.9C337.3 355.6 328.9 352 320.1 352L319.8 352C311 352 302.7 355.6 296.6 361.9L199.9 463.7C194.8 469 192 476.1 192 483.4C192 499.2 204.8 512 220.6 512z"/></svg>`,"file-pdf":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 64C92.7 64 64 92.7 64 128L64 512C64 547.3 92.7 576 128 576L208 576L208 464C208 428.7 236.7 400 272 400L448 400L448 234.5C448 217.5 441.3 201.2 429.3 189.2L322.7 82.7C310.7 70.7 294.5 64 277.5 64L128 64zM389.5 240L296 240C282.7 240 272 229.3 272 216L272 122.5L389.5 240zM272 444C261 444 252 453 252 464L252 592C252 603 261 612 272 612C283 612 292 603 292 592L292 564L304 564C337.1 564 364 537.1 364 504C364 470.9 337.1 444 304 444L272 444zM304 524L292 524L292 484L304 484C315 484 324 493 324 504C324 515 315 524 304 524zM400 444C389 444 380 453 380 464L380 592C380 603 389 612 400 612L432 612C460.7 612 484 588.7 484 560L484 496C484 467.3 460.7 444 432 444L400 444zM420 572L420 484L432 484C438.6 484 444 489.4 444 496L444 560C444 566.6 438.6 572 432 572L420 572zM508 464L508 592C508 603 517 612 528 612C539 612 548 603 548 592L548 548L576 548C587 548 596 539 596 528C596 517 587 508 576 508L548 508L548 484L576 484C587 484 596 475 596 464C596 453 587 444 576 444L528 444C517 444 508 453 508 464z"/></svg>`,"file-powerpoint":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM280 320C266.7 320 256 330.7 256 344L256 488C256 501.3 266.7 512 280 512C293.3 512 304 501.3 304 488L304 464L328 464C367.8 464 400 431.8 400 392C400 352.2 367.8 320 328 320L280 320zM328 416L304 416L304 368L328 368C341.3 368 352 378.7 352 392C352 405.3 341.3 416 328 416z"/></svg>`,"file-video":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM208 368L208 464C208 481.7 222.3 496 240 496L336 496C353.7 496 368 481.7 368 464L368 440L403 475C406.2 478.2 410.5 480 415 480C424.4 480 432 472.4 432 463L432 368.9C432 359.5 424.4 351.9 415 351.9C410.5 351.9 406.2 353.7 403 356.9L368 391.9L368 367.9C368 350.2 353.7 335.9 336 335.9L240 335.9C222.3 335.9 208 350.2 208 367.9z"/></svg>`,"file-word":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM263.4 338.8C260.5 325.9 247.7 317.7 234.8 320.6C221.9 323.5 213.7 336.3 216.6 349.2L248.6 493.2C250.9 503.7 260 511.4 270.8 512C281.6 512.6 291.4 505.9 294.8 495.6L320 419.9L345.2 495.6C348.6 505.8 358.4 512.5 369.2 512C380 511.5 389.1 503.8 391.4 493.2L423.4 349.2C426.3 336.3 418.1 323.4 405.2 320.6C392.3 317.8 379.4 325.9 376.6 338.8L363.4 398.2L342.8 336.4C339.5 326.6 330.4 320 320 320C309.6 320 300.5 326.6 297.2 336.4L276.6 398.2L263.4 338.8z"/></svg>`,"file-zipper":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM192 136C192 149.3 202.7 160 216 160L264 160C277.3 160 288 149.3 288 136C288 122.7 277.3 112 264 112L216 112C202.7 112 192 122.7 192 136zM192 232C192 245.3 202.7 256 216 256L264 256C277.3 256 288 245.3 288 232C288 218.7 277.3 208 264 208L216 208C202.7 208 192 218.7 192 232zM256 304L224 304C206.3 304 192 318.3 192 336L192 384C192 410.5 213.5 432 240 432C266.5 432 288 410.5 288 384L288 336C288 318.3 273.7 304 256 304zM240 368C248.8 368 256 375.2 256 384C256 392.8 248.8 400 240 400C231.2 400 224 392.8 224 384C224 375.2 231.2 368 240 368z"/></svg>`,"forward-step":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M21 36.8c12.9-7 28.7-6.3 41 1.8L320 208.1 320 64c0-17.7 14.3-32 32-32s32 14.3 32 32l0 384c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-144.1-258 169.6c-12.3 8.1-28 8.8-41 1.8S0 454.7 0 440L0 72C0 57.3 8.1 43.8 21 36.8z"/></svg>`,gauge:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0zm320 96c0-26.9-16.5-49.9-40-59.3L280 120c0-13.3-10.7-24-24-24s-24 10.7-24 24l0 172.7c-23.5 9.5-40 32.5-40 59.3 0 35.3 28.7 64 64 64s64-28.7 64-64zM144 176a32 32 0 1 0 0-64 32 32 0 1 0 0 64zm-16 80a32 32 0 1 0 -64 0 32 32 0 1 0 64 0zm288 32a32 32 0 1 0 0-64 32 32 0 1 0 0 64zM400 144a32 32 0 1 0 -64 0 32 32 0 1 0 64 0z"/></svg>`,gear:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M259.1 73.5C262.1 58.7 275.2 48 290.4 48L350.2 48C365.4 48 378.5 58.7 381.5 73.5L396 143.5C410.1 149.5 423.3 157.2 435.3 166.3L503.1 143.8C517.5 139 533.3 145 540.9 158.2L570.8 210C578.4 223.2 575.7 239.8 564.3 249.9L511 297.3C511.9 304.7 512.3 312.3 512.3 320C512.3 327.7 511.8 335.3 511 342.7L564.4 390.2C575.8 400.3 578.4 417 570.9 430.1L541 481.9C533.4 495 517.6 501.1 503.2 496.3L435.4 473.8C423.3 482.9 410.1 490.5 396.1 496.6L381.7 566.5C378.6 581.4 365.5 592 350.4 592L290.6 592C275.4 592 262.3 581.3 259.3 566.5L244.9 496.6C230.8 490.6 217.7 482.9 205.6 473.8L137.5 496.3C123.1 501.1 107.3 495.1 99.7 481.9L69.8 430.1C62.2 416.9 64.9 400.3 76.3 390.2L129.7 342.7C128.8 335.3 128.4 327.7 128.4 320C128.4 312.3 128.9 304.7 129.7 297.3L76.3 249.8C64.9 239.7 62.3 223 69.8 209.9L99.7 158.1C107.3 144.9 123.1 138.9 137.5 143.7L205.3 166.2C217.4 157.1 230.6 149.5 244.6 143.4L259.1 73.5zM320.3 400C364.5 399.8 400.2 363.9 400 319.7C399.8 275.5 363.9 239.8 319.7 240C275.5 240.2 239.8 276.1 240 320.3C240.2 364.5 276.1 400.2 320.3 400z"/></svg>`,"grip-vertical":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M128 40c0-22.1-17.9-40-40-40L40 0C17.9 0 0 17.9 0 40L0 88c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zm0 192c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zM0 424l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40zM320 40c0-22.1-17.9-40-40-40L232 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zM192 232l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40zM320 424c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48z"/></svg>`,indeterminate:`<svg part="indeterminate-icon" class="icon" viewBox="0 0 16 16"><g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd" stroke-linecap="round"><g stroke="currentColor" stroke-width="2"><g transform="translate(2.285714 6.857143)"><path d="M10.2857143,1.14285714 L1.14285714,1.14285714"/></g></g></g></svg>`,"magnifying-glass":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376C296.3 401.1 253.9 416 208 416 93.1 416 0 322.9 0 208S93.1 0 208 0 416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z"/></svg>`,minus:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M0 256c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 288c-17.7 0-32-14.3-32-32z"/></svg>`,pause:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M48 32C21.5 32 0 53.5 0 80L0 432c0 26.5 21.5 48 48 48l64 0c26.5 0 48-21.5 48-48l0-352c0-26.5-21.5-48-48-48L48 32zm224 0c-26.5 0-48 21.5-48 48l0 352c0 26.5 21.5 48 48 48l64 0c26.5 0 48-21.5 48-48l0-352c0-26.5-21.5-48-48-48l-64 0z"/></svg>`,"picture-in-picture":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M448 32c35.3 0 64 28.7 64 64l0 112-64 0 0-112-384 0 0 320 144 0 0 64-144 0-6.5-.3c-30.1-3.1-54.1-27-57.1-57.1L0 416 0 96C0 62.9 25.2 35.6 57.5 32.3L64 32 448 32zm16 224c26.5 0 48 21.5 48 48l0 128c0 26.5-21.5 48-48 48l-160 0c-26.5 0-48-21.5-48-48l0-128c0-26.5 21.5-48 48-48l160 0z"/></svg>`,play:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M91.2 36.9c-12.4-6.8-27.4-6.5-39.6 .7S32 57.9 32 72l0 368c0 14.1 7.5 27.2 19.6 34.4s27.2 7.5 39.6 .7l336-184c12.8-7 20.8-20.5 20.8-35.1s-8-28.1-20.8-35.1l-336-184z"/></svg>`,"play-circle":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0zM188.3 147.1c-7.6 4.2-12.3 12.3-12.3 20.9l0 176c0 8.7 4.7 16.7 12.3 20.9s16.8 4.1 24.3-.5l144-88c7.1-4.4 11.5-12.1 11.5-20.5s-4.4-16.1-11.5-20.5l-144-88c-7.4-4.5-16.7-4.7-24.3-.5z"/></svg>`,plus:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M352 128C352 110.3 337.7 96 320 96C302.3 96 288 110.3 288 128L288 288L128 288C110.3 288 96 302.3 96 320C96 337.7 110.3 352 128 352L288 352L288 512C288 529.7 302.3 544 320 544C337.7 544 352 529.7 352 512L352 352L512 352C529.7 352 544 337.7 544 320C544 302.3 529.7 288 512 288L352 288L352 128z"/></svg>`,star:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M309.5-18.9c-4.1-8-12.4-13.1-21.4-13.1s-17.3 5.1-21.4 13.1L193.1 125.3 33.2 150.7c-8.9 1.4-16.3 7.7-19.1 16.3s-.5 18 5.8 24.4l114.4 114.5-25.2 159.9c-1.4 8.9 2.3 17.9 9.6 23.2s16.9 6.1 25 2L288.1 417.6 432.4 491c8 4.1 17.7 3.3 25-2s11-14.2 9.6-23.2L441.7 305.9 556.1 191.4c6.4-6.4 8.6-15.8 5.8-24.4s-10.1-14.9-19.1-16.3L383 125.3 309.5-18.9z"/></svg>`,"table-columns":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 96C0 60.7 28.7 32 64 32l320 0c35.3 0 64 28.7 64 64l0 320c0 35.3-28.7 64-64 64L64 480c-35.3 0-64-28.7-64-64L0 96zm64 64l0 256 128 0 0-256-128 0zm320 0l-128 0 0 256 128 0 0-256z"/></svg>`,thumbtack:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M32 32C32 14.3 46.3 0 64 0L320 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-29.5 0 10.3 134.1c37.1 21.2 65.8 56.4 78.2 99.7l3.8 13.4c2.8 9.7 .8 20-5.2 28.1S362 352 352 352L32 352c-10 0-19.5-4.7-25.5-12.7s-8-18.4-5.2-28.1L5 297.8c12.4-43.3 41-78.5 78.2-99.7L93.5 64 64 64C46.3 64 32 49.7 32 32zM160 400l64 0 0 112c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-112z"/></svg>`,"up-down":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M406.6 502.6l96-96c9.2-9.2 11.9-22.9 6.9-34.9S492.9 352 480 352l-64 0 0-320c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 320-64 0c-12.9 0-24.6 7.8-29.6 19.8s-2.2 25.7 6.9 34.9l96 96c12.5 12.5 32.8 12.5 45.3 0zM150.6 9.4c-12.5-12.5-32.8-12.5-45.3 0l-96 96c-9.2 9.2-11.9 22.9-6.9 34.9S19.1 160 32 160l64 0 0 320c0 17.7 14.3 32 32 32s32-14.3 32-32l0-320 64 0c12.9 0 24.6-7.8 29.6-19.8s2.2-25.7-6.9-34.9l-96-96z"/></svg>`,upload:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M352 173.3L352 384C352 401.7 337.7 416 320 416C302.3 416 288 401.7 288 384L288 173.3L246.6 214.7C234.1 227.2 213.8 227.2 201.3 214.7C188.8 202.2 188.8 181.9 201.3 169.4L297.3 73.4C309.8 60.9 330.1 60.9 342.6 73.4L438.6 169.4C451.1 181.9 451.1 202.2 438.6 214.7C426.1 227.2 405.8 227.2 393.3 214.7L352 173.3zM320 464C364.2 464 400 428.2 400 384L480 384C515.3 384 544 412.7 544 448L544 480C544 515.3 515.3 544 480 544L160 544C124.7 544 96 515.3 96 480L96 448C96 412.7 124.7 384 160 384L240 384C240 428.2 275.8 464 320 464zM464 488C477.3 488 488 477.3 488 464C488 450.7 477.3 440 464 440C450.7 440 440 450.7 440 464C440 477.3 450.7 488 464 488z"/></svg>`,user:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M224 248a120 120 0 1 0 0-240 120 120 0 1 0 0 240zm-29.7 56C95.8 304 16 383.8 16 482.3 16 498.7 29.3 512 45.7 512l356.6 0c16.4 0 29.7-13.3 29.7-29.7 0-98.5-79.8-178.3-178.3-178.3l-59.4 0z"/></svg>`,volume:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM441.1 107c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C443.3 170.7 464 210.9 464 256s-20.7 85.3-53.2 111.8c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5c43.2-35.2 70.9-88.9 70.9-149s-27.7-113.8-70.9-149zm-60.5 74.5c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C361.1 227.6 368 241 368 256s-6.9 28.4-17.7 37.3c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5C402.1 312.9 416 286.1 416 256s-13.9-56.9-35.5-74.5z"/></svg>`,"volume-low":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM380.6 181.5c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C361.1 227.6 368 241 368 256s-6.9 28.4-17.7 37.3c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5C402.1 312.9 416 286.1 416 256s-13.9-56.9-35.5-74.5z"/></svg>`,"volume-xmark":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM367 175c-9.4 9.4-9.4 24.6 0 33.9l47 47-47 47c-9.4 9.4-9.4 24.6 0 33.9s24.6 9.4 33.9 0l47-47 47 47c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-47-47 47-47c9.4-9.4 9.4-24.6 0-33.9s-24.6-9.4-33.9 0l-47 47-47-47c-9.4-9.4-24.6-9.4-33.9 0z"/></svg>`,xmark:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M55.1 73.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L147.2 256 9.9 393.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192.5 301.3 329.9 438.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.8 256 375.1 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192.5 210.7 55.1 73.4z"/></svg>`},regular:{calendar:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M216 64C229.3 64 240 74.7 240 88L240 128L400 128L400 88C400 74.7 410.7 64 424 64C437.3 64 448 74.7 448 88L448 128L480 128C515.3 128 544 156.7 544 192L544 480C544 515.3 515.3 544 480 544L160 544C124.7 544 96 515.3 96 480L96 192C96 156.7 124.7 128 160 128L192 128L192 88C192 74.7 202.7 64 216 64zM216 176L160 176C151.2 176 144 183.2 144 192L144 240L496 240L496 192C496 183.2 488.8 176 480 176L216 176zM144 288L144 480C144 488.8 151.2 496 160 496L480 496C488.8 496 496 488.8 496 480L496 288L144 288z"/></svg>`,"circle-question":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M464 256a208 208 0 1 0 -416 0 208 208 0 1 0 416 0zM0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0zm256-80c-17.7 0-32 14.3-32 32 0 13.3-10.7 24-24 24s-24-10.7-24-24c0-44.2 35.8-80 80-80s80 35.8 80 80c0 47.2-36 67.2-56 74.5l0 3.8c0 13.3-10.7 24-24 24s-24-10.7-24-24l0-8.1c0-20.5 14.8-35.2 30.1-40.2 6.4-2.1 13.2-5.5 18.2-10.3 4.3-4.2 7.7-10 7.7-19.6 0-17.7-14.3-32-32-32zM224 368a32 32 0 1 1 64 0 32 32 0 1 1 -64 0z"/></svg>`,"circle-xmark":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M256 48a208 208 0 1 1 0 416 208 208 0 1 1 0-416zm0 464a256 256 0 1 0 0-512 256 256 0 1 0 0 512zM167 167c-9.4 9.4-9.4 24.6 0 33.9l55 55-55 55c-9.4 9.4-9.4 24.6 0 33.9s24.6 9.4 33.9 0l55-55 55 55c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-55-55 55-55c9.4-9.4 9.4-24.6 0-33.9s-24.6-9.4-33.9 0l-55 55-55-55c-9.4-9.4-24.6-9.4-33.9 0z"/></svg>`,clock:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M528 320C528 434.9 434.9 528 320 528C205.1 528 112 434.9 112 320C112 205.1 205.1 112 320 112C434.9 112 528 205.1 528 320zM64 320C64 461.4 178.6 576 320 576C461.4 576 576 461.4 576 320C576 178.6 461.4 64 320 64C178.6 64 64 178.6 64 320zM296 184L296 320C296 328 300 335.5 306.7 340L402.7 404C413.7 411.4 428.6 408.4 436 397.3C443.4 386.2 440.4 371.4 429.3 364L344 307.2L344 184C344 170.7 333.3 160 320 160C306.7 160 296 170.7 296 184z"/></svg>`,copy:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M384 336l-192 0c-8.8 0-16-7.2-16-16l0-256c0-8.8 7.2-16 16-16l133.5 0c4.2 0 8.3 1.7 11.3 4.7l58.5 58.5c3 3 4.7 7.1 4.7 11.3L400 320c0 8.8-7.2 16-16 16zM192 384l192 0c35.3 0 64-28.7 64-64l0-197.5c0-17-6.7-33.3-18.7-45.3L370.7 18.7C358.7 6.7 342.5 0 325.5 0L192 0c-35.3 0-64 28.7-64 64l0 256c0 35.3 28.7 64 64 64zM64 128c-35.3 0-64 28.7-64 64L0 448c0 35.3 28.7 64 64 64l192 0c35.3 0 64-28.7 64-64l0-16-48 0 0 16c0 8.8-7.2 16-16 16L64 464c-8.8 0-16-7.2-16-16l0-256c0-8.8 7.2-16 16-16l16 0 0-48-16 0z"/></svg>`,eye:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M288 80C222.8 80 169.2 109.6 128.1 147.7 89.6 183.5 63 226 49.4 256 63 286 89.6 328.5 128.1 364.3 169.2 402.4 222.8 432 288 432s118.8-29.6 159.9-67.7C486.4 328.5 513 286 526.6 256 513 226 486.4 183.5 447.9 147.7 406.8 109.6 353.2 80 288 80zM95.4 112.6C142.5 68.8 207.2 32 288 32s145.5 36.8 192.6 80.6c46.8 43.5 78.1 95.4 93 131.1 3.3 7.9 3.3 16.7 0 24.6-14.9 35.7-46.2 87.7-93 131.1-47.1 43.7-111.8 80.6-192.6 80.6S142.5 443.2 95.4 399.4c-46.8-43.5-78.1-95.4-93-131.1-3.3-7.9-3.3-16.7 0-24.6 14.9-35.7 46.2-87.7 93-131.1zM288 336c44.2 0 80-35.8 80-80 0-29.6-16.1-55.5-40-69.3-1.4 59.7-49.6 107.9-109.3 109.3 13.8 23.9 39.7 40 69.3 40zm-79.6-88.4c2.5 .3 5 .4 7.6 .4 35.3 0 64-28.7 64-64 0-2.6-.2-5.1-.4-7.6-37.4 3.9-67.2 33.7-71.1 71.1zm45.6-115c10.8-3 22.2-4.5 33.9-4.5 8.8 0 17.5 .9 25.8 2.6 .3 .1 .5 .1 .8 .2 57.9 12.2 101.4 63.7 101.4 125.2 0 70.7-57.3 128-128 128-61.6 0-113-43.5-125.2-101.4-1.8-8.6-2.8-17.5-2.8-26.6 0-11 1.4-21.8 4-32 .2-.7 .3-1.3 .5-1.9 11.9-43.4 46.1-77.6 89.5-89.5z"/></svg>`,"eye-slash":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M41-24.9c-9.4-9.4-24.6-9.4-33.9 0S-2.3-.3 7 9.1l528 528c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-96.4-96.4c2.7-2.4 5.4-4.8 8-7.2 46.8-43.5 78.1-95.4 93-131.1 3.3-7.9 3.3-16.7 0-24.6-14.9-35.7-46.2-87.7-93-131.1-47.1-43.7-111.8-80.6-192.6-80.6-56.8 0-105.6 18.2-146 44.2L41-24.9zM176.9 111.1c32.1-18.9 69.2-31.1 111.1-31.1 65.2 0 118.8 29.6 159.9 67.7 38.5 35.7 65.1 78.3 78.6 108.3-13.6 30-40.2 72.5-78.6 108.3-3.1 2.8-6.2 5.6-9.4 8.4L393.8 328c14-20.5 22.2-45.3 22.2-72 0-70.7-57.3-128-128-128-26.7 0-51.5 8.2-72 22.2l-39.1-39.1zm182 182l-108-108c11.1-5.8 23.7-9.1 37.1-9.1 44.2 0 80 35.8 80 80 0 13.4-3.3 26-9.1 37.1zM103.4 173.2l-34-34c-32.6 36.8-55 75.8-66.9 104.5-3.3 7.9-3.3 16.7 0 24.6 14.9 35.7 46.2 87.7 93 131.1 47.1 43.7 111.8 80.6 192.6 80.6 37.3 0 71.2-7.9 101.5-20.6L352.2 422c-20 6.4-41.4 10-64.2 10-65.2 0-118.8-29.6-159.9-67.7-38.5-35.7-65.1-78.3-78.6-108.3 10.4-23.1 28.6-53.6 54-82.8z"/></svg>`,star:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M288.1-32c9 0 17.3 5.1 21.4 13.1L383 125.3 542.9 150.7c8.9 1.4 16.3 7.7 19.1 16.3s.5 18-5.8 24.4L441.7 305.9 467 465.8c1.4 8.9-2.3 17.9-9.6 23.2s-17 6.1-25 2L288.1 417.6 143.8 491c-8 4.1-17.7 3.3-25-2s-11-14.2-9.6-23.2L134.4 305.9 20 191.4c-6.4-6.4-8.6-15.8-5.8-24.4s10.1-14.9 19.1-16.3l159.9-25.4 73.6-144.2c4.1-8 12.4-13.1 21.4-13.1zm0 76.8L230.3 158c-3.5 6.8-10 11.6-17.6 12.8l-125.5 20 89.8 89.9c5.4 5.4 7.9 13.1 6.7 20.7l-19.8 125.5 113.3-57.6c6.8-3.5 14.9-3.5 21.8 0l113.3 57.6-19.8-125.5c-1.2-7.6 1.3-15.3 6.7-20.7l89.8-89.9-125.5-20c-7.6-1.2-14.1-6-17.6-12.8L288.1 44.8z"/></svg>`}},Qt={name:`system`,resolver:(e,t=`classic`,n=`solid`)=>{let r=Zt[n][e]??Zt.regular[e]??Zt.regular[`circle-question`];return r?Xt(r):``},mutator:e=>{e.hasAttribute(`fill`)||e.setAttribute(`fill`,`currentColor`)}},$t=`classic`,en=[Yt,Qt],tn=new Set;function nn(e){tn.add(e)}function rn(e){tn.delete(e)}function an(e){return en.find(t=>t.name===e)}function on(e,t){sn(e),en.push({name:e,resolver:t.resolver,mutator:t.mutator,spriteSheet:t.spriteSheet}),tn.forEach(t=>{t.library===e&&t.setIcon()})}function sn(e){en=en.filter(t=>t.name!==e)}function cn(){return $t}var{I:ln}=Ke,un=(e,t)=>t===void 0?e?._$litType$!==void 0:e?._$litType$===t,dn=e=>e.strings===void 0,fn={},pn=(e,t=fn)=>e._$AH=t,mn=Symbol(),hn=Symbol(),gn,_n=new Map,H=class extends I{constructor(){super(...arguments),this.svg=null,this.autoWidth=!1,this.swapOpacity=!1,this.label=``,this.library=`default`,this.rotate=0,this.resolveIcon=async(e,t)=>{let n;if(t?.spriteSheet){this.hasUpdated||await this.updateComplete,this.svg=O`<svg part="svg">
        <use part="use" href="${e}"></use>
      </svg>`,await this.updateComplete;let n=this.shadowRoot.querySelector(`[part='svg']`);return typeof t.mutator==`function`&&t.mutator(n,this),this.svg}try{if(n=await fetch(e,{mode:`cors`}),!n.ok)return n.status===410?mn:hn}catch{return hn}try{let e=document.createElement(`div`);e.innerHTML=await n.text();let t=e.firstElementChild;if(t?.tagName?.toLowerCase()!==`svg`)return mn;gn||=new DOMParser;let r=gn.parseFromString(t.outerHTML,`text/html`).body.querySelector(`svg`);return r?(r.part.add(`svg`),document.adoptNode(r)):mn}catch{return mn}}}connectedCallback(){super.connectedCallback(),nn(this)}firstUpdated(e){super.firstUpdated(e),this.hasAttribute(`rotate`)&&this.style.setProperty(`--rotate-angle`,`${this.rotate}deg`),this.setIcon()}disconnectedCallback(){super.disconnectedCallback(),rn(this)}async getIconSource(){let e=an(this.library),t=this.family||cn();if(this.name&&e){let n=this.canvas===`auto`||this.autoWidth,r;try{r=await e.resolver(this.name,t,this.variant,n)}catch{r=void 0}return{url:r,fromLibrary:!0}}return{url:this.src,fromLibrary:!1}}handleLabelChange(){typeof this.label==`string`&&this.label.length>0?(this.setAttribute(`role`,`img`),this.setAttribute(`aria-label`,this.label),this.removeAttribute(`aria-hidden`)):(this.removeAttribute(`role`),this.removeAttribute(`aria-label`),this.setAttribute(`aria-hidden`,`true`))}async setIcon(){let{url:e,fromLibrary:t}=await this.getIconSource(),n=t?an(this.library):void 0;if(!e){this.svg=null;return}let r=_n.get(e);r||(r=this.resolveIcon(e,n),_n.set(e,r));let i=await r;if(i===hn&&_n.delete(e),e===(await this.getIconSource()).url){if(un(i)){this.svg=i;return}switch(i){case hn:case mn:this.svg=null,this.dispatchEvent(new Ft);break;default:this.svg=i.cloneNode(!0),n?.mutator?.(this.svg,this),this.dispatchEvent(new It)}}}willUpdate(e){return this.style||this.setStyleProperty(`--rotate-angle`,`${this.rotate}deg`),super.willUpdate(e)}updated(e){super.updated(e);let t=an(this.library);this.hasAttribute(`rotate`)&&this.style.setProperty(`--rotate-angle`,`${this.rotate}deg`);let n=this.shadowRoot?.querySelector(`svg`);n&&t?.mutator?.(n,this)}render(){return this.hasUpdated?this.svg:O`<svg part="svg" width="16" height="16" viewBox="0 0 16 16"></svg>`}};H.css=Lt,l([P()],H.prototype,`svg`,2),l([N({reflect:!0})],H.prototype,`name`,2),l([N({reflect:!0})],H.prototype,`family`,2),l([N({reflect:!0})],H.prototype,`variant`,2),l([N({reflect:!0})],H.prototype,`canvas`,2),l([N({attribute:`auto-width`,type:Boolean,reflect:!0})],H.prototype,`autoWidth`,2),l([N({attribute:`swap-opacity`,type:Boolean,reflect:!0})],H.prototype,`swapOpacity`,2),l([N()],H.prototype,`src`,2),l([N()],H.prototype,`label`,2),l([N({reflect:!0})],H.prototype,`library`,2),l([N({type:Number,reflect:!0})],H.prototype,`rotate`,2),l([N({type:String,reflect:!0})],H.prototype,`flip`,2),l([N({type:String,reflect:!0})],H.prototype,`animation`,2),l([R(`label`)],H.prototype,`handleLabelChange`,1),l([R([`family`,`name`,`library`,`variant`,`src`,`autoWidth`,`canvas`,`swapOpacity`],{waitUntilFirstUpdate:!0})],H.prototype,`setIcon`,1),H=l([M(`wa-icon`)],H);var vn=b`
  :host {
    display: flex;
    position: relative;
    align-items: stretch;
    border-radius: var(--wa-panel-border-radius);
    background-color: var(--wa-color-fill-quiet, var(--wa-color-brand-fill-quiet));
    border-color: var(--wa-color-border-quiet, var(--wa-color-brand-border-quiet));
    border-style: var(--wa-panel-border-style);
    border-width: var(--wa-panel-border-width);
    color: var(--wa-color-text-normal);
    padding: 1em;
  }

  /* Appearance modifiers */
  :host([appearance~='plain']) {
    background-color: transparent;
    border-color: transparent;
  }

  :host([appearance~='outlined']) {
    background-color: transparent;
    border-color: var(--wa-color-border-loud, var(--wa-color-brand-border-loud));
  }

  :host([appearance~='filled']) {
    background-color: var(--wa-color-fill-quiet, var(--wa-color-brand-fill-quiet));
    border-color: transparent;
  }

  :host([appearance~='filled-outlined']) {
    border-color: var(--wa-color-border-quiet, var(--wa-color-brand-border-quiet));
  }

  :host([appearance~='accent']) {
    color: var(--wa-color-on-loud, var(--wa-color-brand-on-loud));
    background-color: var(--wa-color-fill-loud, var(--wa-color-brand-fill-loud));
    border-color: transparent;

    [part~='icon'] {
      color: currentColor;
    }
  }

  [part~='icon'] {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    color: var(--wa-color-on-quiet);
    font-size: 1.25em;
  }

  ::slotted([slot='icon']) {
    margin-inline-end: var(--wa-form-control-padding-inline);
  }

  [part~='message'] {
    flex: 1 1 auto;
    display: block;
    overflow: hidden;
  }
`,yn=class extends I{constructor(){super(...arguments),this.variant=`brand`,this.size=`m`}handleSizeChange(){ut(this.localName,this.size)}render(){return O`
      <div part="icon">
        <slot name="icon"></slot>
      </div>

      <div part="message">
        <slot></slot>
      </div>
    `}};yn.css=[vn,ft,dt],l([N({reflect:!0})],yn.prototype,`variant`,2),l([N({reflect:!0})],yn.prototype,`appearance`,2),l([N({reflect:!0})],yn.prototype,`size`,2),l([R(`size`)],yn.prototype,`handleSizeChange`,1),yn=l([M(`wa-callout`)],yn);var bn=class extends Event{constructor(){super(`wa-clear`,{bubbles:!0,cancelable:!1,composed:!0})}};function xn(e,t){let n=e.metaKey||e.ctrlKey||e.shiftKey||e.altKey;e.key===`Enter`&&!n&&setTimeout(()=>{!e.defaultPrevented&&!e.isComposing&&Sn(t)})}function Sn(e){let t=null;if(`form`in e&&(t=e.form),!t&&`getForm`in e&&(t=e.getForm()),!t)return;let n=[...t.elements];if(n.length===1){t.requestSubmit(null);return}let r=n.find(e=>e.type===`submit`&&!e.matches(`:disabled`));r&&([`input`,`button`].includes(r.localName)?t.requestSubmit(r):r.click())}var Cn=b`
  :host {
    border-width: 0;
  }

  :host(:focus) {
    outline: none;
  }

  .text-field {
    display: flex;
    align-items: stretch;
    justify-content: start;
    position: relative;
    transition: inherit;
    height: var(--wa-form-control-height);
    border-color: var(--wa-form-control-border-color);
    border-radius: var(--wa-form-control-border-radius);
    border-style: var(--wa-form-control-border-style);
    border-width: var(--wa-form-control-border-width);
    cursor: text;
    color: var(--wa-form-control-value-color);
    font-size: var(--wa-form-control-value-font-size);
    font-family: inherit;
    font-weight: var(--wa-form-control-value-font-weight);
    line-height: var(--wa-form-control-value-line-height);
    vertical-align: middle;
    width: 100%;
    transition:
      background-color var(--wa-transition-normal),
      border-color var(--wa-transition-normal),
      outline-color var(--wa-transition-fast);
    transition-timing-function: var(--wa-transition-easing);
    background-color: var(--wa-form-control-background-color);
    box-shadow: var(--box-shadow);
    padding: 0 var(--wa-form-control-padding-inline);
    outline: var(--wa-focus-ring-style) var(--wa-focus-ring-width) transparent;
    outline-offset: var(--wa-focus-ring-offset);

    /* Only ring the field when the text input has focus, not inner buttons */
    &:has(input:focus, textarea:focus) {
      outline-color: var(--wa-color-focus);
    }

    /* Style disabled inputs */
    &:has(:disabled) {
      cursor: not-allowed;
      opacity: 0.5;
    }
  }

  /* Appearance modifiers */
  :host([appearance='outlined']) .text-field {
    background-color: var(--wa-form-control-background-color);
    border-color: var(--wa-form-control-border-color);
  }

  :host([appearance='filled']) .text-field {
    background-color: var(--wa-color-neutral-fill-quiet);
    border-color: var(--wa-color-neutral-fill-quiet);
  }

  :host([appearance='filled-outlined']) .text-field {
    background-color: var(--wa-color-neutral-fill-quiet);
    border-color: var(--wa-form-control-border-color);
  }

  :host([pill]) .text-field {
    border-radius: var(--wa-border-radius-pill) !important;
  }

  .text-field {
    /* Show autofill styles over the entire text field, not just the native <input> */
    &:has(:autofill),
    &:has(:-webkit-autofill) {
      background-color: var(--wa-color-brand-fill-quiet) !important;
    }

    input,
    textarea {
      /*
      Fixes an alignment issue with placeholders.
      https://github.com/shoelace-style/webawesome/issues/342
    */
      height: 100%;

      padding: 0;
      border: none;
      outline: none;
      box-shadow: none;
      margin: 0;
      cursor: inherit;
      -webkit-appearance: none;
      font: inherit;

      /* Turn off Safari's autofill styles */
      &:-webkit-autofill,
      &:-webkit-autofill:hover,
      &:-webkit-autofill:focus,
      &:-webkit-autofill:active {
        -webkit-background-clip: text;
        background-color: transparent;
        -webkit-text-fill-color: inherit;
      }
    }
  }

  input {
    flex: 1 1 auto;
    min-width: 0;
    height: 100%;
    transition: inherit;

    /* prettier-ignore */
    background-color: rgb(118 118 118 / 0); /* ensures proper placeholder styles in webkit's date input */
    height: calc(var(--wa-form-control-height) - var(--border-width) * 2);
    padding-block: 0;
    color: inherit;

    &:autofill {
      &,
      &:hover,
      &:focus,
      &:active {
        box-shadow: none;
        caret-color: var(--wa-form-control-value-color);
      }
    }

    &::placeholder {
      color: var(--wa-form-control-placeholder-color);
      user-select: none;
      -webkit-user-select: none;
    }

    &::-webkit-search-decoration,
    &::-webkit-search-cancel-button,
    &::-webkit-search-results-button,
    &::-webkit-search-results-decoration {
      -webkit-appearance: none;
    }

    &:focus {
      outline: none;
    }
  }

  textarea {
    &:autofill {
      &,
      &:hover,
      &:focus,
      &:active {
        box-shadow: none;
        caret-color: var(--wa-form-control-value-color);
      }
    }

    &::placeholder {
      color: var(--wa-form-control-placeholder-color);
      user-select: none;
      -webkit-user-select: none;
    }
  }

  .start,
  .end {
    display: inline-flex;
    flex: 0 0 auto;
    align-items: center;
    cursor: default;

    &::slotted(wa-icon) {
      color: var(--wa-color-neutral-on-quiet);
    }
  }

  .start::slotted(*) {
    margin-inline-end: var(--wa-form-control-padding-inline);
  }

  .end::slotted(*) {
    margin-inline-start: var(--wa-form-control-padding-inline);
  }

  /*
   * Clearable + Password Toggle
   */

  .clear,
  .password-toggle {
    position: relative;
    display: inline-flex;
    align-self: center;
    align-items: center;
    justify-content: center;
    aspect-ratio: 1;
    height: 1.5em;
    font-size: inherit;
    color: var(--wa-color-neutral-on-quiet);
    border: none;
    border-radius: var(--wa-border-radius-s);
    background: none;
    padding: 0;
    transition: var(--wa-transition-normal) color;
    cursor: pointer;
    /* The box is wider than the glyph, so overhang half of that growth on each side. Keeps the
       glyph flush with the field's trailing padding edge, like every other form control. */
    margin-inline-start: calc(var(--wa-form-control-padding-inline) - 0.125em);
    margin-inline-end: -0.125em;

    &::after {
      content: '';
      position: absolute;
      inset-inline: 0;
      height: var(--wa-form-control-height);
    }

    @media (hover: hover) {
      &:hover {
        color: color-mix(in oklab, currentColor, var(--wa-color-mix-hover));
      }
    }

    &:active {
      color: color-mix(in oklab, currentColor, var(--wa-color-mix-active));
    }

    &:focus {
      outline: none;
    }

    &:focus-visible {
      outline: var(--wa-focus-ring);
      outline-offset: var(--wa-focus-ring-offset);
    }
  }

  /* Don't show the browser's password toggle in Edge */
  ::-ms-reveal {
    display: none;
  }

  /* Hide the built-in number spinner */
  :host([without-spin-buttons]) input[type='number'] {
    -moz-appearance: textfield;

    &::-webkit-outer-spin-button,
    &::-webkit-inner-spin-button {
      -webkit-appearance: none;
      display: none;
    }
  }
`,wn=b`
  :host {
    display: flex;
    flex-direction: column;
  }

  /* Treat wrapped labels, inputs, and hints as direct children of the host element */
  [part~='form-control'] {
    display: contents;
  }

  /* Label */
  :is([part~='form-control-label'], [part~='label']):has(*:not(:empty)),
  :is([part~='form-control-label'], [part~='label']).has-label {
    display: inline-flex;
    color: var(--wa-form-control-label-color);
    font-weight: var(--wa-form-control-label-font-weight);
    line-height: var(--wa-form-control-label-line-height);
    margin-block-end: 0.5em;
  }

  :host([required]) :is([part~='form-control-label'], [part~='label'])::after {
    content: var(--wa-form-control-required-content);
    margin-inline-start: var(--wa-form-control-required-content-offset);
    color: var(--wa-form-control-required-content-color);
  }

  /* Help text */
  [part~='hint'] {
    display: block;
    color: var(--wa-form-control-hint-color);
    font-weight: var(--wa-form-control-hint-font-weight);
    line-height: var(--wa-form-control-hint-line-height);
    margin-block-start: 0.5em;
    font-size: var(--wa-font-size-smaller);

    &:not(.has-slotted, .has-hint, .has-count) {
      display: none;
    }
  }
`,Tn=Et(class extends Dt{constructor(e){if(super(e),e.type!==Tt.PROPERTY&&e.type!==Tt.ATTRIBUTE&&e.type!==Tt.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!dn(e))throw Error("`live` bindings can only contain a single expression")}render(e){return e}update(e,[t]){if(t===k||t===A)return t;let n=e.element,r=e.name;if(e.type===Tt.PROPERTY){if(t===n[r])return k}else if(e.type===Tt.BOOLEAN_ATTRIBUTE){if(!!t===n.hasAttribute(r))return k}else if(e.type===Tt.ATTRIBUTE&&n.getAttribute(r)===t+``)return k;return pn(e),t}}),U=class extends L{constructor(){super(...arguments),this.assumeInteractionOn=[`blur`,`input`],this.hasSlotController=new ot(this,`hint`,`label`),this.localize=new wt(this),this.title=``,this.type=`text`,this._value=null,this.defaultValue=this.getAttribute(`value`)||null,this.size=`m`,this.appearance=`outlined`,this.pill=!1,this.label=``,this.hint=``,this.withClear=!1,this.placeholder=``,this.readonly=!1,this.passwordToggle=!1,this.passwordVisible=!1,this.withoutSpinButtons=!1,this.required=!1,this.spellcheck=!0,this.withLabel=!1,this.withHint=!1}static get validators(){return[...super.validators,i()]}get value(){return this.valueHasChanged?this._value:this._value??this.defaultValue}set value(e){this._value!==e&&(this.valueHasChanged=!0,this._value=e)}updateFormValue(e){if(e==null){this.setValue(``,null);return}super.updateFormValue(e)}handleSizeChange(){ut(this.localName,this.size)}handleChange(e){this.value=this.input.value,this.relayNativeEvent(e,{bubbles:!0,composed:!0})}handleClearClick(e){e.preventDefault(),this.value!==``&&(this.value=``,this.updateComplete.then(()=>{this.dispatchEvent(new bn),this.dispatchEvent(new InputEvent(`input`,{bubbles:!0,composed:!0})),this.dispatchEvent(new Event(`change`,{bubbles:!0,composed:!0}))})),this.input.focus()}handleInput(){this.value=this.input.value}handleKeyDown(e){xn(e,this)}handlePasswordToggle(){this.passwordVisible=!this.passwordVisible}updated(e){super.updated(e),(e.has(`value`)||e.has(`defaultValue`)||e.has(`type`))&&(this.input&&[`number`,`date`,`time`,`datetime-local`].includes(this.type)&&this.value&&this.input.value!==this.value&&(this._value=this.input.value),this.customStates.set(`blank`,!this.value),this.updateValidity())}handleStepChange(){this.input.step=String(this.step),this.updateValidity()}focus(e){this.input.focus(e)}blur(){this.input.blur()}select(){this.input.select()}setSelectionRange(e,t,n=`none`){this.input.setSelectionRange(e,t,n)}setRangeText(e,t,n,r=`preserve`){let i=t??this.input.selectionStart,a=n??this.input.selectionEnd;this.input.setRangeText(e,i,a,r),this.value!==this.input.value&&(this.value=this.input.value)}showPicker(){`showPicker`in HTMLInputElement.prototype&&this.input.showPicker()}stepUp(){this.input.stepUp(),this.value!==this.input.value&&(this.value=this.input.value)}stepDown(){this.input.stepDown(),this.value!==this.input.value&&(this.value=this.input.value)}formResetCallback(){this.value=null,this.input&&(this.input.value=this.value),super.formResetCallback()}render(){let e=this.hasSlotController.test(`label`,`withLabel`),t=this.hasSlotController.test(`hint`,`withHint`),n=this.label?!0:!!e,r=this.hint?!0:!!t,i=this.withClear&&!this.disabled&&!this.readonly,a=(!this.didSSR||this.hasUpdated)&&i&&(typeof this.value==`number`||this.value&&this.value.length>0);return O`
      <label
        part="form-control-label label"
        class=${z({label:!0,"has-label":n})}
        for="input"
        aria-hidden=${n?`false`:`true`}
      >
        <slot name="label">${this.label}</slot>
      </label>

      <div part="base input-wrapper" class="text-field">
        <slot name="start" part="start" class="start"></slot>

        <input
          part="input"
          id="input"
          class="control"
          type=${this.type===`password`&&this.passwordVisible?`text`:this.type}
          title=${this.title}
          name=${B(this.name)}
          ?disabled=${this.disabled}
          ?readonly=${this.readonly}
          ?required=${this.required}
          placeholder=${B(this.placeholder)}
          minlength=${B(this.minlength)}
          maxlength=${B(this.maxlength)}
          min=${B(this.min)}
          max=${B(this.max)}
          step=${B(this.step)}
          .value=${Tn(this.value??``)}
          autocapitalize=${B(this.autocapitalize)}
          autocomplete=${B(this.autocomplete)}
          autocorrect=${this.autocorrect?`on`:`off`}
          ?autofocus=${this.autofocus}
          spellcheck=${this.spellcheck}
          pattern=${B(this.pattern)}
          enterkeyhint=${B(this.enterkeyhint)}
          inputmode=${B(this.inputmode)}
          aria-describedby="hint"
          @change=${this.handleChange}
          @input=${this.handleInput}
          @keydown=${this.handleKeyDown}
        />

        ${a?O`
              <button
                part="clear-button"
                class="clear"
                type="button"
                aria-label=${this.localize.term(`clearEntry`)}
                @click=${this.handleClearClick}
                tabindex="-1"
              >
                <slot name="clear-icon">
                  <wa-icon name="circle-xmark" library="system" variant="regular"></wa-icon>
                </slot>
              </button>
            `:``}
        ${this.passwordToggle&&!this.disabled?O`
              <button
                part="password-toggle-button"
                class="password-toggle"
                type="button"
                aria-label=${this.localize.term(this.passwordVisible?`hidePassword`:`showPassword`)}
                @click=${this.handlePasswordToggle}
              >
                ${this.passwordVisible?O`
                      <slot name="hide-password-icon">
                        <wa-icon name="eye-slash" library="system" variant="regular"></wa-icon>
                      </slot>
                    `:O`
                      <slot name="show-password-icon">
                        <wa-icon name="eye" library="system" variant="regular"></wa-icon>
                      </slot>
                    `}
              </button>
            `:``}

        <slot name="end" part="end" class="end"></slot>
      </div>

      <slot
        id="hint"
        part="hint"
        name="hint"
        class=${z({"has-slotted":r})}
        aria-hidden=${r?`false`:`true`}
        >${this.hint}</slot
      >
    `}};U.css=[dt,wn,Cn],U.shadowRootOptions={...L.shadowRootOptions,delegatesFocus:!0},l([F(`input`)],U.prototype,`input`,2),l([N()],U.prototype,`title`,2),l([N({reflect:!0})],U.prototype,`type`,2),l([P()],U.prototype,`value`,1),l([N({attribute:`value`,reflect:!0})],U.prototype,`defaultValue`,2),l([N({reflect:!0})],U.prototype,`size`,2),l([R(`size`)],U.prototype,`handleSizeChange`,1),l([N({reflect:!0})],U.prototype,`appearance`,2),l([N({type:Boolean,reflect:!0})],U.prototype,`pill`,2),l([N()],U.prototype,`label`,2),l([N({attribute:`hint`})],U.prototype,`hint`,2),l([N({attribute:`with-clear`,type:Boolean})],U.prototype,`withClear`,2),l([N()],U.prototype,`placeholder`,2),l([N({type:Boolean,reflect:!0})],U.prototype,`readonly`,2),l([N({attribute:`password-toggle`,type:Boolean})],U.prototype,`passwordToggle`,2),l([N({attribute:`password-visible`,type:Boolean})],U.prototype,`passwordVisible`,2),l([N({attribute:`without-spin-buttons`,type:Boolean,reflect:!0})],U.prototype,`withoutSpinButtons`,2),l([N({type:Boolean,reflect:!0})],U.prototype,`required`,2),l([N()],U.prototype,`pattern`,2),l([N({type:Number})],U.prototype,`minlength`,2),l([N({type:Number})],U.prototype,`maxlength`,2),l([N()],U.prototype,`min`,2),l([N()],U.prototype,`max`,2),l([N()],U.prototype,`step`,2),l([N()],U.prototype,`autocapitalize`,2),l([N({type:Boolean,converter:{fromAttribute:e=>!(!e||e===`off`),toAttribute:e=>e?`on`:`off`}})],U.prototype,`autocorrect`,2),l([N()],U.prototype,`autocomplete`,2),l([N({type:Boolean})],U.prototype,`autofocus`,2),l([N()],U.prototype,`enterkeyhint`,2),l([N({type:Boolean,converter:{fromAttribute:e=>!(!e||e===`false`),toAttribute:e=>e?`true`:`false`}})],U.prototype,`spellcheck`,2),l([N()],U.prototype,`inputmode`,2),l([N({attribute:`with-label`,type:Boolean})],U.prototype,`withLabel`,2),l([N({attribute:`with-hint`,type:Boolean})],U.prototype,`withHint`,2),l([R(`step`,{waitUntilFirstUpdate:!0})],U.prototype,`handleStepChange`,1),U=l([M(`wa-input`)],U),U.disableWarning?.(`change-in-update`);var En=b`
  :host {
    --current-text-color: var(--wa-color-brand-on-loud);

    display: block;
    color: var(--wa-color-text-normal);
    -webkit-user-select: none;
    user-select: none;

    position: relative;
    display: flex;
    align-items: center;
    font: inherit;
    padding: 0.5em 1em 0.5em 0.25em;
    border-radius: var(--wa-border-radius-s);
    line-height: var(--wa-line-height-condensed);
    transition: var(--wa-transition-fast) background-color var(--wa-transition-easing);
    cursor: pointer;
  }

  :host(:focus) {
    outline: none;
  }

  @media (hover: hover) {
    :host(:not(:state(disabled), :state(current)):is(:state(hover), :hover)) {
      background-color: var(--wa-color-neutral-fill-normal);
      color: var(--wa-color-neutral-on-normal);
    }
  }

  :host(:state(current)),
  :host(:state(disabled):state(current)) {
    background-color: var(--wa-form-control-activated-color);
    color: var(--current-text-color);
    opacity: 1;
  }

  :host(:state(disabled)) {
    outline: none;
    opacity: 0.5;
    cursor: not-allowed;
  }

  .label {
    flex: 1 1 auto;
    display: inline-block;
  }

  .check {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: var(--wa-font-size-smaller);
    visibility: hidden;
    width: 2em;
  }

  :host(:state(selected)) .check {
    visibility: visible;
  }

  .start,
  .end {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
  }

  .start::slotted(*) {
    margin-inline-end: 0.5em;
  }

  .end::slotted(*) {
    margin-inline-start: 0.5em;
  }

  @media (forced-colors: active) {
    :host(:hover:not([aria-disabled='true'])) {
      outline: dashed 1px SelectedItem;
      outline-offset: -1px;
    }
  }
`;function Dn(e,t=0){if(!e||!globalThis.Node)return``;if(typeof e[Symbol.iterator]==`function`)return(Array.isArray(e)?e:[...e]).map(e=>Dn(e,--t)).join(``);let n=e;if(n.nodeType===Node.TEXT_NODE)return n.textContent??``;if(n.nodeType===Node.ELEMENT_NODE){let e=n;if(e.hasAttribute(`slot`)||e.matches(`style, script`))return``;if(e instanceof HTMLSlotElement){let n=e.assignedNodes({flatten:!0});if(n.length>0)return Dn(n,--t)}return t>-1?Dn(e,--t):e.textContent??``}return n.hasChildNodes()?Dn(n.childNodes,--t):``}var On=class extends I{constructor(){super(...arguments),this.localize=new wt(this),this.cachedDefaultLabel=``,this.isInitialized=!1,this.isDefaultLabelDirty=!0,this.current=!1,this.value=``,this.disabled=!1,this.selected=!1,this.defaultSelected=!1,this._label=``,this.handleHover=e=>{e.type===`mouseenter`?this.customStates.set(`hover`,!0):e.type===`mouseleave`&&this.customStates.set(`hover`,!1)}}set label(e){let t=this._label;this._label=e||``,this._label!==t&&this.requestUpdate(`label`,t)}get label(){return this._label?this._label:this.defaultLabel}get defaultLabel(){return(this.isDefaultLabelDirty||!this.cachedDefaultLabel)&&this.updateDefaultLabel(),this.cachedDefaultLabel}connectedCallback(){super.connectedCallback(),this.setAttribute(`role`,`option`),this.setAttribute(`aria-selected`,`false`),this.addEventListener(`mouseenter`,this.handleHover),this.addEventListener(`mouseleave`,this.handleHover)}disconnectedCallback(){super.disconnectedCallback(),this.removeEventListener(`mouseenter`,this.handleHover),this.removeEventListener(`mouseleave`,this.handleHover)}handleDefaultSlotChange(){this.isDefaultLabelDirty=!0,this.isInitialized?(customElements.whenDefined(`wa-select`).then(()=>{let e=this.closest(`wa-select`);e&&e.handleDefaultSlotChange?.()}),customElements.whenDefined(`wa-combobox`).then(()=>{let e=this.closest(`wa-combobox`);e&&e.handleDefaultSlotChange?.()})):this.isInitialized=!0}willUpdate(e){e.has(`defaultSelected`)&&(this.didSSR&&this.hasUpdated||!this.didSSR)&&this.syncDefaultSelected(),super.willUpdate(e)}syncDefaultSelected(){if(`closest`in this&&!this.closest(`wa-combobox, wa-select`)?.hasInteracted&&this.defaultSelected){let e=this.selected;this.selected=this.defaultSelected,this.requestUpdate(`selected`,e)}}updated(e){e.has(`disabled`)&&(this.setAttribute(`aria-disabled`,this.disabled?`true`:`false`),this.customStates.set(`disabled`,this.disabled)),e.has(`selected`)&&(this.setAttribute(`aria-selected`,this.selected?`true`:`false`),this.customStates.set(`selected`,this.selected)),e.has(`value`)&&(typeof this.value!=`string`&&(this.value=String(this.value)),this.handleDefaultSlotChange()),e.has(`current`)&&this.customStates.set(`current`,this.current),super.updated(e)}async firstUpdated(e){if(super.firstUpdated(e),this.didSSR&&!this.hasUpdated&&await this.updateComplete,this.syncDefaultSelected(),this.selected&&!this.defaultSelected){let e=this.closest(`wa-select, wa-combobox`);e&&!e.hasInteracted&&(await customElements.whenDefined(e?.localName),await e.updateComplete,e.selectionChanged?.())}}updateDefaultLabel(){let e=this.cachedDefaultLabel;this.cachedDefaultLabel=Dn(this).trim(),this.isDefaultLabelDirty=!1;let t=this.cachedDefaultLabel!==e;return!this._label&&t&&this.requestUpdate(`label`,e),t}render(){let e=this.selected;return this.didSSR&&!this.hasUpdated?(this.updateComplete.then(()=>{this.requestUpdate()}),A):O`
      ${e?O`<wa-icon
            part="checked-icon"
            class="check"
            name="check"
            library="system"
            variant="solid"
            aria-hidden="true"
          ></wa-icon>`:O`<span part="checked-icon" class="check" aria-hidden="true"></span>`}
      <slot part="start" name="start" class="start"></slot>
      <slot part="label" class="label" @slotchange=${this.handleDefaultSlotChange}></slot>
      <slot part="end" name="end" class="end"></slot>
    `}};On.css=En,l([F(`.label`)],On.prototype,`defaultSlot`,2),l([P()],On.prototype,`current`,2),l([N({reflect:!0})],On.prototype,`value`,2),l([N({type:Boolean})],On.prototype,`disabled`,2),l([N({type:Boolean,attribute:!1})],On.prototype,`selected`,2),l([N({type:Boolean,attribute:`selected`})],On.prototype,`defaultSelected`,2),l([N()],On.prototype,`label`,1),On=l([M(`wa-option`)],On);var kn=b`
  :host {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    aspect-ratio: 1;
  }

  canvas {
    width: 100%;
    height: 100%;
    /* We force a near-instant transition so we can listen for transitionend when the color changes */
    transition: color 1ms;
  }

  span {
    /* We force a near-instant transition so we can listen for transitionend when the color changes */
    transition: color 1ms;
  }
`,An=function(e,t,n){},jn=class{static render(e,t,n){An(e,t,n)}};(function(e){function t(t,n,r,i){var a=e(r,n);a.addData(t),a.make(),i||=0;var o=a.getModuleCount(),s=a.getModuleCount()+2*i;function c(e,t){return e-=i,t-=i,e<0||e>=o||t<0||t>=o?!1:a.isDark(e,t)}return{text:t,level:n,version:r,moduleCount:s,isDark:c}}function n(e,n,r,i,a){r=Math.max(1,r||1),i=Math.min(40,i||40);for(var o=r;o<=i;o+=1)try{return t(e,n,o,a)}catch{}}function r(e,t,n){n.background&&(t.fillStyle=n.background,t.fillRect(n.left,n.top,n.size,n.size))}function i(e,t,n,r,i,a,o,s,c,l){o?e.moveTo(t+a,n):e.moveTo(t,n);function u(t,n,r,i,o,s,c){t?(e.lineTo(n+s,r+c),e.arcTo(n,r,i,o,a)):e.lineTo(n,r)}u(s,r,n,r,i,-a,0),u(c,r,i,t,i,0,-a),u(l,t,i,t,n,a,0),u(o,t,n,r,n,0,a)}function a(e,t,n,r,i,a,o,s,c,l){function u(t,n,r,i){e.moveTo(t+r,n),e.lineTo(t,n),e.lineTo(t,n+i),e.arcTo(t,n,t+r,n,a)}o&&u(t,n,a,a),s&&u(r,n,-a,a),c&&u(r,i,-a,-a),l&&u(t,i,a,-a)}function o(e,t,n,r,o,s,c,l){var u=e.isDark,d=r+s,f=o+s,p=c-1,m=c+1,h=l-1,g=l+1,_=Math.floor(Math.min(.5,Math.max(0,n.radius))*s),v=u(c,l),y=u(p,h),b=u(p,l),x=u(p,g),S=u(c,g),C=u(m,g),w=u(m,l),T=u(m,h),E=u(c,h);r=Math.round(r),o=Math.round(o),d=Math.round(d),f=Math.round(f),v?i(t,r,o,d,f,_,!b&&!E,!b&&!S,!w&&!S,!w&&!E):a(t,r,o,d,f,_,b&&E&&y,b&&S&&x,w&&S&&C,w&&E&&T)}function s(e,t,n,r){var i=e.moduleCount,a=n.size/i,s=0,l=0;t.beginPath();let u=7+n.quiet;for(s=0;s<i;s+=1)for(l=0;l<i;l+=1)(l<u&&s<u||l>=i-u&&s<u||l<u&&s>=i-u)===r&&o(e,t,n,n.left+l*a,n.top+s*a,a,s,l);c(t,n,r),t.fill()}function c(e,t,n){let r=n&&t.cornerFill||t.fill;if(typeof r==`string`){e.fillStyle=r;return}let i=r.type,a=r.position,o=r.colorStops,s;if(i===`linear-gradient`){let n=a.slice(0,4).map(e=>Math.round(e*t.size));s=e.createLinearGradient.apply(e,n)}else if(i===`radial-gradient`){let n=a.slice(0,6).map(e=>Math.round(e*t.size));s=e.createRadialGradient.apply(e,n)}else throw Error(`Unsupported fill`);o.forEach(([e,t])=>{s.addColorStop(e,t)}),e.fillStyle=s}function l(e,t,i){if(e=n(i.text,i.ecLevel,i.minVersion,i.maxVersion,i.quiet),!e)return null;var a=i.context||t?.getContext(`2d`);return a?(r(e,a,i),s(e,a,i,!0),s(e,a,i,!1),t):t}function u(e,t){var n=document.createElement(`canvas`);return n.width=t.size,n.height=t.size,l(e,n,t)}var d={minVersion:1,maxVersion:40,ecLevel:`L`,left:0,top:0,size:200,fill:`#000`,cornerFill:null,background:null,text:`no text`,radius:.5,quiet:0,image:null,imageEcCover:.5};An=function(e,t,r){var i=Object.assign({},d,e);i.minVersion=i.minVersion,i.maxVersion=i.maxVersion,i.ecLevel=i.ecLevel,i.left=i.left,i.top=i.top,i.size=i.size,i.fill=i.fill,i.background=i.background,i.text=i.text,i.radius=i.radius,i.quiet=i.quiet,i.cornerFill=i.cornerFill||i.fill,i.image=i.image,i.imageBackground=i.imageBackground,i.imageEcCover=i.imageEcCover,i.imagePadding=i.imagePadding;var a=n(i.text,i.ecLevel,i.minVersion,i.maxVersion,i.quiet);if(!a)return;r||=function(){};let o=function(){var e=t;if(t instanceof HTMLCanvasElement){(t.width!==i.size||t.height!==i.size)&&(t.width=i.size,t.height=i.size);let e=t.getContext(`2d`);e&&e.clearRect(0,0,t.width,t.height),l(a,t,i)}else if(i.context)i.context.clearRect(0,0,i.size,i.size),l(a,null,i);else if(a){let n=u(a,i);n&&(e=n,t.appendChild(e))}return e};if(i.image){let e=new Image;e.onload=function(){if(!a)return;let t=i.imageEcCover??d.imageEcCover,n=a.moduleCount-i.quiet*2,s=i.size/n,c=e.naturalWidth/e.naturalHeight,l=i.size*t;l=Math.min(l,l*c);let u=i.size*t;u=Math.min(u,u/c);let f=n*n-172,p={L:.07,M:.15,Q:.25,H:.3}[i.ecLevel]*t*f|0;var m=Math.min(n,Math.sqrt(p*c)|0,l),h=m/c|0;h>n&&(h=n,m=h*c|0),h=Math.min(h,u);let g=a.moduleCount/2-m/2|0,_=a.moduleCount/2-h/2|0,v=a.isDark;a.isDark=function(e,t){return g<=t&&t<g+m&&_<=e&&e<_+h?!1:v(e,t)};let y=Math.min(m,h*c)-i.quiet,b=Math.min(h,m/c)-i.quiet,x=g+(m-y)/2-i.quiet,S=_+(h-b)/2-i.quiet,C=x*s,w=S*s,T=y*s,E=b*s,ee=o().getContext(`2d`);ee&&(ee.fillStyle=i.imageBackground||`transparent`,ee.fillRect(C-4,w-4,T+8,E+8),ee.drawImage(e,C,w,T,E)),r()},e.onerror=()=>{o(),r()},e.src=i.image}else o(),r()}})(function(){return function(){function e(e,t){var r=e,a=n[t],u=null,d=0,f=null,p=[],m={},h=function(e,t){d=r*4+17,u=function(e){for(var t=Array(e),n=0;n<e;n+=1){t[n]=Array(e);for(var r=0;r<e;r+=1)t[n][r]=null}return t}(d),g(0,0),g(d-7,0),g(0,d-7),y(),v(),x(e,t),r>=7&&b(e),f??=w(r,a,p),S(f,t)},g=function(e,t){if(u!=null){for(var n=-1;n<=7;n+=1)if(!(e+n<=-1||d<=e+n))for(var r=-1;r<=7;r+=1)t+r<=-1||d<=t+r||(0<=n&&n<=6&&(r==0||r==6)||0<=r&&r<=6&&(n==0||n==6)||2<=n&&n<=4&&2<=r&&r<=4?u[e+n][t+r]=!0:u[e+n][t+r]=!1)}},_=function(){for(var e=0,t=0,n=0;n<8;n+=1){h(!0,n);var r=i.getLostPoint(m);(n==0||e>r)&&(e=r,t=n)}return t},v=function(){if(u){for(var e=8;e<d-8;e+=1)u[e][6]??(u[e][6]=e%2==0);for(var t=8;t<d-8;t+=1)u[6][t]??(u[6][t]=t%2==0)}},y=function(){if(u)for(var e=i.getPatternPosition(r),t=0;t<e.length;t+=1)for(var n=0;n<e.length;n+=1){var a=e[t],o=e[n];if(u[a][o]==null)for(var s=-2;s<=2;s+=1)for(var c=-2;c<=2;c+=1)u[a+s][o+c]=s==-2||s==2||c==-2||c==2||s==0&&c==0}},b=function(e){if(u){for(var t=i.getBCHTypeNumber(r),n=0;n<18;n+=1){var a=!e&&(t>>n&1)==1;u[Math.floor(n/3)][n%3+d-8-3]=a}for(var n=0;n<18;n+=1){var a=!e&&(t>>n&1)==1;u[n%3+d-8-3][Math.floor(n/3)]=a}}},x=function(e,t){var n=a<<3|t,r=i.getBCHTypeInfo(n);if(u){for(var o=0;o<15;o+=1){let t=!e&&(r>>o&1)==1;u[o<6?o:o<8?o+1:d-15+o][8]=t,u[8][o<8?d-o-1:o<9?15-o:14-o]=t}u[d-8][8]=!e}},S=function(e,t){for(var n=-1,r=d-1,a=7,o=0,s=i.getMaskFunction(t),c=d-1;c>0;c-=2)for(c==6&&--c;;){for(var l=0;l<2;l+=1)if(u&&u[r][c-l]==null){var f=!1;o<e.length&&(f=(e[o]>>>a&1)==1),s(r,c-l)&&(f=!f),u[r][c-l]=f,--a,a==-1&&(o+=1,a=7)}if(r+=n,r<0||d<=r){r-=n,n=-n;break}}},C=function(e,t){for(var n=0,r=0,a=0,s=Array(t.length),c=Array(t.length),l=0;l<t.length;l+=1){var u=t[l].dataCount,d=t[l].totalCount-u;r=Math.max(r,u),a=Math.max(a,d),s[l]=Array(u);for(var f=0;f<s[l].length;f+=1)s[l][f]=255&e.getBuffer()[f+n];n+=u;var p=i.getErrorCorrectPolynomial(d),m=o(s[l],p.getLength()-1).mod(p);c[l]=Array(p.getLength()-1);for(var f=0;f<c[l].length;f+=1){var h=f+m.getLength()-c[l].length;c[l][f]=h>=0?m.getAt(h):0}}for(var g=0,f=0;f<t.length;f+=1)g+=t[f].totalCount;for(var _=Array(g),v=0,f=0;f<r;f+=1)for(var l=0;l<t.length;l+=1)f<s[l].length&&(_[v]=s[l][f],v+=1);for(var f=0;f<a;f+=1)for(var l=0;l<t.length;l+=1)f<c[l].length&&(_[v]=c[l][f],v+=1);return _},w=function(e,t,n){for(var r=s.getRSBlocks(e,t),a=c(),o=0;o<n.length;o+=1){var l=n[o];a.put(l.getMode(),4),a.put(l.getLength(),i.getLengthInBits(l.getMode(),e)),l.write(a)}for(var u=0,o=0;o<r.length;o+=1)u+=r[o].dataCount;if(a.getLengthInBits()>u*8)throw Error(`code length overflow. (`+a.getLengthInBits()+`>`+u*8+`)`);for(a.getLengthInBits()+4<=u*8&&a.put(0,4);a.getLengthInBits()%8!=0;)a.putBit(!1);for(;!(a.getLengthInBits()>=u*8||(a.put(236,8),a.getLengthInBits()>=u*8));)a.put(17,8);return C(a,r)};return m.addData=function(e){var t=l(e);p.push(t),f=null},m.isDark=function(e,t){if(!u)throw Error(`_modules is null`);if(e<0||d<=e||t<0||d<=t)throw Error(e+`,`+t);return u[e][t]},m.getModuleCount=function(){return d},m.make=function(){h(!1,_())},m}e.stringToBytes=function(e){return new TextEncoder().encode(e)};var t={MODE_8BIT_BYTE:4},n={L:1,M:0,Q:3,H:2},r={PATTERN000:0,PATTERN001:1,PATTERN010:2,PATTERN011:3,PATTERN100:4,PATTERN101:5,PATTERN110:6,PATTERN111:7},i=function(){var e=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],n=1335,i=7973,s=21522,c={},l=function(e){for(var t=0;e!=0;)t+=1,e>>>=1;return t};return c.getBCHTypeInfo=function(e){for(var t=e<<10;l(t)-l(n)>=0;)t^=n<<l(t)-l(n);return(e<<10|t)^s},c.getBCHTypeNumber=function(e){for(var t=e<<12;l(t)-l(i)>=0;)t^=i<<l(t)-l(i);return e<<12|t},c.getPatternPosition=function(t){return e[t-1]},c.getMaskFunction=function(e){switch(e){case r.PATTERN000:return function(e,t){return(e+t)%2==0};case r.PATTERN001:return function(e,t){return e%2==0};case r.PATTERN010:return function(e,t){return t%3==0};case r.PATTERN011:return function(e,t){return(e+t)%3==0};case r.PATTERN100:return function(e,t){return(Math.floor(e/2)+Math.floor(t/3))%2==0};case r.PATTERN101:return function(e,t){return e*t%2+e*t%3==0};case r.PATTERN110:return function(e,t){return(e*t%2+e*t%3)%2==0};case r.PATTERN111:return function(e,t){return(e*t%3+(e+t)%2)%2==0};default:throw Error(`bad maskPattern:`+e)}},c.getErrorCorrectPolynomial=function(e){for(var t=o([1],0),n=0;n<e;n+=1)t=t.multiply(o([1,a.gexp(n)],0));return t},c.getLengthInBits=function(e,n){if(e!=t.MODE_8BIT_BYTE||n<1||n>40)throw Error(`mode: `+e+`; type: `+n);return n<10?8:16},c.getLostPoint=function(e){for(var t=e.getModuleCount(),n=0,r=0;r<t;r+=1)for(var i=0;i<t;i+=1){for(var a=0,o=e.isDark(r,i),s=-1;s<=1;s+=1)if(!(r+s<0||t<=r+s))for(var c=-1;c<=1;c+=1)i+c<0||t<=i+c||(s!=0||c!=0)&&o==e.isDark(r+s,i+c)&&(a+=1);a>5&&(n+=3+a-5)}for(var r=0;r<t-1;r+=1)for(var i=0;i<t-1;i+=1){var l=0;e.isDark(r,i)&&(l+=1),e.isDark(r+1,i)&&(l+=1),e.isDark(r,i+1)&&(l+=1),e.isDark(r+1,i+1)&&(l+=1),(l==0||l==4)&&(n+=3)}for(var r=0;r<t;r+=1)for(var i=0;i<t-6;i+=1)e.isDark(r,i)&&!e.isDark(r,i+1)&&e.isDark(r,i+2)&&e.isDark(r,i+3)&&e.isDark(r,i+4)&&!e.isDark(r,i+5)&&e.isDark(r,i+6)&&(n+=40);for(var i=0;i<t;i+=1)for(var r=0;r<t-6;r+=1)e.isDark(r,i)&&!e.isDark(r+1,i)&&e.isDark(r+2,i)&&e.isDark(r+3,i)&&e.isDark(r+4,i)&&!e.isDark(r+5,i)&&e.isDark(r+6,i)&&(n+=40);for(var u=0,i=0;i<t;i+=1)for(var r=0;r<t;r+=1)e.isDark(r,i)&&(u+=1);var d=Math.abs(100*u/t/t-50)/5;return n+=d*10,n},c}(),a=function(){for(var e=Array(256),t=Array(256),n=0;n<8;n+=1)t[n]=1<<n;for(var n=8;n<256;n+=1)t[n]=t[n-4]^t[n-5]^t[n-6]^t[n-8];for(var n=0;n<255;n+=1)e[t[n]]=n;var r={};return r.glog=function(t){if(t<1)throw Error(`glog(`+t+`)`);return e[t]},r.gexp=function(e){for(;e<0;)e+=255;for(;e>=256;)e-=255;return t[e]},r}();function o(e,t){if(e.length===void 0)throw Error(e.length+`/`+t);var n=function(){for(var n=0;n<e.length&&e[n]==0;)n+=1;for(var r=Array(e.length-n+t),i=0;i<e.length-n;i+=1)r[i]=e[i+n];return r}(),r={};return r.getAt=function(e){return n[e]},r.getLength=function(){return n.length},r.multiply=function(e){for(var t=Array(r.getLength()+e.getLength()-1),n=0;n<r.getLength();n+=1)for(var i=0;i<e.getLength();i+=1)t[n+i]^=a.gexp(a.glog(r.getAt(n))+a.glog(e.getAt(i)));return o(t,0)},r.mod=function(e){if(r.getLength()-e.getLength()<0)return r;for(var t=a.glog(r.getAt(0))-a.glog(e.getAt(0)),n=Array(r.getLength()),i=0;i<r.getLength();i+=1)n[i]=r.getAt(i);for(var i=0;i<e.getLength();i+=1)n[i]^=a.gexp(a.glog(e.getAt(i))+t);return o(n,0).mod(e)},r}var s=function(){var e=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],t=function(e,t){var n={};return n.totalCount=e,n.dataCount=t,n},r={},i=function(t,r){switch(r){case n.L:return e[(t-1)*4+0];case n.M:return e[(t-1)*4+1];case n.Q:return e[(t-1)*4+2];case n.H:return e[(t-1)*4+3];default:return}};return r.getRSBlocks=function(e,n){var r=i(e,n);if(r===void 0)throw Error(`bad rs block @ typeNumber:`+e+`/errorCorrectLevel:`+n);for(var a=r.length/3,o=[],s=0;s<a;s+=1)for(var c=r[s*3+0],l=r[s*3+1],u=r[s*3+2],d=0;d<c;d+=1)o.push(t(l,u));return o},r}(),c=function(){var e=[],t=0,n={};return n.getBuffer=function(){return e},n.getAt=function(t){return(e[Math.floor(t/8)]>>>7-t%8&1)==1},n.put=function(e,t){for(var r=0;r<t;r+=1)n.putBit((e>>>t-r-1&1)==1)},n.getLengthInBits=function(){return t},n.putBit=function(n){var r=Math.floor(t/8);e.length<=r&&e.push(0),n&&(e[r]|=128>>>t%8),t+=1},n},l=function(n){var r=t.MODE_8BIT_BYTE,i=e.stringToBytes(n),a={};return a.getMode=function(){return r},a.getLength=function(e){return i.length},a.write=function(e){for(var t=0;t<i.length;t+=1)e.put(i[t],8)},a};return e}()}());var Mn=`important`,Nn=` !`+Mn,Pn=Et(class extends Dt{constructor(e){if(super(e),e.type!==Tt.ATTRIBUTE||e.name!==`style`||e.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(e){return Object.keys(e).reduce((t,n)=>{let r=e[n];return r==null?t:t+`${n=n.includes(`-`)?n:n.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,`-$&`).toLowerCase()}:${r};`},``)}update(e,[t]){let{style:n}=e.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(t)),this.render(t);for(let e of this.ft)t[e]??(this.ft.delete(e),e.includes(`-`)?n.removeProperty(e):n[e]=null);for(let e in t){let r=t[e];if(r!=null){this.ft.add(e);let t=typeof r==`string`&&r.endsWith(Nn);e.includes(`-`)||t?n.setProperty(e,t?r.slice(0,-11):r,t?Mn:``):n[e]=r}}return k}}),W=class extends I{constructor(){super(...arguments),this.value=``,this.label=``,this.size=128,this.fill=``,this.background=``,this.radius=0,this.errorCorrection=`H`,this.image=null,this.imageBackground=null,this.imageCoverage=null,this.imagePadding=null,this.computedStyle=null}updated(e){super.updated(e),this.generate()}generate(){if(!this.hasUpdated)return;this.canvas.style.maxWidth=`${this.size}px`,this.canvas.style.maxHeight=`${this.size}px`,this.computedStyle||=getComputedStyle(this);let e=this.computedStyle,t=this.shadowRoot?.querySelector(`span`);t&&(this.spanComputedStyle||=getComputedStyle(t)),jn.render({text:this.value,radius:this.radius,ecLevel:this.errorCorrection,fill:this.fill||e.color,background:this.background||null,size:this.size*2,image:this.image,imageEcCover:this.imageCoverage,imagePadding:this.imagePadding,imageBackground:this.imageBackground||this.background,cornerFill:this.spanComputedStyle?.color},this.canvas)}render(){return O`
      <canvas
        part="base qr-code"
        class="qr-code"
        role="img"
        aria-label=${this.label?.length>0?this.label:this.value}
        style=${Pn({maxWidth:`${this.size}px`,maxHeight:`${this.size}px`,minWidth:`${this.size}px`,minHeight:`${this.size}px`})}
        @transitionend=${e=>{e.propertyName===`color`&&this.generate()}}
      >
        <span style="color: var(--corner-color);"></span>
      </canvas>
    `}};W.css=kn,l([F(`canvas`)],W.prototype,`canvas`,2),l([N()],W.prototype,`value`,2),l([N()],W.prototype,`label`,2),l([N({type:Number})],W.prototype,`size`,2),l([N()],W.prototype,`fill`,2),l([N()],W.prototype,`background`,2),l([N({type:Number})],W.prototype,`radius`,2),l([N({attribute:`error-correction`})],W.prototype,`errorCorrection`,2),l([N()],W.prototype,`image`,2),l([N({attribute:`image-background`})],W.prototype,`imageBackground`,2),l([N({attribute:`image-coverage`,type:Number})],W.prototype,`imageCoverage`,2),l([N({attribute:`image-padding`,type:Number})],W.prototype,`imagePadding`,2),W=l([M(`wa-qr-code`)],W);var Fn=b`
  :host {
    --tag-max-size: 10ch;
    --show-duration: var(--wa-transition-fast);
    --hide-duration: var(--wa-transition-fast);
  }

  /* Add ellipses to multi select options */
  :host wa-tag::part(content) {
    display: initial;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
    max-width: var(--tag-max-size);
  }

  :host .disabled [part~='combobox'] {
    opacity: 0.5;
    cursor: not-allowed;
    outline: none;
  }

  :host .enabled:is(.open, :focus-within) [part~='combobox'] {
    outline-color: var(--wa-color-focus);
  }

  /** The popup */
  .select {
    flex: 1 1 auto;
    display: inline-flex;
    width: 100%;
    position: relative;
    vertical-align: middle;

    /* Pass through from select to the popup */
    --show-duration: inherit;
    --hide-duration: inherit;

    &::part(popup) {
      z-index: 900;
    }

    &[data-current-placement^='top']::part(popup) {
      transform-origin: bottom;
    }

    &[data-current-placement^='bottom']::part(popup) {
      transform-origin: top;
    }
  }

  /* Combobox */
  .combobox {
    flex: 1;
    display: flex;
    width: 100%;
    min-width: 0;
    align-items: center;
    justify-content: start;

    min-height: var(--wa-form-control-height);

    background-color: var(--wa-form-control-background-color);
    border-color: var(--wa-form-control-border-color);
    border-radius: var(--wa-form-control-border-radius);
    border-style: var(--wa-form-control-border-style);
    border-width: var(--wa-form-control-border-width);
    color: var(--wa-form-control-value-color);
    cursor: pointer;
    font-family: inherit;
    font-weight: var(--wa-form-control-value-font-weight);
    line-height: var(--wa-form-control-value-line-height);
    overflow: hidden;
    padding: 0 var(--wa-form-control-padding-inline);
    position: relative;
    vertical-align: middle;
    transition:
      background-color var(--wa-transition-normal),
      border-color var(--wa-transition-normal),
      outline-color var(--wa-transition-fast);
    transition-timing-function: var(--wa-transition-easing);
    outline: var(--wa-focus-ring-style) var(--wa-focus-ring-width) transparent;
    outline-offset: var(--wa-focus-ring-offset);

    /* Pills */
    :host([pill]) & {
      border-radius: var(--wa-border-radius-pill);
    }
  }

  /* Appearance modifiers */
  :host([appearance='outlined']) .combobox {
    background-color: var(--wa-form-control-background-color);
    border-color: var(--wa-form-control-border-color);
  }

  :host([appearance='filled']) .combobox {
    background-color: var(--wa-color-neutral-fill-quiet);
    border-color: var(--wa-color-neutral-fill-quiet);
  }

  :host([appearance='filled-outlined']) .combobox {
    background-color: var(--wa-color-neutral-fill-quiet);
    border-color: var(--wa-form-control-border-color);
  }

  .display-input {
    position: relative;
    width: 100%;
    font: inherit;
    border: none;
    background: none;
    line-height: var(--wa-form-control-value-line-height);
    color: var(--wa-form-control-value-color);
    cursor: inherit;
    overflow: hidden;
    padding: 0;
    margin: 0;
    -webkit-appearance: none;

    &:focus {
      outline: none;
    }

    &::placeholder {
      color: var(--wa-form-control-placeholder-color);
    }
  }

  /* Manage spacing when tags are present */
  :host([multiple]) {
    --_padding-with-tags: calc(var(--wa-form-control-height) * 0.1 - var(--wa-form-control-border-width));

    & .combobox:has(.tags wa-tag) {
      padding-block: var(--_padding-with-tags);
      padding-inline-start: var(--_padding-with-tags);
    }
  }

  /* Visually hide the display input when multiple is enabled */
  :host([multiple]) .combobox:has(.tags wa-tag) .display-input {
    position: absolute;
    z-index: -1;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
  }

  .value-input {
    position: absolute;
    z-index: -1;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    padding: 0;
    margin: 0;
  }

  .tags {
    display: flex;
    flex: 1;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.25em;

    /* Nested inside the box, so a step down from the box's radius */
    & wa-tag:not([pill]) {
      border-radius: var(--wa-border-radius-s);
    }

    .disabled & {
      cursor: not-allowed !important;
    }
  }

  /* Start and End */

  .start,
  .end {
    flex: 0;
    display: inline-flex;
    align-items: center;
    color: var(--wa-color-neutral-on-quiet);
  }

  .end::slotted(*) {
    margin-inline-start: var(--wa-form-control-padding-inline);
  }

  .start::slotted(*) {
    margin-inline-end: var(--wa-form-control-padding-inline);
  }

  :host([multiple]) .combobox:has(.tags wa-tag) .start::slotted(*) {
    margin-inline-start: calc(var(--wa-form-control-padding-inline) - var(--_padding-with-tags));
  }

  /* Clear button */
  [part~='clear-button'] {
    flex: 0 0 auto;
    display: inline-flex;
    align-self: stretch;
    align-items: center;
    justify-content: center;
    inline-size: 1.5em;
    font-size: inherit;
    color: var(--wa-color-neutral-on-quiet);
    border: none;
    background: none;
    padding: 0;
    transition: color var(--wa-transition-normal);
    cursor: pointer;
    /* The box is wider than the glyph, so overhang half that growth on each side. Keeps the glyph
       on the same trailing axis as the segmented-field pickers' clear buttons. */
    margin-inline-start: calc(var(--wa-form-control-padding-inline) - 0.125em);
    margin-inline-end: -0.125em;

    &:focus {
      outline: none;
    }

    @media (hover: hover) {
      &:hover {
        color: color-mix(in oklab, currentColor, var(--wa-color-mix-hover));
      }
    }

    &:active {
      color: color-mix(in oklab, currentColor, var(--wa-color-mix-active));
    }
  }

  /* Expand icon */
  .expand-icon {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    color: var(--wa-color-neutral-on-quiet);
    transition: rotate var(--wa-transition-slow) var(--wa-transition-easing);
    rotate: 0deg;
    margin-inline-start: var(--wa-form-control-padding-inline);

    .open & {
      rotate: -180deg;
    }
  }

  /* Listbox */
  .listbox {
    display: block;
    position: relative;
    font: inherit;
    box-shadow: var(--wa-shadow-m);
    background: var(--wa-color-surface-raised);
    border-color: var(--wa-color-surface-border);
    border-radius: var(--wa-border-radius-m);
    border-style: var(--wa-border-style);
    border-width: var(--wa-border-width-s);
    padding: 0.25em;
    overflow: auto;
    overscroll-behavior: none;

    /* Make sure it adheres to the popup's auto size */
    max-width: var(--auto-size-available-width);
    max-height: var(--auto-size-available-height);

    &::slotted(wa-divider) {
      --spacing: 0.5em;
    }
  }

  /* Space options with half the listbox's padding */
  .listbox slot:not([name]) {
    display: flex;
    flex-direction: column;
    gap: 0.125em;
  }

  slot:not([name])::slotted(small) {
    display: block;
    font-size: var(--wa-font-size-smaller);
    font-weight: var(--wa-font-weight-semibold);
    color: var(--wa-color-text-quiet);
    padding-block: 0.5em;
    padding-inline: 2.25em;
  }
`;function In(e,t){return{top:Math.round(e.getBoundingClientRect().top-t.getBoundingClientRect().top),left:Math.round(e.getBoundingClientRect().left-t.getBoundingClientRect().left)}}function Ln(e,t,n=`vertical`,r=`smooth`){let i=In(e,t),a=i.top+t.scrollTop,o=i.left+t.scrollLeft,s=t.scrollLeft,c=t.scrollLeft+t.offsetWidth,l=t.scrollTop,u=t.scrollTop+t.offsetHeight;(n===`horizontal`||n===`both`)&&(o<s?t.scrollTo({left:o,behavior:r}):o+e.clientWidth>c&&t.scrollTo({left:o-t.offsetWidth+e.clientWidth,behavior:r})),(n===`vertical`||n===`both`)&&(a<l?t.scrollTo({top:a,behavior:r}):a+e.clientHeight>u&&t.scrollTo({top:a-t.offsetHeight+e.clientHeight,behavior:r}))}var Rn=class extends Event{constructor(){super(`wa-show`,{bubbles:!0,cancelable:!0,composed:!0})}},zn=class extends Event{constructor(e){super(`wa-hide`,{bubbles:!0,cancelable:!0,composed:!0}),this.detail=e}},Bn=class extends Event{constructor(){super(`wa-after-hide`,{bubbles:!0,cancelable:!1,composed:!0})}},Vn=class extends Event{constructor(){super(`wa-after-show`,{bubbles:!0,cancelable:!1,composed:!0})}},Hn=[];function Un(e){Wn(e),Hn.push(e)}function Wn(e){for(let t=Hn.length-1;t>=0;t--)if(Hn[t]===e){Hn.splice(t,1);break}}function Gn(e){return Hn.length>0&&Hn[Hn.length-1]===e}var Kn=(e={})=>{let{validationElement:t,validationProperty:n}=e;t||typeof document<`u`&&`createElement`in document&&(t=Object.assign(document.createElement(`input`),{required:!0})),n||=`value`;let r={observedAttributes:[`required`],message:t?.validationMessage,checkValidity(e){let t={message:``,isValid:!0,invalidKeys:[]};return(e.required??e.hasAttribute(`required`))&&(e[n]||(t.message=typeof r.message==`function`?r.message(e):r.message||``,t.isValid=!1,t.invalidKeys.push(`valueMissing`))),t}};return r};function qn(e,t){return new Promise(n=>{function r(i){i.target===e&&(e.removeEventListener(t,r),n())}e.addEventListener(t,r)})}function Jn(e,t){return new Promise(n=>{let r=new AbortController,{signal:i}=r;if(e.classList.contains(t))return;e.classList.add(t);let a=!1,o=()=>{a||(a=!0,e.classList.remove(t),n(),r.abort())};e.addEventListener(`animationend`,o,{once:!0,signal:i}),e.addEventListener(`animationcancel`,o,{once:!0,signal:i}),requestAnimationFrame(()=>{!a&&e.getAnimations().length===0&&o()})})}var Yn=class extends Dt{constructor(e){if(super(e),this.it=A,e.type!==Tt.CHILD)throw Error(this.constructor.directiveName+`() can only be used in child bindings`)}render(e){if(e===A||e==null)return this._t=void 0,this.it=e;if(e===k)return e;if(typeof e!=`string`)throw Error(this.constructor.directiveName+`() called with a non-string value`);if(e===this.it)return this._t;this.it=e;let t=[e];return t.raw=t,this._t={_$litType$:this.constructor.resultType,strings:t,values:[]}}};Yn.directiveName=`unsafeHTML`,Yn.resultType=1;var Xn=Et(Yn),G=class extends L{constructor(){super(...arguments),this.assumeInteractionOn=[`blur`,`input`],this.cachedOptions=null,this.hasSlotController=new ot(this,`hint`,`label`),this.localize=new wt(this),this.selectionOrder=new Map,this.typeToSelectString=``,this.slotChangePending=!1,this.displayLabel=``,this.selectedOptions=[],this.name=``,this._defaultValue=null,this.size=`m`,this.placeholder=``,this.multiple=!1,this.maxOptionsVisible=3,this.disabled=!1,this.withClear=!1,this.open=!1,this.appearance=`outlined`,this.pill=!1,this.label=``,this.placement=`bottom`,this.hint=``,this.withLabel=!1,this.withHint=!1,this.required=!1,this.getTag=e=>O`
        <wa-tag
          part="tag"
          exportparts="
            base:tag__base,
            content:tag__content,
            remove-button:tag__remove-button,
            remove-button__base:tag__remove-button__base
          "
          ?pill=${this.pill}
          size=${this.size}
          with-remove
          data-value=${e.value}
          @wa-remove=${t=>this.handleTagRemove(t,e)}
        >
          ${e.label}
        </wa-tag>
      `,this.handleDocumentFocusIn=e=>{let t=e.composedPath();this&&!t.includes(this)&&this.hide()},this.handleDocumentKeyDown=e=>{let t=e.target,n=t.closest(`[part~="clear-button"]`)!==null,r=t.closest(`wa-button`)!==null;if(!(n||r)){if(e.key===`Escape`&&this.open&&Gn(this)&&(e.preventDefault(),e.stopPropagation(),this.hide(),this.displayInput.focus({preventScroll:!0})),e.key===`Enter`||e.key===` `&&this.typeToSelectString===``){if(e.preventDefault(),e.stopImmediatePropagation(),!this.open){this.show();return}this.currentOption&&!this.currentOption.disabled&&(this.valueHasChanged=!0,this.hasInteracted=!0,this.multiple?this.toggleOptionSelection(this.currentOption):this.setSelectedOptions(this.currentOption),this.updateComplete.then(()=>{this.dispatchEvent(new InputEvent(`input`,{bubbles:!0,composed:!0})),this.dispatchEvent(new Event(`change`,{bubbles:!0,composed:!0}))}),this.multiple||(this.hide(),this.displayInput.focus({preventScroll:!0})));return}if([`ArrowUp`,`ArrowDown`,`Home`,`End`].includes(e.key)){let t=this.getAllOptions(),n=t.indexOf(this.currentOption),r=Math.max(0,n);if(e.preventDefault(),!this.open&&(this.show(),this.currentOption))return;e.key===`ArrowDown`?(r=n+1,r>t.length-1&&(r=0)):e.key===`ArrowUp`?(r=n-1,r<0&&(r=t.length-1)):e.key===`Home`?r=0:e.key===`End`&&(r=t.length-1),this.setCurrentOption(t[r])}if(e.key?.length===1||e.key===`Backspace`){let t=this.getAllOptions();if(e.metaKey||e.ctrlKey||e.altKey)return;if(!this.open){if(e.key===`Backspace`)return;this.show()}e.stopPropagation(),e.preventDefault(),clearTimeout(this.typeToSelectTimeout),this.typeToSelectTimeout=window.setTimeout(()=>this.typeToSelectString=``,1e3),e.key===`Backspace`?this.typeToSelectString=this.typeToSelectString.slice(0,-1):this.typeToSelectString+=e.key.toLowerCase();for(let e of t)if(e.label.toLowerCase().startsWith(this.typeToSelectString)){this.setCurrentOption(e);break}}}},this.handleDocumentMouseDown=e=>{let t=e.composedPath();this&&!t.includes(this)&&this.hide()}}static get validators(){let e=[Kn({validationElement:Object.assign(document.createElement(`select`),{required:!0})})];return[...super.validators,...e]}get validationTarget(){return this.valueInput}set defaultValue(e){this._defaultValue=this.convertDefaultValue(e)}get defaultValue(){return this.convertDefaultValue(this._defaultValue)}rawValuesEqual(e,t){return e==null&&t==null?!0:e==null||t==null||e.length!==t.length?!1:e.every((e,n)=>e===t[n])}convertDefaultValue(e){return!(this.multiple||this.hasAttribute(`multiple`))&&Array.isArray(e)&&(e=e[0]),e}set value(e){let t=this.value;e instanceof FormData&&(e=e.getAll(this.name)),e!=null&&!Array.isArray(e)&&(e=[e]);let n=this._value;this._value=e??null,this.rawValuesEqual(n,this._value)||(this.valueHasChanged=!0,this.requestUpdate(`value`,t))}get value(){let e=this._value??this.defaultValue??null;e!=null&&(e=Array.isArray(e)?e:[e]),this.optionValues=new Set(this.getAllOptions().filter(e=>!e.disabled).map(e=>e.value));let t=e;return e!=null&&(t=e.filter(e=>this.optionValues.has(e)),t=this.multiple?t:t[0],t??=null),t}handleSizeChange(){ut(this.localName,this.size)}connectedCallback(){super.connectedCallback(),this.processSlotChange(),this.open=!1}disconnectedCallback(){super.disconnectedCallback(),this.removeOpenListeners(),this.cachedOptions=null}updateDefaultValue(){let e=this.getAllOptions().filter(e=>e.hasAttribute(`selected`)||e.defaultSelected);if(e.length>0){let t=e.map(e=>e.value);this._defaultValue=this.multiple?t:t[0]}this.hasAttribute(`value`)&&(this._defaultValue=this.getAttribute(`value`)||null)}addOpenListeners(){document.addEventListener(`focusin`,this.handleDocumentFocusIn),document.addEventListener(`keydown`,this.handleDocumentKeyDown),document.addEventListener(`mousedown`,this.handleDocumentMouseDown),Un(this),this.getRootNode()!==document&&this.getRootNode().addEventListener(`focusin`,this.handleDocumentFocusIn)}removeOpenListeners(){document.removeEventListener(`focusin`,this.handleDocumentFocusIn),document.removeEventListener(`keydown`,this.handleDocumentKeyDown),document.removeEventListener(`mousedown`,this.handleDocumentMouseDown),Wn(this),this.getRootNode()!==document&&this.getRootNode().removeEventListener(`focusin`,this.handleDocumentFocusIn)}handleFocus(){this.displayInput.setSelectionRange(0,0)}handleLabelClick(){this.displayInput.focus()}handleComboboxClick(e){e.preventDefault()}handleComboboxMouseDown(e){let t=e.composedPath().some(e=>e instanceof Element&&e.tagName.toLowerCase()===`wa-button`);this.disabled||t||(e.preventDefault(),this.displayInput.focus({preventScroll:!0}),this.open=!this.open)}handleComboboxKeyDown(e){e.stopPropagation(),this.handleDocumentKeyDown(e)}handleClearClick(e){e.stopPropagation(),this.hasInteracted=!0,this.valueHasChanged=!0,this.value!==null&&(this.displayLabel=``,this.selectionOrder.clear(),this.setSelectedOptions([]),this.displayInput.focus({preventScroll:!0}),this.updateComplete.then(()=>{this.dispatchEvent(new bn),this.dispatchEvent(new InputEvent(`input`,{bubbles:!0,composed:!0})),this.dispatchEvent(new Event(`change`,{bubbles:!0,composed:!0}))}))}handleClearMouseDown(e){e.stopPropagation(),e.preventDefault()}handleOptionClick(e){let t=e.target.closest(`wa-option`);t&&!t.disabled&&(this.hasInteracted=!0,this.valueHasChanged=!0,this.multiple?this.toggleOptionSelection(t):this.setSelectedOptions(t),this.updateComplete.then(()=>this.displayInput.focus({preventScroll:!0})),this.requestUpdate(`value`),this.updateComplete.then(()=>{this.dispatchEvent(new InputEvent(`input`,{bubbles:!0,composed:!0})),this.dispatchEvent(new Event(`change`,{bubbles:!0,composed:!0}))}),this.multiple||(this.hide(),this.displayInput.focus({preventScroll:!0})))}handleDefaultSlotChange(){this.slotChangePending||(this.slotChangePending=!0,queueMicrotask(()=>{this.slotChangePending=!1,this.processSlotChange()}))}processSlotChange(){if(customElements.get(`wa-option`)||customElements.whenDefined(`wa-option`).then(()=>this.handleDefaultSlotChange()),this.didSSR&&!this.hasUpdated){this.updateComplete.then(()=>{this.handleDefaultSlotChange()});return}this.cachedOptions=null;let e=this.getAllOptions();this.updateDefaultValue();let t=this.value;if(t==null||!this.valueHasChanged&&!this.hasInteracted){this.selectionChanged();return}Array.isArray(t)||(t=[t]);let n=e.filter(e=>t.includes(e.value));this.setSelectedOptions(n)}handleTagRemove(e,t){if(e.stopPropagation(),this.disabled)return;this.hasInteracted=!0,this.valueHasChanged=!0;let n=t;if(!n){let t=e.target.closest(`wa-tag[data-value]`);if(t){let e=t.dataset.value;n=this.selectedOptions.find(t=>t.value===e)}}n&&(this.toggleOptionSelection(n,!1),this.updateComplete.then(()=>{this.dispatchEvent(new InputEvent(`input`,{bubbles:!0,composed:!0})),this.dispatchEvent(new Event(`change`,{bubbles:!0,composed:!0}))}))}getAllOptions(){return this.cachedOptions?this.cachedOptions:this?.querySelectorAll?(this.cachedOptions=[...this.querySelectorAll(`wa-option`)],this.cachedOptions):[]}getFirstOption(){return this.querySelector(`wa-option`)}setCurrentOption(e){this.getAllOptions().forEach(e=>{e.current=!1,e.tabIndex=-1}),e&&(this.currentOption=e,e.current=!0,e.tabIndex=0,e.focus({preventScroll:!0}),this.open&&!this.listbox.hidden&&Ln(e,this.listbox,`vertical`,`auto`))}setSelectedOptions(e){let t=this.getAllOptions(),n=Array.isArray(e)?e:[e];t.forEach(e=>{n.includes(e)||(e.selected=!1)}),n.length&&n.forEach(e=>e.selected=!0),this.selectionChanged()}toggleOptionSelection(e,t){e.selected=t===!0||t===!1?t:!e.selected,this.selectionChanged()}selectionChanged(){let e=this.getAllOptions().filter(e=>{if(!this.hasInteracted&&!this.valueHasChanged){let t=this.defaultValue,n=Array.isArray(t)?t:[t];return e.hasAttribute(`selected`)||e.defaultSelected||e.selected||n?.includes(e.value)}return e.selected}),t=new Set(e.map(e=>e.value));for(let e of this.selectionOrder.keys())t.has(e)||this.selectionOrder.delete(e);let n=(this.selectionOrder.size>0?Math.max(...this.selectionOrder.values()):-1)+1;for(let t of e)this.selectionOrder.has(t.value)||this.selectionOrder.set(t.value,n++);this.selectedOptions=e.sort((e,t)=>(this.selectionOrder.get(e.value)??0)-(this.selectionOrder.get(t.value)??0));let r=new Set(this.selectedOptions.map(e=>e.value));if(r.size>0||this._value){let e=this._value;if(this._value==null){let e=this.defaultValue??[];this._value=Array.isArray(e)?e:[e]}this._value=this._value?.filter(e=>!this.optionValues?.has(e))??null,this._value?.unshift(...r),this.requestUpdate(`value`,e)}if(this.multiple)this.displayLabel=this.placeholder&&!this.value?.length?``:this.localize.term(`numOptionsSelected`,this.selectedOptions.length);else{let e=this.selectedOptions[0];this.displayLabel=e?.label??``}this.updateComplete.then(()=>{this.updateValidity()})}get tags(){return this.selectedOptions.map((e,t)=>{if(t<this.maxOptionsVisible||this.maxOptionsVisible<=0){let n=this.getTag(e,t);return n?typeof n==`string`?Xn(n):n:null}return t===this.maxOptionsVisible?O`
          <wa-tag
            part="tag"
            exportparts="
              base:tag__base,
              content:tag__content,
              remove-button:tag__remove-button,
              remove-button__base:tag__remove-button__base
            "
            ?pill=${this.pill}
            size=${this.size}
            >+${this.selectedOptions.length-t}</wa-tag
          >
        `:null})}updated(e){super.updated(e),(e.has(`value`)||e.has(`displayLabel`))&&this.customStates.set(`blank`,!this.value&&!this.displayLabel)}handleDisabledChange(){this.disabled&&this.open&&(this.open=!1)}handleValueChange(){let e=this.getAllOptions(),t=Array.isArray(this.value)?this.value:[this.value],n=e.filter(e=>t.includes(e.value));this.setSelectedOptions(n),this.updateValidity()}async handleOpenChange(){if(this.open&&!this.disabled){this.setCurrentOption(this.selectedOptions[0]||this.getFirstOption());let e=new Rn;if(this.dispatchEvent(e),e.defaultPrevented){this.open=!1;return}this.addOpenListeners(),this.listbox.hidden=!1,this.popup.active=!0,requestAnimationFrame(()=>{this.setCurrentOption(this.currentOption)}),await Jn(this.popup.popup,`show`),this.currentOption&&Ln(this.currentOption,this.listbox,`vertical`,`auto`),this.dispatchEvent(new Vn)}else{let e=new zn;if(this.dispatchEvent(e),e.defaultPrevented){this.open=!1;return}this.removeOpenListeners(),await Jn(this.popup.popup,`hide`),this.listbox.hidden=!0,this.popup.active=!1,this.dispatchEvent(new Bn)}}async show(){if(this.open||this.disabled){this.open=!1;return}return this.open=!0,qn(this,`wa-after-show`)}async hide(){if(!this.open||this.disabled){this.open=!1;return}return this.open=!1,qn(this,`wa-after-hide`)}focus(e){this.displayInput.focus(e)}blur(){this.displayInput.blur()}formResetCallback(){this.selectionOrder.clear(),this.value=this.defaultValue,super.formResetCallback(),this.handleValueChange(),this.updateComplete.then(()=>{this.dispatchEvent(new InputEvent(`input`,{bubbles:!0,composed:!0})),this.dispatchEvent(new Event(`change`,{bubbles:!0,composed:!0}))})}render(){let e=this.hasSlotController.test(`label`,`withLabel`),t=this.hasSlotController.test(`hint`,`withHint`),n=this.label?!0:!!e,r=this.hint?!0:!!t,i=(this.hasUpdated||!1)&&this.withClear&&!this.disabled&&(this.displayLabel||this.value&&this.value.length>0);return O`
      <div
        part="form-control"
        class=${z({"form-control":!0,"form-control-has-label":n})}
      >
        <label
          id="label"
          part="form-control-label label"
          class=${z({label:!0,"has-label":n})}
          aria-hidden=${n?`false`:`true`}
          @click=${this.handleLabelClick}
        >
          <slot name="label">${this.label}</slot>
        </label>

        <div part="form-control-input" class="form-control-input">
          <wa-popup
            class=${z({select:!0,open:this.open,disabled:this.disabled,enabled:!this.disabled,multiple:this.multiple})}
            placement=${this.placement}
            flip
            shift
            sync="width"
            auto-size="vertical"
            auto-size-padding="10"
          >
            <div
              part="combobox"
              class="combobox"
              slot="anchor"
              @keydown=${this.handleComboboxKeyDown}
              @mousedown=${this.handleComboboxMouseDown}
              @click=${this.handleComboboxClick}
            >
              <slot part="start" name="start" class="start"></slot>

              <input
                part="display-input"
                class="display-input"
                type="text"
                placeholder=${this.placeholder}
                .disabled=${this.disabled}
                .value=${this.displayLabel}
                ?required=${this.required}
                autocomplete="off"
                spellcheck="false"
                autocapitalize="off"
                readonly
                aria-invalid=${!this.validity.valid}
                aria-controls="listbox"
                aria-expanded=${this.open?`true`:`false`}
                aria-haspopup="listbox"
                aria-labelledby="label"
                aria-disabled=${this.disabled?`true`:`false`}
                aria-describedby="hint"
                role="combobox"
                tabindex="0"
                @focus=${this.handleFocus}
              />

              <!-- Tags need to wait for first hydration before populating otherwise it will create a hydration mismatch. -->
              ${this.multiple&&this.hasUpdated?O`<div part="tags" class="tags" @wa-remove=${this.handleTagRemove}>${this.tags}</div>`:``}

              <input
                class="value-input"
                type="text"
                ?disabled=${this.disabled}
                ?required=${this.required}
                .value=${Array.isArray(this.value)?this.value.join(`, `):this.value}
                tabindex="-1"
                aria-hidden="true"
                @focus=${()=>this.focus()}
              />

              ${i?O`
                    <button
                      part="clear-button"
                      type="button"
                      aria-label=${this.localize.term(`clearEntry`)}
                      @mousedown=${this.handleClearMouseDown}
                      @click=${this.handleClearClick}
                      tabindex="-1"
                    >
                      <slot name="clear-icon">
                        <wa-icon name="circle-xmark" library="system" variant="regular"></wa-icon>
                      </slot>
                    </button>
                  `:``}

              <slot name="end" part="end" class="end"></slot>

              <slot name="expand-icon" part="expand-icon" class="expand-icon">
                <wa-icon library="system" name="chevron-down" variant="solid"></wa-icon>
              </slot>
            </div>

            <div
              id="listbox"
              role="listbox"
              aria-expanded=${this.open?`true`:`false`}
              aria-multiselectable=${this.multiple?`true`:`false`}
              aria-labelledby="label"
              part="listbox"
              class="listbox"
              tabindex="-1"
              @mouseup=${this.handleOptionClick}
            >
              <slot @slotchange=${this.handleDefaultSlotChange}></slot>
            </div>
          </wa-popup>
        </div>

        <slot
          id="hint"
          name="hint"
          part="hint"
          class=${z({"has-slotted":r})}
          aria-hidden=${r?`false`:`true`}
          >${this.hint}</slot
        >
      </div>
    `}};G.css=[Fn,wn,dt],l([F(`.select`)],G.prototype,`popup`,2),l([F(`.combobox`)],G.prototype,`combobox`,2),l([F(`.display-input`)],G.prototype,`displayInput`,2),l([F(`.value-input`)],G.prototype,`valueInput`,2),l([F(`.listbox`)],G.prototype,`listbox`,2),l([P()],G.prototype,`displayLabel`,2),l([P()],G.prototype,`currentOption`,2),l([P()],G.prototype,`selectedOptions`,2),l([N({reflect:!0})],G.prototype,`name`,2),l([N({attribute:!1})],G.prototype,`defaultValue`,1),l([N({attribute:`value`,reflect:!1})],G.prototype,`value`,1),l([N({reflect:!0})],G.prototype,`size`,2),l([R(`size`)],G.prototype,`handleSizeChange`,1),l([N()],G.prototype,`placeholder`,2),l([N({type:Boolean,reflect:!0})],G.prototype,`multiple`,2),l([N({attribute:`max-options-visible`,type:Number})],G.prototype,`maxOptionsVisible`,2),l([N({type:Boolean})],G.prototype,`disabled`,2),l([N({attribute:`with-clear`,type:Boolean})],G.prototype,`withClear`,2),l([N({type:Boolean,reflect:!0})],G.prototype,`open`,2),l([N({reflect:!0})],G.prototype,`appearance`,2),l([N({type:Boolean,reflect:!0})],G.prototype,`pill`,2),l([N()],G.prototype,`label`,2),l([N({reflect:!0})],G.prototype,`placement`,2),l([N({attribute:`hint`})],G.prototype,`hint`,2),l([N({attribute:`with-label`,type:Boolean})],G.prototype,`withLabel`,2),l([N({attribute:`with-hint`,type:Boolean})],G.prototype,`withHint`,2),l([N({type:Boolean,reflect:!0})],G.prototype,`required`,2),l([N({attribute:!1})],G.prototype,`getTag`,2),l([R(`disabled`,{waitUntilFirstUpdate:!0})],G.prototype,`handleDisabledChange`,1),l([R(`value`,{waitUntilFirstUpdate:!0})],G.prototype,`handleValueChange`,1),l([R(`open`,{waitUntilFirstUpdate:!0})],G.prototype,`handleOpenChange`,1),G=l([M(`wa-select`)],G),G.disableWarning?.(`change-in-update`);var Zn=class extends Event{constructor(){super(`wa-remove`,{bubbles:!0,cancelable:!1,composed:!0})}},Qn=b`
  @layer wa-component {
    :host {
      display: inline-flex;
      gap: 0.5em;
      border-radius: var(--wa-border-radius-m);
      align-items: center;
      background-color: var(--wa-color-fill-quiet, var(--wa-color-neutral-fill-quiet));
      border-color: var(--wa-color-border-normal, var(--wa-color-neutral-border-normal));
      border-style: var(--wa-border-style);
      border-width: var(--wa-border-width-s);
      color: var(--wa-color-on-quiet, var(--wa-color-neutral-on-quiet));
      font-size: inherit;
      line-height: 1;
      white-space: nowrap;
      user-select: none;
      -webkit-user-select: none;
      height: calc(var(--wa-form-control-height) * 0.8);
      line-height: calc(var(--wa-form-control-height) - var(--wa-form-control-border-width) * 2);
      padding: 0 0.75em;
    }

    /* Appearance modifiers */
    :host([appearance='outlined']) {
      color: var(--wa-color-on-quiet, var(--wa-color-neutral-on-quiet));
      background-color: transparent;
      border-color: var(--wa-color-border-loud, var(--wa-color-neutral-border-loud));
    }

    :host([appearance='filled']) {
      color: var(--wa-color-on-quiet, var(--wa-color-neutral-on-quiet));
      background-color: var(--wa-color-fill-quiet, var(--wa-color-neutral-fill-quiet));
      border-color: transparent;
    }

    :host([appearance='filled-outlined']) {
      color: var(--wa-color-on-quiet, var(--wa-color-neutral-on-quiet));
      background-color: var(--wa-color-fill-quiet, var(--wa-color-neutral-fill-quiet));
      border-color: var(--wa-color-border-normal, var(--wa-color-neutral-border-normal));
    }

    :host([appearance='accent']) {
      color: var(--wa-color-on-loud, var(--wa-color-neutral-on-loud));
      background-color: var(--wa-color-fill-loud, var(--wa-color-neutral-fill-loud));
      border-color: transparent;
    }
  }

  .content {
    font-size: var(--wa-font-size-smaller);
  }

  [part='remove-button'] {
    line-height: 1;
  }

  [part='remove-button']::part(base) {
    padding: 0;
    height: 1em;
    width: 1em;
    color: currentColor;
  }

  @media (hover: hover) {
    :host(:hover) > [part='remove-button']::part(base) {
      background-color: transparent;
      color: color-mix(in oklab, currentColor, var(--wa-color-mix-hover));
    }
  }

  :host(:active) > [part='remove-button']::part(base) {
    background-color: transparent;
    color: color-mix(in oklab, currentColor, var(--wa-color-mix-active));
  }

  /*
   * Pill modifier
   */
  :host([pill]) {
    border-radius: var(--wa-border-radius-pill);
  }
`,$n=class extends I{constructor(){super(...arguments),this.localize=new wt(this),this.variant=`neutral`,this.appearance=`filled-outlined`,this.size=`m`,this.pill=!1,this.withRemove=!1}handleSizeChange(){ut(this.localName,this.size)}handleRemoveClick(){this.dispatchEvent(new Zn)}render(){return O`
      <slot part="content" class="content"></slot>

      ${this.withRemove?O`
            <wa-button
              part="remove-button"
              exportparts="base:remove-button__base"
              class="remove"
              appearance="plain"
              size=${this.size}
              @click=${this.handleRemoveClick}
              tabindex="-1"
            >
              <wa-icon name="xmark" library="system" variant="solid" label=${this.localize.term(`remove`)}></wa-icon>
            </wa-button>
          `:``}
    `}};$n.css=[Qn,ft,dt],l([N({reflect:!0})],$n.prototype,`variant`,2),l([N({reflect:!0})],$n.prototype,`appearance`,2),l([N({reflect:!0})],$n.prototype,`size`,2),l([R(`size`)],$n.prototype,`handleSizeChange`,1),l([N({type:Boolean,reflect:!0})],$n.prototype,`pill`,2),l([N({attribute:`with-remove`,type:Boolean})],$n.prototype,`withRemove`,2),$n=l([M(`wa-tag`)],$n);var er=class extends Event{constructor(){super(`wa-reposition`,{bubbles:!0,cancelable:!1,composed:!0})}},tr=b`
  :host {
    --arrow-color: black;
    --arrow-size: var(--wa-tooltip-arrow-size);
    --popup-border-width: 0px;
    --show-duration: var(--wa-transition-fast);
    --hide-duration: var(--wa-transition-fast);

    /*
     * These properties are computed to account for the arrow's dimensions after being rotated 45º. The constant
     * 0.7071 is derived from sin(45) to calculate the length of the arrow after rotation.
     *
     * The diamond will be translated inward by --arrow-base-offset, the border thickness, to centralise it on
     * the inner edge of the popup border. This also means we need to increase the size of the arrow by the
     * same amount to compensate.
     *
     * A diamond shaped clipping mask is used to avoid overlap of popup content. This extends slightly inward so
     * the popup border is covered with no sub-pixel rounding artifacts. The diamond corners are mitred at 22.5º
     * to properly merge any arrow border with the popup border. The constant 1.4142 is derived from 1 + tan(22.5).
     *
     */
    --arrow-base-offset: var(--popup-border-width);
    --arrow-size-diagonal: calc((var(--arrow-size) + var(--arrow-base-offset)) * 0.7071);
    --arrow-padding-offset: calc(var(--arrow-size-diagonal) - var(--arrow-size));
    --arrow-size-div: calc(var(--arrow-size-diagonal) * 2);
    --arrow-clipping-corner: calc(var(--arrow-base-offset) * 1.4142);

    display: contents;
  }

  .popup {
    position: absolute;
    isolation: isolate;
    max-width: var(--auto-size-available-width, none);
    max-height: var(--auto-size-available-height, none);

    /* Clear UA styles for [popover] */
    :where(&) {
      inset: unset;
      padding: unset;
      margin: unset;
      width: unset;
      height: unset;
      color: unset;
      background: unset;
      border: unset;
      overflow: unset;
    }
  }

  .popup-fixed {
    position: fixed;
  }

  .popup:not(.popup-active) {
    display: none;
  }

  .arrow {
    position: absolute;
    width: var(--arrow-size-div);
    height: var(--arrow-size-div);
    background: var(--arrow-color);
    z-index: 3;
    clip-path: polygon(
      var(--arrow-clipping-corner) 100%,
      var(--arrow-base-offset) calc(100% - var(--arrow-base-offset)),
      calc(var(--arrow-base-offset) - 2px) calc(100% - var(--arrow-base-offset)),
      calc(100% - var(--arrow-base-offset)) calc(var(--arrow-base-offset) - 2px),
      calc(100% - var(--arrow-base-offset)) var(--arrow-base-offset),
      100% var(--arrow-clipping-corner),
      100% 100%
    );
    rotate: 45deg;
  }

  :host([data-current-placement|='left']) .arrow {
    rotate: -45deg;
  }

  :host([data-current-placement|='right']) .arrow {
    rotate: 135deg;
  }

  :host([data-current-placement|='bottom']) .arrow {
    rotate: 225deg;
  }

  /* Hover bridge */
  .popup-hover-bridge:not(.popup-hover-bridge-visible) {
    display: none;
  }

  .popup-hover-bridge {
    position: fixed;
    z-index: 899;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    clip-path: polygon(
      var(--hover-bridge-top-left-x, 0) var(--hover-bridge-top-left-y, 0),
      var(--hover-bridge-top-right-x, 0) var(--hover-bridge-top-right-y, 0),
      var(--hover-bridge-bottom-right-x, 0) var(--hover-bridge-bottom-right-y, 0),
      var(--hover-bridge-bottom-left-x, 0) var(--hover-bridge-bottom-left-y, 0)
    );
  }

  /* Built-in animations */
  .show {
    animation: show var(--show-duration) ease;
  }

  .hide {
    animation: show var(--hide-duration) ease reverse;
  }

  @keyframes show {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  .show-with-scale {
    animation: show-with-scale var(--show-duration) ease;
  }

  .hide-with-scale {
    animation: show-with-scale var(--hide-duration) ease reverse;
  }

  @keyframes show-with-scale {
    from {
      opacity: 0;
      scale: 0.8;
    }
    to {
      opacity: 1;
      scale: 1;
    }
  }
`,nr=Math.min,rr=Math.max,ir=Math.round,ar=Math.floor,or=e=>({x:e,y:e}),sr={left:`right`,right:`left`,bottom:`top`,top:`bottom`};function cr(e,t,n){return rr(e,nr(t,n))}function lr(e,t){return typeof e==`function`?e(t):e}function ur(e){return e.split(`-`)[0]}function dr(e){return e.split(`-`)[1]}function fr(e){return e===`x`?`y`:`x`}function pr(e){return e===`y`?`height`:`width`}function mr(e){let t=e[0];return t===`t`||t===`b`?`y`:`x`}function hr(e){return fr(mr(e))}function gr(e,t,n){n===void 0&&(n=!1);let r=dr(e),i=hr(e),a=pr(i),o=i===`x`?r===(n?`end`:`start`)?`right`:`left`:r===`start`?`bottom`:`top`;return t.reference[a]>t.floating[a]&&(o=Tr(o)),[o,Tr(o)]}function _r(e){let t=Tr(e);return[vr(e),t,vr(t)]}function vr(e){return e.includes(`start`)?e.replace(`start`,`end`):e.replace(`end`,`start`)}var yr=[`left`,`right`],br=[`right`,`left`],xr=[`top`,`bottom`],Sr=[`bottom`,`top`];function Cr(e,t,n){switch(e){case`top`:case`bottom`:return n?t?br:yr:t?yr:br;case`left`:case`right`:return t?xr:Sr;default:return[]}}function wr(e,t,n,r){let i=dr(e),a=Cr(ur(e),n===`start`,r);return i&&(a=a.map(e=>e+`-`+i),t&&(a=a.concat(a.map(vr)))),a}function Tr(e){let t=ur(e);return sr[t]+e.slice(t.length)}function Er(e){return{top:e.top??0,right:e.right??0,bottom:e.bottom??0,left:e.left??0}}function Dr(e){return typeof e==`number`?{top:e,right:e,bottom:e,left:e}:Er(e)}function Or(e){let{x:t,y:n,width:r,height:i}=e;return{width:r,height:i,top:n,left:t,right:t+r,bottom:n+i,x:t,y:n}}function kr(e,t,n){let{reference:r,floating:i}=e,a=mr(t),o=hr(t),s=pr(o),c=ur(t),l=a===`y`,u=r.x+r.width/2-i.width/2,d=r.y+r.height/2-i.height/2,f=r[s]/2-i[s]/2,p;switch(c){case`top`:p={x:u,y:r.y-i.height};break;case`bottom`:p={x:u,y:r.y+r.height};break;case`right`:p={x:r.x+r.width,y:d};break;case`left`:p={x:r.x-i.width,y:d};break;default:p={x:r.x,y:r.y}}let m=dr(t);return m&&(p[o]+=f*(m===`end`?1:-1)*(n&&l?-1:1)),p}async function Ar(e,t){t===void 0&&(t={});let{x:n,y:r,platform:i,rects:a,elements:o,strategy:s}=e,{boundary:c=`clippingAncestors`,rootBoundary:l=`viewport`,elementContext:u=`floating`,altBoundary:d=!1,padding:f=0}=lr(t,e),p=Dr(f),m=o[d?u===`floating`?`reference`:`floating`:u],h=Or(await i.getClippingRect({element:await(i.isElement==null?void 0:i.isElement(m))??!0?m:m.contextElement||await(i.getDocumentElement==null?void 0:i.getDocumentElement(o.floating)),boundary:c,rootBoundary:l,strategy:s})),g=u===`floating`?{x:n,y:r,width:a.floating.width,height:a.floating.height}:a.reference,_=await(i.getOffsetParent==null?void 0:i.getOffsetParent(o.floating)),v=await(i.isElement==null?void 0:i.isElement(_))&&await(i.getScale==null?void 0:i.getScale(_))||{x:1,y:1},y=Or(i.convertOffsetParentRelativeRectToViewportRelativeRect?await i.convertOffsetParentRelativeRectToViewportRelativeRect({elements:o,rect:g,offsetParent:_,strategy:s}):g);return{top:(h.top-y.top+p.top)/v.y,bottom:(y.bottom-h.bottom+p.bottom)/v.y,left:(h.left-y.left+p.left)/v.x,right:(y.right-h.right+p.right)/v.x}}var jr=50,Mr=async(e,t,n)=>{let{placement:r=`bottom`,strategy:i=`absolute`,middleware:a=[],platform:o}=n,s=o.detectOverflow?o:{...o,detectOverflow:Ar},c=await(o.isRTL==null?void 0:o.isRTL(t)),l=await o.getElementRects({reference:e,floating:t,strategy:i}),{x:u,y:d}=kr(l,r,c),f=r,p=0,m={};for(let n=0;n<a.length;n++){let h=a[n];if(!h)continue;let{name:g,fn:_}=h,{x:v,y,data:b,reset:x}=await _({x:u,y:d,initialPlacement:r,placement:f,strategy:i,middlewareData:m,rects:l,platform:s,elements:{reference:e,floating:t}});u=v??u,d=y??d,m[g]={...m[g],...b},x&&p<jr&&(p++,typeof x==`object`&&(x.placement&&(f=x.placement),x.rects&&(l=x.rects===!0?await o.getElementRects({reference:e,floating:t,strategy:i}):x.rects),{x:u,y:d}=kr(l,f,c)),n=-1)}return{x:u,y:d,placement:f,strategy:i,middlewareData:m}},Nr=e=>({name:`arrow`,options:e,async fn(t){let{x:n,y:r,placement:i,rects:a,platform:o,elements:s,middlewareData:c}=t,{element:l,padding:u=0}=lr(e,t)||{};if(l==null)return{};let d=Dr(u),f={x:n,y:r},p=hr(i),m=pr(p),h=await o.getDimensions(l),g=p===`y`,_=g?`top`:`left`,v=g?`bottom`:`right`,y=g?`clientHeight`:`clientWidth`,b=a.reference[m]+a.reference[p]-f[p]-a.floating[m],x=f[p]-a.reference[p],S=await(o.getOffsetParent==null?void 0:o.getOffsetParent(l)),C=S?S[y]:0;(!C||!await(o.isElement==null?void 0:o.isElement(S)))&&(C=s.floating[y]||a.floating[m]);let w=b/2-x/2,T=C/2-h[m]/2-1,E=nr(d[_],T),ee=nr(d[v],T),te=C-h[m]-ee,D=C/2-h[m]/2+w,ne=cr(E,D,te),re=!c.arrow&&dr(i)!=null&&D!==ne&&a.reference[m]/2-(D<E?E:ee)-h[m]/2<0,ie=re?D<E?D-E:D-te:0;return{[p]:f[p]+ie,data:{[p]:ne,centerOffset:D-ne-ie,...re&&{alignmentOffset:ie}},reset:re}}}),Pr=function(e){return e===void 0&&(e={}),{name:`flip`,options:e,async fn(t){var n;let{placement:r,middlewareData:i,rects:a,initialPlacement:o,platform:s,elements:c}=t,{mainAxis:l=!0,crossAxis:u=!0,fallbackPlacements:d,fallbackStrategy:f=`bestFit`,fallbackAxisSideDirection:p=`none`,flipAlignment:m=!0,...h}=lr(e,t);if((n=i.arrow)!=null&&n.alignmentOffset)return{};let g=ur(r),_=mr(o),v=ur(o)===o,y=await(s.isRTL==null?void 0:s.isRTL(c.floating)),b=d||(v||!m?[Tr(o)]:_r(o)),x=p!==`none`;!d&&x&&b.push(...wr(o,m,p,y));let S=[o,...b],C=await s.detectOverflow(t,h),w=[],T=i.flip?.overflows||[];if(l&&w.push(C[g]),u){let e=gr(r,a,y);w.push(C[e[0]],C[e[1]])}if(T=[...T,{placement:r,overflows:w}],!w.every(e=>e<=0)){let e=(i.flip?.index||0)+1,t=S[e];if(t&&(u!==`alignment`||_===mr(t)||T.every(e=>mr(e.placement)!==_||e.overflows[0]>0)))return{data:{index:e,overflows:T},reset:{placement:t}};let n=T.filter(e=>e.overflows[0]<=0).sort((e,t)=>e.overflows[1]-t.overflows[1])[0]?.placement;if(!n)switch(f){case`bestFit`:{let e=T.filter(e=>{if(x){let t=mr(e.placement);return t===_||t===`y`}return!0}).map(e=>[e.placement,e.overflows.filter(e=>e>0).reduce((e,t)=>e+t,0)]).sort((e,t)=>e[1]-t[1])[0]?.[0];e&&(n=e);break}case`initialPlacement`:n=o}if(r!==n)return{reset:{placement:n}}}return{}}}},Fr=new Set([`left`,`top`]);async function Ir(e,t){let{placement:n,platform:r,elements:i}=e,a=await(r.isRTL==null?void 0:r.isRTL(i.floating)),o=ur(n),s=dr(n),c=mr(n)===`y`,l=Fr.has(o)?-1:1,u=a&&c?-1:1,d=lr(t,e),{mainAxis:f,crossAxis:p,alignmentAxis:m}=typeof d==`number`?{mainAxis:d,crossAxis:0,alignmentAxis:null}:{mainAxis:d.mainAxis||0,crossAxis:d.crossAxis||0,alignmentAxis:d.alignmentAxis};return s&&typeof m==`number`&&(p=s===`end`?m*-1:m),c?{x:p*u,y:f*l}:{x:f*l,y:p*u}}var Lr=function(e){return e===void 0&&(e=0),{name:`offset`,options:e,async fn(t){var n;let{x:r,y:i,placement:a,middlewareData:o}=t,s=await Ir(t,e);return a===o.offset?.placement&&(n=o.arrow)!=null&&n.alignmentOffset?{}:{x:r+s.x,y:i+s.y,data:{...s,placement:a}}}}},Rr=function(e){return e===void 0&&(e={}),{name:`shift`,options:e,async fn(t){let{x:n,y:r,placement:i,platform:a}=t,{mainAxis:o=!0,crossAxis:s=!1,limiter:c={fn:e=>{let{x:t,y:n}=e;return{x:t,y:n}}},...l}=lr(e,t),u={x:n,y:r},d=await a.detectOverflow(t,l),f=mr(i),p=fr(f),m=u[p],h=u[f],g=(e,t)=>cr(t+d[e===`y`?`top`:`left`],t,t-d[e===`y`?`bottom`:`right`]);o&&(m=g(p,m)),s&&(h=g(f,h));let _=c.fn({...t,[p]:m,[f]:h});return{..._,data:{x:_.x-n,y:_.y-r,enabled:{[p]:o,[f]:s}}}}}},zr=function(e){return e===void 0&&(e={}),{name:`size`,options:e,async fn(t){let{placement:n,rects:r,platform:i,elements:a}=t,{apply:o=()=>{},...s}=lr(e,t),c=await i.detectOverflow(t,s),l=ur(n),u=dr(n),d=mr(n)===`y`,{width:f,height:p}=r.floating,m,h;l===`top`||l===`bottom`?(m=l,h=u===(await(i.isRTL==null?void 0:i.isRTL(a.floating))?`start`:`end`)?`left`:`right`):(h=l,m=u===`end`?`top`:`bottom`);let g=p-c.top-c.bottom,_=f-c.left-c.right,v=nr(p-c[m],g),y=nr(f-c[h],_),b=t.middlewareData.shift,x=!b,S=v,C=y;b!=null&&b.enabled.x&&(C=_),b!=null&&b.enabled.y&&(S=g),x&&!u&&(d?C=f-2*rr(c.left,c.right):S=p-2*rr(c.top,c.bottom)),await o({...t,availableWidth:C,availableHeight:S});let w=await i.getDimensions(a.floating);return f!==w.width||p!==w.height?{reset:{rects:!0}}:{}}}};function Br(){return typeof window<`u`}function Vr(e){return Ur(e)?(e.nodeName||``).toLowerCase():`#document`}function K(e){var t;return(e==null||(t=e.ownerDocument)==null?void 0:t.defaultView)||window}function Hr(e){return((Ur(e)?e.ownerDocument:e.document)||window.document)?.documentElement}function Ur(e){return Br()?e instanceof Node||e instanceof K(e).Node:!1}function Wr(e){return Br()?e instanceof Element||e instanceof K(e).Element:!1}function Gr(e){return Br()?e instanceof HTMLElement||e instanceof K(e).HTMLElement:!1}function Kr(e){return!Br()||typeof ShadowRoot>`u`?!1:e instanceof ShadowRoot||e instanceof K(e).ShadowRoot}function qr(e){let{overflow:t,overflowX:n,overflowY:r,display:i}=ii(e);return/auto|scroll|overlay|hidden|clip/.test(t+r+n)&&i!==`inline`&&i!==`contents`}function Jr(e){return/^(table|td|th)$/.test(Vr(e))}function Yr(e){try{if(e.matches(`:popover-open`))return!0}catch{}try{return e.matches(`:modal`)}catch{return!1}}var Xr=/transform|translate|scale|rotate|perspective|filter/,Zr=/paint|layout|strict|content/,Qr=e=>!!e&&e!==`none`,$r;function ei(e){let t=Wr(e)?ii(e):e;return Qr(t.transform)||Qr(t.translate)||Qr(t.scale)||Qr(t.rotate)||Qr(t.perspective)||!ni()&&(Qr(t.backdropFilter)||Qr(t.filter))||Xr.test(t.willChange||``)||Zr.test(t.contain||``)}function ti(e){let t=oi(e);for(;Gr(t)&&!ri(t);){if(ei(t))return t;if(Yr(t))return null;t=oi(t)}return null}function ni(){return $r??=typeof CSS<`u`&&CSS.supports&&CSS.supports(`-webkit-backdrop-filter`,`none`),$r}function ri(e){return/^(html|body|#document)$/.test(Vr(e))}function ii(e){return K(e).getComputedStyle(e)}function ai(e){return Wr(e)?{scrollLeft:e.scrollLeft,scrollTop:e.scrollTop}:{scrollLeft:e.scrollX,scrollTop:e.scrollY}}function oi(e){if(Vr(e)===`html`)return e;let t=e.assignedSlot||e.parentNode||Kr(e)&&e.host||Hr(e);return Kr(t)?t.host:t}function si(e){let t=oi(e);return ri(t)?(e.ownerDocument||e).body:Gr(t)&&qr(t)?t:si(t)}function ci(e,t,n){t===void 0&&(t=[]),n===void 0&&(n=!0);let r=si(e),i=r===e.ownerDocument?.body,a=K(r);if(i){let e=li(a);return t.concat(a,a.visualViewport||[],qr(r)?r:[],e&&n?ci(e):[])}return t.concat(r,ci(r,[],n))}function li(e){return e.parent&&Object.getPrototypeOf(e.parent)?e.frameElement:null}function ui(e){let t=ii(e),n=parseFloat(t.width)||0,r=parseFloat(t.height)||0,i=Gr(e),a=i?e.offsetWidth:n,o=i?e.offsetHeight:r,s=ir(n)!==a||ir(r)!==o;return s&&(n=a,r=o),{width:n,height:r,$:s}}function di(e){return Wr(e)?e:e.contextElement}function fi(e){let t=di(e);if(!Gr(t))return or(1);let n=t.getBoundingClientRect(),{width:r,height:i,$:a}=ui(t),o=(a?ir(n.width):n.width)/r,s=(a?ir(n.height):n.height)/i;return(!o||!Number.isFinite(o))&&(o=1),(!s||!Number.isFinite(s))&&(s=1),{x:o,y:s}}var pi=or(0);function mi(e){let t=K(e);return!ni()||!t.visualViewport?pi:{x:t.visualViewport.offsetLeft,y:t.visualViewport.offsetTop}}function hi(e,t,n){return t===void 0&&(t=!1),!!n&&t&&n===K(e)}function gi(e,t,n,r){t===void 0&&(t=!1),n===void 0&&(n=!1);let i=e.getBoundingClientRect(),a=di(e),o=or(1);t&&(r?Wr(r)&&(o=fi(r)):o=fi(e));let s=hi(a,n,r)?mi(a):or(0),c=(i.left+s.x)/o.x,l=(i.top+s.y)/o.y,u=i.width/o.x,d=i.height/o.y;if(a&&r){let e=K(a),t=Wr(r)?K(r):r,n=e,i=li(n);for(;i&&t!==n;){let e=fi(i),t=i.getBoundingClientRect(),r=ii(i),a=t.left+(i.clientLeft+parseFloat(r.paddingLeft))*e.x,o=t.top+(i.clientTop+parseFloat(r.paddingTop))*e.y;c*=e.x,l*=e.y,u*=e.x,d*=e.y,c+=a,l+=o,n=K(i),i=li(n)}}return Or({width:u,height:d,x:c,y:l})}function _i(e,t){let n=ai(e).scrollLeft;return t?t.left+n:gi(Hr(e)).left+n}function vi(e,t){let n=e.getBoundingClientRect();return{x:n.left+t.scrollLeft-_i(e,n),y:n.top+t.scrollTop}}function yi(e){let{elements:t,rect:n,offsetParent:r,strategy:i}=e,a=i===`fixed`,o=Hr(r),s=t?Yr(t.floating):!1;if(r===o||s&&a)return n;let c={scrollLeft:0,scrollTop:0},l=or(1),u=or(0),d=Gr(r);if((d||!a)&&((Vr(r)!==`body`||qr(o))&&(c=ai(r)),d)){let e=gi(r);l=fi(r),u.x=e.x+r.clientLeft,u.y=e.y+r.clientTop}let f=o&&!d&&!a?vi(o,c):or(0);return{width:n.width*l.x,height:n.height*l.y,x:n.x*l.x-c.scrollLeft*l.x+u.x+f.x,y:n.y*l.y-c.scrollTop*l.y+u.y+f.y}}function bi(e){return e.getClientRects?Array.from(e.getClientRects()):[]}function xi(e){let t=ai(e),n=e.ownerDocument.body,r=rr(e.scrollWidth,e.clientWidth,n.scrollWidth,n.clientWidth),i=rr(e.scrollHeight,e.clientHeight,n.scrollHeight,n.clientHeight),a=-t.scrollLeft+_i(e),o=-t.scrollTop;return ii(n).direction===`rtl`&&(a+=rr(e.clientWidth,n.clientWidth)-r),{width:r,height:i,x:a,y:o}}var Si=25;function Ci(e,t,n){n===void 0&&(n=`viewport`);let r=n===`layoutViewport`,i=K(e),a=Hr(e),o=i.visualViewport,s=a.clientWidth,c=a.clientHeight,l=0,u=0;if(o){let e=!ni()||t===`fixed`;r?e||(l=-o.offsetLeft,u=-o.offsetTop):(s=o.width,c=o.height,e&&(l=o.offsetLeft,u=o.offsetTop))}if(_i(a)<=0){let e=a.ownerDocument,t=e.body,n=getComputedStyle(t),r=e.compatMode===`CSS1Compat`&&parseFloat(n.marginLeft)+parseFloat(n.marginRight)||0,i=Math.abs(a.clientWidth-t.clientWidth-r),o=getComputedStyle(a).scrollbarGutter===`stable both-edges`?i/2:i;o<=Si&&(s-=o)}return{width:s,height:c,x:l,y:u}}function wi(e,t){let n=gi(e,!0,t===`fixed`),r=n.top+e.clientTop,i=n.left+e.clientLeft,a=fi(e);return{width:e.clientWidth*a.x,height:e.clientHeight*a.y,x:i*a.x,y:r*a.y}}function Ti(e,t,n){let r;if(t===`viewport`||t===`layoutViewport`)r=Ci(e,n,t);else if(t===`document`)r=xi(Hr(e));else if(Wr(t))r=wi(t,n);else{let n=mi(e);r={x:t.x-n.x,y:t.y-n.y,width:t.width,height:t.height}}return Or(r)}function Ei(e,t){let n=t.get(e);if(n)return n;let r=ci(e,[],!1).filter(e=>Wr(e)&&Vr(e)!==`body`),i=null,a=ii(e).position===`fixed`,o=a?oi(e):e;for(;Wr(o)&&!ri(o);){let e=ii(o),t=ei(o),n=i?i.position:a?`fixed`:``;!t&&(n===`fixed`||n===`absolute`&&e.position===`static`)?r=r.filter(e=>e!==o):i=e,o=oi(o)}return t.set(e,r),r}function Di(e){let{element:t,boundary:n,rootBoundary:r,strategy:i}=e,a=[...n===`clippingAncestors`?Yr(t)?[]:Ei(t,this._c):[].concat(n),r],o=Ti(t,a[0],i),s=o.top,c=o.right,l=o.bottom,u=o.left;for(let e=1;e<a.length;e++){let n=Ti(t,a[e],i);s=rr(n.top,s),c=nr(n.right,c),l=nr(n.bottom,l),u=rr(n.left,u)}return{width:c-u,height:l-s,x:u,y:s}}function Oi(e){let{width:t,height:n}=ui(e);return{width:t,height:n}}function ki(e,t,n){let r=Gr(t),i=Hr(t),a=n===`fixed`,o=gi(e,!0,a,t),s={scrollLeft:0,scrollTop:0},c=or(0);if((r||!a)&&((Vr(t)!==`body`||qr(i))&&(s=ai(t)),r)){let e=gi(t,!0,a,t);c.x=e.x+t.clientLeft,c.y=e.y+t.clientTop}!r&&i&&(c.x=_i(i));let l=i&&!r&&!a?vi(i,s):or(0);return{x:o.left+s.scrollLeft-c.x-l.x,y:o.top+s.scrollTop-c.y-l.y,width:o.width,height:o.height}}function Ai(e){return ii(e).position===`static`}function ji(e,t){if(!Gr(e)||ii(e).position===`fixed`)return null;if(t)return t(e);let n=e.offsetParent;return Hr(e)===n&&(n=n.ownerDocument.body),n}function Mi(e,t){let n=K(e);if(Yr(e))return n;if(!Gr(e)){let t=oi(e);for(;t&&!ri(t);){if(Wr(t)&&!Ai(t))return t;t=oi(t)}return n}let r=ji(e,t);for(;r&&Jr(r)&&Ai(r);)r=ji(r,t);return r&&ri(r)&&Ai(r)&&!ei(r)?n:r||ti(e)||n}var Ni=async function(e){let t=this.getOffsetParent||Mi,n=this.getDimensions,r=await n(e.floating);return{reference:ki(e.reference,await t(e.floating),e.strategy),floating:{x:0,y:0,width:r.width,height:r.height}}};function Pi(e){return ii(e).direction===`rtl`}var Fi={convertOffsetParentRelativeRectToViewportRelativeRect:yi,getDocumentElement:Hr,getClippingRect:Di,getOffsetParent:Mi,getElementRects:Ni,getClientRects:bi,getDimensions:Oi,getScale:fi,isElement:Wr,isRTL:Pi};function Ii(e,t){return e.x===t.x&&e.y===t.y&&e.width===t.width&&e.height===t.height}function Li(e,t,n){let r=null,i,a=Hr(e);function o(){var e;clearTimeout(i),(e=r)==null||e.disconnect(),r=null}function s(n,c){n===void 0&&(n=!1),c===void 0&&(c=1),o();let l=e.getBoundingClientRect(),{left:u,top:d,width:f,height:p}=l;if(n||t(),!f||!p)return;let m=ar(d),h=ar(a.clientWidth-(u+f)),g=ar(a.clientHeight-(d+p)),_=ar(u),v={rootMargin:-m+`px `+-h+`px `+-g+`px `+-_+`px`,threshold:rr(0,nr(1,c))||1},y=!0;function b(t){let n=t[0].intersectionRatio;if(!Ii(l,e.getBoundingClientRect()))return s();if(n!==c){if(!y)return s();n?s(!1,n):i=setTimeout(()=>{s(!1,1e-7)},1e3)}y=!1}try{r=new IntersectionObserver(b,{...v,root:a.ownerDocument})}catch{r=new IntersectionObserver(b,v)}r.observe(e)}let c=K(e),l=()=>s(n);return c.addEventListener(`resize`,l),s(!0),()=>{c.removeEventListener(`resize`,l),o()}}function Ri(e,t,n,r){r===void 0&&(r={});let{ancestorScroll:i=!0,ancestorResize:a=!0,elementResize:o=typeof ResizeObserver==`function`,layoutShift:s=typeof IntersectionObserver==`function`,animationFrame:c=!1}=r,l=di(e),u=i||a?[...l?ci(l):[],...t?ci(t):[]]:[];u.forEach(e=>{i&&e.addEventListener(`scroll`,n),a&&e.addEventListener(`resize`,n)});let d=l&&s?Li(l,n,a):null,f=-1,p=null;o&&(p=new ResizeObserver(e=>{let[r]=e;r&&r.target===l&&p&&t&&(p.unobserve(t),cancelAnimationFrame(f),f=requestAnimationFrame(()=>{var e;(e=p)==null||e.observe(t)})),n()}),l&&!c&&p.observe(l),t&&p.observe(t));let m,h=c?gi(e):null;c&&g();function g(){let t=gi(e);h&&!Ii(h,t)&&n(),h=t,m=requestAnimationFrame(g)}return n(),()=>{var e;u.forEach(e=>{i&&e.removeEventListener(`scroll`,n),a&&e.removeEventListener(`resize`,n)}),d?.(),(e=p)==null||e.disconnect(),p=null,c&&cancelAnimationFrame(m)}}var zi=Lr,Bi=Rr,Vi=Pr,Hi=zr,Ui=Nr,Wi=(e,t,n)=>{let r=new Map,i=n??{},a={...Fi,...i.platform,_c:r};return Mr(e,t,{...i,platform:a})};function Gi(e){return qi(e)}function Ki(e){return e.assignedSlot?e.assignedSlot:e.parentNode instanceof ShadowRoot?e.parentNode.host:e.parentNode}function qi(e){for(let t=e;t;t=Ki(t))if(t instanceof Element&&getComputedStyle(t).display===`none`)return null;for(let t=Ki(e);t;t=Ki(t)){if(!(t instanceof Element))continue;let e=getComputedStyle(t);if(e.display!==`contents`&&(e.position!==`static`||ei(e)||t.tagName===`BODY`))return t}return null}function Ji(e){return typeof e==`object`&&!!e&&`getBoundingClientRect`in e&&(`contextElement`in e?e instanceof Element:!0)}var Yi=!!globalThis?.HTMLElement?.prototype.hasOwnProperty(`popover`),q=class extends I{constructor(){super(...arguments),this.localize=new wt(this),this.SUPPORTS_POPOVER=!1,this.active=!1,this.placement=`top`,this.boundary=`viewport`,this.distance=0,this.skidding=0,this.arrow=!1,this.arrowPlacement=`anchor`,this.arrowPadding=10,this.flip=!1,this.flipFallbackPlacements=``,this.flipFallbackStrategy=`best-fit`,this.flipPadding=0,this.shift=!1,this.shiftPadding=0,this.autoSizePadding=0,this.hoverBridge=!1,this.updateHoverBridge=()=>{if(this.hoverBridge&&this.anchorEl&&this.popup){let e=this.anchorEl.getBoundingClientRect(),t=this.popup.getBoundingClientRect(),n=this.placement.includes(`top`)||this.placement.includes(`bottom`),r=0,i=0,a=0,o=0,s=0,c=0,l=0,u=0;n?e.top<t.top?(r=e.left,i=e.bottom,a=e.right,o=e.bottom,s=t.left,c=t.top,l=t.right,u=t.top):(r=t.left,i=t.bottom,a=t.right,o=t.bottom,s=e.left,c=e.top,l=e.right,u=e.top):e.left<t.left?(r=e.right,i=e.top,a=t.left,o=t.top,s=e.right,c=e.bottom,l=t.left,u=t.bottom):(r=t.right,i=t.top,a=e.left,o=e.top,s=t.right,c=t.bottom,l=e.left,u=e.bottom),this.style.setProperty(`--hover-bridge-top-left-x`,`${r}px`),this.style.setProperty(`--hover-bridge-top-left-y`,`${i}px`),this.style.setProperty(`--hover-bridge-top-right-x`,`${a}px`),this.style.setProperty(`--hover-bridge-top-right-y`,`${o}px`),this.style.setProperty(`--hover-bridge-bottom-left-x`,`${s}px`),this.style.setProperty(`--hover-bridge-bottom-left-y`,`${c}px`),this.style.setProperty(`--hover-bridge-bottom-right-x`,`${l}px`),this.style.setProperty(`--hover-bridge-bottom-right-y`,`${u}px`)}}}async connectedCallback(){super.connectedCallback(),await this.updateComplete,this.SUPPORTS_POPOVER=Yi,this.start()}disconnectedCallback(){super.disconnectedCallback(),this.stop()}async updated(e){super.updated(e),e.has(`active`)&&(this.active?this.start():this.stop()),e.has(`anchor`)&&this.handleAnchorChange(),this.active&&(await this.updateComplete,this.reposition())}async handleAnchorChange(){if(await this.stop(),this.anchor&&typeof this.anchor==`string`){let e=this.getRootNode();this.anchorEl=e.getElementById(this.anchor)}else this.anchorEl=this.anchor instanceof Element||Ji(this.anchor)?this.anchor:this.querySelector(`[slot="anchor"]`);this.anchorEl instanceof HTMLSlotElement&&(this.anchorEl=this.anchorEl.assignedElements({flatten:!0})[0]),this.anchorEl&&this.start()}start(){this.anchorEl&&this.active&&this.isConnected&&(this.popup?.showPopover?.(),this.cleanup=Ri(this.anchorEl,this.popup,()=>{this.reposition()}))}async stop(){return new Promise(e=>{this.popup?.hidePopover?.(),this.cleanup?(this.cleanup(),this.cleanup=void 0,this.removeAttribute(`data-current-placement`),this.style.removeProperty(`--auto-size-available-width`),this.style.removeProperty(`--auto-size-available-height`),requestAnimationFrame(()=>e())):e()})}reposition(){if(!this.active||!this.anchorEl||!this.popup)return;let e=[zi({mainAxis:this.distance,crossAxis:this.skidding})];this.sync?e.push(Hi({apply:({rects:e})=>{let t=this.sync===`width`||this.sync===`both`,n=this.sync===`height`||this.sync===`both`;this.popup.style.width=t?`${e.reference.width}px`:``,this.popup.style.height=n?`${e.reference.height}px`:``}})):(this.popup.style.width=``,this.popup.style.height=``);let t;this.SUPPORTS_POPOVER&&!Ji(this.anchor)&&this.boundary===`scroll`&&(t=ci(this.anchorEl).filter(e=>e instanceof Element)),this.flip&&e.push(Vi({boundary:this.flipBoundary||t,fallbackPlacements:this.flipFallbackPlacements,fallbackStrategy:this.flipFallbackStrategy===`best-fit`?`bestFit`:`initialPlacement`,padding:this.flipPadding})),this.shift&&e.push(Bi({boundary:this.shiftBoundary||t,padding:this.shiftPadding})),this.autoSize?e.push(Hi({boundary:this.autoSizeBoundary||t,padding:this.autoSizePadding,apply:({availableWidth:e,availableHeight:t})=>{this.autoSize===`vertical`||this.autoSize===`both`?this.style.setProperty(`--auto-size-available-height`,`${t}px`):this.style.removeProperty(`--auto-size-available-height`),this.autoSize===`horizontal`||this.autoSize===`both`?this.style.setProperty(`--auto-size-available-width`,`${e}px`):this.style.removeProperty(`--auto-size-available-width`)}})):(this.style.removeProperty(`--auto-size-available-width`),this.style.removeProperty(`--auto-size-available-height`)),this.arrow&&e.push(Ui({element:this.arrowEl,padding:this.arrowPadding}));let n=this.SUPPORTS_POPOVER?e=>Fi.getOffsetParent(e,Gi):Fi.getOffsetParent;Wi(this.anchorEl,this.popup,{placement:this.placement,middleware:e,strategy:this.SUPPORTS_POPOVER?`absolute`:`fixed`,platform:{...Fi,getOffsetParent:n}}).then(({x:e,y:t,middlewareData:n,placement:r})=>{let i=this.localize.dir()===`rtl`,a={top:`bottom`,right:`left`,bottom:`top`,left:`right`}[r.split(`-`)[0]];if(this.setAttribute(`data-current-placement`,r),Object.assign(this.popup.style,{left:`${e}px`,top:`${t}px`}),this.arrow){let e=n.arrow.x,t=n.arrow.y,r=``,o=``,s=``,c=``;if(this.arrowPlacement===`start`){let n=typeof e==`number`?`calc(${this.arrowPadding}px - var(--arrow-padding-offset))`:``;r=typeof t==`number`?`calc(${this.arrowPadding}px - var(--arrow-padding-offset))`:``,o=i?n:``,c=i?``:n}else if(this.arrowPlacement===`end`){let n=typeof e==`number`?`calc(${this.arrowPadding}px - var(--arrow-padding-offset))`:``;o=i?``:n,c=i?n:``,s=typeof t==`number`?`calc(${this.arrowPadding}px - var(--arrow-padding-offset))`:``}else this.arrowPlacement===`center`?(c=typeof e==`number`?`calc(50% - var(--arrow-size-diagonal))`:``,r=typeof t==`number`?`calc(50% - var(--arrow-size-diagonal))`:``):(c=typeof e==`number`?`${e}px`:``,r=typeof t==`number`?`${t}px`:``);Object.assign(this.arrowEl.style,{top:r,right:o,bottom:s,left:c,[a]:`calc(var(--arrow-base-offset) - var(--arrow-size-diagonal))`})}}),requestAnimationFrame(()=>this.updateHoverBridge()),this.dispatchEvent(new er)}render(){return O`
      <slot name="anchor" @slotchange=${this.handleAnchorChange}></slot>

      <span
        part="hover-bridge"
        class=${z({"popup-hover-bridge":!0,"popup-hover-bridge-visible":this.hoverBridge&&this.active})}
      ></span>

      <div
        popover="manual"
        part="popup"
        class=${z({popup:!0,"popup-active":this.active,"popup-fixed":!this.SUPPORTS_POPOVER,"popup-has-arrow":this.arrow})}
      >
        <slot></slot>
        ${this.arrow?O`<div part="arrow" class="arrow" role="presentation"></div>`:``}
      </div>
    `}};q.css=tr,l([F(`.popup`)],q.prototype,`popup`,2),l([F(`.arrow`)],q.prototype,`arrowEl`,2),l([N({attribute:!1,type:Boolean})],q.prototype,`SUPPORTS_POPOVER`,2),l([N()],q.prototype,`anchor`,2),l([N({type:Boolean,reflect:!0})],q.prototype,`active`,2),l([N({reflect:!0})],q.prototype,`placement`,2),l([N()],q.prototype,`boundary`,2),l([N({type:Number})],q.prototype,`distance`,2),l([N({type:Number})],q.prototype,`skidding`,2),l([N({type:Boolean})],q.prototype,`arrow`,2),l([N({attribute:`arrow-placement`})],q.prototype,`arrowPlacement`,2),l([N({attribute:`arrow-padding`,type:Number})],q.prototype,`arrowPadding`,2),l([N({type:Boolean})],q.prototype,`flip`,2),l([N({attribute:`flip-fallback-placements`,converter:{fromAttribute:e=>e.split(` `).map(e=>e.trim()).filter(e=>e!==``),toAttribute:e=>e.join(` `)}})],q.prototype,`flipFallbackPlacements`,2),l([N({attribute:`flip-fallback-strategy`})],q.prototype,`flipFallbackStrategy`,2),l([N({type:Object})],q.prototype,`flipBoundary`,2),l([N({attribute:`flip-padding`,type:Number})],q.prototype,`flipPadding`,2),l([N({type:Boolean})],q.prototype,`shift`,2),l([N({type:Object})],q.prototype,`shiftBoundary`,2),l([N({attribute:`shift-padding`,type:Number})],q.prototype,`shiftPadding`,2),l([N({attribute:`auto-size`})],q.prototype,`autoSize`,2),l([N()],q.prototype,`sync`,2),l([N({type:Object})],q.prototype,`autoSizeBoundary`,2),l([N({attribute:`auto-size-padding`,type:Number})],q.prototype,`autoSizePadding`,2),l([N({attribute:`hover-bridge`,type:Boolean})],q.prototype,`hoverBridge`,2),q=l([M(`wa-popup`)],q);var Xi=b`
  :host {
    --height: var(--wa-form-control-toggle-size);
    --width: calc(var(--height) * 1.75);
    --thumb-size: 0.75em;

    display: inline-flex;
    line-height: var(--wa-form-control-value-line-height);
  }

  label {
    position: relative;
    display: flex;
    align-items: center;
    font: inherit;
    color: var(--wa-form-control-value-color);
    vertical-align: middle;
    cursor: pointer;
  }

  .switch {
    flex: 0 0 auto;
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(--width);
    height: var(--height);
    background-color: var(--wa-form-control-background-color);
    border-color: var(--wa-form-control-border-color);
    border-radius: var(--height);
    border-style: var(--wa-form-control-border-style);
    border-width: var(--wa-form-control-border-width);
    transition-property: translate, background, border-color, box-shadow;
    transition-duration: var(--wa-transition-normal);
    transition-timing-function: var(--wa-transition-easing);
  }

  :host([did-ssr]:not(:defined)) .switch {
    transition-property: unset;
    transition-duration: unset;
    transition-timing-function: unset;
  }

  .switch .thumb {
    aspect-ratio: 1 / 1;
    width: var(--thumb-size);
    height: var(--thumb-size);
    background-color: var(--wa-form-control-border-color);
    border-radius: 50%;
    translate: calc((var(--width) - var(--height)) / -2);
    transition: inherit;
  }
  .switch .thumb:dir(rtl) {
    translate: calc((var(--width) - var(--height)) / 2);
  }

  .input {
    position: absolute;
    opacity: 0;
    padding: 0;
    margin: 0;
    pointer-events: none;
  }

  /* Focus */
  label:not(.disabled) .input:focus-visible ~ [part~='control'] {
    outline: var(--wa-focus-ring);
    outline-offset: var(--wa-focus-ring-offset);
  }

  /* Checked */
  .checked .switch {
    background-color: var(--wa-form-control-activated-color);
    border-color: var(--wa-form-control-activated-color);
  }

  .checked .switch .thumb {
    background-color: var(--wa-color-surface-default);
    translate: calc((var(--width) - var(--height)) / 2);
  }
  .checked .switch .thumb:dir(rtl) {
    translate: calc((var(--width) - var(--height)) / -2);
  }

  /* Disabled */
  label:has(> :disabled) {
    opacity: 0.5;
    cursor: not-allowed;
  }

  [part~='label'] {
    display: inline-block;
    line-height: var(--height);
    margin-inline-start: 0.5em;
    user-select: none;
    -webkit-user-select: none;
  }

  :host([required]) [part~='label']::after {
    content: var(--wa-form-control-required-content);
    color: var(--wa-form-control-required-content-color);
    margin-inline-start: var(--wa-form-control-required-content-offset);
  }

  @media (forced-colors: active) {
    :checked:enabled + .switch:hover .thumb,
    :checked + .switch .thumb {
      background-color: ButtonText;
    }
  }
`,J=class extends L{constructor(){super(...arguments),this.hasSlotController=new ot(this,`hint`),this.localize=new wt(this),this.title=``,this.name=null,this._value=this.getAttribute(`value`)??null,this.size=`m`,this.disabled=!1,this._checked=null,this.defaultChecked=this.hasAttribute(`checked`),this.required=!1,this.hint=``,this.withHint=!1}static get validators(){return[...super.validators,i()]}get value(){return this._value??`on`}set value(e){this._value=e}handleSizeChange(){ut(this.localName,this.size)}get checked(){return this.valueHasChanged?!!this._checked:this._checked??this.defaultChecked}set checked(e){this._checked=!!e,this.valueHasChanged=!0}handleClick(){this.hasInteracted=!0,this.checked=!this.checked,this.updateComplete.then(()=>{this.dispatchEvent(new Event(`change`,{bubbles:!0,composed:!0}))})}handleKeyDown(e){let t=this.localize.dir()===`rtl`;e.key===`ArrowLeft`&&(e.preventDefault(),this.checked=t,this.updateComplete.then(()=>{this.dispatchEvent(new Event(`change`,{bubbles:!0,composed:!0})),this.dispatchEvent(new InputEvent(`input`,{bubbles:!0,composed:!0}))})),e.key===`ArrowRight`&&(e.preventDefault(),this.checked=!t,this.updateComplete.then(()=>{this.dispatchEvent(new Event(`change`,{bubbles:!0,composed:!0})),this.dispatchEvent(new InputEvent(`input`,{bubbles:!0,composed:!0}))}))}willUpdate(e){super.willUpdate(e),(e.has(`value`)||e.has(`checked`)||e.has(`defaultChecked`)||e.has(`disabled`))&&this.handleValueOrCheckedChange()}handleValueOrCheckedChange(){if(this.didSSR&&!this.hasUpdated){this.updateComplete.then(()=>{this.handleValueOrCheckedChange()});return}this.setValue(this.checked?this.value:null,this._value),this.updateValidity()}handleStateChange(){this.hasUpdated&&(this.input.checked=this.checked),this.customStates.set(`checked`,this.checked),this.updateValidity()}handleDisabledChange(){this.updateValidity()}click(){this.input.click()}focus(e){this.input.focus(e)}blur(){this.input.blur()}setValue(e,t){if(!this.checked){this.internals.setFormValue(null,null);return}this.internals.setFormValue(e??`on`,t)}formResetCallback(){this._checked=null,super.formResetCallback(),this.handleValueOrCheckedChange()}render(){let e=this.hasSlotController.test(`hint`,`withHint`),t=this.hint?!0:!!e,n=this.didSSR&&!this.hasUpdated?this.checked:this.defaultChecked,r=this.didSSR&&!this.hasUpdated?null:Tn(this.checked);return O`
      <label
        part="base switch"
        class=${z({checked:this.checked,disabled:this.disabled})}
      >
        <input
          class="input"
          type="checkbox"
          title=${this.title}
          name=${B(this.name)}
          value=${B(this.value)}
          .checked=${B(r)}
          ?checked=${n}
          ?disabled=${this.disabled}
          ?required=${this.required}
          role="switch"
          aria-checked=${this.checked?`true`:`false`}
          aria-describedby="hint"
          @click=${this.handleClick}
          @keydown=${this.handleKeyDown}
        />

        <span part="control" class="switch">
          <span part="thumb" class="thumb"></span>
        </span>

        <slot part="label" class="label"></slot>
      </label>

      <slot
        id="hint"
        name="hint"
        part="hint"
        class=${z({"has-slotted":t})}
        aria-hidden=${t?`false`:`true`}
        >${this.hint}</slot
      >
    `}};J.shadowRootOptions={...L.shadowRootOptions,delegatesFocus:!0},J.css=[wn,dt,Xi],l([F(`input[type="checkbox"]`)],J.prototype,`input`,2),l([N()],J.prototype,`title`,2),l([N({reflect:!0})],J.prototype,`name`,2),l([N({reflect:!0})],J.prototype,`value`,1),l([N({reflect:!0})],J.prototype,`size`,2),l([R(`size`)],J.prototype,`handleSizeChange`,1),l([N({type:Boolean})],J.prototype,`disabled`,2),l([N({type:Boolean,attribute:!1})],J.prototype,`checked`,1),l([N({type:Boolean,attribute:`checked`,reflect:!0})],J.prototype,`defaultChecked`,2),l([N({type:Boolean,reflect:!0})],J.prototype,`required`,2),l([N({attribute:`hint`})],J.prototype,`hint`,2),l([N({attribute:`with-hint`,type:Boolean})],J.prototype,`withHint`,2),l([R([`checked`,`defaultChecked`])],J.prototype,`handleStateChange`,1),l([R(`disabled`,{waitUntilFirstUpdate:!0})],J.prototype,`handleDisabledChange`,1),J=l([M(`wa-switch`)],J),J.disableWarning?.(`change-in-update`);var Zi=b`
  :host {
    border-width: 0;
  }

  .textarea {
    display: grid;
    align-items: center;
    margin: 0;
    border: none;
    outline: none;
    cursor: inherit;
    font: inherit;
    background-color: var(--wa-form-control-background-color);
    border-color: var(--wa-form-control-border-color);
    border-radius: var(--wa-form-control-border-radius);
    border-style: var(--wa-form-control-border-style);
    border-width: var(--wa-form-control-border-width);
    -webkit-appearance: none;
    outline: var(--wa-focus-ring-style) var(--wa-focus-ring-width) transparent;
    outline-offset: var(--wa-focus-ring-offset);

    &:focus-within {
      outline-color: var(--wa-color-focus);
    }

    /* Style disabled textareas */
    &:has(:disabled) {
      cursor: not-allowed;
      opacity: 0.5;
    }
  }

  /* Appearance modifiers */
  :host([appearance='outlined']) .textarea {
    background-color: var(--wa-form-control-background-color);
    border-color: var(--wa-form-control-border-color);
  }

  :host([appearance='filled']) .textarea {
    background-color: var(--wa-color-neutral-fill-quiet);
    border-color: var(--wa-color-neutral-fill-quiet);
  }

  :host([appearance='filled-outlined']) .textarea {
    background-color: var(--wa-color-neutral-fill-quiet);
    border-color: var(--wa-form-control-border-color);
  }

  textarea {
    display: block;
    width: 100%;
    border: none;
    background: transparent;
    font: inherit;
    color: inherit;
    cursor: inherit;
    scroll-padding-block: var(--wa-form-control-padding-block);
    padding: calc(var(--wa-form-control-padding-block) - ((1lh - 1em) / 2)) var(--wa-form-control-padding-inline); /* accounts for the larger line height of textarea content */
    min-height: calc(var(--wa-form-control-height) - var(--border-width) * 2);
    box-shadow: none;
    margin: 0;

    &::placeholder {
      color: var(--wa-form-control-placeholder-color);
      user-select: none;
      -webkit-user-select: none;
    }

    &:autofill {
      &,
      &:hover,
      &:focus,
      &:active {
        box-shadow: none;
        caret-color: var(--wa-form-control-value-color);
      }
    }

    &:focus {
      outline: none;
    }
  }

  /* Shared textarea and size-adjuster positioning */
  .control,
  .size-adjuster {
    grid-area: 1 / 1 / 2 / 2;
  }

  .size-adjuster {
    visibility: hidden;
    pointer-events: none;
    opacity: 0;
    padding: 0;
  }

  textarea::-webkit-search-decoration,
  textarea::-webkit-search-cancel-button,
  textarea::-webkit-search-results-button,
  textarea::-webkit-search-results-decoration {
    -webkit-appearance: none;
  }

  /*
   * Resize types
   */

  :host([resize='none']) textarea {
    resize: none;
  }

  textarea,
  :host([resize='vertical']) textarea {
    resize: vertical;
  }

  :host([resize='horizontal']) textarea {
    resize: horizontal;
  }

  :host([resize='both']) textarea {
    resize: both;
  }

  :host([resize='auto']) textarea {
    height: auto;
    resize: none;
    overflow-y: hidden;
  }

  /*
   * Footer (hint + character count)
   */

  /*
   * This element carries the hint part, so the shared form control styles apply to it. Those styles set display:block
   * and hide the element when it has no hint, both of which have to be undone when a character count is present.
   */
  .footer.has-slotted,
  .footer.has-count {
    display: flex;
    align-items: baseline;
    gap: 1em;
  }

  /* Slots default to display:contents, which would leave the hint unable to shrink below its content */
  .footer.has-count .hint {
    display: block;
    flex: 1 1 auto;
    min-width: 0;
  }

  .count {
    flex: 0 0 auto;
    color: var(--wa-form-control-hint-color);
    font-weight: var(--wa-form-control-hint-font-weight);
    line-height: var(--wa-form-control-hint-line-height);
    margin-block-start: 0.5em;
    font-size: var(--wa-font-size-smaller);
    margin-inline-start: auto;
  }
`,Qi=b`
  .wa-visually-hidden:not(:focus-within),
  .wa-visually-hidden-force,
  .wa-visually-hidden-hint::part(hint),
  .wa-visually-hidden-label::part(label),
  .wa-visually-hidden-label::part(form-control-label) {
    position: absolute !important;
    width: 1px !important;
    height: 1px !important;
    clip: rect(0 0 0 0) !important;
    clip-path: inset(50%) !important;
    border: none !important;
    overflow: hidden !important;
    white-space: nowrap !important;
    padding: 0 !important;
  }
`,Y=class extends L{constructor(){super(...arguments),this.assumeInteractionOn=[`blur`,`input`],this.hasSlotController=new ot(this,`hint`,`label`),this.localize=new wt(this),this.announcedCountText=``,this.title=``,this.name=null,this._value=null,this.defaultValue=this.getAttribute(`value`)??``,this.size=`m`,this.appearance=`outlined`,this.label=``,this.hint=``,this.placeholder=``,this.rows=4,this.resize=`vertical`,this.disabled=!1,this.readonly=!1,this.required=!1,this.spellcheck=!0,this.withLabel=!1,this.withHint=!1,this.withCount=!1,this.lastObservedWidth=0}static get validators(){return[...super.validators,i()]}get value(){return this.valueHasChanged?this._value:this._value??this.defaultValue}set value(e){this._value!==e&&(this.valueHasChanged=!0,this._value=e)}handleSizeChange(){ut(this.localName,this.size)}connectedCallback(){super.connectedCallback(),this.updateComplete.then(()=>{if(this.setTextareaDimensions(),this.updateResizeObserver(),this.didSSR&&this.input&&this.value!==this.input.value){let e=this.input.value;this.value=e}})}disconnectedCallback(){super.disconnectedCallback(),clearTimeout(this.countAnnounceTimeout),this.resizeObserver?.disconnect(),this.resizeObserver=void 0}updateFormValue(e){if(e==null){this.setValue(``,null);return}super.updateFormValue(e)}updateResizeObserver(){let e=this.resize!==`none`;this.resizeObserver&&=(this.resizeObserver.disconnect(),void 0),e&&this.input&&(this.resize===`auto`?(this.resizeObserver=new ResizeObserver(e=>{let t=e[0]?.contentRect.width??0;t!==this.lastObservedWidth&&(this.lastObservedWidth=t,requestAnimationFrame(()=>this.setTextareaDimensions()))}),this.resizeObserver.observe(this)):(this.resizeObserver=new ResizeObserver(()=>this.setTextareaDimensions()),this.resizeObserver.observe(this.input)))}handleBlur(){this.checkValidity()}handleChange(e){this.valueHasChanged=!0,this.value=this.input.value,this.setTextareaDimensions(),this.checkValidity(),this.relayNativeEvent(e,{bubbles:!0,composed:!0})}handleInput(e){this.valueHasChanged=!0,this.value=this.input.value,this.relayNativeEvent(e,{bubbles:!0,composed:!0}),this.scheduleCountAnnouncement()}scheduleCountAnnouncement(){clearTimeout(this.countAnnounceTimeout),this.countAnnounceTimeout=setTimeout(()=>{let e=(this.value??``).length;this.announcedCountText=this.maxlength==null?this.localize.term(`numCharacters`,e):this.localize.term(`numCharactersRemaining`,this.maxlength-e)},1e3)}setTextareaDimensions(){if(this.resize===`none`){this.base.style.width=``,this.base.style.height=``;return}if(this.resize===`auto`){this.sizeAdjuster.style.height=`${this.input.clientHeight}px`,this.input.style.height=`auto`;let e=this.input.scrollHeight;this.input.style.height=`${e}px`,this.sizeAdjuster.style.height=`${e}px`,this.base.style.width=``,this.base.style.height=``;return}if(this.input.style.width){let e=Number(this.input.style.width.split(/px/)[0])+2;this.base.style.width=`${e}px`}if(this.input.style.height){let e=Number(this.input.style.height.split(/px/)[0])+2;this.base.style.height=`${e}px`}}handleRowsChange(){this.setTextareaDimensions()}async handleValueChange(){await this.updateComplete,this.checkValidity(),this.setTextareaDimensions()}updated(e){e.has(`resize`)&&(this.setTextareaDimensions(),this.updateResizeObserver()),super.updated(e),e.has(`value`)&&this.customStates.set(`blank`,!this.value)}focus(e){this.input.focus(e)}blur(){this.input.blur()}select(){this.input.select()}scrollPosition(e){if(e){typeof e.top==`number`&&(this.input.scrollTop=e.top),typeof e.left==`number`&&(this.input.scrollLeft=e.left);return}return{top:this.input.scrollTop,left:this.input.scrollTop}}setSelectionRange(e,t,n=`none`){this.input.setSelectionRange(e,t,n)}setRangeText(e,t,n,r=`preserve`){let i=t??this.input.selectionStart,a=n??this.input.selectionEnd;this.input.setRangeText(e,i,a,r),this.value!==this.input.value&&(this.value=this.input.value,this.setTextareaDimensions())}formResetCallback(){this._value=null,this.input&&(this.input.value=this.value||``),super.formResetCallback()}render(){let e=this.hasSlotController.test(`label`,`withLabel`),t=this.hasSlotController.test(`hint`,`withHint`),n=this.label?!0:!!e,r=this.hint?!0:!!t,i=(this.value??``).length,a=this.maxlength==null?this.localize.term(`numCharacters`,i):this.localize.term(`numCharactersRemaining`,this.maxlength-i);return O`
      <label
        part="form-control-label label"
        class=${z({label:!0,"has-label":n})}
        for="input"
        aria-hidden=${n?`false`:`true`}
      >
        <slot name="label">${this.label}</slot>
      </label>

      <div part="base textarea-wrapper" class="textarea">
        <textarea
          part="textarea"
          id="input"
          class="control"
          title=${this.title}
          name=${B(this.name)}
          .value=${Tn(this.value)}
          ?disabled=${this.disabled}
          ?readonly=${this.readonly}
          ?required=${this.required}
          placeholder=${B(this.placeholder)}
          rows=${B(this.rows)}
          minlength=${B(this.minlength)}
          maxlength=${B(this.maxlength)}
          autocapitalize=${B(this.autocapitalize)}
          autocorrect=${B(this.autocorrect)}
          ?autofocus=${this.autofocus}
          spellcheck=${B(this.spellcheck)}
          enterkeyhint=${B(this.enterkeyhint)}
          inputmode=${B(this.inputmode)}
          aria-describedby="hint"
          @change=${this.handleChange}
          @input=${this.handleInput}
          @blur=${this.handleBlur}
        ></textarea>

        <!-- This "adjuster" exists to prevent layout shifting. https://github.com/shoelace-style/shoelace/issues/2180 -->
        <div part="textarea-adjuster" class="size-adjuster" ?hidden=${this.resize!==`auto`}></div>
      </div>

      <div
        part="hint"
        class=${z({footer:!0,"has-count":this.withCount,"has-slotted":r})}
      >
        <slot id="hint" name="hint" class="hint" aria-hidden=${r?`false`:`true`}>${this.hint}</slot>

        ${this.withCount?O`
              <div part="count" class="count" aria-hidden="true">${a}</div>
              <div class="wa-visually-hidden-force" aria-live="polite">${this.announcedCountText}</div>
            `:``}
      </div>
    `}};Y.css=[Zi,wn,dt,Qi],l([P()],Y.prototype,`announcedCountText`,2),l([F(`.control`)],Y.prototype,`input`,2),l([F(`[part~="base"]`)],Y.prototype,`base`,2),l([F(`.size-adjuster`)],Y.prototype,`sizeAdjuster`,2),l([N()],Y.prototype,`title`,2),l([N({reflect:!0})],Y.prototype,`name`,2),l([P()],Y.prototype,`value`,1),l([N({attribute:`value`,reflect:!0})],Y.prototype,`defaultValue`,2),l([N({reflect:!0})],Y.prototype,`size`,2),l([R(`size`)],Y.prototype,`handleSizeChange`,1),l([N({reflect:!0})],Y.prototype,`appearance`,2),l([N()],Y.prototype,`label`,2),l([N({attribute:`hint`})],Y.prototype,`hint`,2),l([N()],Y.prototype,`placeholder`,2),l([N({type:Number})],Y.prototype,`rows`,2),l([N({reflect:!0})],Y.prototype,`resize`,2),l([N({type:Boolean})],Y.prototype,`disabled`,2),l([N({type:Boolean,reflect:!0})],Y.prototype,`readonly`,2),l([N({type:Boolean,reflect:!0})],Y.prototype,`required`,2),l([N({type:Number})],Y.prototype,`minlength`,2),l([N({type:Number})],Y.prototype,`maxlength`,2),l([N()],Y.prototype,`autocapitalize`,2),l([N({type:Boolean,converter:{fromAttribute:e=>!(!e||e===`off`),toAttribute:e=>e?`on`:`off`}})],Y.prototype,`autocorrect`,2),l([N()],Y.prototype,`autocomplete`,2),l([N({type:Boolean})],Y.prototype,`autofocus`,2),l([N()],Y.prototype,`enterkeyhint`,2),l([N({type:Boolean,converter:{fromAttribute:e=>!(!e||e===`false`),toAttribute:e=>e?`true`:`false`}})],Y.prototype,`spellcheck`,2),l([N()],Y.prototype,`inputmode`,2),l([N({attribute:`with-label`,type:Boolean})],Y.prototype,`withLabel`,2),l([N({attribute:`with-hint`,type:Boolean})],Y.prototype,`withHint`,2),l([N({attribute:`with-count`,type:Boolean,reflect:!0})],Y.prototype,`withCount`,2),l([R(`rows`,{waitUntilFirstUpdate:!0})],Y.prototype,`handleRowsChange`,1),l([R(`value`,{waitUntilFirstUpdate:!0})],Y.prototype,`handleValueChange`,1),Y=l([M(`wa-textarea`)],Y),Y.disableWarning?.(`change-in-update`);var $i=b`
  :host {
    --max-width: 30ch;

    /** These styles are added so we don't interfere in the DOM. */
    display: inline-block;
    position: absolute;

    /** Defaults for inherited CSS properties */
    color: var(--wa-tooltip-content-color);
    font-size: var(--wa-tooltip-font-size);
    line-height: var(--wa-tooltip-line-height);
    text-align: start;
    white-space: normal;
  }

  .tooltip {
    --arrow-size: var(--wa-tooltip-arrow-size);
    --arrow-color: var(--wa-tooltip-background-color);
  }

  .tooltip::part(popup) {
    z-index: 1000;
  }

  .tooltip[placement^='top']::part(popup) {
    transform-origin: bottom;
  }

  .tooltip[placement^='bottom']::part(popup) {
    transform-origin: top;
  }

  .tooltip[placement^='left']::part(popup) {
    transform-origin: right;
  }

  .tooltip[placement^='right']::part(popup) {
    transform-origin: left;
  }

  .body {
    display: block;
    width: max-content;
    max-width: var(--max-width);
    border-radius: var(--wa-tooltip-border-radius);
    background-color: var(--wa-tooltip-background-color);
    border: var(--wa-tooltip-border-width) var(--wa-tooltip-border-style) var(--wa-tooltip-border-color);
    padding: 0.25em 0.5em;
    user-select: none;
    -webkit-user-select: none;
  }

  .tooltip {
    --popup-border-width: var(--wa-tooltip-border-width);

    /* Inset box-shadow, not a border: Safari seams a clip-path edge that runs along a border. */
    &::part(arrow) {
      box-shadow: inset calc(-1 * var(--wa-tooltip-border-width)) calc(-1 * var(--wa-tooltip-border-width)) 0 0
        var(--wa-tooltip-border-color);
    }
  }
`,ea=`useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict`,ta=(e=21)=>{let t=``,n=crypto.getRandomValues(new Uint8Array(e|=0));for(;e--;)t+=ea[n[e]&63];return t};function na(e=``){return`${e}${ta()}`}function ra(e,t){for(;t;){if(t===e)return!0;t=t instanceof Element&&t.assignedSlot?t.assignedSlot:t.parentNode?t.parentNode:t instanceof ShadowRoot?t.host:null}return!1}var X=class extends I{constructor(){super(...arguments),this.dismissedByPress=!1,this.placement=`top`,this.disabled=!1,this.distance=8,this.open=!1,this.skidding=0,this.showDelay=150,this.hideDelay=0,this.trigger=`hover focus`,this.withoutArrow=!1,this.for=null,this.anchor=null,this.eventController=new AbortController,this.handleBlur=()=>{this.dismissedByPress=!1,this.hasTrigger(`focus`)&&this.hide()},this.handleClick=()=>{if(this.hasTrigger(`click`)){this.open?this.hide():this.show();return}this.hasTrigger(`manual`)||this.lightDismiss()},this.handleFocus=()=>{this.dismissedByPress||this.hasTrigger(`focus`)&&this.show()},this.handleMouseDown=()=>{this.hasTrigger(`click`)||this.hasTrigger(`manual`)||this.lightDismiss()},this.handleDocumentKeyDown=e=>{this.hasTrigger(`manual`)||e.key===`Escape`&&this.open&&Gn(this)&&(e.preventDefault(),e.stopPropagation(),this.hide())},this.handleDocumentClick=e=>{this.hasTrigger(`manual`)||this.anchor&&e.composedPath().includes(this.anchor)||this.hide()},this.handleMouseOver=()=>{this.dismissedByPress||this.hasTrigger(`hover`)&&(clearTimeout(this.hoverTimeout),this.hoverTimeout=window.setTimeout(()=>this.show(),this.showDelay))},this.handleMouseOut=e=>{let t=e.relatedTarget,n=!!(t&&this.anchor&&ra(this.anchor,t)),r=!!(t&&ra(this,t));n||r||(this.dismissedByPress=!1,this.hasTrigger(`hover`)&&(clearTimeout(this.hoverTimeout),this.hoverTimeout=window.setTimeout(()=>{this.hide()},this.hideDelay)))}}connectedCallback(){super.connectedCallback(),typeof document<`u`&&(this.eventController.signal.aborted&&(this.eventController=new AbortController),this.addEventListener(`mouseout`,this.handleMouseOut),this.dismissedByPress=!1,this.open&&(this.open=!1,this.updateComplete.then(()=>{this.open=!0})),this.id||=na(`wa-tooltip-`),this.for&&this.anchor?(this.anchor=null,this.handleForChange()):this.for&&this.handleForChange())}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener(`keydown`,this.handleDocumentKeyDown),document.removeEventListener(`click`,this.handleDocumentClick),Wn(this),this.eventController.abort(),this.anchor&&this.removeFromAriaLabelledBy(this.anchor,this.id)}firstUpdated(e){this.body.hidden=!this.open,this.open&&(this.popup.active=!0,this.popup.reposition()),super.firstUpdated(e)}lightDismiss(){clearTimeout(this.hoverTimeout),this.dismissedByPress=!0,this.hide()}hasTrigger(e){return this.trigger.split(` `).includes(e)}addToAriaLabelledBy(e,t){let n=(e.getAttribute(`aria-labelledby`)||``).split(/\s+/).filter(Boolean);n.includes(t)||(n.push(t),e.setAttribute(`aria-labelledby`,n.join(` `)))}removeFromAriaLabelledBy(e,t){let n=(e.getAttribute(`aria-labelledby`)||``).split(/\s+/).filter(Boolean).filter(e=>e!==t);n.length>0?e.setAttribute(`aria-labelledby`,n.join(` `)):e.removeAttribute(`aria-labelledby`)}async handleOpenChange(){if(this.open){if(this.disabled)return;let e=new Rn;if(this.dispatchEvent(e),e.defaultPrevented){this.open=!1;return}this.hasTrigger(`manual`)||(document.addEventListener(`keydown`,this.handleDocumentKeyDown,{signal:this.eventController.signal}),document.addEventListener(`click`,this.handleDocumentClick,{signal:this.eventController.signal}),Un(this)),this.body.hidden=!1,this.popup.active=!0,await Jn(this.popup.popup,`show-with-scale`),this.popup.reposition(),this.dispatchEvent(new Vn)}else{let e=new zn;if(this.dispatchEvent(e),e.defaultPrevented){this.open=!0;return}document.removeEventListener(`keydown`,this.handleDocumentKeyDown),document.removeEventListener(`click`,this.handleDocumentClick),Wn(this),await Jn(this.popup.popup,`hide-with-scale`),this.popup.active=!1,this.body.hidden=!0,this.dispatchEvent(new Bn)}}handleForChange(){let e=this.getRootNode?.();if(!e)return;let t=this.for?e.getElementById?.(this.for):null,n=this.anchor;if(t===n)return;this.dismissedByPress=!1;let{signal:r}=this.eventController;t&&(this.addToAriaLabelledBy(t,this.id),t.addEventListener(`blur`,this.handleBlur,{capture:!0,signal:r}),t.addEventListener(`focus`,this.handleFocus,{capture:!0,signal:r}),t.addEventListener(`click`,this.handleClick,{signal:r}),t.addEventListener(`mousedown`,this.handleMouseDown,{signal:r}),t.addEventListener(`mouseover`,this.handleMouseOver,{signal:r}),t.addEventListener(`mouseout`,this.handleMouseOut,{signal:r})),n&&(this.removeFromAriaLabelledBy(n,this.id),n.removeEventListener(`blur`,this.handleBlur,{capture:!0}),n.removeEventListener(`focus`,this.handleFocus,{capture:!0}),n.removeEventListener(`click`,this.handleClick),n.removeEventListener(`mousedown`,this.handleMouseDown),n.removeEventListener(`mouseover`,this.handleMouseOver),n.removeEventListener(`mouseout`,this.handleMouseOut)),this.anchor=t}async handleOptionsChange(){this.hasUpdated&&(await this.updateComplete,this.popup.reposition())}handleDisabledChange(){this.disabled&&this.open&&this.hide()}async show(){if(!this.open)return this.open=!0,qn(this,`wa-after-show`)}async hide(){if(this.open)return this.open=!1,qn(this,`wa-after-hide`)}render(){return O`
      <wa-popup
        part="base tooltip"
        exportparts="
          popup:base__popup,
          arrow:base__arrow
        "
        class=${z({tooltip:!0,"tooltip-open":this.open})}
        placement=${this.placement}
        distance=${this.distance}
        skidding=${this.skidding}
        flip
        shift
        ?arrow=${!this.withoutArrow}
        hover-bridge
        .anchor=${this.anchor}
      >
        <div part="body" class="body">
          <slot></slot>
        </div>
      </wa-popup>
    `}};X.css=$i,X.dependencies={"wa-popup":q},l([F(`slot:not([name])`)],X.prototype,`defaultSlot`,2),l([F(`.body`)],X.prototype,`body`,2),l([F(`wa-popup`)],X.prototype,`popup`,2),l([N()],X.prototype,`placement`,2),l([N({type:Boolean,reflect:!0})],X.prototype,`disabled`,2),l([N({type:Number})],X.prototype,`distance`,2),l([N({type:Boolean,reflect:!0})],X.prototype,`open`,2),l([N({type:Number})],X.prototype,`skidding`,2),l([N({attribute:`show-delay`,type:Number})],X.prototype,`showDelay`,2),l([N({attribute:`hide-delay`,type:Number})],X.prototype,`hideDelay`,2),l([N()],X.prototype,`trigger`,2),l([N({attribute:`without-arrow`,type:Boolean,reflect:!0})],X.prototype,`withoutArrow`,2),l([N()],X.prototype,`for`,2),l([P()],X.prototype,`anchor`,2),l([R(`open`,{waitUntilFirstUpdate:!0})],X.prototype,`handleOpenChange`,1),l([R(`for`)],X.prototype,`handleForChange`,1),l([R([`distance`,`placement`,`skidding`])],X.prototype,`handleOptionsChange`,1),l([R(`disabled`)],X.prototype,`handleDisabledChange`,1),X=l([M(`wa-tooltip`)],X);var ia=`modulepreload`,aa=function(e){return`/`+e},oa={},sa=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e=document.getElementsByTagName(`link`),i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?import.meta.resolve(e):new URL(e,import.meta.url).href}r=o(t.map(t=>{if(t=aa(t,n),t=s(t),t in oa)return;oa[t]=!0;let r=t.endsWith(`.css`);for(let n=e.length-1;n>=0;n--){let i=e[n];if(i.href===t&&(!r||i.rel===`stylesheet`))return}let i=document.createElement(`link`);if(i.rel=r?`stylesheet`:ia,r||(i.as=`script`),i.crossOrigin=``,i.href=t,a&&i.setAttribute(`nonce`,a),document.head.appendChild(i),r)return new Promise((e,n)=>{i.addEventListener(`load`,e),i.addEventListener(`error`,()=>n(Error(`Unable to preload CSS for ${t}`)))})}))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})};new MutationObserver(e=>{for(let{addedNodes:t}of e)for(let e of t)e.nodeType===Node.ELEMENT_NODE&&ca(e)});async function ca(e){let t=e instanceof Element?e.tagName.toLowerCase():``,n=t?.startsWith(`wa-`),r=[...e.querySelectorAll(`:not(:defined)`)].map(e=>e.tagName.toLowerCase()).filter(e=>e.startsWith(`wa-`));n&&!customElements.get(t)&&r.push(t);let i=e.querySelectorAll(`[data-wa-preload]`),a=e instanceof Element&&e.hasAttribute(`data-wa-preload`)?[e,...i]:i;for(let e of a)r.push(...e.getAttribute(`data-wa-preload`).split(/\s+/).filter(e=>e.startsWith(`wa-`)));let o=[...new Set(r)],s=await Promise.allSettled(o.map(e=>la(e)));for(let e of s)e.status===`rejected`&&console.warn(e.reason);await new Promise(requestAnimationFrame),e.dispatchEvent(new CustomEvent(`wa-discovery-complete`,{bubbles:!1,cancelable:!1,composed:!0}))}function la(e){if(customElements.get(e))return Promise.resolve();let t=e.replace(/^wa-/i,``),n=Ht(`components/${t}/${t}.js`);return new Promise((t,r)=>{sa(()=>import(n).then(()=>t()),[]).catch(()=>r(Error(`Unable to autoload <${e}> from ${n}`)))})}var ua=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M297.4 438.6C309.9 451.1 330.2 451.1 342.7 438.6L502.7 278.6C515.2 266.1 515.2 245.8 502.7 233.3C490.2 220.8 469.9 220.8 457.4 233.3L320 370.7L182.6 233.4C170.1 220.9 149.8 220.9 137.3 233.4C124.8 245.9 124.8 266.2 137.3 278.7L297.3 438.7z"/></svg>\r
`,da=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M201.4 297.4C188.9 309.9 188.9 330.2 201.4 342.7L361.4 502.7C373.9 515.2 394.2 515.2 406.7 502.7C419.2 490.2 419.2 469.9 406.7 457.4L269.3 320L406.6 182.6C419.1 170.1 419.1 149.8 406.6 137.3C394.1 124.8 373.8 124.8 361.3 137.3L201.3 297.3z"/></svg>`,fa=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M439.1 297.4C451.6 309.9 451.6 330.2 439.1 342.7L279.1 502.7C266.6 515.2 246.3 515.2 233.8 502.7C221.3 490.2 221.3 469.9 233.8 457.4L371.2 320L233.9 182.6C221.4 170.1 221.4 149.8 233.9 137.3C246.4 124.8 266.7 124.8 279.2 137.3L439.2 297.3z"/></svg>`,pa=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M297.4 201.4C309.9 188.9 330.2 188.9 342.7 201.4L502.7 361.4C515.2 373.9 515.2 394.2 502.7 406.7C490.2 419.2 469.9 419.2 457.4 406.7L320 269.3L182.6 406.6C170.1 419.1 149.8 419.1 137.3 406.6C124.8 394.1 124.8 373.8 137.3 361.3L297.3 201.3z"/></svg>\r
`,ma=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M105.4 297.4C92.9 309.9 92.9 330.2 105.4 342.7L265.4 502.7C277.9 515.2 298.2 515.2 310.7 502.7C323.2 490.2 323.2 469.9 310.7 457.4L173.3 320L310.6 182.6C323.1 170.1 323.1 149.8 310.6 137.3C298.1 124.8 277.8 124.8 265.3 137.3L105.3 297.3zM457.4 137.4L297.4 297.4C284.9 309.9 284.9 330.2 297.4 342.7L457.4 502.7C469.9 515.2 490.2 515.2 502.7 502.7C515.2 490.2 515.2 469.9 502.7 457.4L365.3 320L502.6 182.6C515.1 170.1 515.1 149.8 502.6 137.3C490.1 124.8 469.8 124.8 457.3 137.3z"/></svg>`,ha=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M535.1 342.6C547.6 330.1 547.6 309.8 535.1 297.3L375.1 137.3C362.6 124.8 342.3 124.8 329.8 137.3C317.3 149.8 317.3 170.1 329.8 182.6L467.2 320L329.9 457.4C317.4 469.9 317.4 490.2 329.9 502.7C342.4 515.2 362.7 515.2 375.2 502.7L535.2 342.7zM183.1 502.6L343.1 342.6C355.6 330.1 355.6 309.8 343.1 297.3L183.1 137.3C170.6 124.8 150.3 124.8 137.8 137.3C125.3 149.8 125.3 170.1 137.8 182.6L275.2 320L137.9 457.4C125.4 469.9 125.4 490.2 137.9 502.7C150.4 515.2 170.7 515.2 183.2 502.7z"/></svg>`,ga=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><path d="M228 136C228 120.5 215.5 108 200 108C184.5 108 172 120.5 172 136L172 424L139.8 391.8C128.9 380.9 111.1 380.9 100.2 391.8C89.3 402.7 89.3 420.5 100.2 431.4L180.2 511.4C191.1 522.3 208.9 522.3 219.8 511.4L299.8 431.4C310.7 420.5 310.7 402.7 299.8 391.8C288.9 380.9 271.1 380.9 260.2 391.8L228 424L228 136zM404 108C389.6 108 378 119.6 378 134C378 148.4 389.6 160 404 160L414 160L414 244L394 244C379.6 244 368 255.6 368 270C368 284.4 379.6 296 394 296L486 296C500.4 296 512 284.4 512 270C512 255.6 500.4 244 486 244L466 244L466 134C466 119.6 454.4 108 440 108L404 108zM450 468C457.8 468 465.2 466.6 472 464L472 468C472 481.3 461.3 492 448 492L396 492C385 492 376 501 376 512C376 523 385 532 396 532L448 532C483.3 532 512 503.3 512 468L512 406C512 371.8 484.2 344 450 344L430 344C395.8 344 368 371.8 368 406C368 440.2 395.8 468 430 468L450 468zM476 406C476 420.4 464.4 432 450 432L430 432C415.6 432 404 420.4 404 406C404 391.6 415.6 380 430 380L450 380C464.4 380 476 391.6 476 406z"/></svg>`,_a=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><path d="M228 136C228 120.5 215.5 108 200 108C184.5 108 172 120.5 172 136L172 424L139.8 391.8C128.9 380.9 111.1 380.9 100.2 391.8C89.3 402.7 89.3 420.5 100.2 431.4L180.2 511.4C191.1 522.3 208.9 522.3 219.8 511.4L299.8 431.4C310.7 420.5 310.7 402.7 299.8 391.8C288.9 380.9 271.1 380.9 260.2 391.8L228 424L228 136zM414.5 123.7C418.9 114.1 428.5 108 440 108C451.5 108 461.1 114.1 465.5 123.7L529.5 263.7C535.9 277.7 529.7 294.3 515.7 300.7C501.7 307.1 485.1 300.9 478.7 286.9L471.9 272L408.1 272L401.3 286.9C394.9 300.9 378.3 307.1 364.3 300.7C350.3 294.3 344.1 277.7 350.5 263.7L414.5 123.7zM418 228L462 228L440 178L418 228zM380 352L500 352C510.7 352 520.4 358.1 525.1 367.7C529.8 377.3 528.6 388.8 522.1 397.2L437 476L500 476C515.5 476 528 488.5 528 504C528 519.5 515.5 532 500 532L380 532C369.3 532 359.6 525.9 354.9 516.3C350.2 506.7 351.4 495.2 357.9 486.8L443 408L380 408C364.5 408 352 395.5 352 380C352 364.5 364.5 352 380 352z"/></svg>`,va=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512">
  <path fill="currentColor" d="M151.6 469.6C145.5 476.2 137 480 128 480s-17.5-3.8-23.6-10.4l-88-96c-11.9-13-11.1-33.3 2-45.2s33.3-11.1 45.2 2L96 365.7V64c0-17.7 14.3-32 32-32s32 14.3 32 32v301.7l32.4-35.4c11.9-13 32.2-13.9 45.2-2s13.9 32.2 2 45.2l-88 96zM320 480c-17.7 0-32-14.3-32-32s14.3-32 32-32h32c17.7 0 32 14.3 32 32s-14.3 32-32 32zm0-128c-17.7 0-32-14.3-32-32s14.3-32 32-32h96c17.7 0 32 14.3 32 32s-14.3 32-32 32zm0-128c-17.7 0-32-14.3-32-32s14.3-32 32-32h160c17.7 0 32 14.3 32 32s-14.3 32-32 32zm0-128c-17.7 0-32-14.3-32-32s14.3-32 32-32h224c17.7 0 32 14.3 32 32s-14.3 32-32 32z"/>
</svg>
`,ya=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512">\r
  <path fill="currentColor" d="M214.6 9.4c-12.5-12.5-32.8-12.5-45.3 0l-128 128c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L160 109.3V402.7L86.6 329.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l128 128c12.5 12.5 32.8 12.5 45.3 0l128-128c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L224 402.7V109.3l73.4 73.4c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-128-128z"/>\r
</svg>\r
`,ba=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C110.3 128 96 142.3 96 160C96 177.7 110.3 192 128 192L512 192C529.7 192 544 177.7 544 160C544 142.3 529.7 128 512 128zM128 288C110.3 288 96 302.3 96 320C96 337.7 110.3 352 128 352L512 352C529.7 352 544 337.7 544 320C544 302.3 529.7 288 512 288zM128 448C110.3 448 96 462.3 96 480C96 497.7 110.3 512 128 512L512 512C529.7 512 544 497.7 544 480C544 462.3 529.7 448 512 448z"/></svg>\r
`,xa=`<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-blockquote-left" viewBox="0 0 16 16">\r
  <path d="M2.5 3a.5.5 0 0 0 0 1h11a.5.5 0 0 0 0-1zm5 3a.5.5 0 0 0 0 1h6a.5.5 0 0 0 0-1zm0 3a.5.5 0 0 0 0 1h6a.5.5 0 0 0 0-1zm-5 3a.5.5 0 0 0 0 1h11a.5.5 0 0 0 0-1zm.79-5.373q.168-.117.444-.275L3.524 6q-.183.111-.452.287-.27.176-.51.428a2.4 2.4 0 0 0-.398.562Q2 7.587 2 7.969q0 .54.217.873.217.328.72.328.322 0 .504-.211a.7.7 0 0 0 .188-.463q0-.345-.211-.521-.205-.182-.568-.182h-.282q.036-.305.123-.498a1.4 1.4 0 0 1 .252-.37 2 2 0 0 1 .346-.298zm2.167 0q.17-.117.445-.275L5.692 6q-.183.111-.452.287-.27.176-.51.428a2.4 2.4 0 0 0-.398.562q-.165.31-.164.692 0 .54.217.873.217.328.72.328.322 0 .504-.211a.7.7 0 0 0 .188-.463q0-.345-.211-.521-.205-.182-.568-.182h-.282a1.8 1.8 0 0 1 .118-.492q.087-.194.257-.375a2 2 0 0 1 .346-.3z"/>\r
</svg>`,Sa=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M160 96C142.3 96 128 110.3 128 128C128 145.7 142.3 160 160 160L192 160L192 480L160 480C142.3 480 128 494.3 128 512C128 529.7 142.3 544 160 544L384 544C454.7 544 512 486.7 512 416C512 369.5 487.2 328.7 450 306.3C468.7 284 480 255.3 480 224C480 153.3 422.7 96 352 96L160 96zM416 224C416 259.3 387.3 288 352 288L256 288L256 160L352 160C387.3 160 416 188.7 416 224zM256 480L256 352L384 352C419.3 352 448 380.7 448 416C448 451.3 419.3 480 384 480L256 480z"/></svg>`,Ca=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M320 216.1C292.6 186.9 252.4 169 208 169c-59.5 0-111.4 32.4-144 80.8l0 279.8C96.6 481.2 148.5 448.8 208 448.8c42.8 0 81.8 16.6 112 43.8l0-276.5zM384 492.6c30.2-27.2 69.2-43.8 112-43.8c59.5 0 111.4 32.4 144 80.8l0-279.8C607.4 201.4 555.5 169 496 169c-44.4 0-84.6 17.9-112 47.1l0 276.5zm-32-332.6c37.5-37.1 89-60 144-60c106 0 192 86 192 192l0 272c0 17.7-14.3 32-32 32c-4.4 0-8.8-1-12.8-2.8L496 520.9l-96 68.6c-14.4 10.3-33.8 10.3-48.2 0L256 520.9 108.8 593.2C104.8 595 100.4 596 96 596c-17.7 0-32-14.3-32-32l0-272c0-106 86-192 192-192c55 0 106.5 22.9 144 60z"/></svg>\r
`,wa=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M192 64C156.7 64 128 92.7 128 128L128 544C128 555.5 134.2 566.2 144.2 571.8C154.2 577.4 166.5 577.3 176.4 571.4L320 485.3L463.5 571.4C473.4 577.3 485.7 577.5 495.7 571.8C505.7 566.1 512 555.5 512 544L512 128C512 92.7 483.3 64 448 64L192 64z"/></svg>`,Ta=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M192 64C156.7 64 128 92.7 128 128L128 512C128 547.3 156.7 576 192 576L448 576C483.3 576 512 547.3 512 512L512 128C512 92.7 483.3 64 448 64L192 64zM304 416L336 416C353.7 416 368 430.3 368 448L368 528L272 528L272 448C272 430.3 286.3 416 304 416zM224 176C224 167.2 231.2 160 240 160L272 160C280.8 160 288 167.2 288 176L288 208C288 216.8 280.8 224 272 224L240 224C231.2 224 224 216.8 224 208L224 176zM368 160L400 160C408.8 160 416 167.2 416 176L416 208C416 216.8 408.8 224 400 224L368 224C359.2 224 352 216.8 352 208L352 176C352 167.2 359.2 160 368 160zM224 304C224 295.2 231.2 288 240 288L272 288C280.8 288 288 295.2 288 304L288 336C288 344.8 280.8 352 272 352L240 352C231.2 352 224 344.8 224 336L224 304zM368 288L400 288C408.8 288 416 295.2 416 304L416 336C416 344.8 408.8 352 400 352L368 352C359.2 352 352 344.8 352 336L352 304C352 295.2 359.2 288 368 288z"/></svg>\r
`,Ea=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M416 64C433.7 64 448 78.3 448 96L448 128L480 128C515.3 128 544 156.7 544 192L544 480C544 515.3 515.3 544 480 544L160 544C124.7 544 96 515.3 96 480L96 192C96 156.7 124.7 128 160 128L192 128L192 96C192 78.3 206.3 64 224 64C241.7 64 256 78.3 256 96L256 128L384 128L384 96C384 78.3 398.3 64 416 64zM438 225.7C427.3 217.9 412.3 220.3 404.5 231L285.1 395.2L233 343.1C223.6 333.7 208.4 333.7 199.1 343.1C189.8 352.5 189.7 367.7 199.1 377L271.1 449C276.1 454 283 456.5 289.9 456C296.8 455.5 303.3 451.9 307.4 446.2L443.3 259.2C451.1 248.5 448.7 233.5 438 225.7z"/></svg>`,Da=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M224 64C241.7 64 256 78.3 256 96L256 128L384 128L384 96C384 78.3 398.3 64 416 64C433.7 64 448 78.3 448 96L448 128L480 128C515.3 128 544 156.7 544 192L544 480C544 515.3 515.3 544 480 544L160 544C124.7 544 96 515.3 96 480L96 192C96 156.7 124.7 128 160 128L192 128L192 96C192 78.3 206.3 64 224 64zM320 256C306.7 256 296 266.7 296 280L296 328L248 328C234.7 328 224 338.7 224 352C224 365.3 234.7 376 248 376L296 376L296 424C296 437.3 306.7 448 320 448C333.3 448 344 437.3 344 424L344 376L392 376C405.3 376 416 365.3 416 352C416 338.7 405.3 328 392 328L344 328L344 280C344 266.7 333.3 256 320 256z"/></svg>`,Oa=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M224 64C206.3 64 192 78.3 192 96L192 128L160 128C124.7 128 96 156.7 96 192L96 240L544 240L544 192C544 156.7 515.3 128 480 128L448 128L448 96C448 78.3 433.7 64 416 64C398.3 64 384 78.3 384 96L384 128L256 128L256 96C256 78.3 241.7 64 224 64zM96 288L96 480C96 515.3 124.7 544 160 544L480 544C515.3 544 544 515.3 544 480L544 288L96 288z"/></svg>`,ka=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M441.3 299.8C451.5 312.4 450.8 330.9 439.1 342.6L311.1 470.6C301.9 479.8 288.2 482.5 276.2 477.5C264.2 472.5 256.5 460.9 256.5 448L256.5 192C256.5 179.1 264.3 167.4 276.3 162.4C288.3 157.4 302 160.2 311.2 169.3L439.2 297.3L441.4 299.7z"/></svg>`,Aa=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M530.8 134.1C545.1 144.5 548.3 164.5 537.9 178.8L281.9 530.8C276.4 538.4 267.9 543.1 258.5 543.9C249.1 544.7 240 541.2 233.4 534.6L105.4 406.6C92.9 394.1 92.9 373.8 105.4 361.3C117.9 348.8 138.2 348.8 150.7 361.3L252.2 462.8L486.2 141.1C496.6 126.8 516.6 123.6 530.9 134z"/></svg>`,ja=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M311.1 233.4c12.5 12.5 12.5 32.8 0 45.3l-192 192c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L243.2 256 73.9 86.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l192 192z"/></svg>\r
`,Ma=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M320 576C178.6 576 64 461.4 64 320C64 178.6 178.6 64 320 64C461.4 64 576 178.6 576 320C576 461.4 461.4 576 320 576zM438 209.7C427.3 201.9 412.3 204.3 404.5 215L285.1 379.2L233 327.1C223.6 317.7 208.4 317.7 199.1 327.1C189.8 336.5 189.7 351.7 199.1 361L271.1 433C276.1 438 282.9 440.5 289.9 440C296.9 439.5 303.3 435.9 307.4 430.2L443.3 243.2C451.1 232.5 448.7 217.5 438 209.7z"/></svg>`,Na=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M320 576C178.6 576 64 461.4 64 320C64 178.6 178.6 64 320 64C461.4 64 576 178.6 576 320C576 461.4 461.4 576 320 576zM320 384C302.3 384 288 398.3 288 416C288 433.7 302.3 448 320 448C337.7 448 352 433.7 352 416C352 398.3 337.7 384 320 384zM320 192C301.8 192 287.3 207.5 288.6 225.7L296 329.7C296.9 342.3 307.4 352 319.9 352C332.5 352 342.9 342.3 343.8 329.7L351.2 225.7C352.5 207.5 338.1 192 319.8 192z"/></svg>\r
`,Pa=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M320 576C461.4 576 576 461.4 576 320C576 178.6 461.4 64 320 64C178.6 64 64 178.6 64 320C64 461.4 178.6 576 320 576zM288 224C288 206.3 302.3 192 320 192C337.7 192 352 206.3 352 224C352 241.7 337.7 256 320 256C302.3 256 288 241.7 288 224zM280 288L328 288C341.3 288 352 298.7 352 312L352 400L360 400C373.3 400 384 410.7 384 424C384 437.3 373.3 448 360 448L280 448C266.7 448 256 437.3 256 424C256 410.7 266.7 400 280 400L304 400L304 336L280 336C266.7 336 256 325.3 256 312C256 298.7 266.7 288 280 288z"/></svg>\r
`,Fa=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M64 320C64 178.6 178.6 64 320 64C461.4 64 576 178.6 576 320C576 461.4 461.4 576 320 576C178.6 576 64 461.4 64 320zM252.3 211.1C244.7 215.3 240 223.4 240 232L240 408C240 416.7 244.7 424.7 252.3 428.9C259.9 433.1 269.1 433 276.6 428.4L420.6 340.4C427.7 336 432.1 328.3 432.1 319.9C432.1 311.5 427.7 303.8 420.6 299.4L276.6 211.4C269.2 206.9 259.9 206.7 252.3 210.9z"/></svg>`,Ia=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zM232 344V280H168c-13.3 0-24-10.7-24-24s10.7-24 24-24h64V168c0-13.3 10.7-24 24-24s24 10.7 24 24v64h64c13.3 0 24 10.7 24 24s-10.7 24-24 24H280v64c0 13.3-10.7 24-24 24s-24-10.7-24-24z"/></svg>\r
`,La=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M320 576C461.4 576 576 461.4 576 320C576 178.6 461.4 64 320 64C178.6 64 64 178.6 64 320C64 461.4 178.6 576 320 576zM256 224L384 224C401.7 224 416 238.3 416 256L416 384C416 401.7 401.7 416 384 416L256 416C238.3 416 224 401.7 224 384L224 256C224 238.3 238.3 224 256 224z"/></svg>`,Ra=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M320 576C461.4 576 576 461.4 576 320C576 178.6 461.4 64 320 64C178.6 64 64 178.6 64 320C64 461.4 178.6 576 320 576zM231 231C240.4 221.6 255.6 221.6 264.9 231L319.9 286L374.9 231C384.3 221.6 399.5 221.6 408.8 231C418.1 240.4 418.2 255.6 408.8 264.9L353.8 319.9L408.8 374.9C418.2 384.3 418.2 399.5 408.8 408.8C399.4 418.1 384.2 418.2 374.9 408.8L319.9 353.8L264.9 408.8C255.5 418.2 240.3 418.2 231 408.8C221.7 399.4 221.6 384.2 231 374.9L286 319.9L231 264.9C221.6 255.5 221.6 240.3 231 231z"/></svg>`,za=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="48 64 528 512"><!--!Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M320 128C426 128 512 214 512 320C512 426 426 512 320 512C254.8 512 197.1 479.5 162.4 429.7C152.3 415.2 132.3 411.7 117.8 421.8C103.3 431.9 99.8 451.9 109.9 466.4C156.1 532.6 233 576 320 576C461.4 576 576 461.4 576 320C576 178.6 461.4 64 320 64C234.3 64 158.5 106.1 112 170.7L112 144C112 126.3 97.7 112 80 112C62.3 112 48 126.3 48 144L48 256C48 273.7 62.3 288 80 288L104.6 288C105.1 288 105.6 288 106.1 288L192.1 288C209.8 288 224.1 273.7 224.1 256C224.1 238.3 209.8 224 192.1 224L153.8 224C186.9 166.6 249 128 320 128zM344 216C344 202.7 333.3 192 320 192C306.7 192 296 202.7 296 216L296 320C296 326.4 298.5 332.5 303 337L375 409C384.4 418.4 399.6 418.4 408.9 409C418.2 399.6 418.3 384.4 408.9 375.1L343.9 310.1L343.9 216z"/></svg>`,Ba=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M176 168C189.3 168 200 157.3 200 144C200 130.7 189.3 120 176 120C162.7 120 152 130.7 152 144C152 157.3 162.7 168 176 168zM256 144C256 176.8 236.3 205 208 217.3L208 288L384 288C410.5 288 432 266.5 432 240L432 217.3C403.7 205 384 176.8 384 144C384 99.8 419.8 64 464 64C508.2 64 544 99.8 544 144C544 176.8 524.3 205 496 217.3L496 240C496 301.9 445.9 352 384 352L208 352L208 422.7C236.3 435 256 463.2 256 496C256 540.2 220.2 576 176 576C131.8 576 96 540.2 96 496C96 463.2 115.7 435 144 422.7L144 217.4C115.7 205 96 176.8 96 144C96 99.8 131.8 64 176 64C220.2 64 256 99.8 256 144zM488 144C488 130.7 477.3 120 464 120C450.7 120 440 130.7 440 144C440 157.3 450.7 168 464 168C477.3 168 488 157.3 488 144zM176 520C189.3 520 200 509.3 200 496C200 482.7 189.3 472 176 472C162.7 472 152 482.7 152 496C152 509.3 162.7 520 176 520z"/></svg>`,Va=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M392.8 65.2C375.8 60.3 358.1 70.2 353.2 87.2L225.2 535.2C220.3 552.2 230.2 569.9 247.2 574.8C264.2 579.7 281.9 569.8 286.8 552.8L414.8 104.8C419.7 87.8 409.8 70.1 392.8 65.2zM457.4 201.3C444.9 213.8 444.9 234.1 457.4 246.6L530.8 320L457.4 393.4C444.9 405.9 444.9 426.2 457.4 438.7C469.9 451.2 490.2 451.2 502.7 438.7L598.7 342.7C611.2 330.2 611.2 309.9 598.7 297.4L502.7 201.4C490.2 188.9 469.9 188.9 457.4 201.4zM182.7 201.3C170.2 188.8 149.9 188.8 137.4 201.3L41.4 297.3C28.9 309.8 28.9 330.1 41.4 342.6L137.4 438.6C149.9 451.1 170.2 451.1 182.7 438.6C195.2 426.1 195.2 405.8 182.7 393.3L109.3 320L182.6 246.6C195.1 234.1 195.1 213.8 182.6 201.3z"/></svg>`,Ha=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512">\r
  <path fill="currentColor" d="M160 64c0-17.7-14.3-32-32-32S96 46.3 96 64l0 64-64 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l96 0c17.7 0 32-14.3 32-32l0-96zM32 320c-17.7 0-32 14.3-32 32s14.3 32 32 32l64 0 0 64c0 17.7 14.3 32 32 32s32-14.3 32-32l0-96c0-17.7-14.3-32-32-32l-96 0zM352 64c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 96c0 17.7 14.3 32 32 32l96 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-64 0 0-64zM320 320c-17.7 0-32 14.3-32 32l0 96c0 17.7 14.3 32 32 32s32-14.3 32-32l0-64 64 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-96 0z"/>\r
</svg>\r
`,Ua=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free 6.7.2 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free--><path d="M384 336l-192 0c-8.8 0-16-7.2-16-16l0-256c0-8.8 7.2-16 16-16l140.1 0L384 96.1 384 336zM192 384l192 0c35.3 0 64-28.7 64-64l0-239.9c0-12.7-5.1-24.9-14.1-33.9L365.9 14.1C356.9 5.1 344.7 0 332 0L192 0C156.7 0 128 28.7 128 64l0 256c0 35.3 28.7 64 64 64zM64 128c-35.3 0-64 28.7-64 64L0 448c0 35.3 28.7 64 64 64l192 0c35.3 0 64-28.7 64-64l0-32-48 0 0 32c0 8.8-7.2 16-16 16L64 464c-8.8 0-16-7.2-16-16l0-256c0-8.8 7.2-16 16-16l32 0 0-48-32 0z"/></svg>\r
`,Wa=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path fill="rgb(177, 151, 252)" d="M256 96C256 78.3 270.3 64 288 64L352 64C369.7 64 384 78.3 384 96L384 160C384 177.7 369.7 192 352 192L288 192C270.3 192 256 177.7 256 160L256 96zM288 448L352 448C369.7 448 384 462.3 384 480L384 544C384 561.7 369.7 576 352 576L288 576C270.3 576 256 561.7 256 544L256 480C256 462.3 270.3 448 288 448zM480 448L544 448C561.7 448 576 462.3 576 480L576 544C576 561.7 561.7 576 544 576L480 576C462.3 576 448 561.7 448 544L448 480C448 462.3 462.3 448 480 448zM384 256L448 256C465.7 256 480 270.3 480 288L480 352C480 369.7 465.7 384 448 384L384 384C366.3 384 352 369.7 352 352L352 288C352 270.3 366.3 256 384 256zM201.4 252.1C213.9 239.6 234.2 239.6 246.7 252.1L292 297.4C304.5 309.9 304.5 330.2 292 342.7L246.7 388C234.2 400.5 213.9 400.5 201.4 388L156.1 342.6C143.6 330.1 143.6 309.8 156.1 297.3L201.4 252zM96 448L160 448C177.7 448 192 462.3 192 480L192 544C192 561.7 177.7 576 160 576L96 576C78.3 576 64 561.7 64 544L64 480C64 462.3 78.3 448 96 448z"/></svg>`,Ga=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M544 144c0-44.2-100.3-80-224-80S96 99.8 96 144v16c0 17.7 16.1 34.3 44 47.7C177.8 225.7 242.5 240 320 240s142.2-14.3 180-32.3c27.9-13.4 44-30 44-47.7V144zM96 224v64c0 17.7 16.1 34.3 44 47.7C177.8 353.7 242.5 368 320 368s142.2-14.3 180-32.3c27.9-13.4 44-30 44-47.7V224c0 10.3-5.5 20.3-15.6 29.4C467.4 268.6 398.2 280 320 280s-147.4-11.4-184.4-26.6C125.5 244.3 120 234.3 120 224H96zm0 128v64c0 17.7 16.1 34.3 44 47.7C177.8 481.7 242.5 496 320 496s142.2-14.3 180-32.3c27.9-13.4 44-30 44-47.7V352c0 10.3-5.5 20.3-15.6 29.4C467.4 396.6 398.2 408 320 408s-147.4-11.4-184.4-26.6C125.5 372.3 120 362.3 120 352H96zm0 128v16c0 44.2 100.3 80 224 80s224-35.8 224-80V480c0 10.3-5.5 20.3-15.6 29.4C467.4 524.6 398.2 536 320 536s-147.4-11.4-184.4-26.6C125.5 500.3 120 490.3 120 480H96z"/></svg>\r
`,Ka=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 6.7.2 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License) Copyright 2024 Fonticons, Inc. --><path d="M64 0C28.7 0 0 28.7 0 64L0 352c0 35.3 28.7 64 64 64l176 0-10.7 32L160 448c-17.7 0-32 14.3-32 32s14.3 32 32 32l256 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-69.3 0L336 416l176 0c35.3 0 64-28.7 64-64l0-288c0-35.3-28.7-64-64-64L64 0zM512 64l0 288L64 352 64 64l448 0z"/></svg>`,qa=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M352 96C352 78.3 337.7 64 320 64C302.3 64 288 78.3 288 96L288 306.7L246.6 265.3C234.1 252.8 213.8 252.8 201.3 265.3C188.8 277.8 188.8 298.1 201.3 310.6L297.3 406.6C309.8 419.1 330.1 419.1 342.6 406.6L438.6 310.6C451.1 298.1 451.1 277.8 438.6 265.3C426.1 252.8 405.8 252.8 393.3 265.3L352 306.7L352 96zM160 384C124.7 384 96 412.7 96 448L96 480C96 515.3 124.7 544 160 544L480 544C515.3 544 544 515.3 544 480L544 448C544 412.7 515.3 384 480 384L433.1 384L376.5 440.6C345.3 471.8 294.6 471.8 263.4 440.6L206.9 384L160 384zM464 440C477.3 440 488 450.7 488 464C488 477.3 477.3 488 464 488C450.7 488 440 477.3 440 464C440 450.7 450.7 440 464 440z"/></svg>\r
`,Ja=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M208 320C208 350.9 182.9 376 152 376C121.1 376 96 350.9 96 320C96 289.1 121.1 264 152 264C182.9 264 208 289.1 208 320zM376 320C376 350.9 350.9 376 320 376C289.1 376 264 350.9 264 320C264 289.1 289.1 264 320 264C350.9 264 376 289.1 376 320zM544 320C544 350.9 518.9 376 488 376C457.1 376 432 350.9 432 320C432 289.1 457.1 264 488 264C518.9 264 544 289.1 544 320z"/></svg>\r
`,Ya=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M320 208C289.1 208 264 182.9 264 152C264 121.1 289.1 96 320 96C350.9 96 376 121.1 376 152C376 182.9 350.9 208 320 208zM320 432C350.9 432 376 457.1 376 488C376 518.9 350.9 544 320 544C289.1 544 264 518.9 264 488C264 457.1 289.1 432 320 432zM376 320C376 350.9 350.9 376 320 376C289.1 376 264 350.9 264 320C264 289.1 289.1 264 320 264C350.9 264 376 289.1 376 320z"/></svg>\r
`,Xa=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><path d="M112 128A48 48 0 0 0 64 176L64 198L288 366C306.9 380.2 333.1 380.2 352 366L576 198L576 176A48 48 0 0 0 528 128L112 128zM64 256L64 464A48 48 0 0 0 112 512L528 512A48 48 0 0 0 576 464L576 256L371.2 409.6C340.9 432.3 299.1 432.3 268.8 409.6L64 256z"/></svg>`,Za=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">\r
  <path fill="currentColor" d="M128 96C110.3 96 96 110.3 96 128L96 224C96 241.7 110.3 256 128 256C145.7 256 160 241.7 160 224L160 160L224 160C241.7 160 256 145.7 256 128C256 110.3 241.7 96 224 96L128 96zM160 416C160 398.3 145.7 384 128 384C110.3 384 96 398.3 96 416L96 512C96 529.7 110.3 544 128 544L224 544C241.7 544 256 529.7 256 512C256 494.3 241.7 480 224 480L160 480L160 416zM416 96C398.3 96 384 110.3 384 128C384 145.7 398.3 160 416 160L480 160L480 224C480 241.7 494.3 256 512 256C529.7 256 544 241.7 544 224L544 128C544 110.3 529.7 96 512 96L416 96zM544 416C544 398.3 529.7 384 512 384C494.3 384 480 398.3 480 416L480 480L416 480C398.3 480 384 494.3 384 512C384 529.7 398.3 544 416 544L512 544C529.7 544 544 529.7 544 512L544 416z"/>\r
</svg>\r
`,Qa={"angle-down-solid-full":ua,"angle-left-solid-full":da,"angle-right-solid-full":fa,"angle-up-solid-full":pa,"angles-left-solid-full":ma,"angles-right-solid-full":ha,"arrow-down-1-9-solid-full":ga,"arrow-down-a-z-solid-full":_a,"arrow-down-wide-short-solid-full":va,"arrows-up-down-solid-full":ya,"bars-solid-full":ba,"blockquote-left":xa,"bold-solid-full":Sa,"book-open-solid-full":Ca,"bookmark-solid-full":wa,"building-solid-full":Ta,"calendar-check-solid-full":Ea,"calendar-plus-solid-full":Da,"calendar-solid-full":Oa,"caret-right-solid-full":ka,"check-solid-full":Aa,"chevron-right":ja,"circle-check-solid-full":Ma,"circle-exclamation-solid-full":Na,"circle-info-solid-full":Pa,"circle-play-solid-full":Fa,"circle-plus-solid-full":Ia,"circle-plus":Ia,"circle-stop-solid-full":La,"circle-xmark-solid-full":Ra,"clock-rotate-left-solid-full":za,"code-branch-solid-full":Ba,"code-solid-full":Va,"compress-solid-full":Ha,compress:Ha,"copy-solid-full":Ua,"cubes-stacked-solid-full":Wa,"database-solid-full":Ga,"display-solid-full":Ka,"download-solid-full":qa,"ellipsis-solid-full":Ja,"ellipsis-vertical-solid-full":Ya,"envelope-solid-full":Xa,"expand-solid-full":Za,expand:Za,"eye-slash-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M73 39.1C63.6 29.7 48.4 29.7 39.1 39.1C29.8 48.5 29.7 63.7 39 73.1L567 601.1C576.4 610.5 591.6 610.5 600.9 601.1C610.2 591.7 610.3 576.5 600.9 567.2L504.5 470.8C507.2 468.4 509.9 466 512.5 463.6C559.3 420.1 590.6 368.2 605.5 332.5C608.8 324.6 608.8 315.8 605.5 307.9C590.6 272.2 559.3 220.2 512.5 176.8C465.4 133.1 400.7 96.2 319.9 96.2C263.1 96.2 214.3 114.4 173.9 140.4L73 39.1zM236.5 202.7C260 185.9 288.9 176 320 176C399.5 176 464 240.5 464 320C464 351.1 454.1 379.9 437.3 403.5L402.6 368.8C415.3 347.4 419.6 321.1 412.7 295.1C399 243.9 346.3 213.5 295.1 227.2C286.5 229.5 278.4 232.9 271.1 237.2L236.4 202.5zM357.3 459.1C345.4 462.3 332.9 464 320 464C240.5 464 176 399.5 176 320C176 307.1 177.7 294.6 180.9 282.7L101.4 203.2C68.8 240 46.4 279 34.5 307.7C31.2 315.6 31.2 324.4 34.5 332.3C49.4 368 80.7 420 127.5 463.4C174.6 507.1 239.3 544 320.1 544C357.4 544 391.3 536.1 421.6 523.4L357.4 459.2z"/></svg>`,"eye-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M320 96C239.2 96 174.5 132.8 127.4 176.6C80.6 220.1 49.3 272 34.4 307.7C31.1 315.6 31.1 324.4 34.4 332.3C49.3 368 80.6 420 127.4 463.4C174.5 507.1 239.2 544 320 544C400.8 544 465.5 507.2 512.6 463.4C559.4 419.9 590.7 368 605.6 332.3C608.9 324.4 608.9 315.6 605.6 307.7C590.7 272 559.4 220 512.6 176.6C465.5 132.9 400.8 96 320 96zM176 320C176 240.5 240.5 176 320 176C399.5 176 464 240.5 464 320C464 399.5 399.5 464 320 464C240.5 464 176 399.5 176 320zM320 256C320 291.3 291.3 320 256 320C244.5 320 233.7 317 224.3 311.6C223.3 322.5 224.2 333.7 227.2 344.8C240.9 396 293.6 426.4 344.8 412.7C396 399 426.4 346.3 412.7 295.1C400.5 249.4 357.2 220.3 311.6 224.3C316.9 233.6 320 244.4 320 256z"/></svg>`,"fax-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><path fill-rule="evenodd" d="M128 112C101.5 112 80 133.5 80 160L80 480C80 506.5 101.5 528 128 528L160 528C177.7 528 192 513.7 192 496L192 144C192 126.3 177.7 112 160 112L128 112zM240 96C231.2 96 224 103.2 224 112L224 224L512 224L512 160L448 96L240 96zM224 256L224 528L512 528C538.5 528 560 506.5 560 480L560 304C560 277.5 538.5 256 512 256L224 256zM280 296L488 296C496.8 296 504 303.2 504 312L504 336C504 344.8 496.8 352 488 352L280 352C271.2 352 264 344.8 264 336L264 312C264 303.2 271.2 296 280 296zM280 384L312 384C320.8 384 328 391.2 328 400L328 416C328 424.8 320.8 432 312 432L280 432C271.2 432 264 424.8 264 416L264 400C264 391.2 271.2 384 280 384zM368 384L400 384C408.8 384 416 391.2 416 400L416 416C416 424.8 408.8 432 400 432L368 432C359.2 432 352 424.8 352 416L352 400C352 391.2 359.2 384 368 384zM456 384L488 384C496.8 384 504 391.2 504 400L504 416C504 424.8 496.8 432 488 432L456 432C447.2 432 440 424.8 440 416L440 400C440 391.2 447.2 384 456 384zM280 452L312 452C320.8 452 328 459.2 328 468L328 484C328 492.8 320.8 500 312 500L280 500C271.2 500 264 492.8 264 484L264 468C264 459.2 271.2 452 280 452zM368 452L400 452C408.8 452 416 459.2 416 468L416 484C416 492.8 408.8 500 400 500L368 500C359.2 500 352 492.8 352 484L352 468C352 459.2 359.2 452 368 452zM456 452L488 452C496.8 452 504 459.2 504 468L504 484C504 492.8 496.8 500 488 500L456 500C447.2 500 440 492.8 440 484L440 468C440 459.2 447.2 452 456 452z"/></svg>
`,"fire-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M256.5 37.6C265.8 29.8 279.5 30.1 288.4 38.5C300.7 50.1 311.7 62.9 322.3 75.9C335.8 92.4 352 114.2 367.6 140.1C372.8 133.3 377.6 127.3 381.8 122.2C382.9 120.9 384 119.5 385.1 118.1C393 108.3 402.8 96 415.9 96C429.3 96 438.7 107.9 446.7 118.1C448 119.8 449.3 121.4 450.6 122.9C460.9 135.3 474.6 153.2 488.3 175.3C515.5 219.2 543.9 281.7 543.9 351.9C543.9 475.6 443.6 575.9 319.9 575.9C196.2 575.9 96 475.7 96 352C96 260.9 137.1 182 176.5 127C196.4 99.3 216.2 77.1 231.1 61.9C239.3 53.5 247.6 45.2 256.6 37.7zM321.7 480C347 480 369.4 473 390.5 459C432.6 429.6 443.9 370.8 418.6 324.6C414.1 315.6 402.6 315 396.1 322.6L370.9 351.9C364.3 359.5 352.4 359.3 346.2 351.4C328.9 329.3 297.1 289 280.9 268.4C275.5 261.5 265.7 260.4 259.4 266.5C241.1 284.3 207.9 323.3 207.9 370.8C207.9 439.4 258.5 480 321.6 480z"/></svg>`,"floppy-disk-regular-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M160 144C151.2 144 144 151.2 144 160L144 480C144 488.8 151.2 496 160 496L480 496C488.8 496 496 488.8 496 480L496 237.3C496 233.1 494.3 229 491.3 226L416 150.6L416 240C416 257.7 401.7 272 384 272L224 272C206.3 272 192 257.7 192 240L192 144L160 144zM240 144L240 224L368 224L368 144L240 144zM96 160C96 124.7 124.7 96 160 96L402.7 96C419.7 96 436 102.7 448 114.7L525.3 192C537.3 204 544 220.3 544 237.3L544 480C544 515.3 515.3 544 480 544L160 544C124.7 544 96 515.3 96 480L96 160zM256 384C256 348.7 284.7 320 320 320C355.3 320 384 348.7 384 384C384 419.3 355.3 448 320 448C284.7 448 256 419.3 256 384z"/></svg>`,"folder-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free 6.7.2 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free--><path d="M64 480H448c35.3 0 64-28.7 64-64V160c0-35.3-28.7-64-64-64H288c-10.1 0-19.6-4.7-25.6-12.8L243.2 57.6C231.1 41.5 212.1 32 192 32H64C28.7 32 0 60.7 0 96V416c0 35.3 28.7 64 64 64z"/></svg>\r
`,"gear-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M259.1 73.5C262.1 58.7 275.2 48 290.4 48L350.2 48C365.4 48 378.5 58.7 381.5 73.5L396 143.5C410.1 149.5 423.3 157.2 435.3 166.3L503.1 143.8C517.5 139 533.3 145 540.9 158.2L570.8 210C578.4 223.2 575.7 239.8 564.3 249.9L511 297.3C511.9 304.7 512.3 312.3 512.3 320C512.3 327.7 511.8 335.3 511 342.7L564.4 390.2C575.8 400.3 578.4 417 570.9 430.1L541 481.9C533.4 495 517.6 501.1 503.2 496.3L435.4 473.8C423.3 482.9 410.1 490.5 396.1 496.6L381.7 566.5C378.6 581.4 365.5 592 350.4 592L290.6 592C275.4 592 262.3 581.3 259.3 566.5L244.9 496.6C230.8 490.6 217.7 482.9 205.6 473.8L137.5 496.3C123.1 501.1 107.3 495.1 99.7 481.9L69.8 430.1C62.2 416.9 64.9 400.3 76.3 390.2L129.7 342.7C128.8 335.3 128.4 327.7 128.4 320C128.4 312.3 128.9 304.7 129.7 297.3L76.3 249.8C64.9 239.7 62.3 223 69.8 209.9L99.7 158.1C107.3 144.9 123.1 138.9 137.5 143.7L205.3 166.2C217.4 157.1 230.6 149.5 244.6 143.4L259.1 73.5zM320.3 400C364.5 399.8 400.2 363.9 400 319.7C399.8 275.5 363.9 239.8 319.7 240C275.5 240.2 239.8 276.1 240 320.3C240.2 364.5 276.1 400.2 320.3 400z"/></svg>\r
`,"hashtag-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><path d="M232 104C217 104 205 115 203 130L155 506C153 522 165 536 181 536C196 536 208 525 210 510L258 134C260 118 248 104 232 104zM424 104C409 104 397 115 395 130L347 506C345 522 357 536 373 536C388 536 400 525 402 510L450 134C452 118 440 104 424 104zM120 204C104 204 92 216 92 232C92 248 104 260 120 260L520 260C536 260 548 248 548 232C548 216 536 204 520 204L120 204zM120 380C104 380 92 392 92 408C92 424 104 436 120 436L520 436C536 436 548 424 548 408C548 392 536 380 520 380L120 380z"/></svg>
`,"heading-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M96 128C96 110.3 110.3 96 128 96L224 96C241.7 96 256 110.3 256 128C256 145.7 241.7 160 224 160L208 160L208 272L432 272L432 160L416 160C398.3 160 384 145.7 384 128C384 110.3 398.3 96 416 96L512 96C529.7 96 544 110.3 544 128C544 145.7 529.7 160 512 160L496 160L496 480L512 480C529.7 480 544 494.3 544 512C544 529.7 529.7 544 512 544L416 544C398.3 544 384 529.7 384 512C384 494.3 398.3 480 416 480L432 480L432 336L208 336L208 480L224 480C241.7 480 256 494.3 256 512C256 529.7 241.7 544 224 544L128 544C110.3 544 96 529.7 96 512C96 494.3 110.3 480 128 480L144 480L144 160L128 160C110.3 160 96 145.7 96 128z"/></svg>`,"house-regular-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M304 70.1C313.1 61.9 326.9 61.9 336 70.1L568 278.1C577.9 286.9 578.7 302.1 569.8 312C560.9 321.9 545.8 322.7 535.9 313.8L527.9 306.6L527.9 511.9C527.9 547.2 499.2 575.9 463.9 575.9L175.9 575.9C140.6 575.9 111.9 547.2 111.9 511.9L111.9 306.6L103.9 313.8C94 322.6 78.9 321.8 70 312C61.1 302.2 62 287 71.8 278.1L304 70.1zM320 120.2L160 263.7L160 512C160 520.8 167.2 528 176 528L224 528L224 424C224 384.2 256.2 352 296 352L344 352C383.8 352 416 384.2 416 424L416 528L464 528C472.8 528 480 520.8 480 512L480 263.7L320 120.3zM272 528L368 528L368 424C368 410.7 357.3 400 344 400L296 400C282.7 400 272 410.7 272 424L272 528z"/></svg>`,"house-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--!Font Awesome Free 6.7.2 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free--><path d="M575.8 255.5c0 18-15 32.1-32 32.1l-32 0 .7 160.2c0 2.7-.2 5.4-.5 8.1l0 16.2c0 22.1-17.9 40-40 40l-16 0c-1.1 0-2.2 0-3.3-.1c-1.4 .1-2.8 .1-4.2 .1L416 512l-24 0c-22.1 0-40-17.9-40-40l0-24 0-64c0-17.7-14.3-32-32-32l-64 0c-17.7 0-32 14.3-32 32l0 64 0 24c0 22.1-17.9 40-40 40l-24 0-31.9 0c-1.5 0-3-.1-4.5-.2c-1.2 .1-2.4 .2-3.6 .2l-16 0c-22.1 0-40-17.9-40-40l0-112c0-.9 0-1.9 .1-2.8l0-69.7-32 0c-18 0-32-14-32-32.1c0-9 3-17 10-24L266.4 8c7-7 15-8 22-8s15 2 21 7L564.8 231.5c8 7 12 15 11 24z"/></svg>\r
\r
`,"html5-brands-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 96L162.9 491.8L319.5 544L477.1 491.8L512 96L128 96zM436.2 223.9L252.4 223.9L256.5 273.3L432.1 273.3L418.5 421.7L320.6 448.7L320.6 449L319.5 449L220.8 421.7L214.8 345.9L262.5 345.9L266 384L319.5 398.5L373.2 384L379.2 321.8L212.3 321.8L199.5 176.2L440.6 176.2L436.2 223.9z"/></svg>\r
`,"icon-hub-address":`<svg width="126" height="126" viewBox="0 0 126 126" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="63.5" cy="63.03" rx="60" ry="60" fill="#036730"/>
  <path d="M 61.51 24.64 C 56.11 24.71 50.82 26.71 46.74 30.67 L 34.61 42.76 C 29.81 40.25 23.63 40.94 19.51 45.04 C 14.47 50.06 14.47 58.05 19.51 63.07 C 22.02 65.58 25.23 66.72 28.43 66.72 C 31.64 66.72 35.07 65.58 37.36 63.07 C 41.71 58.73 42.39 52.57 39.88 47.78 L 52.01 35.69 C 57.73 29.98 67.34 30.67 73.75 36.83 C 76.73 39.8 78.56 43.9 78.79 48.01 C 79.02 52.12 77.64 55.77 74.9 58.51 L 60.93 72.42 L 65.97 77.45 L 79.93 63.53 C 84.05 59.42 86.11 53.72 85.88 47.78 C 85.66 41.85 83.14 36.15 78.79 31.81 C 73.92 26.96 67.64 24.56 61.51 24.64 Z M 60.02 47.33 L 46.06 61.24 C 37.59 69.69 38.05 84.06 47.2 93.19 C 52.01 97.98 58.19 100.49 64.37 100.49 C 69.86 100.49 75.13 98.44 79.25 94.56 L 91.38 82.46 C 93.21 83.38 95.27 84.06 97.56 84.06 C 100.76 84.06 104.2 82.92 106.48 80.41 C 111.52 74.93 111.52 66.72 106.48 61.93 C 101.45 56.91 93.44 56.91 88.4 61.93 C 84.28 66.04 83.6 72.2 86.11 76.99 L 73.98 89.08 C 68.26 94.79 58.65 94.1 52.24 87.94 C 45.83 81.78 45.37 71.97 51.09 66.26 L 65.06 52.35 Z M 28.66 48.47 C 30.03 48.47 31.41 48.92 32.55 50.06 C 34.61 52.12 34.61 55.54 32.55 57.82 C 30.49 59.88 26.83 59.88 24.77 57.82 C 22.71 55.77 22.71 52.12 24.77 50.06 C 25.91 48.92 27.29 48.47 28.66 48.47 Z M 97.56 65.35 C 98.93 65.35 100.3 65.81 101.45 66.95 C 103.51 69 103.51 72.65 101.45 74.71 C 99.39 76.76 95.73 76.76 93.67 74.71 C 91.61 72.65 91.61 69 93.67 66.95 C 94.81 65.81 96.18 65.35 97.56 65.35 Z" fill="#ffffff" transform="rotate(90, 63, 62.53)"/>
</svg>`,"italic-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M256 128C256 110.3 270.3 96 288 96L480 96C497.7 96 512 110.3 512 128C512 145.7 497.7 160 480 160L421.3 160L288 480L352 480C369.7 480 384 494.3 384 512C384 529.7 369.7 544 352 544L160 544C142.3 544 128 529.7 128 512C128 494.3 142.3 480 160 480L218.7 480L352 160L288 160C270.3 160 256 145.7 256 128z"/></svg>`,"link-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M451.5 160C434.9 160 418.8 164.5 404.7 172.7C388.9 156.7 370.5 143.3 350.2 133.2C378.4 109.2 414.3 96 451.5 96C537.9 96 608 166 608 252.5C608 294 591.5 333.8 562.2 363.1L491.1 434.2C461.8 463.5 422 480 380.5 480C294.1 480 224 410 224 323.5C224 322 224 320.5 224.1 319C224.6 301.3 239.3 287.4 257 287.9C274.7 288.4 288.6 303.1 288.1 320.8C288.1 321.7 288.1 322.6 288.1 323.4C288.1 374.5 329.5 415.9 380.6 415.9C405.1 415.9 428.6 406.2 446 388.8L517.1 317.7C534.4 300.4 544.2 276.8 544.2 252.3C544.2 201.2 502.8 159.8 451.7 159.8zM307.2 237.3C305.3 236.5 303.4 235.4 301.7 234.2C289.1 227.7 274.7 224 259.6 224C235.1 224 211.6 233.7 194.2 251.1L123.1 322.2C105.8 339.5 96 363.1 96 387.6C96 438.7 137.4 480.1 188.5 480.1C205 480.1 221.1 475.7 235.2 467.5C251 483.5 269.4 496.9 289.8 507C261.6 530.9 225.8 544.2 188.5 544.2C102.1 544.2 32 474.2 32 387.7C32 346.2 48.5 306.4 77.8 277.1L148.9 206C178.2 176.7 218 160.2 259.5 160.2C346.1 160.2 416 230.8 416 317.1C416 318.4 416 319.7 416 321C415.6 338.7 400.9 352.6 383.2 352.2C365.5 351.8 351.6 337.1 352 319.4C352 318.6 352 317.9 352 317.1C352 283.4 334 253.8 307.2 237.5z"/></svg>`,"list-check-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M197.8 100.3C208.7 107.9 211.3 122.9 203.7 133.7L147.7 213.7C143.6 219.5 137.2 223.2 130.1 223.8C123 224.4 116 222 111 217L71 177C61.7 167.6 61.7 152.4 71 143C80.3 133.6 95.6 133.7 105 143L124.8 162.8L164.4 106.2C172 95.3 187 92.7 197.8 100.3zM197.8 260.3C208.7 267.9 211.3 282.9 203.7 293.7L147.7 373.7C143.6 379.5 137.2 383.2 130.1 383.8C123 384.4 116 382 111 377L71 337C61.6 327.6 61.6 312.4 71 303.1C80.4 293.8 95.6 293.7 104.9 303.1L124.7 322.9L164.3 266.3C171.9 255.4 186.9 252.8 197.7 260.4zM288 160C288 142.3 302.3 128 320 128L544 128C561.7 128 576 142.3 576 160C576 177.7 561.7 192 544 192L320 192C302.3 192 288 177.7 288 160zM288 320C288 302.3 302.3 288 320 288L544 288C561.7 288 576 302.3 576 320C576 337.7 561.7 352 544 352L320 352C302.3 352 288 337.7 288 320zM224 480C224 462.3 238.3 448 256 448L544 448C561.7 448 576 462.3 576 480C576 497.7 561.7 512 544 512L256 512C238.3 512 224 497.7 224 480zM128 440C150.1 440 168 457.9 168 480C168 502.1 150.1 520 128 520C105.9 520 88 502.1 88 480C88 457.9 105.9 440 128 440z"/></svg>`,"list-ol-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M64 136C64 122.8 74.7 112 88 112L136 112C149.3 112 160 122.7 160 136L160 240L184 240C197.3 240 208 250.7 208 264C208 277.3 197.3 288 184 288L88 288C74.7 288 64 277.3 64 264C64 250.7 74.7 240 88 240L112 240L112 160L88 160C74.7 160 64 149.3 64 136zM94.4 365.2C105.8 356.6 119.7 352 134 352L138.9 352C172.6 352 200 379.4 200 413.1C200 432.7 190.6 451 174.8 462.5L150.8 480L184 480C197.3 480 208 490.7 208 504C208 517.3 197.3 528 184 528L93.3 528C77.1 528 64 514.9 64 498.7C64 489.3 68.5 480.5 76.1 475L146.6 423.7C150 421.2 152 417.3 152 413.1C152 405.9 146.1 400 138.9 400L134 400C130.1 400 126.3 401.3 123.2 403.6L102.4 419.2C91.8 427.2 76.8 425 68.8 414.4C60.8 403.8 63 388.8 73.6 380.8L94.4 365.2zM288 128L544 128C561.7 128 576 142.3 576 160C576 177.7 561.7 192 544 192L288 192C270.3 192 256 177.7 256 160C256 142.3 270.3 128 288 128zM288 288L544 288C561.7 288 576 302.3 576 320C576 337.7 561.7 352 544 352L288 352C270.3 352 256 337.7 256 320C256 302.3 270.3 288 288 288zM288 448L544 448C561.7 448 576 462.3 576 480C576 497.7 561.7 512 544 512L288 512C270.3 512 256 497.7 256 480C256 462.3 270.3 448 288 448z"/></svg>`,"list-ul-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M112 208C138.5 208 160 186.5 160 160C160 133.5 138.5 112 112 112C85.5 112 64 133.5 64 160C64 186.5 85.5 208 112 208zM256 128C238.3 128 224 142.3 224 160C224 177.7 238.3 192 256 192L544 192C561.7 192 576 177.7 576 160C576 142.3 561.7 128 544 128L256 128zM256 288C238.3 288 224 302.3 224 320C224 337.7 238.3 352 256 352L544 352C561.7 352 576 337.7 576 320C576 302.3 561.7 288 544 288L256 288zM256 448C238.3 448 224 462.3 224 480C224 497.7 238.3 512 256 512L544 512C561.7 512 576 497.7 576 480C576 462.3 561.7 448 544 448L256 448zM112 528C138.5 528 160 506.5 160 480C160 453.5 138.5 432 112 432C85.5 432 64 453.5 64 480C64 506.5 85.5 528 112 528zM160 320C160 293.5 138.5 272 112 272C85.5 272 64 293.5 64 320C64 346.5 85.5 368 112 368C138.5 368 160 346.5 160 320z"/></svg>`,"location-dot-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 252.6C128 148.4 214 64 320 64C426 64 512 148.4 512 252.6C512 371.9 391.8 514.9 341.6 569.4C329.8 582.2 310.1 582.2 298.3 569.4C248.1 514.9 127.9 371.9 127.9 252.6zM320 320C355.3 320 384 291.3 384 256C384 220.7 355.3 192 320 192C284.7 192 256 220.7 256 256C256 291.3 284.7 320 320 320z"/></svg>`,"magnifying-glass-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M480 272C480 317.9 465.1 360.3 440 394.7L566.6 521.4C579.1 533.9 579.1 554.2 566.6 566.7C554.1 579.2 533.8 579.2 521.3 566.7L394.7 440C360.3 465.1 317.9 480 272 480C157.1 480 64 386.9 64 272C64 157.1 157.1 64 272 64C386.9 64 480 157.1 480 272zM272 416C351.5 416 416 351.5 416 272C416 192.5 351.5 128 272 128C192.5 128 128 192.5 128 272C128 351.5 192.5 416 272 416z"/></svg>\r
`,"markdown-brands-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M593.8 123.1L46.2 123.1C20.7 123.1 0 143.8 0 169.2L0 470.7C0 496.2 20.7 516.9 46.2 516.9L593.9 516.9C619.4 516.9 640.1 496.2 640 470.8L640 169.2C640 143.8 619.3 123.1 593.8 123.1zM338.5 424.6L277 424.6L277 304.6L215.5 381.5L154 304.6L154 424.6L92.3 424.6L92.3 215.4L153.8 215.4L215.3 292.3L276.8 215.4L338.3 215.4L338.3 424.6L338.5 424.6zM473.8 427.7L381.5 320L443 320L443 215.4L504.5 215.4L504.5 320L566 320L473.8 427.7z"/></svg>\r
`,"moon-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--! Font Awesome Free 6.7.2 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License) Copyright 2024 Fonticons, Inc. --><path d="M223.5 32C100 32 0 132.3 0 256S100 480 223.5 480c60.6 0 115.5-24.2 155.8-63.4c5-4.9 6.3-12.5 3.1-18.7s-10.1-9.7-17-8.5c-9.8 1.7-19.8 2.6-30.1 2.6c-96.9 0-175.5-78.8-175.5-176c0-65.8 36-123.1 89.3-153.3c6.1-3.5 9.2-10.5 7.7-17.3s-7.3-11.9-14.3-12.5c-6.3-.5-12.6-.8-19-.8z"/></svg>`,"note-sticky-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M160 544C124.7 544 96 515.3 96 480L96 160C96 124.7 124.7 96 160 96L480 96C515.3 96 544 124.7 544 160L544 373.5C544 390.5 537.3 406.8 525.3 418.8L418.7 525.3C406.7 537.3 390.4 544 373.4 544L160 544zM485.5 368L392 368C378.7 368 368 378.7 368 392L368 485.5L485.5 368z"/></svg>`,"number-0-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M160 256C160 167.6 231.6 96 320 96C408.4 96 480 167.6 480 256L480 384C480 472.4 408.4 544 320 544C231.6 544 160 472.4 160 384L160 256zM320 160C267 160 224 203 224 256L224 384C224 437 267 480 320 480C373 480 416 437 416 384L416 256C416 203 373 160 320 160z"/></svg>`,"number-1-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M224 96C206.3 96 192 110.3 192 128C192 145.7 206.3 160 224 160L288 160L288 480L224 480C206.3 480 192 494.3 192 512C192 529.7 206.3 544 224 544L416 544C433.7 544 448 529.7 448 512C448 494.3 433.7 480 416 480L352 480L352 128C352 110.3 337.7 96 320 96L224 96z"/></svg>`,"number-2-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M176 128C176 110.3 190.3 96 208 96L379 96C439.2 96 488 144.8 488 205C488 248.8 461.8 288.3 421.6 305.4L282.5 364.4C247 379.4 224 414.2 224 452.7L224 480L448 480C465.7 480 480 494.3 480 512C480 529.7 465.7 544 448 544L192 544C174.3 544 160 529.7 160 512L160 452.7C160 388.5 198.4 330.5 257.5 305.4L396.6 246.4C413.2 239.3 424 223 424 205C424 180.1 403.8 160 379 160L208 160C190.3 160 176 145.7 176 128z"/></svg>`,"number-3-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M240 352C222.3 352 208 337.7 208 320C208 302.3 222.3 288 240 288L352 288C387.3 288 416 259.3 416 224C416 188.7 387.3 160 352 160L192 160C174.3 160 160 145.7 160 128C160 110.3 174.3 96 192 96L352 96C422.7 96 480 153.3 480 224C480 262.2 463.2 296.5 436.7 320C463.3 343.5 480 377.8 480 416C480 486.7 422.7 544 352 544L192 544C174.3 544 160 529.7 160 512C160 494.3 174.3 480 192 480L352 480C387.3 480 416 451.3 416 416C416 380.7 387.3 352 352 352L240 352z"/></svg>`,"number-4-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M192 128C192 110.3 177.7 96 160 96C142.3 96 128 110.3 128 128L128 352C128 387.3 156.7 416 192 416L384 416L384 512C384 529.7 398.3 544 416 544C433.7 544 448 529.7 448 512L448 416L480 416C497.7 416 512 401.7 512 384C512 366.3 497.7 352 480 352L448 352L448 128C448 110.3 433.7 96 416 96C398.3 96 384 110.3 384 128L384 352L192 352L192 128z"/></svg>`,"number-5-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M160 128C160 110.3 174.3 96 192 96L416 96C433.7 96 448 110.3 448 128C448 145.7 433.7 160 416 160L224 160L224 272L344 272C419.1 272 480 332.9 480 408C480 483.1 419.1 544 344 544L192 544C174.3 544 160 529.7 160 512C160 494.3 174.3 480 192 480L344 480C383.8 480 416 447.8 416 408C416 368.2 383.8 336 344 336L192 336C174.3 336 160 321.7 160 304L160 128z"/></svg>`,"number-6-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M384 96C401.7 96 416 110.3 416 128C416 145.7 401.7 160 384 160L296 160C247.4 160 208 199.4 208 248L208 280.2C230.9 264.9 258.4 256 288 256L336 256C415.5 256 480 320.5 480 400C480 479.5 415.5 544 336 544L288 544C208.5 544 144 479.5 144 400L144 248C144 164.1 212.1 96 296 96L384 96zM208 400C208 444.2 243.8 480 288 480L336 480C380.2 480 416 444.2 416 400C416 355.8 380.2 320 336 320L288 320C243.8 320 208 355.8 208 400z"/></svg>`,"number-7-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M160 128C160 110.3 174.3 96 192 96L448 96C459.5 96 470 102.1 475.7 112.1C481.4 122.1 481.4 134.3 475.6 144.2L251.6 528.2C242.7 543.5 223.1 548.6 207.8 539.7C192.5 530.8 187.4 511.2 196.3 495.9L392.3 160L192 160C174.3 160 160 145.7 160 128z"/></svg>`,"number-8-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M464 224C464 153.3 406.7 96 336 96L304 96C233.3 96 176 153.3 176 224C176 258.6 189.7 290 212 313C180.5 336.3 160 373.8 160 416C160 486.7 217.3 544 288 544L352 544C422.7 544 480 486.7 480 416C480 373.8 459.5 336.3 428 313C450.3 290 464 258.6 464 224zM336.1 352L352 352C387.3 352 416 380.7 416 416C416 451.3 387.3 480 352 480L288 480C252.7 480 224 451.3 224 416C224 380.7 252.7 352 288 352L336.1 352zM336.1 288L304 288C268.7 288 240 259.3 240 224C240 188.7 268.7 160 304 160L336 160C371.3 160 400 188.7 400 224C400 259.3 371.4 288 336 288z"/></svg>`,"number-9-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M336 384C365.6 384 393.1 375.1 416 359.8L416 392C416 440.6 376.6 480 328 480L224 480C206.3 480 192 494.3 192 512C192 529.7 206.3 544 224 544L328 544C411.9 544 480 475.9 480 392L480 239.9C479.9 160.4 415.5 96 336 96L288 96C208.5 96 144 160.5 144 240C144 319.5 208.5 384 288 384L336 384zM416 240C416 284.2 380.2 320 336 320L288 320C243.8 320 208 284.2 208 240C208 195.8 243.8 160 288 160L336 160C380.2 160 416 195.8 416 240z"/></svg>`,"palette-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M576 320C576 320.9 576 321.8 576 322.7C575.6 359.2 542.4 384 505.9 384L408 384C381.5 384 360 405.5 360 432C360 435.4 360.4 438.7 361 441.9C363.1 452.1 367.5 461.9 371.8 471.8C377.9 485.6 383.9 499.3 383.9 513.8C383.9 545.6 362.3 574.5 330.5 575.8C327 575.9 323.5 576 319.9 576C178.5 576 63.9 461.4 63.9 320C63.9 178.6 178.6 64 320 64C461.4 64 576 178.6 576 320zM192 352C192 334.3 177.7 320 160 320C142.3 320 128 334.3 128 352C128 369.7 142.3 384 160 384C177.7 384 192 369.7 192 352zM192 256C209.7 256 224 241.7 224 224C224 206.3 209.7 192 192 192C174.3 192 160 206.3 160 224C160 241.7 174.3 256 192 256zM352 160C352 142.3 337.7 128 320 128C302.3 128 288 142.3 288 160C288 177.7 302.3 192 320 192C337.7 192 352 177.7 352 160zM448 256C465.7 256 480 241.7 480 224C480 206.3 465.7 192 448 192C430.3 192 416 206.3 416 224C416 241.7 430.3 256 448 256z"/></svg>`,"pen-to-square-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M535.6 85.7C513.7 63.8 478.3 63.8 456.4 85.7L432 110.1L529.9 208L554.3 183.6C576.2 161.7 576.2 126.3 554.3 104.4L535.6 85.7zM236.4 305.7C230.3 311.8 225.6 319.3 222.9 327.6L193.3 416.4C190.4 425 192.7 434.5 199.1 441C205.5 447.5 215 449.7 223.7 446.8L312.5 417.2C320.7 414.5 328.2 409.8 334.4 403.7L496 241.9L398.1 144L236.4 305.7zM160 128C107 128 64 171 64 224L64 480C64 533 107 576 160 576L416 576C469 576 512 533 512 480L512 384C512 366.3 497.7 352 480 352C462.3 352 448 366.3 448 384L448 480C448 497.7 433.7 512 416 512L160 512C142.3 512 128 497.7 128 480L128 224C128 206.3 142.3 192 160 192L256 192C273.7 192 288 177.7 288 160C288 142.3 273.7 128 256 128L160 128z"/></svg>\r
`,"phone-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M224.2 89C216.3 70.1 195.7 60.1 176.1 65.4L170.6 66.9C106 84.5 50.8 147.1 66.9 223.3C104 398.3 241.7 536 416.7 573.1C493 589.3 555.5 534 573.1 469.4L574.6 463.9C580 444.2 569.9 423.6 551.1 415.8L453.8 375.3C437.3 368.4 418.2 373.2 406.8 387.1L368.2 434.3C297.9 399.4 241.3 341 208.8 269.3L253 233.3C266.9 222 271.6 202.9 264.8 186.3L224.2 89z"/></svg>\r
`,"plus-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M352 128C352 110.3 337.7 96 320 96C302.3 96 288 110.3 288 128L288 288L128 288C110.3 288 96 302.3 96 320C96 337.7 110.3 352 128 352L288 352L288 512C288 529.7 302.3 544 320 544C337.7 544 352 529.7 352 512L352 352L512 352C529.7 352 544 337.7 544 320C544 302.3 529.7 288 512 288L352 288L352 128z"/></svg>\r
`,"question-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M224 224C224 171 267 128 320 128C373 128 416 171 416 224C416 266.7 388.1 302.9 349.5 315.4C321.1 324.6 288 350.7 288 392L288 416C288 433.7 302.3 448 320 448C337.7 448 352 433.7 352 416L352 392C352 390.3 352.6 387.9 355.5 384.7C358.5 381.4 363.4 378.2 369.2 376.3C433.5 355.6 480 295.3 480 224C480 135.6 408.4 64 320 64C231.6 64 160 135.6 160 224C160 241.7 174.3 256 192 256C209.7 256 224 241.7 224 224zM320 576C342.1 576 360 558.1 360 536C360 513.9 342.1 496 320 496C297.9 496 280 513.9 280 536C280 558.1 297.9 576 320 576z"/></svg>`,"sliders-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 6.7.2 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License) Copyright 2024 Fonticons, Inc. --><path d="M0 416c0 17.7 14.3 32 32 32l54.7 0c12.3 28.3 40.5 48 73.3 48s61-19.7 73.3-48L480 448c17.7 0 32-14.3 32-32s-14.3-32-32-32l-246.7 0c-12.3-28.3-40.5-48-73.3-48s-61 19.7-73.3 48L32 384c-17.7 0-32 14.3-32 32zm128 0a32 32 0 1 1 64 0 32 32 0 1 1 -64 0zM320 256a32 32 0 1 1 64 0 32 32 0 1 1 -64 0zm32-80c-32.8 0-61 19.7-73.3 48L32 224c-17.7 0-32 14.3-32 32s14.3 32 32 32l246.7 0c12.3 28.3 40.5 48 73.3 48s61-19.7 73.3-48l54.7 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-54.7 0c-12.3-28.3-40.5-48-73.3-48zM192 128a32 32 0 1 1 0-64 32 32 0 1 1 0 64zm73.3-64C253 35.7 224.8 16 192 16s-61 19.7-73.3 48L32 64C14.3 64 0 78.3 0 96s14.3 32 32 32l86.7 0c12.3 28.3 40.5 48 73.3 48s61-19.7 73.3-48L480 128c17.7 0 32-14.3 32-32s-14.3-32-32-32L265.3 64z"/></svg>\r
`,"sun-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 6.7.2 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License) Copyright 2024 Fonticons, Inc. --><path d="M361.5 1.2c5 2.1 8.6 6.6 9.6 11.9L391 121l107.9 19.8c5.3 1 9.8 4.6 11.9 9.6s1.5 10.7-1.6 15.2L446.9 256l62.3 90.3c3.1 4.5 3.7 10.2 1.6 15.2s-6.6 8.6-11.9 9.6L391 391 371.1 498.9c-1 5.3-4.6 9.8-9.6 11.9s-10.7 1.5-15.2-1.6L256 446.9l-90.3 62.3c-4.5 3.1-10.2 3.7-15.2 1.6s-8.6-6.6-9.6-11.9L121 391 13.1 371.1c-5.3-1-9.8-4.6-11.9-9.6s-1.5-10.7 1.6-15.2L65.1 256 2.8 165.7c-3.1-4.5-3.7-10.2-1.6-15.2s6.6-8.6 11.9-9.6L121 121 140.9 13.1c1-5.3 4.6-9.8 9.6-11.9s10.7-1.5 15.2 1.6L256 65.1 346.3 2.8c4.5-3.1 10.2-3.7 15.2-1.6zM160 256a96 96 0 1 1 192 0 96 96 0 1 1 -192 0zm224 0a128 128 0 1 0 -256 0 128 128 0 1 0 256 0z"/></svg>`,"table-columns-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 6.7.2 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2024 Fonticons, Inc. --><path d="M0 96C0 60.7 28.7 32 64 32l384 0c35.3 0 64 28.7 64 64l0 320c0 35.3-28.7 64-64 64L64 480c-35.3 0-64-28.7-64-64L0 96zm64 64l0 256 160 0 0-256L64 160zm384 0l-160 0 0 256 160 0 0-256z"/></svg>\r
`,"table-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M480 96C515.3 96 544 124.7 544 160L544 480C544 515.3 515.3 544 480 544L160 544L153.5 543.7C121.2 540.4 96 513.1 96 480L96 160C96 124.7 124.7 96 160 96L480 96zM160 384L160 480L288 480L288 384L160 384zM352 384L352 480L480 480L480 384L352 384zM160 320L288 320L288 224L160 224L160 320zM352 320L480 320L480 224L352 224L352 320z"/></svg>`,"tag-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M96.5 160L96.5 309.5C96.5 326.5 103.2 342.8 115.2 354.8L307.2 546.8C332.2 571.8 372.7 571.8 397.7 546.8L547.2 397.3C572.2 372.3 572.2 331.8 547.2 306.8L355.2 114.8C343.2 102.7 327 96 310 96L160.5 96C125.2 96 96.5 124.7 96.5 160zM208.5 176C226.2 176 240.5 190.3 240.5 208C240.5 225.7 226.2 240 208.5 240C190.8 240 176.5 225.7 176.5 208C176.5 190.3 190.8 176 208.5 176z"/></svg>\r
`,"tags-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M433.2 103.1L581.4 253.4C609.1 281.5 609.1 326.5 581.4 354.6L425 512.9C415.7 522.3 400.5 522.4 391.1 513.1C381.7 503.8 381.6 488.6 390.9 479.2L547.3 320.8C556.5 311.5 556.5 296.4 547.3 287.1L399 136.9C389.7 127.5 389.8 112.3 399.2 103C408.6 93.7 423.8 93.8 433.1 103.2zM64.1 293.5L64.1 160C64.1 124.7 92.8 96 128.1 96L261.6 96C278.6 96 294.9 102.7 306.9 114.7L450.9 258.7C475.9 283.7 475.9 324.2 450.9 349.2L317.4 482.7C292.4 507.7 251.9 507.7 226.9 482.7L82.9 338.7C70.9 326.7 64.2 310.4 64.2 293.4zM208.1 208C208.1 190.3 193.8 176 176.1 176C158.4 176 144.1 190.3 144.1 208C144.1 225.7 158.4 240 176.1 240C193.8 240 208.1 225.7 208.1 208z"/></svg>\r
`,"terminal-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M73.4 182.6C60.9 170.1 60.9 149.8 73.4 137.3C85.9 124.8 106.2 124.8 118.7 137.3L278.7 297.3C291.2 309.8 291.2 330.1 278.7 342.6L118.7 502.6C106.2 515.1 85.9 515.1 73.4 502.6C60.9 490.1 60.9 469.8 73.4 457.3L210.7 320L73.4 182.6zM288 448L544 448C561.7 448 576 462.3 576 480C576 497.7 561.7 512 544 512L288 512C270.3 512 256 497.7 256 480C256 462.3 270.3 448 288 448z"/></svg>`,"trash-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M232.7 69.9L224 96L128 96C110.3 96 96 110.3 96 128C96 145.7 110.3 160 128 160L512 160C529.7 160 544 145.7 544 128C544 110.3 529.7 96 512 96L416 96L407.3 69.9C402.9 56.8 390.7 48 376.9 48L263.1 48C249.3 48 237.1 56.8 232.7 69.9zM512 208L128 208L149.1 531.1C150.7 556.4 171.7 576 197 576L443 576C468.3 576 489.3 556.4 490.9 531.1L512 208z"/></svg>\r
`,"triangle-exclamation-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M320 64C334.7 64 348.2 72.1 355.2 85L571.2 485C577.9 497.4 577.6 512.4 570.4 524.5C563.2 536.6 550.1 544 536 544L104 544C89.9 544 76.8 536.6 69.6 524.5C62.4 512.4 62.1 497.4 68.8 485L284.8 85C291.8 72.1 305.3 64 320 64zM320 416C302.3 416 288 430.3 288 448C288 465.7 302.3 480 320 480C337.7 480 352 465.7 352 448C352 430.3 337.7 416 320 416zM320 224C301.8 224 287.3 239.5 288.6 257.7L296 361.7C296.9 374.2 307.4 384 319.9 384C332.5 384 342.9 374.3 343.8 361.7L351.2 257.7C352.5 239.5 338.1 224 319.8 224z"/></svg>`,"upload-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M352 173.3L352 384C352 401.7 337.7 416 320 416C302.3 416 288 401.7 288 384L288 173.3L246.6 214.7C234.1 227.2 213.8 227.2 201.3 214.7C188.8 202.2 188.8 181.9 201.3 169.4L297.3 73.4C309.8 60.9 330.1 60.9 342.6 73.4L438.6 169.4C451.1 181.9 451.1 202.2 438.6 214.7C426.1 227.2 405.8 227.2 393.3 214.7L352 173.3zM320 464C364.2 464 400 428.2 400 384L480 384C515.3 384 544 412.7 544 448L544 480C544 515.3 515.3 544 480 544L160 544C124.7 544 96 515.3 96 480L96 448C96 412.7 124.7 384 160 384L240 384C240 428.2 275.8 464 320 464zM464 488C477.3 488 488 477.3 488 464C488 450.7 477.3 440 464 440C450.7 440 440 450.7 440 464C440 477.3 450.7 488 464 488z"/></svg>\r
`,"user-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M224 256A128 128 0 1 0 224 0a128 128 0 1 0 0 256zm-45.7 48C79.8 304 0 383.8 0 482.3C0 498.7 13.3 512 29.7 512l388.6 0c16.4 0 29.7-13.3 29.7-29.7C448 383.8 368.2 304 269.7 304l-91.4 0z"/></svg>\r
`,"wand-magic-sparkles-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M295.4 37L310.2 73.8L347 88.6C350 89.8 352 92.8 352 96C352 99.2 350 102.2 347 103.4L310.2 118.2L295.4 155C294.2 158 291.2 160 288 160C284.8 160 281.8 158 280.6 155L265.8 118.2L229 103.4C226 102.2 224 99.2 224 96C224 92.8 226 89.8 229 88.6L265.8 73.8L280.6 37C281.8 34 284.8 32 288 32C291.2 32 294.2 34 295.4 37zM142.7 105.7L164.2 155.8L214.3 177.3C220.2 179.8 224 185.6 224 192C224 198.4 220.2 204.2 214.3 206.7L164.2 228.2L142.7 278.3C140.2 284.2 134.4 288 128 288C121.6 288 115.8 284.2 113.3 278.3L91.8 228.2L41.7 206.7C35.8 204.2 32 198.4 32 192C32 185.6 35.8 179.8 41.7 177.3L91.8 155.8L113.3 105.7C115.8 99.8 121.6 96 128 96C134.4 96 140.2 99.8 142.7 105.7zM496 368C502.4 368 508.2 371.8 510.7 377.7L532.2 427.8L582.3 449.3C588.2 451.8 592 457.6 592 464C592 470.4 588.2 476.2 582.3 478.7L532.2 500.2L510.7 550.3C508.2 556.2 502.4 560 496 560C489.6 560 483.8 556.2 481.3 550.3L459.8 500.2L409.7 478.7C403.8 476.2 400 470.4 400 464C400 457.6 403.8 451.8 409.7 449.3L459.8 427.8L481.3 377.7C483.8 371.8 489.6 368 496 368zM492 64C503 64 513.6 68.4 521.5 76.2L563.8 118.5C571.6 126.4 576 137 576 148C576 159 571.6 169.6 563.8 177.5L475.6 265.7L374.3 164.4L462.5 76.2C470.4 68.4 481 64 492 64zM76.2 462.5L340.4 198.3L441.7 299.6L177.5 563.8C169.6 571.6 159 576 148 576C137 576 126.4 571.6 118.5 563.8L76.2 521.5C68.4 513.6 64 503 64 492C64 481 68.4 470.4 76.2 462.5z"/></svg>`,"xmark-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M55.1 73.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L147.2 256 9.9 393.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192.5 301.3 329.9 438.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.8 256 375.1 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192.5 210.7 55.1 73.4z"/></svg>\r
`},$a=`my-icons`;function eo(e){return t=>t in e?`data:image/svg+xml;utf8,${encodeURIComponent(e[t])}`:``}var to={"qrcode-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><path d="M0 80C0 53.5 21.5 32 48 32l96 0c26.5 0 48 21.5 48 48l0 96c0 26.5-21.5 48-48 48l-96 0c-26.5 0-48-21.5-48-48L0 80zM64 96l0 64 64 0 0-64L64 96zM0 336c0-26.5 21.5-48 48-48l96 0c26.5 0 48 21.5 48 48l0 96c0 26.5-21.5 48-48 48l-96 0c-26.5 0-48-21.5-48-48l0-96zm64 16l0 64 64 0 0-64-64 0zM304 32l96 0c26.5 0 48 21.5 48 48l0 96c0 26.5-21.5 48-48 48l-96 0c-26.5 0-48-21.5-48-48l0-96c0-26.5 21.5-48 48-48zm80 64l-64 0 0 64 64 0 0-64zM256 304c0-8.8 7.2-16 16-16l64 0c8.8 0 16 7.2 16 16s7.2 16 16 16l32 0c8.8 0 16-7.2 16-16s7.2-16 16-16s16 7.2 16 16l0 96c0 8.8-7.2 16-16 16l-64 0c-8.8 0-16-7.2-16-16s-7.2-16-16-16s-16 7.2-16 16l0 64c0 8.8-7.2 16-16 16l-32 0c-8.8 0-16-7.2-16-16l0-160zM368 480a16 16 0 1 1 0-32 16 16 0 1 1 0 32zm64 0a16 16 0 1 1 0-32 16 16 0 1 1 0 32z"/></svg>`,"thumbtack-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><path d="M32 32C32 14.3 46.3 0 64 0L320 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-29.5 0 11.4 148.2c36.7 19.9 65.7 53.2 79.5 94.7l1 3c3.3 9.8 1.6 20.5-4.4 28.8s-15.7 13.3-26 13.3L32 352c-10.3 0-19.9-4.9-26-13.3s-7.7-19.1-4.4-28.8l1-3c13.8-41.5 42.8-74.8 79.5-94.7L93.5 64 64 64C46.3 64 32 49.7 32 32zM160 384l64 0 0 96c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-96z"/></svg>`,"up-down-solid-full":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M150.6 54.4c-8-8.5-21.2-8.5-29.2 0l-80 85.3c-11.9 12.7-2.9 33.3 14.6 33.3H104v259c0 17.7 14.3 32 32 32s32-14.3 32-32V173h48c17.5 0 26.5-20.6 14.6-33.3l-80-85.3zM361.4 457.6c8 8.5 21.2 8.5 29.2 0l80-85.3c11.9-12.7 2.9-33.3-14.6-33.3H408V80c0-17.7-14.3-32-32-32s-32 14.3-32 32v259h-48c-17.5 0-26.5 20.6-14.6 33.3l80 85.3z"/></svg>`},no={...Qa,...to};function ro(){let e=eo(no),t=e=>{e.setAttribute(`fill`,`currentColor`)};on($a,{resolver:e,mutator:t}),on(`default`,{resolver:e,mutator:t})}ro();function io(e,t){let n=URL.createObjectURL(t),r=document.createElement(`a`);r.href=n,r.download=e,document.body.appendChild(r),r.click(),document.body.removeChild(r),URL.revokeObjectURL(n)}function ao(e,t=`yyyy/MM/dd HH:mm:ss`){let n=e=>String(e).padStart(2,`0`),r=e.getFullYear().toString(),i=n(e.getMonth()+1),a=n(e.getDate()),o=n(e.getHours()),s=n(e.getMinutes()),c=n(e.getSeconds()),l={"yyyy/MM/dd HH:mm:ss":()=>`${r}/${i}/${a} ${o}:${s}:${c}`,"yyyy-MM-dd HH:mm:ss":()=>`${r}-${i}-${a} ${o}:${s}:${c}`,"yyyy/MM/dd":()=>`${r}/${i}/${a}`,"yyyy-MM-dd":()=>`${r}-${i}-${a}`,"yyyy/MM/dd (EEE)":()=>`${r}/${i}/${a} (${oo(e,`short`)})`,"yyyy/MM/dd (EEE) HH:mm":()=>`${r}/${i}/${a} (${oo(e,`short`)}) ${o}:${s}`,"yyyy-MM-dd (EEE)":()=>`${r}-${i}-${a} (${oo(e,`short`)})`,yyyy年M月:()=>`${r}年${e.getMonth()+1}月`,yyyyMMdd_HHmmss:()=>`${r}${i}${a}_${o}${s}${c}`,"HH:mm:ss":()=>`${o}:${s}:${c}`}[t];if(!l)throw Error(`Unsupported format: ${t}`);return l()}function oo(e,t=`long`){return new Intl.DateTimeFormat(`ja-JP`,{weekday:t}).format(e)}function so(e){return new Intl.DateTimeFormat(`ja-JP-u-ca-japanese`,{era:`long`,year:`numeric`}).format(e)}function co(e,t={}){let{detail:n,bubbles:r=!0,composed:i=!0,cancelable:a=!0}=t;return new CustomEvent(e,{detail:n,bubbles:r,composed:i,cancelable:a})}function lo(e,t,n={}){let r=co(t,n);return e.dispatchEvent(r)}var uo=[`ResizeObserver loop completed with undelivered notifications`,`ResizeObserver loop limit exceeded`];function fo(e){return typeof e!=`string`||e.length===0?!1:uo.some(t=>e.includes(t))}function po(e=globalThis.window===void 0?void 0:globalThis.window){if(!e)return()=>{};let t=e=>{let t=e.message;fo(t)&&(e.preventDefault(),e.stopImmediatePropagation())};return e.addEventListener(`error`,t,{capture:!0}),()=>{e.removeEventListener(`error`,t,{capture:!0})}}function mo(e){let t=globalThis.chrome;return{connect:e?.connect??t?.runtime?.connect?.bind(t.runtime),getCurrentWindow:e?.getCurrentWindow??t?.windows?.getCurrent?.bind(t.windows),closeWindow:e?.closeWindow??(()=>{globalThis.window!==void 0&&globalThis.window.close()})}}function ho(e){return typeof e!=`object`||!e?!1:e.type===`close`}function go(e,t){let n=mo(t);if(!n.connect)return()=>{};let r=!1,i=n.connect({name:e});return i.onMessage.addListener(e=>{!r&&ho(e)&&n.closeWindow?.()}),n.getCurrentWindow&&n.getCurrentWindow().then(e=>{!r&&typeof e?.id==`number`&&i.postMessage({type:`register`,windowId:e.id})}).catch(()=>{}),()=>{r=!0;try{i.disconnect()}catch{}}}function _o(e){if(e)return e;let t=globalThis.chrome?.storage?.local;if(t)return t;if(globalThis.localStorage!==void 0)return{get:async e=>{let t=globalThis.localStorage.getItem(e);return t?{[e]:JSON.parse(t)}:{}},set:async e=>{for(let[t,n]of Object.entries(e))globalThis.localStorage.setItem(t,JSON.stringify(n))}}}function vo(e){return e===`light`||e===`dark`||e===`system`}function yo(e){return{loadTheme:async t=>{let n=_o(t);if(!n)return`system`;try{let t=(await n.get(e))[e];return vo(t)?t:`system`}catch{return`system`}},saveTheme:async(t,n)=>{let r=_o(n);r&&await r.set({[e]:t})}}}function bo(e,t){return e===`system`?t?`dark`:`light`:e}function xo(){return globalThis.window===void 0||typeof globalThis.window.matchMedia!=`function`?!1:globalThis.window.matchMedia(`(prefers-color-scheme: dark)`).matches}function So(e,t=typeof document<`u`?document.documentElement:void 0,n=xo()){if(t){if(bo(e,n)===`dark`){t.classList.remove(`wa-light`),t.classList.add(`wa-dark`),t.setAttribute(`data-theme`,`dark`);return}t.classList.remove(`wa-dark`),t.classList.add(`wa-light`),t.setAttribute(`data-theme`,`light`)}}var Co=`huboffice-sidepanel`;function wo(e){return go(Co,e)}var To=[{id:`wareki-converter`,name:`西暦・和暦変換`,description:`西暦日付と和暦（明治〜令和）を相互変換しワンクリックコピー`,keywords:[`和暦`,`西暦`,`元号`,`令和`,`平成`,`昭和`,`大正`,`明治`,`日付`,`年度`,`wareki`],icon:`calendar-solid-full`},{id:`qr-generator`,name:`QRコード生成`,description:`入力テキストをS/M/Lの3サイズPNG画像へ変換・コピー`,keywords:[`qr`,`qrcode`,`バーコード`,`画像`,`png`,`url`],icon:`qrcode-solid-full`},{id:`table-converter`,name:`Excel表・Markdown相互変換`,description:`Excel用TSVとMarkdownテーブルを相互変換・プレビュー`,keywords:[`markdown`,`md`,`excel`,`tsv`,`table`,`表`,`テーブル`,`エクセル`,`マークダウン`,`タブ区切り`],icon:`table-solid-full`},{id:`text-editor`,name:`テキスト編集`,description:`特化型のテキスト編集・整形（Excel方眼紙TSVのシンプル化など）`,keywords:[`text`,`テキスト`,`編集`,`整形`,`excel`,`方眼紙`,`tsv`,`tab`,`タブ`,`空白行`,`空行`,`削除`],icon:`pen-to-square-solid-full`}];function Eo(e){return To.find(t=>t.id===e)}function Do(e){return e.normalize(`NFKC`).toLowerCase().trim()}function Oo(e,t){if(t.length===0)return!0;let n=Do([e.name,e.description,...e.keywords??[]].join(` `));return t.every(e=>n.includes(e))}function ko(e,t,n){let r=Do(t),i=r?r.split(/\s+/).filter(Boolean):[],a=e.filter(e=>Oo(e,i)),o=new Map;n.forEach((e,t)=>{o.set(e,t)});let s=[],c=[];for(let e of a)o.has(e.id)?s.push(e):c.push(e);return s.sort((e,t)=>(o.get(e.id)??0)-(o.get(t.id)??0)),[...s,...c]}function Ao(e,t){return e.includes(t)?e.filter(e=>e!==t):[...e,t]}var{loadTheme:jo,saveTheme:Mo}=yo(`huboffice_theme`),No=`huboffice_pinned_tools`,Po=`huboffice_last_view`;function Fo(e,t){if(!Array.isArray(e))return[];let n=new Set(t),r=new Set,i=[];for(let t of e)typeof t==`string`&&n.has(t)&&!r.has(t)&&(r.add(t),i.push(t));return i}async function Io(e,t){let n=_o(t);if(!n)return[];try{return Fo((await n.get(No))[No],e)}catch{return[]}}async function Lo(e,t){let n=_o(t);if(!n)return;let r=Array.from(new Set(e));await n.set({[No]:r})}async function Ro(e,t){let n=_o(t);if(!n)return`home`;try{let t=(await n.get(Po))[Po];return t===`home`||t===`settings`||typeof t==`string`&&e.includes(t)?t:`home`}catch{return`home`}}async function zo(e,t){let n=_o(t);n&&await n.set({[Po]:e})}var Bo=2200,Vo=class{constructor(e,t={}){this.activeView=`home`,this.previousNonSettingsView=`home`,this.filterQuery=``,this.pinnedToolIds=[],this.themeMode=`system`,this.toastMessage=``,this.isInitializing=!1,this.externalRequestSeq=0,this.toolExternalRequests=new Map,this.handleSystemThemeChange=()=>{this.themeMode===`system`&&So(this.themeMode)},this.host=e,this.storageArea=t.storageArea,this.sessionStorage=t.sessionStorage,this.storageOnChanged=t.storageOnChanged,this.tools=t.tools??To,this.host.addController(this)}hostConnected(){globalThis.window!==void 0&&typeof globalThis.window.matchMedia==`function`&&(this.mediaQuery=globalThis.window.matchMedia(`(prefers-color-scheme: dark)`),this.mediaQuery.addEventListener(`change`,this.handleSystemThemeChange)),this.attachPendingActionListener(),this.initialize()}hostDisconnected(){this.mediaQuery?.removeEventListener(`change`,this.handleSystemThemeChange),this.unsubscribePendingAction?.(),this.unsubscribePendingAction=void 0,this.toastTimerId!==void 0&&(clearTimeout(this.toastTimerId),this.toastTimerId=void 0)}attachPendingActionListener(){this.unsubscribePendingAction?.(),this.unsubscribePendingAction=t(e=>{this.isInitializing||(r(this.sessionStorage),this.applyExternalToolAction(e))},{onChanged:this.storageOnChanged})}getToolExternalRequest(e){return this.toolExternalRequests.get(e)??null}applyExternalToolAction(e){this.validToolIds.includes(e.toolId)&&(this.externalRequestSeq+=1,this.toolExternalRequests.set(e.toolId,{requestId:this.externalRequestSeq,inputText:e.inputText}),this.activeView=e.toolId,this.previousNonSettingsView=e.toolId,this.host.requestUpdate(),zo(e.toolId,this.storageArea))}get validToolIds(){return this.tools.map(e=>e.id)}get visibleTools(){return ko(this.tools,this.filterQuery,this.pinnedToolIds)}get activeTool(){if(this.activeView!==`home`&&this.activeView!==`settings`)return Eo(this.activeView)}isPinned(e){return this.pinnedToolIds.includes(e)}async initialize(){this.isInitializing=!0;try{let[e,t,n,i]=await Promise.all([jo(this.storageArea),Io(this.validToolIds,this.storageArea),Ro(this.validToolIds,this.storageArea),r(this.sessionStorage)]);if(this.themeMode=e,So(this.themeMode),this.pinnedToolIds=t,this.activeView=n,n!==`settings`&&(this.previousNonSettingsView=n),i){this.applyExternalToolAction(i);return}this.host.requestUpdate()}finally{this.isInitializing=!1}}async openTool(e){this.validToolIds.includes(e)&&(this.activeView=e,this.previousNonSettingsView=e,this.host.requestUpdate(),await zo(e,this.storageArea))}async goHome(){this.activeView=`home`,this.previousNonSettingsView=`home`,this.host.requestUpdate(),await zo(`home`,this.storageArea)}async toggleSettings(){this.activeView===`settings`?this.activeView=this.previousNonSettingsView:(this.previousNonSettingsView=this.activeView,this.activeView=`settings`),this.host.requestUpdate(),await zo(this.activeView,this.storageArea)}setFilterQuery(e){this.filterQuery=e,this.host.requestUpdate()}async togglePin(e){this.pinnedToolIds=Ao(this.pinnedToolIds,e),this.host.requestUpdate(),await Lo(this.pinnedToolIds,this.storageArea)}async setThemeMode(e){this.themeMode=e,So(e),this.host.requestUpdate(),await Mo(e,this.storageArea)}showToast(e){this.toastMessage=e,this.host.requestUpdate(),this.toastTimerId!==void 0&&clearTimeout(this.toastTimerId),this.toastTimerId=setTimeout(()=>{this.toastMessage=``,this.toastTimerId=void 0,this.host.requestUpdate()},Bo)}async copyText(e,t){if(t)try{await navigator.clipboard.writeText(t),this.showToast(`${e}をコピーしました: ${t}`)}catch{this.showToast(`クリップボードへのコピーに失敗しました。`)}}};function Ho(e,t,n,r){let i=t?`${e.name}のピン留めを解除`:`${e.name}をピン留め`;return O`
    <article
      class="home-view__card ${t?`home-view__card--pinned`:``}"
    >
      <button
        type="button"
        class="home-view__card-main"
        @click=${()=>n(e.id)}
      >
        <span class="home-view__icon-box" aria-hidden="true">
          <wa-icon class="home-view__icon" name=${e.icon}></wa-icon>
        </span>
        <span class="home-view__text-group">
          <span class="home-view__tool-name">${e.name}</span>
          <span class="home-view__tool-desc">${e.description}</span>
        </span>
      </button>
      <button
        type="button"
        class="home-view__pin-btn ${t?`home-view__pin-btn--active`:``}"
        aria-label=${i}
        aria-pressed=${String(t)}
        title=${i}
        @click=${()=>r(e.id)}
      >
        <wa-icon name="thumbtack-solid-full"></wa-icon>
      </button>
    </article>
  `}function Uo(e,t,n,r){return t.length===0?A:O`
    <section class="home-view__section">
      <h2 class="home-view__section-heading">${e}</h2>
      <div class="home-view__list">
        ${t.map(e=>Ho(e,n.has(e.id),r.onOpenTool,r.onTogglePin))}
      </div>
    </section>
  `}function Wo(e){let t=new Set(e.pinnedToolIds),n=e.tools.filter(e=>t.has(e.id)),r=e.tools.filter(e=>!t.has(e.id));return O`
    <div class="home-view">
      <div class="home-view__filter">
        <wa-input
          size="m"
          placeholder="ツール名・説明で絞り込み..."
          .value=${e.filterQuery}
          with-clear
          @input=${t=>{let n=t.target;e.onFilterChange(n.value)}}
          @wa-clear=${e.onFilterClear}
        >
          <wa-icon slot="start" name="magnifying-glass-solid-full"></wa-icon>
        </wa-input>
      </div>

      ${e.tools.length===0?O`<p class="home-view__empty">
              条件に一致するツールがありません。
            </p>`:O`
              ${Uo(`ピン留め`,n,t,e)}
              ${Uo(n.length>0?`その他のツール`:`ツール一覧`,r,t,e)}
            `}
    </div>
  `}var Go=b`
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
`,Ko=class extends I{constructor(){super(...arguments),this.disableRole=!1,this.hasOutlined=!1,this.label=``,this.orientation=`horizontal`}updated(e){super.updated(e),e.has(`orientation`)&&this.setAttribute(`aria-orientation`,this.orientation)}handleFocus(e){qo(e.target)?.classList.add(`button-focus`)}handleBlur(e){qo(e.target)?.classList.remove(`button-focus`)}handleMouseOver(e){qo(e.target)?.classList.add(`button-hover`)}handleMouseOut(e){qo(e.target)?.classList.remove(`button-hover`)}render(){return O`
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
    `}};Ko.css=[Go],l([F(`slot`)],Ko.prototype,`defaultSlot`,2),l([P()],Ko.prototype,`disableRole`,2),l([P()],Ko.prototype,`hasOutlined`,2),l([N()],Ko.prototype,`label`,2),l([N({reflect:!0})],Ko.prototype,`orientation`,2),Ko=l([M(`wa-button-group`)],Ko);function qo(e){let t=`wa-button, wa-radio-button`;return e.closest(t)??e.querySelector(t)}var Jo=`:host{display:block}.extension-settings{gap:var(--extension-settings-gap,var(--wa-space-s));flex-direction:column;display:flex}.extension-settings__section{gap:var(--wa-space-xs);padding:var(--wa-space-m);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);flex-direction:column;display:flex}.extension-settings__theme-row{justify-content:space-between;align-items:center;gap:var(--wa-space-s);display:flex}.extension-settings__heading{font-size:var(--wa-font-size-m);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-normal);margin:0}.extension-settings__description{font-size:var(--wa-font-size-s);color:var(--wa-color-text-quiet);margin:0;line-height:1.5}.extension-settings__shortcut-code{padding:var(--wa-space-3xs) var(--wa-space-xs);border-radius:var(--wa-border-radius-s);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);background-color:var(--wa-color-surface-lowered);font-family:monospace;font-size:var(--wa-font-size-s);white-space:nowrap;display:inline-block}.extension-settings__nowrap{white-space:nowrap}.extension-settings__shortcut-list{padding-left:var(--wa-space-m);font-size:var(--wa-font-size-s);color:var(--wa-color-text-quiet);margin:0;line-height:1.6}.extension-settings__shortcut-url{font-family:monospace;font-size:var(--wa-font-size-xs);white-space:nowrap}.extension-settings__info-row{justify-content:space-between;align-items:center;gap:var(--wa-space-s);font-size:var(--wa-font-size-s);display:flex}.extension-settings__info-name{color:var(--wa-color-text-normal);font-weight:var(--wa-font-weight-medium)}.extension-settings__version{color:var(--wa-color-text-quiet);font-variant-numeric:tabular-nums}`;function Z(e,t,n,r){var i=arguments.length,a=i<3?t:r===null?r=Object.getOwnPropertyDescriptor(t,n):r,o;if(typeof Reflect==`object`&&typeof Reflect.decorate==`function`)a=Reflect.decorate(e,t,n,r);else for(var s=e.length-1;s>=0;s--)(o=e[s])&&(a=(i<3?o(a):i>3?o(t,n,a):o(t,n))||a);return i>3&&a&&Object.defineProperty(t,n,a),a}var Yo=[{value:`light`,id:`theme-btn-light`,label:`ライト`,icon:`sun-solid-full`},{value:`dark`,id:`theme-btn-dark`,label:`ダーク`,icon:`moon-solid-full`},{value:`system`,id:`theme-btn-system`,label:`システム`,icon:`display-solid-full`}],Xo=class extends j{constructor(...e){super(...e),this.themeMode=`system`,this.appName=``,this.appVersion=`0.0.0`,this.shortcutKey=``,this.shortcutMode=`full`}static{this.styles=y(Jo)}selectTheme(e){lo(this,`extension-theme-change`,{detail:{mode:e}})}renderThemeButton(e){let t=this.themeMode===e.value;return O`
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
    `}renderThemeSection(){return O`
      <section class="extension-settings__section">
        <div class="extension-settings__theme-row">
          <h2 class="extension-settings__heading">カラーテーマ</h2>
          <wa-button-group label="テーマ切り替え">
            ${Yo.map(e=>this.renderThemeButton(e))}
          </wa-button-group>
        </div>
        ${Yo.map(e=>O`
            <wa-tooltip for=${e.id} trigger="hover">
              ${e.label}
            </wa-tooltip>
          `)}
      </section>
    `}renderFullShortcutSection(){return this.shortcutKey?O`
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
    `:A}renderAppInfoSection(){return O`
      <section class="extension-settings__section">
        <h2 class="extension-settings__heading">アプリ情報</h2>
        <div class="extension-settings__info-row">
          <span class="extension-settings__info-name">${this.appName}</span>
          <span class="extension-settings__version">v${this.appVersion}</span>
        </div>
      </section>
    `}renderCompactInfoSection(){return O`
      <section class="extension-settings__section">
        <h2 class="extension-settings__heading">ショートカット・アプリ情報</h2>
        ${this.shortcutKey?O`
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
              `:A}
        <div class="extension-settings__info-row">
          <span class="extension-settings__info-name">${this.appName}</span>
          <span class="extension-settings__version">v${this.appVersion}</span>
        </div>
      </section>
    `}render(){return O`
      <div class="extension-settings">
        <slot name="before-theme"></slot>
        ${this.renderThemeSection()}
        <slot></slot>
        ${this.shortcutMode===`compact`?this.renderCompactInfoSection():O`
                ${this.renderFullShortcutSection()}
                ${this.renderAppInfoSection()}
              `}
      </div>
    `}};Z([N({type:String,attribute:`theme-mode`})],Xo.prototype,`themeMode`,void 0),Z([N({type:String,attribute:`app-name`})],Xo.prototype,`appName`,void 0),Z([N({type:String,attribute:`app-version`})],Xo.prototype,`appVersion`,void 0),Z([N({type:String,attribute:`shortcut-key`})],Xo.prototype,`shortcutKey`,void 0),Z([N({type:String,attribute:`shortcut-mode`})],Xo.prototype,`shortcutMode`,void 0),Xo=Z([M(`extension-settings-view`)],Xo);var Zo=`1.1.0`;function Qo(e){let t=e.appVersion??Zo;return O`
    <extension-settings-view
      theme-mode=${e.themeMode}
      app-name="HubOffice"
      app-version=${t}
      shortcut-key="Alt+Shift+O"
      shortcut-mode="full"
      @extension-theme-change=${t=>e.onChangeTheme(t.detail.mode)}
    ></extension-settings-view>
  `}var $o=b`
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
`,es=new Set,Q=class extends I{constructor(){super(...arguments),this.anchor=null,this.placement=`top`,this.open=!1,this.distance=8,this.skidding=0,this.for=null,this.withoutArrow=!1,this.eventController=new AbortController,this.pressStartedInside=!1,this.handleAnchorClick=()=>{this.open=!this.open},this.handleBodyClick=e=>{e.target.closest(`[data-popover="close"]`)&&(e.stopPropagation(),this.open=!1)},this.handleDocumentKeyDown=e=>{e.key===`Escape`&&this.open&&Gn(this)&&(e.preventDefault(),e.stopPropagation(),this.open=!1,this.anchor&&typeof this.anchor.focus==`function`&&this.anchor.focus({preventScroll:!0}))},this.handleDocumentPointerDown=e=>{this.pressStartedInside=e.composedPath().includes(this)},this.handleDocumentClick=e=>{let t=this.pressStartedInside;this.pressStartedInside=!1,!t&&(this.anchor&&e.composedPath().includes(this.anchor)||e.composedPath().includes(this)||(this.open=!1))}}connectedCallback(){super.connectedCallback(),this.id||=na(`wa-popover-`),this.eventController.signal.aborted&&(this.eventController=new AbortController),this.for&&this.anchor&&(this.anchor=null,this.handleForChange())}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener(`keydown`,this.handleDocumentKeyDown),document.removeEventListener(`pointerdown`,this.handleDocumentPointerDown,{capture:!0}),Wn(this),this.eventController.abort()}firstUpdated(e){super.firstUpdated(e),this.open&&(this.dialog.show(),this.popup.active=!0,this.popup.reposition())}updated(e){e.has(`open`)&&this.customStates.set(`open`,this.open)}async handleOpenChange(){if(this.open){let e=new Rn;if(this.dispatchEvent(e),e.defaultPrevented){this.open=!1;return}es.forEach(e=>e.open=!1),document.addEventListener(`keydown`,this.handleDocumentKeyDown,{signal:this.eventController.signal}),document.addEventListener(`pointerdown`,this.handleDocumentPointerDown,{capture:!0,signal:this.eventController.signal}),document.addEventListener(`click`,this.handleDocumentClick,{signal:this.eventController.signal}),this.dialog.setAttribute(`open`,``),this.popup.active=!0,es.add(this),Un(this),requestAnimationFrame(()=>{let e=this.querySelector(`[autofocus]`);e&&typeof e.focus==`function`?e.focus({preventScroll:!0}):this.dialog.focus({preventScroll:!0})}),await Jn(this.popup.popup,`show-with-scale`),this.popup.reposition(),this.dispatchEvent(new Vn)}else{let e=new zn;if(this.dispatchEvent(e),e.defaultPrevented){this.open=!0;return}document.removeEventListener(`keydown`,this.handleDocumentKeyDown),document.removeEventListener(`pointerdown`,this.handleDocumentPointerDown,{capture:!0}),document.removeEventListener(`click`,this.handleDocumentClick),this.pressStartedInside=!1,es.delete(this),Wn(this),await Jn(this.popup.popup,`hide-with-scale`),this.popup.active=!1,this.dialog.close(),this.dispatchEvent(new Bn)}}handleForChange(){let e=this.getRootNode();if(!e)return;let t=this.for?e.getElementById(this.for):null,n=this.anchor;if(t===n)return;let{signal:r}=this.eventController;t&&t.addEventListener(`click`,this.handleAnchorClick,{signal:r}),n&&n.removeEventListener(`click`,this.handleAnchorClick),this.anchor=t,this.for&&!t&&console.warn(`A popover was assigned to an element with an ID of "${this.for}" but the element could not be found.`,this)}async handleOptionsChange(){this.hasUpdated&&(await this.updateComplete,this.popup.reposition())}async show(){if(!this.open)return this.open=!0,qn(this,`wa-after-show`)}async hide(){if(this.open)return this.open=!1,qn(this,`wa-after-hide`)}render(){return O`
      <dialog part="dialog" class="dialog">
        <wa-popup
          part="popup"
          exportparts="
            popup:popup__popup,
            arrow:popup__arrow
          "
          class=${z({popover:!0,"popover-open":this.open})}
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
    `}};Q.css=$o,Q.dependencies={"wa-popup":q},l([F(`dialog`)],Q.prototype,`dialog`,2),l([F(`.body`)],Q.prototype,`body`,2),l([F(`wa-popup`)],Q.prototype,`popup`,2),l([P()],Q.prototype,`anchor`,2),l([N()],Q.prototype,`placement`,2),l([N({type:Boolean,reflect:!0})],Q.prototype,`open`,2),l([N({type:Number})],Q.prototype,`distance`,2),l([N({type:Number})],Q.prototype,`skidding`,2),l([N()],Q.prototype,`for`,2),l([N({attribute:`without-arrow`,type:Boolean,reflect:!0})],Q.prototype,`withoutArrow`,2),l([R(`open`,{waitUntilFirstUpdate:!0})],Q.prototype,`handleOpenChange`,1),l([R(`for`)],Q.prototype,`handleForChange`,1),l([R([`distance`,`placement`,`skidding`])],Q.prototype,`handleOptionsChange`,1),Q=l([M(`wa-popover`)],Q);var ts=b`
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
`,ns=class extends I{constructor(){super(...arguments),this.orientation=`horizontal`}connectedCallback(){super.connectedCallback(),this.setAttribute(`role`,`separator`)}handleVerticalChange(){this.setAttribute(`aria-orientation`,this.orientation)}};ns.css=ts,l([N({reflect:!0})],ns.prototype,`orientation`,2),l([R(`orientation`)],ns.prototype,`handleVerticalChange`,1),ns=l([M(`wa-divider`)],ns);var rs=`*,:before,:after{box-sizing:border-box}:host{--datepicker-weekend-color:var(--wa-color-pink-50,#c84382);width:100%;display:block}:host([borderless]){--wa-form-control-border-color:transparent;--wa-form-control-background-color:transparent}:host(.wa-dark),:host([data-theme=dark]){--datepicker-weekend-color:var(--wa-color-pink-60,#da6e74)}@media (prefers-color-scheme:dark){:host(:not([data-theme=light])){--datepicker-weekend-color:var(--wa-color-pink-60,#da6e74)}}.datepicker-input{width:100%;display:block}.datepicker-input__icon{font-size:var(--wa-font-size-m);color:var(--datepicker-icon-color,var(--wa-color-text-quiet))}.datepicker-popover::part(body){padding:var(--wa-space-xs)}.datepicker-calendar{width:min(320px, 100vw - 2 * var(--wa-space-m));color:var(--wa-color-text-normal,#1f2328);-webkit-user-select:none;user-select:none;padding:0;font-family:inherit}.datepicker-calendar__header{justify-content:space-between;align-items:center;gap:var(--wa-space-3xs);margin-block-end:var(--wa-space-2xs,4px);display:flex}.datepicker-calendar__title{align-items:center;gap:var(--wa-space-3xs);padding:var(--wa-space-3xs);border-radius:var(--wa-border-radius-s);font-family:inherit;font-weight:700;font-size:var(--wa-font-size-s);color:var(--wa-color-text-normal);white-space:nowrap;cursor:pointer;background:0 0;border:none;transition:background-color .15s,color .15s;display:inline-flex}.datepicker-calendar__title:hover{background-color:var(--wa-color-surface-hover);color:var(--wa-color-brand-default)}.datepicker-calendar__title:focus-visible{outline:2px solid var(--wa-color-brand-border);outline-offset:1px}.datepicker-calendar__title-caret{font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet);flex-shrink:0}.datepicker-calendar__era{font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet,#57606a);font-weight:400}.datepicker-calendar__actions{align-items:center;gap:var(--wa-space-3xs,2px);flex-shrink:0;display:flex}.datepicker-calendar__btn{border-radius:var(--wa-border-radius-s,4px);width:24px;height:24px;color:var(--wa-color-text-normal,#1f2328);cursor:pointer;background:0 0;border:none;justify-content:center;align-items:center;padding:0;transition:background-color .15s,color .15s;display:inline-flex}.datepicker-calendar__btn:hover{background-color:var(--wa-color-surface-hover,#80808026);color:var(--wa-color-brand-default,#1f6feb)}.datepicker-calendar__btn:focus-visible{outline:2px solid var(--wa-color-brand-border,#1f6feb);outline-offset:1px}.datepicker-calendar__btn-icon{font-size:var(--wa-font-size-s);color:currentColor;justify-content:center;align-items:center;display:inline-flex}.datepicker-calendar__divider{margin:var(--wa-space-2xs,4px) 0}.datepicker-calendar__weekdays{font-size:var(--wa-font-size-s,14px);text-align:center;grid-template-columns:repeat(7,1fr);margin-block-end:var(--wa-space-3xs,2px);display:grid}.datepicker-calendar__weekday{height:28px;color:var(--wa-color-text-quiet);justify-content:center;align-items:center;font-weight:600;display:flex}.datepicker-calendar__weekday--weekend{color:var(--datepicker-weekend-color,var(--wa-color-pink-50,#c84382))}.datepicker-calendar__grid{font-size:var(--wa-font-size-m);grid-template-columns:repeat(7,1fr);gap:2px;display:grid}.datepicker-calendar__cell{aspect-ratio:1;min-width:26px;min-height:26px;color:var(--wa-color-text-normal);font-size:var(--wa-font-size-s,14px);cursor:pointer;background:0 0;border:none;border-radius:50%;justify-content:center;align-items:center;transition:background-color .15s,color .15s;display:flex}.datepicker-calendar__cell:hover{background-color:var(--wa-color-surface-hover,#80808033)}.datepicker-calendar__cell:focus-visible{outline:2px solid var(--wa-color-brand-border,#1f6feb);outline-offset:1px}.datepicker-calendar__cell--other-month{color:var(--wa-color-text-quiet);opacity:.45}.datepicker-calendar__cell--weekend{color:var(--datepicker-weekend-color,var(--wa-color-pink-50,#c84382))}.datepicker-calendar__cell--today{border:1px solid var(--wa-color-brand-border,#1f6feb);font-weight:700}.datepicker-calendar__cell--current{background-color:var(--wa-color-brand-fill-loud,#1f6feb);color:var(--wa-color-brand-on-loud,#fff);font-weight:700}.datepicker-calendar__cell--current:hover{background-color:var(--wa-color-brand-fill-loud,#1f6feb);color:var(--wa-color-brand-on-loud,#fff)}.datepicker-calendar__months{gap:var(--wa-space-2xs);padding:var(--wa-space-2xs) 0;grid-template-columns:repeat(3,1fr);display:grid}.datepicker-calendar__month-cell{border-radius:var(--wa-border-radius-s);height:44px;color:var(--wa-color-text-normal);font-family:inherit;font-size:var(--wa-font-size-s);cursor:pointer;background:0 0;border:none;justify-content:center;align-items:center;font-weight:500;transition:background-color .15s,color .15s;display:flex}.datepicker-calendar__month-cell:hover{background-color:var(--wa-color-surface-hover)}.datepicker-calendar__month-cell:focus-visible{outline:2px solid var(--wa-color-brand-border);outline-offset:1px}.datepicker-calendar__month-cell--today{border:1px solid var(--wa-color-brand-border);font-weight:700}.datepicker-calendar__month-cell--current,.datepicker-calendar__month-cell--current:hover{background-color:var(--wa-color-brand-fill-loud);color:var(--wa-color-brand-on-loud);font-weight:700}.datepicker-calendar__years-panel{gap:var(--wa-space-2xs);flex-direction:column;padding-block-start:var(--wa-space-3xs);display:flex}.datepicker-calendar__eras{gap:var(--wa-space-3xs);grid-template-columns:repeat(5,1fr);display:grid}.datepicker-calendar__era-btn{height:26px;padding:0 var(--wa-space-3xs);border:1px solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-s);background-color:var(--wa-color-surface-lowered);color:var(--wa-color-text-normal);font-family:inherit;font-size:var(--wa-font-size-xs);cursor:pointer;justify-content:center;align-items:center;font-weight:500;transition:background-color .15s,border-color .15s,color .15s;display:inline-flex}.datepicker-calendar__era-btn:hover{background-color:var(--wa-color-surface-hover);border-color:var(--wa-color-brand-border);color:var(--wa-color-brand-default)}.datepicker-calendar__era-btn:focus-visible{outline:2px solid var(--wa-color-brand-border);outline-offset:1px}.datepicker-calendar__era-btn--active{border-color:var(--wa-color-brand-border);background-color:var(--wa-color-brand-fill-quiet);color:var(--wa-color-brand-on-quiet);font-weight:700}.datepicker-calendar__year-jump{align-items:center;gap:var(--wa-space-2xs);display:flex}.datepicker-calendar__year-input{min-width:0;height:28px;padding:0 var(--wa-space-xs);border:1px solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-s);background-color:var(--wa-color-surface-default);color:var(--wa-color-text-normal);font-family:inherit;font-size:var(--wa-font-size-xs);flex:1}.datepicker-calendar__year-input:focus-visible{outline:2px solid var(--wa-color-brand-border);outline-offset:1px}.datepicker-calendar__year-submit{height:28px;padding:0 var(--wa-space-s);border:1px solid var(--wa-color-brand-border);border-radius:var(--wa-border-radius-s);background-color:var(--wa-color-brand-fill-loud);color:var(--wa-color-brand-on-loud);font-family:inherit;font-size:var(--wa-font-size-xs);cursor:pointer;justify-content:center;align-items:center;font-weight:600;transition:opacity .15s;display:inline-flex}.datepicker-calendar__year-submit:hover{opacity:.9}.datepicker-calendar__year-submit:focus-visible{outline:2px solid var(--wa-color-brand-border);outline-offset:1px}.datepicker-calendar__year-error{color:var(--wa-color-danger-text);font-size:var(--wa-font-size-2xs);line-height:1.3}.datepicker-calendar__years{gap:var(--wa-space-2xs);grid-template-columns:repeat(3,1fr);display:grid}.datepicker-calendar__year-cell{min-height:44px;padding:var(--wa-space-3xs);border-radius:var(--wa-border-radius-s);color:var(--wa-color-text-normal);cursor:pointer;background:0 0;border:none;flex-direction:column;justify-content:center;align-items:center;gap:1px;font-family:inherit;transition:background-color .15s,color .15s;display:flex}.datepicker-calendar__year-cell:hover{background-color:var(--wa-color-surface-hover)}.datepicker-calendar__year-cell:focus-visible{outline:2px solid var(--wa-color-brand-border);outline-offset:1px}.datepicker-calendar__year-cell--today{border:1px solid var(--wa-color-brand-border)}.datepicker-calendar__year-cell--current,.datepicker-calendar__year-cell--current:hover{background-color:var(--wa-color-brand-fill-loud);color:var(--wa-color-brand-on-loud);font-weight:700}.datepicker-calendar__year-number{font-size:var(--wa-font-size-s);font-weight:600;line-height:1.2}.datepicker-calendar__year-era{font-size:var(--wa-font-size-2xs);color:var(--wa-color-text-quiet);line-height:1.1}.datepicker-calendar__year-cell--current .datepicker-calendar__year-era{color:var(--wa-color-brand-on-loud)}.datepicker-calendar__time{align-items:center;gap:var(--wa-space-s);padding:var(--wa-space-xs);flex-direction:column;display:flex}.datepicker-calendar__time-date{font-size:var(--wa-font-size-s);color:var(--wa-color-text-quiet);white-space:nowrap;font-weight:600}.datepicker-calendar__time-display{justify-content:center;align-items:center;gap:var(--wa-space-2xs);display:flex}.datepicker-calendar__time-digit{border:1px solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-lowered);width:60px;height:46px;color:var(--wa-color-text-normal);font-family:inherit;font-size:var(--wa-font-size-xl);text-align:center;font-variant-numeric:tabular-nums;cursor:pointer;padding:0;font-weight:700;transition:background-color .15s,border-color .15s,color .15s}.datepicker-calendar__time-digit:hover{border-color:var(--wa-color-brand-border-loud);background-color:var(--wa-color-neutral-fill-normal)}.datepicker-calendar__time-digit:focus-visible{outline:2px solid var(--wa-color-brand-border-loud);outline-offset:1px}.datepicker-calendar__time-digit--active{border-color:var(--wa-color-brand-border-loud);background-color:var(--wa-color-brand-fill-quiet);color:var(--wa-color-brand-on-quiet)}.datepicker-calendar__time-digit--active:hover{background-color:var(--wa-color-brand-fill-normal)}.datepicker-calendar__time-digit--dragging{box-shadow:0 0 0 2px var(--wa-color-brand-fill-normal)}.datepicker-calendar__time-colon{font-size:var(--wa-font-size-xl);color:var(--wa-color-text-quiet);font-weight:700;line-height:1}.datepicker-calendar__clock{justify-content:center;align-items:center;width:100%;display:flex}.datepicker-calendar__clock-face{background-color:var(--wa-color-surface-lowered);border:1px solid var(--wa-color-surface-border);touch-action:none;cursor:pointer;border-radius:50%;width:220px;height:220px;position:relative}.datepicker-calendar__clock-face--dragging{cursor:grabbing;border-color:var(--wa-color-brand-border-loud)}.datepicker-calendar__clock-svg{pointer-events:none;width:100%;height:100%;position:absolute;inset:0}.datepicker-calendar__clock-hand{stroke:var(--wa-color-brand-fill-loud);stroke-width:1.4px;stroke-linecap:round}.datepicker-calendar__clock-center,.datepicker-calendar__clock-tip{fill:var(--wa-color-brand-fill-loud)}.datepicker-calendar__clock-drag-halo{fill:var(--wa-color-brand-fill-normal);stroke:var(--wa-color-brand-border-loud);stroke-width:.8px}.datepicker-calendar__clock-tip-dot{fill:var(--wa-color-brand-on-loud)}.datepicker-calendar__clock-hover-hand{stroke:var(--wa-color-brand-border-loud);stroke-width:1.1px;stroke-dasharray:2 2;stroke-linecap:round}.datepicker-calendar__clock-hover-tip{fill:var(--wa-color-brand-fill-normal);stroke:var(--wa-color-brand-border-loud);stroke-width:.7px}.datepicker-calendar__clock-hover-tip-dot{fill:var(--wa-color-brand-fill-loud)}.datepicker-calendar__clock-number{z-index:1;width:30px;height:30px;color:var(--wa-color-text-normal);font-family:inherit;font-size:var(--wa-font-size-s);font-variant-numeric:tabular-nums;cursor:pointer;background:0 0;border:none;border-radius:50%;justify-content:center;align-items:center;padding:0;font-weight:500;transition:background-color .15s,color .15s;display:inline-flex;position:absolute;transform:translate(-50%,-50%)}.datepicker-calendar__clock-number:hover{background-color:var(--wa-color-brand-fill-normal);color:var(--wa-color-brand-on-normal);font-weight:600}.datepicker-calendar__clock-number:focus-visible{outline:2px solid var(--wa-color-brand-border-loud);outline-offset:1px}.datepicker-calendar__clock-number--inner{width:26px;height:26px;font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet)}.datepicker-calendar__clock-number--hovered{background-color:var(--wa-color-brand-fill-normal);color:var(--wa-color-brand-on-normal);font-weight:600}.datepicker-calendar__clock-number--dragging{pointer-events:none;cursor:grabbing}.datepicker-calendar__clock-number--selected{background-color:var(--wa-color-brand-fill-loud);color:var(--wa-color-brand-on-loud);font-weight:700}.datepicker-calendar__clock-number--selected:hover{background-color:var(--wa-color-brand-fill-loud);color:var(--wa-color-brand-on-loud)}.datepicker-calendar__time-actions{width:100%;padding:var(--wa-space-2xs) var(--wa-space-s);justify-content:space-between;align-items:center;display:flex}.datepicker-calendar__time-clear,.datepicker-calendar__time-confirm{flex-shrink:0}`;function is(e){switch(e){case`small`:return`s`;case`medium`:return`m`;case`large`:return`l`;default:return e}}function as(e){let t=e.getAttribute(`data-theme`);if(t===`dark`)return!0;if(t===`light`)return!1;if(e.classList.contains(`wa-dark`))return!0;if(e.classList.contains(`wa-light`))return!1}function os(e){if(!e)return null;if(e.parentElement)return e.parentElement;let t=e.getRootNode?.();return t&&t!==e&&`host`in t?t.host:null}function ss(e){let t=os(e);for(;t;){let e=as(t);if(e!==void 0)return e;t=os(t)}}function cs(){if(typeof document>`u`)return;let e=as(document.documentElement);if(e!==void 0)return e;if(document.body)return as(document.body)}function ls(e){if(e){let t=ss(e);if(t!==void 0)return t}let t=cs();return t===void 0?typeof window<`u`&&window.matchMedia?window.matchMedia(`(prefers-color-scheme: dark)`).matches:!1:t}function us(e){if(typeof document>`u`||typeof MutationObserver>`u`)return()=>{};let t=new MutationObserver(()=>{e(ls())});return t.observe(document.documentElement,{attributes:!0,attributeFilter:[`data-theme`,`class`]}),()=>t.disconnect()}function ds(e,t){let n=t?`dark`:`light`;typeof e.getAttribute==`function`&&e.getAttribute(`data-theme`)!==n&&e.setAttribute(`data-theme`,n),e.classList&&(t?(e.classList.add(`wa-dark`),e.classList.remove(`wa-light`)):(e.classList.remove(`wa-dark`),e.classList.add(`wa-light`)))}var fs=9988,ps=1868,ms=[{id:`reiwa`,label:`令和`,startYear:2019},{id:`heisei`,label:`平成`,startYear:1989},{id:`showa`,label:`昭和`,startYear:1926},{id:`taisho`,label:`大正`,startYear:1912},{id:`meiji`,label:`明治`,startYear:1868}];function hs(e){let t=Math.trunc(e);return t<1?1:t>9988?fs:t}function gs(e){return hs(Math.floor(e/10)*10)}function _s(e,t){return hs(e+t*12)}function vs(e){return e<ps?``:so(new Date(e,11,31))}function ys(e,t,n){let r=hs(e),i=[];for(let e=0;e<12;e++){let a=r+e;i.push({year:a,eraLabel:vs(a),isCurrent:a===t,isToday:a===n})}return i}function bs(e,t,n,r){let i=[];for(let a=1;a<=12;a++)i.push({month:a,label:`${a}月`,isCurrent:a===t,isToday:e===n&&a===r});return i}function xs(e){let t=e.trim().replace(/[０-９]/g,e=>String.fromCharCode(e.charCodeAt(0)-65248));if(!/^\d{1,4}$/.test(t))return null;let n=Number.parseInt(t,10);return n<1||n>9999?null:n}var Ss=e=>String(e).padStart(2,`0`),Cs=(e,t,n)=>{let r=Number.isFinite(e)?Math.trunc(e):t;return r<t?t:r>n?n:r};function ws(e){let t=e.trim();if(!t)return null;let n=t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:\s+(\d{1,2}):(\d{1,2}))?$/);if(!n)return null;let r=Number.parseInt(n[1],10),i=Number.parseInt(n[2],10),a=Number.parseInt(n[3],10),o=n[4]===void 0?0:Number.parseInt(n[4],10),s=n[5]===void 0?0:Number.parseInt(n[5],10);if(o<0||o>23||s<0||s>59)return null;let c=new Date(r,i-1,a);return c.setFullYear(r),c.getFullYear()!==r||c.getMonth()!==i-1||c.getDate()!==a?null:{dateStr:`${String(r).padStart(4,`0`)}-${Ss(i)}-${Ss(a)}`,year:r,month:i,day:a,hour:o,minute:s}}function Ts(e,t,n){let r=e.trim();if(!r)return``;let i=Cs(t,0,23),a=Cs(n,0,59);return`${r} ${Ss(i)}:${Ss(a)}`}function Es(e,t){if(!e)return``;let n=ws(e);if(!n)return e;let r=new Date(n.year,n.month-1,n.day);if(r.setFullYear(n.year),Number.isNaN(r.getTime()))return e;let i=ao(r,`yyyy-MM-dd (EEE)`);return t?`${i} ${Ss(n.hour)}:${Ss(n.minute)}`:i}var Ds=39,Os=24,ks=.63;function As(e,t){let n=e*Math.PI/180;return{xPercent:50+t*Math.sin(n),yPercent:50-t*Math.cos(n)}}function js(){let e=[];for(let t=0;t<24;t++){let n=t>=12,r=t%12*30,{xPercent:i,yPercent:a}=As(r,n?Os:Ds);e.push({value:t,label:t===0?`00`:String(t),angleDeg:r,isInner:n,xPercent:i,yPercent:a})}return e}function Ms(){let e=[];for(let t=0;t<60;t+=5){let n=t*6,{xPercent:r,yPercent:i}=As(n,Ds);e.push({value:t,label:Ss(t),angleDeg:n,isInner:!1,xPercent:r,yPercent:i})}return e}function Ns(e,t,n){if(e===`hour`){let e=Cs(t,0,23),n=e>=12,r=e%12*30,i=n?Os:Ds,{xPercent:a,yPercent:o}=As(r,i);return{angleDeg:r,lengthPercent:i,tipXPercent:a,tipYPercent:o,isInner:n,isNonFiveMinute:!1}}let r=Cs(n,0,59),i=r*6,{xPercent:a,yPercent:o}=As(i,Ds);return{angleDeg:i,lengthPercent:Ds,tipXPercent:a,tipYPercent:o,isInner:!1,isNonFiveMinute:r%5!=0}}function Ps(e,t,n,r){if(r<=0)return 0;let i=r/2,a=t-i,o=n-i,s=Math.atan2(a,-o)*180/Math.PI,c=s<0?s+360:s;if(e===`minute`)return Math.round(c/6)%60;let l=Math.round(c/30)%12;return Math.hypot(a,o)/i<ks?12+l:l}function Fs(e,t,n){let r=e.replace(/[０-９]/g,e=>String.fromCharCode(e.charCodeAt(0)-65248)).replace(/\D/g,``).slice(0,2);if(!r)return{value:null,buffer:``,shouldAdvance:!1};let i=Cs(Number.parseInt(r,10),0,t),a=r.length>=2||i>=n;return{value:i,buffer:a?null:r,shouldAdvance:a}}var Is=[`日`,`月`,`火`,`水`,`木`,`金`,`土`];function Ls(e){let{id:t,label:n,icon:r,onClick:i,extraClass:a}=e;return O`
    <button
      type="button"
      id=${t}
      class="datepicker-calendar__btn ${a}"
      aria-label=${n}
      @click=${i}
    >
      <wa-tooltip for=${t} trigger="hover">${n}</wa-tooltip>
      <wa-icon
        class="datepicker-calendar__btn-icon"
        library="my-icons"
        name=${r}
      ></wa-icon>
    </button>
  `}function Rs(e,t,n,r){return e===`months`?{text:`${t}年`,era:vs(t),tooltip:`年を選択`,caretIcon:`angle-down-solid-full`}:e===`years`?{text:`${n}年 - ${n+12-1}年`,era:``,tooltip:`月選択に戻る`,caretIcon:`angle-up-solid-full`}:{text:r.western,era:r.japanese,tooltip:`月・年を選択`,caretIcon:`angle-down-solid-full`}}function zs(e,t){let{text:n,era:r,tooltip:i,caretIcon:a}=e;return O`
    <button
      type="button"
      id="btn-view-title"
      class="datepicker-calendar__title"
      aria-label=${i}
      @click=${t}
    >
      <wa-tooltip for="btn-view-title" trigger="hover">${i}</wa-tooltip>
      <span>${n}</span>
      ${r?O`<span class="datepicker-calendar__era">(${r})</span>`:``}
      <wa-icon
        class="datepicker-calendar__title-caret"
        library="my-icons"
        name=${a}
      ></wa-icon>
    </button>
  `}function Bs(e,t,n,r,i){return{id:e,label:t,icon:n,onClick:r,extraClass:i}}function Vs(e){return{prevYear:Bs(`btn-prev-year`,`前年`,`angles-left-solid-full`,e.onPrevYear,`datepicker-calendar__btn-prev-year`),today:Bs(`btn-today`,`当日`,`location-dot-solid-full`,e.onToday,`datepicker-calendar__btn-today`),nextYear:Bs(`btn-next-year`,`翌年`,`angles-right-solid-full`,e.onNextYear,`datepicker-calendar__btn-next-year`)}}function Hs(e,t){let{prevYear:n,today:r,nextYear:i}=Vs(t);return e===`months`?[n,r,i]:e===`years`?[Bs(`btn-prev-year-range`,`前の12年`,`angles-left-solid-full`,t.onPrevYearRange,`datepicker-calendar__btn-prev-year-range`),r,Bs(`btn-next-year-range`,`次の12年`,`angles-right-solid-full`,t.onNextYearRange,`datepicker-calendar__btn-next-year-range`)]:[n,Bs(`btn-prev-month`,`前月`,`angle-left-solid-full`,t.onPrevMonth,`datepicker-calendar__btn-prev-month`),r,Bs(`btn-next-month`,`翌月`,`angle-right-solid-full`,t.onNextMonth,`datepicker-calendar__btn-next-month`),i]}function Us(){return O`
    <div class="datepicker-calendar__weekdays">
      ${Is.map((e,t)=>O`
          <div
            class="datepicker-calendar__weekday ${t===0||t===6?`datepicker-calendar__weekday--weekend`:``}"
          >
            ${e}
          </div>
        `)}
    </div>
  `}function Ws(e,t,n){let r=[`datepicker-calendar__cell`,e.isCurrent?`datepicker-calendar__cell--current`:``,e.isToday?`datepicker-calendar__cell--today`:``,e.isOtherMonth?`datepicker-calendar__cell--other-month`:``,e.isWeekend?`datepicker-calendar__cell--weekend`:``].filter(Boolean).join(` `),i=t?`${e.dateStr} (クリックして日付をクリア)`:e.dateStr;return O`
    <button
      type="button"
      id=${t?`datepicker-cell-current`:void 0}
      class=${r}
      data-date=${e.dateStr}
      aria-label=${i}
      aria-selected=${e.isCurrent?`true`:`false`}
      @click=${()=>n(e.dateStr)}
    >
      ${t?O`<wa-tooltip for="datepicker-cell-current" trigger="hover"
              >クリックして日付をクリア</wa-tooltip
            >`:``}
      ${e.day}
    </button>
  `}function Gs(e,t,n){return O`
    <div class="datepicker-calendar__grid">
      ${e.map(e=>Ws(e,!t.enableTime&&e.isCurrent&&!t.required&&t.clearable,n))}
    </div>
  `}function Ks(e,t,n){let r=new Date;return O`
    <div class="datepicker-calendar__months">
      ${bs(e,t,r.getFullYear(),r.getMonth()+1).map(e=>O`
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
  `}function qs(e,t){let n=e+12-1;return O`
    <div class="datepicker-calendar__eras" aria-label="元号クイックジャンプ">
      ${ms.map(r=>{let i=`btn-era-${r.id}`;return O`
          <button
            type="button"
            id=${i}
            class="datepicker-calendar__era-btn ${r.startYear>=e&&r.startYear<=n?`datepicker-calendar__era-btn--active`:``}"
            aria-label="${r.label}（${r.startYear}年〜）へ移動"
            @click=${()=>t(r.startYear)}
          >
            <wa-tooltip for=${i} trigger="hover"
              >${r.label}（${r.startYear}年〜）</wa-tooltip
            >
            ${r.label}
          </button>
        `})}
    </div>
  `}function Js(e,t,n,r){return O`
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
    ${t?O`<div class="datepicker-calendar__year-error" role="alert">
            ${t}
          </div>`:``}
  `}function Ys(e,t){return O`
    <button
      type="button"
      class="datepicker-calendar__year-cell ${e.isCurrent?`datepicker-calendar__year-cell--current`:``} ${e.isToday?`datepicker-calendar__year-cell--today`:``}"
      data-year=${e.year}
      aria-selected=${e.isCurrent?`true`:`false`}
      @click=${()=>t(e.year)}
    >
      <span class="datepicker-calendar__year-number">${e.year}</span>
      ${e.eraLabel?O`<span class="datepicker-calendar__year-era"
              >${e.eraLabel}</span
            >`:``}
    </button>
  `}function Xs(e){let t=ys(e.yearRangeStart,e.currentYear,new Date().getFullYear());return O`
    <div class="datepicker-calendar__years-panel">
      ${qs(e.yearRangeStart,e.onEraJump)}
      ${Js(e.yearJumpInput,e.yearJumpError,e.onYearJumpInput,e.onYearJumpSubmit)}
      <div class="datepicker-calendar__years">
        ${t.map(t=>Ys(t,e.onYearSelect))}
      </div>
    </div>
  `}function Zs(e,t){return O`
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
      <span class="datepicker-calendar__time-date">${Es(e||ao(new Date,`yyyy-MM-dd`),!1)}</span>
    </div>
  `}function Qs(e,t,n,r,i){let a=e===`hour`?r:i;if(a!==null)return a;let o=e===`hour`?t:n;return o===null?``:String(o).padStart(2,`0`)}function $s(e){let t=e.unit===`hour`,n=[`datepicker-calendar__time-digit`,e.isActive?`datepicker-calendar__time-digit--active`:``,e.isDraggingActive?`datepicker-calendar__time-digit--dragging`:``].filter(Boolean).join(` `);return O`
    <input
      id=${t?`input-time-hour`:`input-time-minute`}
      type="text"
      inputmode="numeric"
      maxlength="2"
      aria-label=${t?`時`:`分`}
      placeholder="--"
      class=${n}
      .value=${e.displayText}
      ?disabled=${e.disabled}
      @focus=${t=>e.onFocusSelect(e.unit,t.target)}
      @input=${t=>e.onInput(t.target.value)}
      @blur=${e.onBlur}
      @keydown=${e.onKeyDown}
    />
  `}function ec(e,t,n,r){let i=Ns(e,t,n);return Me`
    <line
      class="datepicker-calendar__clock-hand"
      x1="50"
      y1="50"
      x2=${i.tipXPercent}
      y2=${i.tipYPercent}
    />
    <circle class="datepicker-calendar__clock-center" cx="50" cy="50" r="2" />
    ${r?Me`<circle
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
    ${i.isNonFiveMinute?Me`<circle
          class="datepicker-calendar__clock-tip-dot"
          cx=${i.tipXPercent}
          cy=${i.tipYPercent}
          r="1.5"
        />`:``}
  `}function tc(e,t,n){if(t===null||t===n)return``;let r=Ns(e,e===`hour`?t:0,e===`minute`?t:0);return Me`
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
    ${r.isNonFiveMinute?Me`<circle
          class="datepicker-calendar__clock-hover-tip-dot"
          cx=${r.tipXPercent}
          cy=${r.tipYPercent}
          r="1.5"
        />`:``}
  `}function nc(e,t){let n=e.draftHour!==null&&e.draftMinute!==null;return O`
    <svg
      class="datepicker-calendar__clock-svg"
      viewBox="0 0 100 100"
      aria-hidden="true"
    >
      ${tc(e.clockMode,e.hoverClockValue,t)}
      ${n?ec(e.clockMode,e.draftHour,e.draftMinute,e.isDraggingClock):``}
    </svg>
  `}function rc(e,t,n){let r=n.clockMode===`hour`,i=t===e.value,a=!i&&n.hoverClockValue===e.value;return O`
    <button
      type="button"
      class=${[`datepicker-calendar__clock-number`,e.isInner?`datepicker-calendar__clock-number--inner`:``,a?`datepicker-calendar__clock-number--hovered`:``,n.isDraggingClock?`datepicker-calendar__clock-number--dragging`:``,i?`datepicker-calendar__clock-number--selected`:``].filter(Boolean).join(` `)}
      style=${`left: ${e.xPercent}%; top: ${e.yPercent}%;`}
      data-value=${e.value}
      aria-label=${`${e.label}${r?`時`:`分`}`}
      aria-selected=${i?`true`:`false`}
      @click=${t=>{t.detail===0&&n.onClockSelect(e.value)}}
    >
      ${e.label}
    </button>
  `}function ic(e){let t=e.clockMode===`hour`,n=t?js():Ms(),r=t?e.draftHour:e.draftMinute;return O`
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
        ${nc(e,r)}
        ${n.map(t=>rc(t,r,e))}
      </div>
    </div>
  `}function ac(e){return O`
    <div class="datepicker-calendar__time-actions">
      ${e.canClear?O`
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
            `:O`<span></span>`}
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
  `}function oc(e,t,n,r,i,a){let o=e=>String(e).padStart(2,`0`),s=`${e}-${o(t)}-${o(n)}`,c=new Date(e,t-1,n).getDay();return{year:e,month:t,day:n,dateStr:s,isCurrent:s===i,isToday:s===a,isOtherMonth:r,isWeekend:c===0||c===6}}var $=class extends j{static{this.formAssociated=!0}static{this.styles=y(rs)}constructor(){if(super(),this._internals=null,this._value=``,this.enableTime=!1,this.defaultNow=!1,this.required=!1,this.clearable=!0,this.size=`m`,this.placeholder=`日付を選択...`,this.disabled=!1,this.name=``,this.borderless=!1,this.icon=`calendar-solid-full`,this._currentYear=new Date().getFullYear(),this._currentMonth=new Date().getMonth()+1,this._viewMode=`days`,this._yearRangeStart=gs(new Date().getFullYear()),this._yearJumpInput=``,this._yearJumpError=``,this._draftDate=``,this._draftHour=0,this._draftMinute=0,this._clockMode=`hour`,this._hourInputBuffer=null,this._minuteInputBuffer=null,this._hoverClockValue=null,this._isDraggingClock=!1,this.handlePrevMonth=()=>{if(this._currentMonth===1){if(this._currentYear<=1)return;this._currentMonth=12,this._currentYear--}else this._currentMonth--},this.handleNextMonth=()=>{if(this._currentMonth===12){if(this._currentYear>=9999)return;this._currentMonth=1,this._currentYear++}else this._currentMonth++},this.handlePrevYear=()=>{this._currentYear>1&&this._currentYear--},this.handleNextYear=()=>{this._currentYear<9999&&this._currentYear++},this.handleTitleClick=()=>{if(this._viewMode===`days`){this._viewMode=`months`;return}if(this._viewMode===`months`){this._yearRangeStart=gs(this._currentYear),this._yearJumpInput=``,this._yearJumpError=``,this._viewMode=`years`;return}this._viewMode=`months`},this.handleMonthSelect=e=>{this._currentMonth=e,this.resetViewToDays()},this.handleYearSelect=e=>{this._currentYear=e,this._yearRangeStart=gs(e),this._yearJumpError=``,this._viewMode=`months`},this.handlePrevYearRange=()=>{this._yearRangeStart=_s(this._yearRangeStart,-1)},this.handleNextYearRange=()=>{this._yearRangeStart=_s(this._yearRangeStart,1)},this.handleEraJump=e=>{this._yearRangeStart=hs(e),this._yearJumpError=``},this.handleYearJumpInput=e=>{this._yearJumpInput=e,this._yearJumpError=``},this.handleYearJumpSubmit=()=>{let e=xs(this._yearJumpInput);if(e===null){this._yearJumpError=`1〜9999の西暦年を入力してください`;return}this._currentYear=e,this._yearRangeStart=gs(e),this._yearJumpInput=``,this._yearJumpError=``,this._viewMode=`months`},this.handlePopoverAfterHide=e=>{e&&e.target!==e.currentTarget||(this.resetViewToDays(),this.syncStateFromValue(this._value))},this.handleToday=()=>{this.resetToCurrentYearMonth(),this.resetViewToDays()},this.handleClear=()=>{this.disabled||this.required||!this.clearable||this.commitValue(``,null)},this.handleDateClick=e=>{if(this.disabled)return;if(this.enableTime){if(this._draftDate=e,this._clockMode=`hour`,this._hourInputBuffer=null,this._minuteInputBuffer=null,!ws(this._value)){let e=this.getDefaultDraftTime();this._draftHour=e.hour,this._draftMinute=e.minute}this._viewMode=`time`;return}if(this.value===e&&this.clearable&&!this.required){this.handleClear();return}let[t,n,r]=e.split(`-`).map(Number),i=new Date(t,n-1,r);this.commitValue(e,i)},this.handleBackToDays=()=>{this._viewMode=`days`,this._clockMode=`hour`,this._hourInputBuffer=null,this._minuteInputBuffer=null,this._hoverClockValue=null},this.handleTimeHourChange=e=>{if(this.disabled)return;let t=Number.isFinite(e)?Math.trunc(e):0;this._draftHour=Math.max(0,Math.min(23,t)),this._draftMinute===null&&(this._draftMinute=0)},this.handleTimeMinuteChange=e=>{if(this.disabled)return;let t=Number.isFinite(e)?Math.trunc(e):0;this._draftMinute=Math.max(0,Math.min(59,t)),this._draftHour===null&&(this._draftHour=0)},this.handleTimeClear=()=>{this.disabled||(this._draftHour=null,this._draftMinute=null,this._hourInputBuffer=null,this._minuteInputBuffer=null)},this.handleClockModeChange=e=>{this.disabled||(this._clockMode=e,this._hourInputBuffer=null,this._minuteInputBuffer=null,this._hoverClockValue=null)},this.handleClockSelect=e=>{this.disabled||(this._hoverClockValue=null,this.applyClockDraftValue(e),this._clockMode===`hour`&&(this._clockMode=`minute`))},this.handleClockPointerDown=e=>{this.disabled||(typeof e.button!=`number`||e.button===0)&&(e.preventDefault?.(),e.currentTarget?.setPointerCapture?.(e.pointerId),this._isDraggingClock=!0,this._hoverClockValue=null,this.updateClockFromPointer(e))},this.handleClockPointerMove=e=>{if(!this.disabled){if(this._isDraggingClock){if(typeof e.buttons==`number`&&!(e.buttons&1)){this._isDraggingClock=!1,this._hoverClockValue=this.resolvePointerClockValue(e);return}this._hoverClockValue=null,this.updateClockFromPointer(e);return}this._hoverClockValue=this.resolvePointerClockValue(e)}},this.handleClockPointerLeave=()=>{this._hoverClockValue=null},this.handleClockPointerUp=e=>{this._isDraggingClock&&!this.disabled&&(this._isDraggingClock=!1,this._hoverClockValue=null,this.updateClockFromPointer(e),this._clockMode===`hour`&&(this._clockMode=`minute`))},this.handleClockPointerCancel=()=>{this._isDraggingClock=!1,this._hoverClockValue=null},this.handleDigitalHourInput=e=>{if(this.disabled)return;let t=Fs(e,23,3);if(t.value===null){this._hourInputBuffer=``,this._draftHour=null;return}this._hourInputBuffer=t.buffer,this.handleTimeHourChange(t.value),t.shouldAdvance&&(this._clockMode=`minute`,(this.shadowRoot?.querySelector(`#input-time-minute`))?.focus())},this.handleDigitalMinuteInput=e=>{if(this.disabled)return;let t=Fs(e,59,6);if(t.value===null){this._minuteInputBuffer=``,this._draftMinute=null;return}this._minuteInputBuffer=t.buffer,this.handleTimeMinuteChange(t.value)},this.handleDigitalHourKeyDown=e=>{this.handleDigitalSegmentKeyDown(`hour`,e)},this.handleDigitalMinuteKeyDown=e=>{this.handleDigitalSegmentKeyDown(`minute`,e)},this.handleTimeConfirm=()=>{if(this.disabled)return;if(this._draftHour===null||this._draftMinute===null){this.handleClear();return}let e=Ts(this._draftDate||ao(new Date,`yyyy-MM-dd`),this._draftHour,this._draftMinute),t=ws(e);if(!t)return;let n=new Date(t.year,t.month-1,t.day,t.hour,t.minute);n.setFullYear(t.year),this.commitValue(e,n)},typeof this.attachInternals==`function`)try{this._internals=this.attachInternals()}catch{this._internals=null}}connectedCallback(){super.connectedCallback(),ds(this,ls(this)),this.disconnectThemeObserver=us(()=>{ds(this,ls(this))})}disconnectedCallback(){super.disconnectedCallback(),this.disconnectThemeObserver?.(),this.disconnectThemeObserver=void 0}get value(){return this._value}set value(e){let t=this._value;this._value=e,this.syncStateFromValue(e),this.requestUpdate(`value`,t)}getDefaultDraftTime(){if(this.defaultNow){let e=new Date;return{hour:e.getHours(),minute:e.getMinutes()}}return{hour:0,minute:0}}syncStateFromValue(e){let t=ws(e);if(this._hourInputBuffer=null,this._minuteInputBuffer=null,!t){this._draftDate=``;let e=this.getDefaultDraftTime();this._draftHour=e.hour,this._draftMinute=e.minute;return}this._currentYear=t.year,this._currentMonth=t.month,this._yearRangeStart=gs(t.year),this._draftDate=t.dateStr,this._draftHour=t.hour,this._draftMinute=t.minute}resetViewToDays(){this._viewMode=`days`,this._clockMode=`hour`,this._hourInputBuffer=null,this._minuteInputBuffer=null,this._hoverClockValue=null,this._isDraggingClock=!1,this._yearJumpInput=``,this._yearJumpError=``}resetToCurrentYearMonth(){let e=new Date;this._currentYear=e.getFullYear(),this._currentMonth=e.getMonth()+1,this._yearRangeStart=gs(this._currentYear)}emitDatePickerChange(e,t){lo(this,`datepicker-change`,{detail:{value:e,date:t},bubbles:!0,composed:!0,cancelable:!0})}commitValue(e,t){this.value=e,this.resetViewToDays(),this._internals?.setFormValue&&this._internals.setFormValue(e),this._calendarPopover&&(this._calendarPopover.open=!1),this.emitDatePickerChange(e,t)}applyClockDraftValue(e){if(this._clockMode===`hour`){this.handleTimeHourChange(e),this._hourInputBuffer=null;return}this.handleTimeMinuteChange(e),this._minuteInputBuffer=null}resolvePointerClockValue(e){let t=e.currentTarget;if(!t)return null;let n=t.getBoundingClientRect(),r=Math.min(n.width,n.height);return r<=0?null:Ps(this._clockMode,e.clientX-n.left,e.clientY-n.top,r)}updateClockFromPointer(e){let t=this.resolvePointerClockValue(e);t!==null&&this.applyClockDraftValue(t)}handleDigitalSegmentKeyDown(e,t){if(this.disabled)return;if(t.key===`Enter`){t.preventDefault(),this.handleTimeConfirm();return}if(t.key!==`ArrowUp`&&t.key!==`ArrowDown`)return;t.preventDefault();let n=t.key===`ArrowUp`?1:-1,r=e===`hour`?24:60,i=((e===`hour`?this._draftHour??0:this._draftMinute??0)+n+r)%r;if(e===`hour`){this._hourInputBuffer=null,this.handleTimeHourChange(i);return}this._minuteInputBuffer=null,this.handleTimeMinuteChange(i)}getCalendarCells(){let e=this._currentYear,t=this._currentMonth,n=new Date(e,t-1,1).getDay(),r=new Date(e,t-1,0).getDate(),i=new Date(e,t,0).getDate(),a=ao(new Date,`yyyy-MM-dd`),o=this.enableTime?this._draftDate:this.value,s=[],c=t===1?e-1:e,l=t===1?12:t-1;for(let e=n-1;e>=0;e--){let t=r-e;s.push(oc(c,l,t,!0,o,a))}for(let n=1;n<=i;n++)s.push(oc(e,t,n,!1,o,a));let u=t===12?e+1:e,d=t===12?1:t+1,f=42-s.length;for(let e=1;e<=f;e++)s.push(oc(u,d,e,!0,o,a));return s}getDisplayValue(){return Es(this.value,this.enableTime)}getYearMonthTitle(){let e=new Date(this._currentYear,this._currentMonth-1,1);return{western:`${this._currentYear}年${this._currentMonth}月`,japanese:so(e)}}renderInput(){let e=O`
      <wa-icon
        slot="start"
        part="icon"
        class="datepicker-input__icon"
        library="my-icons"
        name="${this.icon}"
      ></wa-icon>
    `;return this.label?O`
        <wa-input
          id="input-date"
          exportparts="form-control-label, label, input"
          label=${this.label}
          ?required=${this.required}
          size=${is(this.size)}
          .value=${this.getDisplayValue()}
          placeholder=${this.placeholder}
          ?disabled=${this.disabled}
          readonly
        >
          ${e}
        </wa-input>
      `:O`
      <wa-input
        id="input-date"
        exportparts="form-control-label, label, input"
        ?required=${this.required}
        size=${is(this.size)}
        .value=${this.getDisplayValue()}
        placeholder=${this.placeholder}
        ?disabled=${this.disabled}
        readonly
      >
        ${e}
      </wa-input>
    `}renderCalendarActions(){return O`
      <div class="datepicker-calendar__actions">
        ${Hs(this._viewMode,{onPrevYear:this.handlePrevYear,onNextYear:this.handleNextYear,onPrevMonth:this.handlePrevMonth,onNextMonth:this.handleNextMonth,onPrevYearRange:this.handlePrevYearRange,onNextYearRange:this.handleNextYearRange,onToday:this.handleToday}).map(e=>Ls(e))}
      </div>
    `}renderCalendarHeader(){return this._viewMode===`time`?Zs(this._draftDate,this.handleBackToDays):O`
      <div class="datepicker-calendar__header">
        ${zs(Rs(this._viewMode,this._currentYear,this._yearRangeStart,this.getYearMonthTitle()),this.handleTitleClick)}
        ${this.renderCalendarActions()}
      </div>
    `}renderCalendarWeekdays(){return Us()}renderCalendarGrid(e){return Gs(e,{enableTime:this.enableTime,required:this.required,clearable:this.clearable},e=>this.handleDateClick(e))}renderDigitalTimeDisplay(){let e=e=>$s({unit:e,displayText:Qs(e,this._draftHour,this._draftMinute,this._hourInputBuffer,this._minuteInputBuffer),isActive:this._clockMode===e,isDraggingActive:this._clockMode===e&&this._isDraggingClock,disabled:this.disabled,onFocusSelect:(e,t)=>{this.handleClockModeChange(e),t.select()},onInput:t=>e===`hour`?this.handleDigitalHourInput(t):this.handleDigitalMinuteInput(t),onBlur:()=>{e===`hour`?this._hourInputBuffer=null:this._minuteInputBuffer=null},onKeyDown:e===`hour`?this.handleDigitalHourKeyDown:this.handleDigitalMinuteKeyDown});return O`
      <div class="datepicker-calendar__time-display">
        ${e(`hour`)}
        <span class="datepicker-calendar__time-colon" aria-hidden="true"
          >:</span
        >
        ${e(`minute`)}
      </div>
    `}renderClockHandElements(e,t){return ec(this._clockMode,e,t,this._isDraggingClock)}renderTimeView(){let e=this.clearable&&!this.required,t=this._draftHour===null||this._draftMinute===null;return O`
      <div class="datepicker-calendar__time">
        ${this.renderDigitalTimeDisplay()}
        ${ic({clockMode:this._clockMode,draftHour:this._draftHour,draftMinute:this._draftMinute,hoverClockValue:this._hoverClockValue,isDraggingClock:this._isDraggingClock,onPointerDown:this.handleClockPointerDown,onPointerMove:this.handleClockPointerMove,onPointerLeave:this.handleClockPointerLeave,onPointerUp:this.handleClockPointerUp,onPointerCancel:this.handleClockPointerCancel,onClockSelect:e=>this.handleClockSelect(e)})}
        ${ac({canClear:e,confirmDisabled:this.disabled||!e&&t,disabled:this.disabled,onClear:this.handleClear,onConfirm:this.handleTimeConfirm})}
      </div>
    `}renderCalendarBody(){if(this._viewMode===`months`)return Ks(this._currentYear,this._currentMonth,e=>this.handleMonthSelect(e));if(this._viewMode===`years`)return Xs({yearRangeStart:this._yearRangeStart,currentYear:this._currentYear,yearJumpInput:this._yearJumpInput,yearJumpError:this._yearJumpError,onEraJump:e=>this.handleEraJump(e),onYearJumpInput:e=>this.handleYearJumpInput(e),onYearJumpSubmit:this.handleYearJumpSubmit,onYearSelect:e=>this.handleYearSelect(e)});if(this._viewMode===`time`)return this.renderTimeView();let e=this.getCalendarCells();return O`
      ${this.renderCalendarWeekdays()} ${this.renderCalendarGrid(e)}
    `}renderCalendar(){return O`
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
    `}render(){return O`
      <div class="datepicker-input">
        ${this.renderInput()} ${this.renderCalendar()}
      </div>
    `}};Z([N({type:String})],$.prototype,`value`,null),Z([N({type:Boolean,attribute:`enable-time`})],$.prototype,`enableTime`,void 0),Z([N({type:Boolean,attribute:`default-now`})],$.prototype,`defaultNow`,void 0),Z([N({type:String})],$.prototype,`label`,void 0),Z([N({type:Boolean})],$.prototype,`required`,void 0),Z([N({type:Boolean})],$.prototype,`clearable`,void 0),Z([N({type:String})],$.prototype,`size`,void 0),Z([N({type:String})],$.prototype,`placeholder`,void 0),Z([N({type:Boolean})],$.prototype,`disabled`,void 0),Z([N({type:String})],$.prototype,`name`,void 0),Z([N({type:Boolean,reflect:!0})],$.prototype,`borderless`,void 0),Z([N({type:String})],$.prototype,`icon`,void 0),Z([P()],$.prototype,`_currentYear`,void 0),Z([P()],$.prototype,`_currentMonth`,void 0),Z([P()],$.prototype,`_viewMode`,void 0),Z([P()],$.prototype,`_yearRangeStart`,void 0),Z([P()],$.prototype,`_yearJumpInput`,void 0),Z([P()],$.prototype,`_yearJumpError`,void 0),Z([P()],$.prototype,`_draftDate`,void 0),Z([P()],$.prototype,`_draftHour`,void 0),Z([P()],$.prototype,`_draftMinute`,void 0),Z([P()],$.prototype,`_clockMode`,void 0),Z([P()],$.prototype,`_hourInputBuffer`,void 0),Z([P()],$.prototype,`_minuteInputBuffer`,void 0),Z([P()],$.prototype,`_hoverClockValue`,void 0),Z([P()],$.prototype,`_isDraggingClock`,void 0),Z([F(`#calendar-popover`)],$.prototype,`_calendarPopover`,void 0),$=Z([M(`datepicker-input`)],$);var sc=[{code:`M`,kanji:`明治`,shortKanji:`明`,startYear:1868,startMonth:9,startDay:8,endYear:1912,endMonth:7,endDay:29},{code:`T`,kanji:`大正`,shortKanji:`大`,startYear:1912,startMonth:7,startDay:30,endYear:1926,endMonth:12,endDay:24},{code:`S`,kanji:`昭和`,shortKanji:`昭`,startYear:1926,startMonth:12,startDay:25,endYear:1989,endMonth:1,endDay:7},{code:`H`,kanji:`平成`,shortKanji:`平`,startYear:1989,startMonth:1,startDay:8,endYear:2019,endMonth:4,endDay:30},{code:`R`,kanji:`令和`,shortKanji:`令`,startYear:2019,startMonth:5,startDay:1}],cc={1912:`1912年は改元年です（〜7/29: 明治45年 / 7/30〜: 大正元年）`,1926:`1926年は改元年です（〜12/24: 大正15年 / 12/25〜: 昭和元年）`,1989:`1989年は改元年です（〜1/7: 昭和64年 / 1/8〜: 平成元年）`,2019:`2019年は改元年です（〜4/30: 平成31年 / 5/1〜: 令和元年）`},lc={"1912-07":`1912年7月は月途中で改元があります（〜7/29: 明治45年7月 / 7/30〜: 大正元年7月）`,"1926-12":`1926年12月は月途中で改元があります（〜12/24: 大正15年12月 / 12/25〜: 昭和元年12月）`,"1989-01":`1989年1月は月途中で改元があります（〜1/7: 昭和64年1月 / 1/8〜: 平成元年1月）`};function uc(e){return String(e).padStart(2,`0`)}function dc(e,t,n){return e*1e4+t*100+n}function fc(e,t){return e*100+t}function pc(e){return e===1?`元`:String(e)}function mc(e,t,n){if(t<1||t>12||n<1||n>31)return!1;let r=new Date(e,t-1,n);return r.getFullYear()===e&&r.getMonth()===t-1&&r.getDate()===n}function hc(e,t,n){let r=dc(e,t,n);for(let e=sc.length-1;e>=0;e--){let t=sc[e];if(r>=dc(t.startYear,t.startMonth,t.startDay))return t}}function gc(e,t){let n=fc(e,t);for(let e=sc.length-1;e>=0;e--){let t=sc[e];if(n>=fc(t.startYear,t.startMonth))return t}}function _c(e){for(let t=sc.length-1;t>=0;t--)if(e>=sc[t].startYear)return sc[t]}function vc(e,t){let n=t<4?e-1:e,r=hc(n,5,1)??_c(n);if(!r)return`${n}年度`;let i=n-r.startYear+1;return`${n}年度（${r.kanji}${pc(i)}年度）`}function yc(e,t,n,r){let i=pc(t);return n!==void 0&&r!==void 0?{full:`${e.kanji}${i}年${n}月${r}日`,short:`${e.code}${t}.${n}.${r}`}:n===void 0?{full:`${e.kanji}${i}年`,short:`${e.code}${t}`}:{full:`${e.kanji}${i}年${n}月`,short:`${e.code}${t}.${n}`}}function bc(e,t,n,r){return e?yc(e,t-e.startYear+1,n,r).full:null}function xc(e,t,n,r){let i=dc(t,n,r),a=dc(e.startYear,e.startMonth,e.startDay),o=e.endYear!==void 0&&e.endMonth!==void 0&&e.endDay!==void 0?dc(e.endYear,e.endMonth,e.endDay):void 0;if(i<a){let e=bc(hc(t,n,r),t,n,r);return e?`改元前の日付です（正しくは${e}）`:`明治以前の日付です`}if(o!==void 0&&i>o){let e=bc(hc(t,n,r),t,n,r);return e?`改元後の日付です（正しくは${e}）`:`改元後の日付です`}}function Sc(e,t,n){let r=fc(t,n),i=fc(e.startYear,e.startMonth),a=e.endYear!==void 0&&e.endMonth!==void 0?fc(e.endYear,e.endMonth):void 0;return r<i||a!==void 0&&r>a?{warning:`${r<i?`改元前の月です`:`改元後の月です`}（正しくは${bc(gc(t,n),t,n)??`${t}年${n}月`}）`}:{note:lc[`${t}-${uc(n)}`]}}function Cc(e,t){return e.endYear!==void 0&&t>e.endYear?{warning:`改元後の年です（正しくは${bc(_c(t),t)??`${t}年`}）`}:{note:cc[t]}}function wc(e,t,n,r,i,a){let o=yc(e,t,r,i),s=new Date(n,r-1,i);return{precision:`day`,year:n,month:r,day:i,isoDate:`${n}-${uc(r)}-${uc(i)}`,eraCode:e.code,eraKanji:e.kanji,eraYear:t,warekiFull:o.full,warekiShort:o.short,weekdayShort:oo(s,`short`),fiscalYearLabel:vc(n,r),...a===void 0?{}:{warning:a}}}function Tc(e,t,n,r,i){return mc(n,r,i)?{ok:!0,value:wc(e,t,n,r,i,xc(e,n,r,i))}:{ok:!1,error:`存在しない日付です。`}}function Ec(e,t,n,r){if(r<1||r>12)return{ok:!1,error:`月は 1〜12 の範囲で入力してください。`};let i=yc(e,t,r),a=Sc(e,n,r);return{ok:!0,value:{precision:`month`,year:n,month:r,eraCode:e.code,eraKanji:e.kanji,eraYear:t,warekiFull:i.full,warekiShort:i.short,fiscalYearLabel:vc(n,r),warning:a.warning,note:a.note}}}function Dc(e,t,n){let r=yc(e,t),i=Cc(e,n);return{ok:!0,value:{precision:`year`,year:n,eraCode:e.code,eraKanji:e.kanji,eraYear:t,warekiFull:r.full,warekiShort:r.short,warning:i.warning,note:i.note}}}function Oc(e,t,n){if(!mc(e,t,n))return{ok:!1,error:`存在しない日付です。`};let r=hc(e,t,n);return r?{ok:!0,value:wc(r,e-r.startYear+1,e,t,n)}:{ok:!1,error:`明治（1868年9月8日）以降の日付を指定してください。`}}function kc(e,t){if(t<1||t>12)return{ok:!1,error:`月は 1〜12 の範囲で入力してください。`};let n=gc(e,t);return n?Ec(n,e-n.startYear+1,e,t):{ok:!1,error:`明治（1868年9月）以降の年月を指定してください。`}}function Ac(e){let t=_c(e);return t?Dc(t,e-t.startYear+1,e):{ok:!1,error:`明治（1868年）以降の年を指定してください。`}}function jc(e){return e.trim().replace(/[Ａ-Ｚａ-ｚ０-９．／－]/g,e=>String.fromCharCode(e.charCodeAt(0)-65248)).replace(/\u3000/g,` `).replace(/\s*[(\uff08]\s*[日月火水木金土](?:曜|曜日)?\s*[)\uff09]\s*$/,``).trim()}function Mc(e){let t=e.match(/^(明治|大正|昭和|平成|令和|明|大|昭|平|令|[MTSHRmtshr])(.*)$/);if(!t)return;let n=t[1].toUpperCase(),r=sc.find(e=>e.kanji===n||e.shortKanji===n||e.code===n);if(r)return{era:r,remainder:t[2].trim()}}function Nc(e){if(e===`元`)return 1;let t=Number(e);return Number.isInteger(t)&&t>=1?t:void 0}function Pc(e){if(e.length===6)return{eraYear:Number(e.slice(0,2)),month:Number(e.slice(2,4)),day:Number(e.slice(4,6))};if(e.length===5)return{eraYear:Number(e.slice(0,1)),month:Number(e.slice(1,3)),day:Number(e.slice(3,5))};if(e.length===4){let t=Number(e.slice(0,2)),n=Number(e.slice(2,4));if(t>=1&&t<=64&&n>=1&&n<=12)return{eraYear:t,month:n}}}function Fc(e){if(!e)return;let t=Nc(e[1]);if(t)return{eraYear:t,month:e[2]?Number(e[2]):void 0,day:e[3]?Number(e[3]):void 0}}function Ic(e){let t=e.replace(/^\.\s*/,``);if(!t)return;let n=t.match(/^(元|\d{1,2})\s*年(?:\s*(\d{1,2})\s*月(?:\s*(\d{1,2})\s*日?)?)?$/);if(n)return Fc(n);if(/^\d{4,6}$/.test(t)){let e=Pc(t);return e&&e.eraYear>=1?e:void 0}return Fc(t.match(/^(元|\d{1,2})(?:[\s./-]+(\d{1,2})(?:[\s./-]+(\d{1,2}))?)?$/))}function Lc(e){let t=jc(e);if(!t)return{ok:!1,error:`和暦を入力してください。`};let n=Mc(t);if(!n)return{ok:!1,error:`元号（明治〜令和 / M,T,S,H,R）から入力してください。`};let r=Ic(n.remainder);if(!r)return{ok:!1,error:`日付の形式を解釈できません（例: 令和8年11月27日 / R8.11.27 / R081127）。`};let{era:i}=n,a=i.startYear+r.eraYear-1;return r.month!==void 0&&r.day!==void 0?Tc(i,r.eraYear,a,r.month,r.day):r.month===void 0?Dc(i,r.eraYear,a):Ec(i,r.eraYear,a,r.month)}function Rc(e){let t=e.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);return t?Oc(Number(t[1]),Number(t[2]),Number(t[3])):{ok:!1,error:`西暦日付を yyyy-MM-dd 形式で指定してください。`}}function zc(e){let t=e.match(/^(\d{4})(\d{2})(\d{2})$/);if(t)return{year:Number(t[1]),month:Number(t[2]),day:Number(t[3])};let n=e.match(/^(\d{4})(\d{2})$/);if(n)return{year:Number(n[1]),month:Number(n[2])};let r=e.match(/^(\d{4})$/);if(r)return{year:Number(r[1])};let i=e.match(/^(\d{4})\s*年(?:\s*(\d{1,2})\s*月(?:\s*(\d{1,2})\s*日?)?)?$/);if(i)return{year:Number(i[1]),month:i[2]?Number(i[2]):void 0,day:i[3]?Number(i[3]):void 0};let a=e.match(/^(\d{4})[\s./-]+(\d{1,2})(?:[\s./-]+(\d{1,2}))?$/);if(a)return{year:Number(a[1]),month:Number(a[2]),day:a[3]?Number(a[3]):void 0}}function Bc(e){let t=jc(e);if(!t)return{ok:!1,error:`西暦日付を入力してください。`};let n=zc(t);return n?n.month!==void 0&&n.day!==void 0?Oc(n.year,n.month,n.day):n.month===void 0?Ac(n.year):kc(n.year,n.month):{ok:!1,error:`西暦日付の形式を解釈できません（例: 2026/11/29・2026年11月・2026）。`}}function Vc(e){let t=e.trim(),n=jc(t);if(!n)return{ok:!1,error:`日付を入力してください。`};let r=Mc(n)===void 0?Bc(n):Lc(n);return r.ok?r:{ok:!1,error:`「${t}」は日付として解釈できませんでした（${r.error}）`}}function Hc(e){if(e.precision===`year`||e.month===void 0)return[{label:`西暦`,value:`${e.year}年`},{label:`和暦（日本語）`,value:e.warekiFull},{label:`和暦（略記）`,value:e.warekiShort}];let t=uc(e.month),n=e.precision===`day`&&e.day!==void 0,r=n?uc(e.day):``,i=n&&e.weekdayShort?`(${e.weekdayShort})`:``,a=[{label:`西暦（スラッシュ）`,value:n?`${e.year}/${t}/${r}`:`${e.year}/${t}`},{label:`西暦（ハイフン）`,value:n?`${e.year}-${t}-${r}`:`${e.year}-${t}`},{label:`西暦（日本語）`,value:n?`${e.year}年${e.month}月${e.day}日${i}`:`${e.year}年${e.month}月`},{label:`和暦（日本語）`,value:`${e.warekiFull}${i}`},{label:`和暦（略記）`,value:e.warekiShort}];return e.fiscalYearLabel&&a.push({label:`年度`,value:e.fiscalYearLabel}),a}function Uc(e,t,n,r){return!e.has(`externalRequest`)||!t||t.requestId===n?n:(r(t.inputText),t.requestId)}function Wc(e,t,n){e.dispatchEvent(new CustomEvent(t,{detail:n,bubbles:!0,composed:!0}))}var Gc=`:host{display:block}.wareki-tool{gap:var(--wa-space-m);flex-direction:column;display:flex}.wareki-tool__direction{align-items:center;gap:var(--wa-space-xs);display:flex}.wareki-tool__direction-line{height:var(--wa-border-width-s);background-color:var(--wa-color-surface-border);flex:1}.wareki-tool__direction-badge{border-radius:var(--wa-border-radius-pill);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);background-color:var(--wa-color-surface-lowered);width:2.125rem;height:2.125rem;color:var(--wa-color-brand-on-quiet);font-size:var(--wa-font-size-m);justify-content:center;align-items:center;display:inline-flex}.wareki-tool__inputs{gap:var(--wa-space-s);padding:var(--wa-space-m);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);flex-direction:column;display:flex}.wareki-tool__field{gap:var(--wa-space-2xs);flex-direction:column;display:flex}.wareki-tool__label{font-size:var(--wa-font-size-xs);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-quiet);margin:0}.wareki-tool__results{gap:var(--wa-space-xs);flex-direction:column;display:flex}.wareki-tool__results-header{justify-content:space-between;align-items:center;gap:var(--wa-space-xs);display:flex}.wareki-tool__section-heading{font-size:var(--wa-font-size-xs);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-quiet);margin:0}.wareki-tool__copy-list{gap:var(--wa-space-2xs);flex-direction:column;display:flex}.wareki-tool__copy-row{padding:var(--wa-space-xs) var(--wa-space-s);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);align-items:center;gap:var(--wa-space-xs);width:100%;color:var(--wa-color-text-normal);font:inherit;text-align:left;cursor:pointer;grid-template-columns:7.5rem minmax(0,1fr) auto;display:grid}.wareki-tool__copy-row:hover{background-color:var(--wa-color-surface-lowered);border-color:var(--wa-color-brand-border-normal)}.wareki-tool__copy-row:focus-visible{outline:var(--wa-focus-ring)}.wareki-tool__copy-label{font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet);white-space:nowrap}.wareki-tool__copy-value{font-size:var(--wa-font-size-s);font-weight:var(--wa-font-weight-semibold);font-variant-numeric:tabular-nums;text-align:left;text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.wareki-tool__copy-icon{font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet);flex-shrink:0}.wareki-tool__hint{padding:var(--wa-space-s);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-lowered);font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet);margin:0;line-height:1.5}`,Kc=class extends j{constructor(...e){super(...e),this.externalRequest=null,this.seirekiValue=``,this.warekiInput=``,this.result=null,this.errorMessage=``,this.lastHandledRequestId=-1}static{this.styles=[y(Gc)]}willUpdate(e){super.willUpdate(e),this.lastHandledRequestId=Uc(e,this.externalRequest,this.lastHandledRequestId,e=>this.applyExternalInput(e))}applyExternalInput(e){let t=Vc(e);if(!t.ok){this.seirekiValue=``,this.warekiInput=``,this.result=null,this.errorMessage=t.error;return}this.result=t.value,this.seirekiValue=t.value.isoDate??``,this.warekiInput=t.value.warekiFull,this.errorMessage=``}emitCopy(e,t){Wc(this,`huboffice-copy-request`,{label:e,value:t})}handleSeirekiChange(e){let t=e.detail?.value??``;if(this.seirekiValue=t,!t){this.warekiInput=``,this.result=null,this.errorMessage=``;return}let n=Rc(t);if(!n.ok){this.result=null,this.errorMessage=n.error;return}this.result=n.value,this.warekiInput=n.value.warekiFull,this.errorMessage=``}handleWarekiInput(e){if(this.warekiInput=e,!e.trim()){this.seirekiValue=``,this.result=null,this.errorMessage=``;return}let t=Lc(e);if(!t.ok){this.result=null,this.seirekiValue=``,this.errorMessage=t.error;return}this.result=t.value,this.seirekiValue=t.value.isoDate??``,this.errorMessage=``}renderNotices(){if(this.errorMessage)return O`
        <wa-callout variant="danger" size="s">
          <wa-icon slot="icon" name="circle-exclamation-solid-full"></wa-icon>
          ${this.errorMessage}
        </wa-callout>
      `;let e=this.result?.warning,t=this.result?.note;return!e&&!t?A:O`
      ${e?O`
              <wa-callout variant="warning" size="s">
                <wa-icon
                  slot="icon"
                  name="triangle-exclamation-solid-full"
                ></wa-icon>
                ${e}
              </wa-callout>
            `:A}
      ${t?O`
              <wa-callout variant="neutral" size="s">
                <wa-icon slot="icon" name="circle-info-solid-full"></wa-icon>
                ${t}
              </wa-callout>
            `:A}
    `}renderCopyRow(e){return O`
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
    `}renderResultSection(){return this.result?O`
      <section class="wareki-tool__results" aria-label="変換結果">
        <div class="wareki-tool__results-header">
          <h2 class="wareki-tool__section-heading">
            変換結果（クリックでコピー）
          </h2>
        </div>
        <div class="wareki-tool__copy-list">
          ${Hc(this.result).map(e=>this.renderCopyRow(e))}
        </div>
      </section>
    `:O`
        <p class="wareki-tool__hint">
          西暦カレンダー選択、または和暦入力（例: 令和8年11月27日 / R8.11.27 /
          R081127 / 令8年4月 / S55）で即座に変換します。
        </p>
      `}render(){return O`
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

        ${this.renderNotices()} ${this.renderResultSection()}
      </div>
    `}};Z([N({attribute:!1})],Kc.prototype,`externalRequest`,void 0),Z([P()],Kc.prototype,`seirekiValue`,void 0),Z([P()],Kc.prototype,`warekiInput`,void 0),Z([P()],Kc.prototype,`result`,void 0),Z([P()],Kc.prototype,`errorMessage`,void 0),Kc=Z([M(`wareki-converter-tool`)],Kc);var qc=2331,Jc=[{id:`s`,label:`S`,size:128,description:`Web・メール向け`},{id:`m`,label:`M`,size:256,description:`資料貼り付け標準`},{id:`l`,label:`L`,size:512,description:`印刷・配布物向け`}];function Yc(e){if(e.trim().length===0)return{status:`empty`,byteLength:0};let t=new TextEncoder().encode(e).length;return t>2331?{status:`too-long`,byteLength:t,errorMessage:`文字数が上限（${qc} バイト）を超えています（現在 ${t} バイト）。`}:{status:`valid`,byteLength:t}}function Xc(e){return`qr-${e}x${e}.png`}function Zc(e){return Math.max(8,Math.round(e*.08))}function Qc(e,t,n){let r=Zc(n),i=n-r*2;e.fillStyle=`#ffffff`,e.fillRect(0,0,n,n),e.imageSmoothingEnabled=!1,e.drawImage(t,r,r,i,i)}async function $c(e,t){let n=document.createElement(`canvas`);n.width=t,n.height=t;let r=n.getContext(`2d`);if(!r)throw Error(`Canvas 2D コンテキストを取得できませんでした。`);return Qc(r,e,t),new Promise((e,t)=>{n.toBlob(n=>{n?e(n):t(Error(`PNG 画像の生成に失敗しました。`))},`image/png`)})}var el=`:host{display:block}.qr-tool{gap:var(--wa-space-m);flex-direction:column;display:flex}.qr-tool__input-card{gap:var(--wa-space-xs);padding:var(--wa-space-m);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);flex-direction:column;display:flex}.qr-tool__input-header{justify-content:space-between;align-items:center;gap:var(--wa-space-xs);display:flex}.qr-tool__label{font-size:var(--wa-font-size-xs);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-quiet);margin:0}.qr-tool__input-meta{align-items:center;gap:var(--wa-space-2xs);display:inline-flex}.qr-tool__byte-count{font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet);font-variant-numeric:tabular-nums}.qr-tool__preview-card{padding:var(--wa-space-m);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-lowered);justify-content:center;display:flex}.qr-tool__qr-frame{padding:var(--wa-space-s);border-radius:var(--wa-border-radius-s);background-color:var(--huboffice-qr-bg);color:var(--huboffice-qr-fg);box-shadow:var(--wa-shadow-s);display:inline-flex}.qr-tool__qr-code{color:var(--huboffice-qr-fg);background-color:var(--huboffice-qr-bg);--corner-color:var(--huboffice-qr-fg)}.qr-tool__export-section{gap:var(--wa-space-xs);flex-direction:column;display:flex}.qr-tool__section-heading{font-size:var(--wa-font-size-xs);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-quiet);margin:0}.qr-tool__size-list{gap:var(--wa-space-xs);flex-direction:column;display:flex}.qr-tool__size-row{padding:var(--wa-space-xs) var(--wa-space-s);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);justify-content:space-between;align-items:center;gap:var(--wa-space-xs);display:flex}.qr-tool__size-meta{gap:var(--wa-space-3xs);flex-direction:column;min-width:0;display:flex}.qr-tool__size-badge{font-size:var(--wa-font-size-s);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-normal)}.qr-tool__size-px{font-size:var(--wa-font-size-xs);color:var(--wa-color-text-normal);font-variant-numeric:tabular-nums}.qr-tool__size-desc{font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet)}.qr-tool__size-actions{align-items:center;gap:var(--wa-space-2xs);flex-shrink:0;display:inline-flex}.qr-tool__hint{padding:var(--wa-space-s);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-lowered);font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet);margin:0;line-height:1.5}`,tl=192,nl=class extends j{constructor(...e){super(...e),this.externalRequest=null,this.inputText=``,this.lastHandledRequestId=-1}static{this.styles=[y(el)]}willUpdate(e){super.willUpdate(e),this.lastHandledRequestId=Uc(e,this.externalRequest,this.lastHandledRequestId,e=>this.applyExternalInput(e))}applyExternalInput(t){this.inputText=e(t)}emitToast(e){Wc(this,`huboffice-toast`,{message:e})}getSourceCanvas(){return this.qrElement?.shadowRoot?.querySelector(`canvas`)??null}async handleDownload(e){let t=this.getSourceCanvas();if(!t){this.emitToast(`QRコードの生成を待ってから再度お試しください。`);return}try{let n=await $c(t,e.size);io(Xc(e.size),n),this.emitToast(`${e.label}（${e.size}px）を保存しました。`)}catch{this.emitToast(`QRコード画像の保存に失敗しました。`)}}async handleCopyImage(e){let t=this.getSourceCanvas();if(!t){this.emitToast(`QRコードの生成を待ってから再度お試しください。`);return}if(typeof ClipboardItem>`u`||typeof navigator.clipboard?.write!=`function`){this.emitToast(`この環境では画像のクリップボードコピーに対応していません。`);return}try{let n=await $c(t,e.size);await navigator.clipboard.write([new ClipboardItem({"image/png":n})]),this.emitToast(`${e.label}（${e.size}px）の画像をコピーしました。`)}catch{this.emitToast(`画像のクリップボードコピーに失敗しました。`)}}renderSizeRow(e){return O`
      <div class="qr-tool__size-row">
        <div class="qr-tool__size-meta">
          <span class="qr-tool__size-badge">${e.label}</span>
          <span class="qr-tool__size-px"
            >${e.size} × ${e.size} px</span
          >
          <span class="qr-tool__size-desc">${e.description}</span>
        </div>
        <div class="qr-tool__size-actions">
          <wa-button
            size="xs"
            variant="neutral"
            appearance="outlined"
            title="${e.label}（${e.size}px）を画像コピー"
            @click=${()=>void this.handleCopyImage(e)}
          >
            <wa-icon slot="start" name="copy-solid-full"></wa-icon>
            コピー
          </wa-button>
          <wa-button
            size="xs"
            variant="brand"
            appearance="outlined"
            title="${e.label}（${e.size}px）をPNG保存"
            @click=${()=>void this.handleDownload(e)}
          >
            <wa-icon slot="start" name="download-solid-full"></wa-icon>
            PNG
          </wa-button>
        </div>
      </div>
    `}renderPreviewAndExports(){let e=Yc(this.inputText);return e.status===`empty`?O`
        <p class="qr-tool__hint">
          URL やテキストを入力すると、自動で QR
          コードを生成します（エラー訂正レベル M / 白背景・余白付き PNG 出力）。
        </p>
      `:e.status===`too-long`?O`
        <wa-callout variant="danger" size="s">
          <wa-icon slot="icon" name="circle-exclamation-solid-full"></wa-icon>
          ${e.errorMessage}
        </wa-callout>
      `:O`
      <section class="qr-tool__preview-card" aria-label="QRコードプレビュー">
        <div class="qr-tool__qr-frame">
          <wa-qr-code
            id="qr-preview-code"
            class="qr-tool__qr-code"
            value=${this.inputText}
            size=${tl}
            error-correction=${`M`}
            fill="black"
            background="white"
            label="生成されたQRコード"
          ></wa-qr-code>
        </div>
      </section>

      <section class="qr-tool__export-section" aria-label="サイズ別出力">
        <h2 class="qr-tool__section-heading">サイズ別に保存・コピー</h2>
        <div class="qr-tool__size-list">
          ${Jc.map(e=>this.renderSizeRow(e))}
        </div>
      </section>
    `}render(){return O`
      <div class="qr-tool">
        <section class="qr-tool__input-card">
          <div class="qr-tool__input-header">
            <label class="qr-tool__label" for="qr-text-input"
              >変換するテキスト / URL</label
            >
            <div class="qr-tool__input-meta">
              <span class="qr-tool__byte-count"
                >${Yc(this.inputText).byteLength} / ${qc} B</span
              >
              ${this.inputText?O`
                      <wa-button
                        size="xs"
                        variant="neutral"
                        appearance="plain"
                        aria-label="入力をクリア"
                        @click=${()=>{this.inputText=``}}
                      >
                        <wa-icon name="xmark-solid-full"></wa-icon>
                      </wa-button>
                    `:A}
            </div>
          </div>

          <wa-textarea
            id="qr-text-input"
            size="s"
            rows="3"
            resize="vertical"
            placeholder="URL や文字列を入力・貼り付け..."
            .value=${this.inputText}
            @input=${e=>{let t=e.target;this.inputText=t.value}}
          ></wa-textarea>
        </section>

        ${this.renderPreviewAndExports()}
      </div>
    `}};Z([N({attribute:!1})],nl.prototype,`externalRequest`,void 0),Z([P()],nl.prototype,`inputText`,void 0),Z([F(`#qr-preview-code`)],nl.prototype,`qrElement`,void 0),nl=Z([M(`qr-generator-tool`)],nl);var rl=/<br\s*\/?>/gi,il=/^:?-{1,}:?$/,al=3;function ol(e){return e>=4352&&(e<=4447||e===9001||e===9002||e>=11904&&e<=12871&&e!==12351||e>=12880&&e<=19903||e>=19968&&e<=42182||e>=43360&&e<=43388||e>=44032&&e<=55203||e>=63744&&e<=64255||e>=65040&&e<=65049||e>=65072&&e<=65131||e>=65281&&e<=65376||e>=65504&&e<=65510||e>=127744&&e<=129791||e>=131072&&e<=262141)}function sl(e){let t=0;for(let n of e){let e=n.codePointAt(0);e!==void 0&&(t+=ol(e)?2:1)}return t}function cl(e){return e.trim().replace(/\\\|/g,`|`).replace(rl,`
`)}function ll(e){return e.replace(/\r\n|\r|\n/g,`<br>`).replace(/\|/g,`\\|`)}function ul(e){let t=e.trim();t.startsWith(`|`)&&(t=t.slice(1)),t.endsWith(`|`)&&!t.endsWith(`\\|`)&&(t=t.slice(0,-1));let n=[],r=``;for(let e=0;e<t.length;e++){let i=t[e];if(i===`\\`&&t[e+1]===`|`){r+=`\\|`,e++;continue}if(i===`|`){n.push(r),r=``;continue}r+=i}return n.push(r),n}function dl(e){let t=e.trim();if(!il.test(t))return null;let n=t.startsWith(`:`),r=t.endsWith(`:`);return n&&r?`center`:r?`right`:`left`}function fl(e){if(!e.includes(`|`)&&!e.includes(`-`))return null;let t=ul(e);if(t.length===0)return null;let n=[];for(let e of t){let t=dl(e);if(!t)return null;n.push(t)}return n}function pl(e,t){let n=e.slice(0,t);for(;n.length<t;)n.push(``);return n}function ml(e,t){let n=e.slice(0,t);for(;n.length<t;)n.push(`left`);return n}function hl(e,t){let n=t+1;if((e.length+1)%n!==0)return!1;for(let r=t;r<e.length;r+=n)if(e[r].trim().length>0)return!1;return!0}function gl(e){let t=Math.floor((e.length-1)/2);for(let n=1;n<=t;n++)if(hl(e,n)&&e.slice(n+1,n*2+1).every(e=>dl(e)!==null))return n;return null}function _l(e){let t=e.trim();if(!t||/[\r\n]/.test(t)||!t.startsWith(`|`)||!t.endsWith(`|`)||t.endsWith(`\\|`))return e;let n=ul(t);if(n.length<3)return e;let r=gl(n);if(r===null)return e;let i=r+1,a=[];for(let e=0;e<n.length;e+=i){let t=n.slice(e,e+r);a.push(`|${t.join(`|`)}|`)}return a.join(`
`)}function vl(e){let t=_l(e).replace(/\r\n?/g,`
`).split(`
`).map(e=>e.trim()).filter(e=>e.length>0);if(t.length<2)return{ok:!1,error:`Markdown テーブルの形式として解釈できません（ヘッダー行と区切り行が必要です）。`};let n=fl(t[1]);if(!n||!t[0].includes(`|`))return{ok:!1,error:`有効な Markdown テーブルの区切り行（| --- | ...）が見つかりません。`};let r=ul(t[0]).map(cl),i=t.slice(2).map(e=>ul(e).map(cl)),a=Math.max(r.length,n.length,...i.map(e=>e.length));return{ok:!0,value:{headers:pl(r,a),alignments:ml(n,a),rows:i.map(e=>pl(e,a))}}}function yl(e,t,n){if(!n)return e===`center`?`:---:`:e===`right`?`---:`:`---`;let r=Math.max(al,t);return e===`center`?`:${`-`.repeat(r-2)}:`:e===`right`?`${`-`.repeat(r-1)}:`:`-`.repeat(r)}function bl(e,t){let n=Math.max(0,t-sl(e));return`${e}${` `.repeat(n)}`}function xl(e,t){return e.map((e,n)=>{let r=Math.max(al,sl(e));for(let e of t)r=Math.max(r,sl(e[n]??``));return r})}function Sl(e,t={}){let n=t.padColumns??!0,r=e.headers.map(ll),i=e.rows.map(e=>e.map(ll)),a=xl(r,i),o=e=>`| ${e.map((e,t)=>n?bl(e,a[t]):e).join(` | `)} |`,s=`| ${e.alignments.map((e,t)=>yl(e,a[t],n)).join(` | `)} |`;return[o(r),s,...i.map(o)].join(`
`)}function Cl(e){let t=e.replace(/\r\n?/g,`
`);return/[\t\n"]/.test(t)?`"${t.replace(/"/g,`""`)}"`:t}function wl(e){return[e.headers,...e.rows].map(e=>e.map(Cl).join(`	`)).join(`
`)}function Tl(e,t,n){let r=t[n];return r===`"`?t[n+1]===`"`?(e.currentCell+=`"`,n+1):(e.inQuotes=!1,n):(e.currentCell+=r,n)}function El(e,t){if(t===`"`&&e.currentCell.length===0){e.inQuotes=!0;return}if(t===`	`){e.currentRow.push(e.currentCell),e.currentCell=``;return}if(t===`
`){e.currentRow.push(e.currentCell),e.rows.push(e.currentRow),e.currentRow=[],e.currentCell=``;return}e.currentCell+=t}function Dl(e){let t=e.replace(/\r\n?/g,`
`).replace(/\n+$/,``),n={rows:[],currentRow:[],currentCell:``,inQuotes:!1};for(let e=0;e<t.length;e++)n.inQuotes?e=Tl(n,t,e):El(n,t[e]);return n.inQuotes?{ok:!1,error:`TSV 内のダブルクォート（"）が閉じられていません。`}:(n.currentRow.push(n.currentCell),n.rows.push(n.currentRow),{ok:!0,value:n.rows})}function Ol(e,t={}){if(!e.trim())return{ok:!1,error:`変換する Excel（TSV）データを入力してください。`};let n=Dl(e);if(!n.ok)return n;let r=n.value,i=Math.max(1,...r.map(e=>e.length)),a=r.map(e=>pl(e,i)),o=Array.from({length:i}).fill(`left`);if(!(t.firstRowAsHeader??!0))return{ok:!0,value:{headers:Array.from({length:i}).fill(``),alignments:o,rows:a}};let[s,...c]=a;return{ok:!0,value:{headers:s,alignments:o,rows:c}}}function kl(e){let t=vl(e);return t.ok?{ok:!0,value:{table:t.value,tsv:wl(t.value)}}:t}function Al(e,t={}){let n=Ol(e,t);return n.ok?{ok:!0,value:{table:n.value,markdown:Sl(n.value,t)}}:n}var jl=`:host{display:block}.table-tool{gap:var(--wa-space-m);flex-direction:column;display:flex}.table-tool__direction{align-items:center;gap:var(--wa-space-xs);display:flex}.table-tool__direction-line{height:var(--wa-border-width-s);background-color:var(--wa-color-surface-border);flex:1}.table-tool__direction-badge{border-radius:var(--wa-border-radius-pill);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);background-color:var(--wa-color-surface-lowered);width:2.125rem;height:2.125rem;color:var(--wa-color-brand-on-quiet);font-size:var(--wa-font-size-m);justify-content:center;align-items:center;display:inline-flex}.table-tool__inputs{gap:var(--wa-space-s);padding:var(--wa-space-m);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);flex-direction:column;display:flex}.table-tool__field{gap:var(--wa-space-2xs);flex-direction:column;display:flex}.table-tool__field-header{justify-content:space-between;align-items:center;gap:var(--wa-space-xs);display:flex}.table-tool__label{font-size:var(--wa-font-size-xs);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-quiet);margin:0}.table-tool__field-actions{align-items:center;gap:var(--wa-space-2xs);display:inline-flex}.table-tool__textarea::part(textarea){font-family:var(--wa-font-family-code);font-size:var(--wa-font-size-xs);white-space:pre;line-height:1.5;overflow-x:auto}.table-tool__options{justify-content:space-between;align-items:center;gap:var(--wa-space-s);padding:var(--wa-space-xs) var(--wa-space-s);border-radius:var(--wa-border-radius-s);background-color:var(--wa-color-surface-lowered);flex-wrap:wrap;display:flex}.table-tool__option-switch{font-size:var(--wa-font-size-xs);color:var(--wa-color-text-normal)}.table-tool__actions{justify-content:flex-end;display:flex}.table-tool__preview{gap:var(--wa-space-xs);flex-direction:column;display:flex}.table-tool__preview-header{justify-content:space-between;align-items:center;gap:var(--wa-space-xs);display:flex}.table-tool__section-heading{font-size:var(--wa-font-size-xs);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-quiet);margin:0}.table-tool__preview-meta{font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet);font-variant-numeric:tabular-nums}.table-tool__preview-scroll{border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);overflow-x:auto}.table-tool__table{border-collapse:collapse;width:100%;font-size:var(--wa-font-size-xs);color:var(--wa-color-text-normal)}.table-tool__th,.table-tool__td{padding:var(--wa-space-xs);border-bottom:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-right:var(--wa-border-width-s) solid var(--wa-color-surface-border);word-break:break-word;vertical-align:top;line-height:1.4}.table-tool__cell-text{white-space:pre-wrap}.table-tool__th:last-child,.table-tool__td:last-child{border-right:none}.table-tool__tr:last-child .table-tool__td{border-bottom:none}.table-tool__th{background-color:var(--wa-color-surface-lowered);font-weight:var(--wa-font-weight-semibold)}.table-tool__cell--left{text-align:left}.table-tool__cell--center{text-align:center}.table-tool__cell--right{text-align:right}.table-tool__hint{padding:var(--wa-space-s);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-lowered);font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet);margin:0;line-height:1.5}`,Ml=class extends j{constructor(...e){super(...e),this.externalRequest=null,this.markdownText=``,this.tsvText=``,this.previewTable=null,this.errorMessage=``,this.firstRowAsHeader=!0,this.lastHandledRequestId=-1}static{this.styles=[y(jl)]}willUpdate(e){super.willUpdate(e),this.lastHandledRequestId=Uc(e,this.externalRequest,this.lastHandledRequestId,e=>this.applyExternalInput(e))}applyExternalInput(e){let t=n(e);this.handleMarkdownInput(_l(t))}emitToast(e){Wc(this,`huboffice-toast`,{message:e})}resetAll(){this.markdownText=``,this.tsvText=``,this.previewTable=null,this.errorMessage=``}handleMarkdownInput(e){if(this.markdownText=e,!e.trim()){this.resetAll();return}let t=kl(e);if(!t.ok){this.tsvText=``,this.previewTable=null,this.errorMessage=t.error;return}this.tsvText=t.value.tsv,this.previewTable=t.value.table,this.errorMessage=``}handleTsvInput(e){if(this.tsvText=e,!e.trim()){this.resetAll();return}let t=Al(e,{firstRowAsHeader:this.firstRowAsHeader,padColumns:!1});if(!t.ok){this.markdownText=``,this.previewTable=null,this.errorMessage=t.error;return}this.markdownText=t.value.markdown,this.previewTable=t.value.table,this.errorMessage=``}handleFirstRowAsHeaderChange(e){this.firstRowAsHeader=e,this.tsvText.trim()&&this.handleTsvInput(this.tsvText)}formatMarkdown(){this.previewTable&&(this.markdownText=Sl(this.previewTable,{padColumns:!0}),this.emitToast(`Markdownテーブルを整形しました。`))}async copyFieldText(e,t){if(t)try{await navigator.clipboard.writeText(t),this.emitToast(`${e}をコピーしました。`)}catch{this.emitToast(`クリップボードへのコピーに失敗しました。`)}}renderFormatAction(e){let t=`${e}-format-btn`;return O`
      <wa-button
        id=${t}
        size="xs"
        variant="neutral"
        appearance="outlined"
        aria-label="整形"
        ?disabled=${!this.previewTable}
        @click=${()=>this.formatMarkdown()}
      >
        <wa-icon name="wand-magic-sparkles-solid-full"></wa-icon>
      </wa-button>
      <wa-tooltip for=${t} trigger="hover">整形</wa-tooltip>
    `}renderFieldHeader(e,t,n,r,i=!1){let a=`${t}-copy-btn`;return O`
      <div class="table-tool__field-header">
        <label class="table-tool__label" for=${t}>${e}</label>
        <div class="table-tool__field-actions">
          ${i?this.renderFormatAction(t):A}
          <wa-button
            id=${a}
            size="xs"
            variant="neutral"
            appearance="outlined"
            aria-label="${n}をコピー"
            ?disabled=${!r}
            @click=${()=>void this.copyFieldText(n,r)}
          >
            <wa-icon name="copy-solid-full"></wa-icon>
          </wa-button>
          <wa-tooltip for=${a} trigger="hover"
            >${n}をコピー</wa-tooltip
          >
        </div>
      </div>
    `}renderClearAction(){return O`
      <div class="table-tool__actions">
        <wa-button
          id="table-clear-btn"
          size="xs"
          variant="danger"
          appearance="outlined"
          aria-label="クリア"
          ?disabled=${!(this.markdownText||this.tsvText)}
          @click=${()=>this.resetAll()}
        >
          <wa-icon name="trash-solid-full"></wa-icon>
        </wa-button>
        <wa-tooltip for="table-clear-btn" trigger="hover">クリア</wa-tooltip>
      </div>
    `}renderOptionsBar(){return O`
      <div class="table-tool__options">
        <wa-switch
          class="table-tool__option-switch"
          size="s"
          ?checked=${this.firstRowAsHeader}
          @change=${e=>{let t=e.target;this.handleFirstRowAsHeaderChange(!!t.checked)}}
        >
          先頭行をヘッダーにする
        </wa-switch>
        ${this.renderClearAction()}
      </div>
    `}renderNotice(){return this.errorMessage?O`
      <wa-callout variant="danger" size="s">
        <wa-icon slot="icon" name="circle-exclamation-solid-full"></wa-icon>
        ${this.errorMessage}
      </wa-callout>
    `:A}getAlignmentClass(e){return e===`center`?`table-tool__cell--center`:e===`right`?`table-tool__cell--right`:`table-tool__cell--left`}renderPreviewTable(e){return O`
      <div class="table-tool__preview-scroll">
        <table class="table-tool__table">
          <thead>
            <tr class="table-tool__tr">
              ${e.headers.map((t,n)=>O`
                  <th
                    class="table-tool__th ${this.getAlignmentClass(e.alignments[n])}"
                  >
                    <span class="table-tool__cell-text">${t}</span>
                  </th>
                `)}
            </tr>
          </thead>
          <tbody>
            ${e.rows.map(t=>O`
                <tr class="table-tool__tr">
                  ${t.map((t,n)=>O`
                      <td
                        class="table-tool__td ${this.getAlignmentClass(e.alignments[n])}"
                      >
                        <span class="table-tool__cell-text">${t}</span>
                      </td>
                    `)}
                </tr>
              `)}
          </tbody>
        </table>
      </div>
    `}renderPreviewSection(){let e=this.previewTable;return e?O`
      <section class="table-tool__preview" aria-label="変換結果プレビュー">
        <div class="table-tool__preview-header">
          <h2 class="table-tool__section-heading">簡易テーブルプレビュー</h2>
          <span class="table-tool__preview-meta">
            ${e.headers.length}列 × ${e.rows.length}行
          </span>
        </div>
        ${this.renderPreviewTable(e)}
      </section>
    `:O`
        <p class="table-tool__hint">
          Excel からコピーしたセル範囲（TSV）または Markdown
          テーブルを貼り付けると即座に相互変換します。セル内改行（改行 ⇔
          &lt;br&gt;）やパイプ文字（|）も自動エスケープします。
        </p>
      `}renderMarkdownField(){return O`
      <div class="table-tool__field">
        ${this.renderFieldHeader(`Markdown テーブル`,`table-markdown-input`,`Markdownテーブル`,this.markdownText,!0)}
        <wa-textarea
          id="table-markdown-input"
          class="table-tool__textarea"
          size="s"
          rows="5"
          resize="vertical"
          placeholder="| 項目 | 金額 |&#10;| --- | ---: |&#10;| りんご | 120 |"
          .value=${this.markdownText}
          @input=${e=>{let t=e.target;this.handleMarkdownInput(t.value)}}
        ></wa-textarea>
      </div>
    `}renderTsvField(){return O`
      <div class="table-tool__field">
        ${this.renderFieldHeader(`Excel 形式（TSV / タブ区切り）`,`table-tsv-input`,`Excel形式（TSV）`,this.tsvText)}
        <wa-textarea
          id="table-tsv-input"
          class="table-tool__textarea"
          size="s"
          rows="5"
          resize="vertical"
          placeholder="Excel からコピーしたセル範囲を貼り付け..."
          .value=${this.tsvText}
          @input=${e=>{let t=e.target;this.handleTsvInput(t.value)}}
        ></wa-textarea>
      </div>
    `}render(){return O`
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
    `}};Z([N({attribute:!1})],Ml.prototype,`externalRequest`,void 0),Z([P()],Ml.prototype,`markdownText`,void 0),Z([P()],Ml.prototype,`tsvText`,void 0),Z([P()],Ml.prototype,`previewTable`,void 0),Z([P()],Ml.prototype,`errorMessage`,void 0),Z([P()],Ml.prototype,`firstRowAsHeader`,void 0),Ml=Z([M(`table-converter-tool`)],Ml);var Nl=[{id:`grid-paper-tsv`,name:`Excel方眼紙TSV → シンプルTSV`,description:`連続するTabを1つのTabに集約し、行頭・行末のTabと空白行をすべて削除します。`}];function Pl(e){return Nl.find(t=>t.id===e)}function Fl(e){if(!e)return``;let t=e.replace(/\r\n?/g,`
`).split(`
`),n=[];for(let e of t){let t=e.replace(/\t+/g,`	`).replace(/^\t+|\t+$/g,``);/^\s*$/.test(t)||n.push(t)}return n.join(`
`)}var Il={"grid-paper-tsv":Fl};function Ll(e){return e===``?0:e.replace(/\r\n?/g,`
`).split(`
`).length}function Rl(e,t){let n=Il[t],r=n(e);return{outputText:r,inputLineCount:Ll(e),outputLineCount:Ll(r)}}var zl=`:host{display:block}.text-editor-tool{gap:var(--wa-space-m);flex-direction:column;display:flex}.text-editor-tool__card{gap:var(--wa-space-s);padding:var(--wa-space-m);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);flex-direction:column;display:flex}.text-editor-tool__field{gap:var(--wa-space-2xs);flex-direction:column;display:flex}.text-editor-tool__field-header{justify-content:space-between;align-items:center;gap:var(--wa-space-xs);display:flex}.text-editor-tool__label{font-size:var(--wa-font-size-xs);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-quiet);margin:0}.text-editor-tool__field-actions{align-items:center;gap:var(--wa-space-xs);display:inline-flex}.text-editor-tool__meta{font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet);font-variant-numeric:tabular-nums}.text-editor-tool__textarea::part(textarea){font-family:var(--wa-font-family-code);font-size:var(--wa-font-size-xs);white-space:pre;line-height:1.5;overflow-x:auto}.text-editor-tool__controls{gap:var(--wa-space-xs);padding:var(--wa-space-s);border-radius:var(--wa-border-radius-s);background-color:var(--wa-color-surface-lowered);flex-direction:column;display:flex}.text-editor-tool__select-row{gap:var(--wa-space-2xs);flex-direction:column;display:flex}.text-editor-tool__preset-desc{font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet);margin:0;line-height:1.45}.text-editor-tool__actions{justify-content:flex-end;display:flex}.text-editor-tool__hint{padding:var(--wa-space-s);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-lowered);font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet);margin:0;line-height:1.5}`,Bl=class extends j{constructor(...e){super(...e),this.inputText=``,this.outputText=``,this.selectedPresetId=`grid-paper-tsv`,this.inputLineCount=0,this.outputLineCount=0,this.hasTransformed=!1}static{this.styles=[y(zl)]}emitToast(e){Wc(this,`huboffice-toast`,{message:e})}executeTransform(){let e=Rl(this.inputText,this.selectedPresetId);this.outputText=e.outputText,this.inputLineCount=e.inputLineCount,this.outputLineCount=e.outputLineCount,this.hasTransformed=!0,this.emitToast(`テキストを変換しました。`)}resetAll(){this.inputText=``,this.outputText=``,this.inputLineCount=0,this.outputLineCount=0,this.hasTransformed=!1}async copyOutput(){if(this.outputText)try{await navigator.clipboard.writeText(this.outputText),this.emitToast(`変換結果をコピーしました。`)}catch{this.emitToast(`クリップボードへのコピーに失敗しました。`)}}handlePresetChange(e){let t=Pl(e);t&&(this.selectedPresetId=t.id)}renderInputField(){return O`
      <div class="text-editor-tool__field">
        <div class="text-editor-tool__field-header">
          <label class="text-editor-tool__label" for="text-editor-input">
            入力テキスト
          </label>
          <div class="text-editor-tool__field-actions">
            <wa-button
              id="text-editor-clear-btn"
              size="xs"
              variant="danger"
              appearance="outlined"
              aria-label="クリア"
              ?disabled=${!(this.inputText||this.outputText)}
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
          size="s"
          rows="6"
          resize="vertical"
          placeholder="Excel 方眼紙など整形したいテキストを貼り付け..."
          .value=${this.inputText}
          @input=${e=>{let t=e.target;this.inputText=t.value}}
        ></wa-textarea>
      </div>
    `}renderPresetControls(){let e=Pl(this.selectedPresetId);return O`
      <div class="text-editor-tool__controls">
        <div class="text-editor-tool__select-row">
          <label class="text-editor-tool__label" for="text-editor-preset">
            変換処理
          </label>
          <wa-select
            id="text-editor-preset"
            class="text-editor-tool__select"
            size="s"
            .value=${this.selectedPresetId}
            @change=${e=>{let t=e.target;this.handlePresetChange(String(t.value??``))}}
          >
            ${Nl.map(e=>O`
                <wa-option value=${e.id}>${e.name}</wa-option>
              `)}
          </wa-select>
        </div>
        ${e?O`<p class="text-editor-tool__preset-desc">
                ${e.description}
              </p>`:A}
        <div class="text-editor-tool__actions">
          <wa-button
            size="s"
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
    `}renderOutputMeta(){return this.hasTransformed?O`
      <span class="text-editor-tool__meta">
        ${this.inputLineCount}行 → ${this.outputLineCount}行
      </span>
    `:A}renderOutputField(){return O`
      <div class="text-editor-tool__field">
        <div class="text-editor-tool__field-header">
          <label class="text-editor-tool__label" for="text-editor-output">
            変換結果
          </label>
          <div class="text-editor-tool__field-actions">
            ${this.renderOutputMeta()}
            <wa-button
              id="text-editor-copy-btn"
              size="xs"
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
          size="s"
          rows="6"
          resize="vertical"
          readonly
          placeholder="変換結果がここに表示されます..."
          .value=${this.outputText}
        ></wa-textarea>
      </div>
    `}renderHint(){return this.hasTransformed?A:O`
      <p class="text-editor-tool__hint">
        Excel 方眼紙からコピーした TSV を入力し「変換実行」を押すと、連続タブを
        1 つにまとめ、行頭・行末タブと空白行を取り除いたシンプルな TSV
        を生成します。
      </p>
    `}render(){return O`
      <div class="text-editor-tool">
        <section class="text-editor-tool__card">
          ${this.renderInputField()} ${this.renderPresetControls()}
          ${this.renderOutputField()}
        </section>
        ${this.renderHint()}
      </div>
    `}};Z([P()],Bl.prototype,`inputText`,void 0),Z([P()],Bl.prototype,`outputText`,void 0),Z([P()],Bl.prototype,`selectedPresetId`,void 0),Z([P()],Bl.prototype,`inputLineCount`,void 0),Z([P()],Bl.prototype,`outputLineCount`,void 0),Z([P()],Bl.prototype,`hasTransformed`,void 0),Bl=Z([M(`text-editor-tool`)],Bl);var Vl=`:host{background-color:var(--wa-color-surface-default);width:100%;height:100%;color:var(--wa-color-text-normal);flex-direction:column;display:flex}.huboffice-shell__bar{justify-content:space-between;align-items:center;gap:var(--wa-space-xs);padding:var(--wa-space-xs) var(--wa-space-s);border-bottom:var(--wa-border-width-s) solid var(--wa-color-surface-border);flex-shrink:0;display:flex}.huboffice-shell__title-group{align-items:center;gap:var(--wa-space-xs);min-width:0;display:flex}.huboffice-shell__brand-icon{color:var(--wa-color-brand-on-quiet);font-size:var(--wa-font-size-m);flex-shrink:0}.huboffice-shell__title{font-size:var(--wa-font-size-m);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-normal);text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.huboffice-shell__bar-actions{align-items:center;gap:var(--wa-space-xs);flex-shrink:0;display:inline-flex}.huboffice-shell__body{min-height:0;padding:var(--wa-space-s);scrollbar-width:thin;flex-direction:column;flex:1;display:flex;overflow:hidden auto}.huboffice-shell__empty{padding:var(--wa-space-m);text-align:center;font-size:var(--wa-font-size-s);color:var(--wa-color-text-quiet);margin:0}.huboffice-shell__toast{left:var(--wa-space-s);right:var(--wa-space-s);bottom:var(--wa-space-s);z-index:100;padding:var(--wa-space-xs) var(--wa-space-s);border-radius:var(--wa-border-radius-m);border:var(--wa-border-width-s) solid var(--wa-color-brand-border-normal);background-color:var(--wa-color-surface-raised);color:var(--wa-color-text-normal);font-size:var(--wa-font-size-s);box-shadow:var(--wa-shadow-m);position:fixed}`,Hl=`.home-view{gap:var(--wa-space-m);flex-direction:column;display:flex}.home-view__filter{flex-shrink:0}.home-view__section{gap:var(--wa-space-xs);flex-direction:column;display:flex}.home-view__section-heading{font-size:var(--wa-font-size-xs);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-quiet);letter-spacing:.04em;margin:0}.home-view__list{gap:var(--wa-space-xs);flex-direction:column;display:flex}.home-view__card{border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);align-items:stretch;display:flex;overflow:hidden}.home-view__card--pinned{border-color:var(--wa-color-brand-border-normal)}.home-view__card:hover{background-color:var(--wa-color-surface-lowered)}.home-view__card-main{align-items:center;gap:var(--wa-space-s);min-width:0;padding:var(--wa-space-s);color:inherit;font:inherit;text-align:left;cursor:pointer;background:0 0;border:none;flex:1;display:flex}.home-view__card-main:focus-visible{outline:var(--wa-focus-ring);outline-offset:calc(var(--wa-border-width-m) * -1)}.home-view__icon-box{border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-brand-fill-quiet);width:2.25rem;height:2.25rem;color:var(--wa-color-brand-on-quiet);flex-shrink:0;justify-content:center;align-items:center;display:inline-flex}.home-view__icon{font-size:var(--wa-font-size-l)}.home-view__text-group{gap:var(--wa-space-3xs);flex-direction:column;flex:1;min-width:0;display:flex}.home-view__tool-name{font-size:var(--wa-font-size-m);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-normal);line-height:1.3}.home-view__tool-desc{font-size:var(--wa-font-size-xs);color:var(--wa-color-text-quiet);line-height:1.4}.home-view__pin-btn{border:none;border-left:var(--wa-border-width-s) solid var(--wa-color-surface-border);width:2.25rem;color:var(--wa-color-text-quiet);cursor:pointer;background:0 0;flex-shrink:0;justify-content:center;align-items:center;display:inline-flex}.home-view__pin-btn:hover{background-color:var(--wa-color-neutral-fill-quiet);color:var(--wa-color-text-normal)}.home-view__pin-btn--active{color:var(--wa-color-brand-on-quiet);background-color:var(--wa-color-brand-fill-quiet)}.home-view__empty{padding:var(--wa-space-l) var(--wa-space-s);text-align:center;font-size:var(--wa-font-size-s);color:var(--wa-color-text-quiet);margin:0}`,Ul=`.settings-view__section{gap:var(--wa-space-xs);padding:var(--wa-space-m);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);flex-direction:column;display:flex}`,Wl=class extends j{constructor(...e){super(...e),this.controller=new Vo(this)}static{this.styles=[y(Vl),y(Hl),y(Ul)]}renderTopBarLeft(){let{activeView:e,activeTool:t}=this.controller;return e===`home`?O`
        <div class="huboffice-shell__title-group">
          <wa-icon
            class="huboffice-shell__brand-icon"
            name="house-solid-full"
          ></wa-icon>
          <span class="huboffice-shell__title">ホーム</span>
        </div>
      `:O`
      <div class="huboffice-shell__title-group">
        <wa-button
          id="huboffice-home-btn"
          size="xs"
          variant="neutral"
          appearance="outlined"
          aria-label="ホームへ戻る"
          @click=${()=>void this.controller.goHome()}
        >
          <wa-icon name="house-solid-full"></wa-icon>
        </wa-button>
        <wa-tooltip for="huboffice-home-btn" trigger="hover"
          >ホームへ戻る</wa-tooltip
        >
        <span class="huboffice-shell__title">${e===`settings`?`設定`:t?.name??`ツール`}</span>
      </div>
    `}renderTopBar(){let e=this.controller.activeView===`settings`;return O`
      <header class="huboffice-shell__bar">
        ${this.renderTopBarLeft()}
        <div class="huboffice-shell__bar-actions">
          <wa-button
            id="huboffice-settings-btn"
            size="xs"
            variant=${e?`brand`:`neutral`}
            appearance=${e?`filled`:`outlined`}
            aria-label="設定"
            aria-pressed=${String(e)}
            @click=${()=>void this.controller.toggleSettings()}
          >
            <wa-icon name="gear-solid-full"></wa-icon>
          </wa-button>
          <wa-tooltip for="huboffice-settings-btn" trigger="hover"
            >設定</wa-tooltip
          >
        </div>
      </header>
    `}renderActiveTool(e){return e===`wareki-converter`?O`<wareki-converter-tool
        .externalRequest=${this.controller.getToolExternalRequest(`wareki-converter`)}
      ></wareki-converter-tool>`:e===`qr-generator`?O`<qr-generator-tool
        .externalRequest=${this.controller.getToolExternalRequest(`qr-generator`)}
      ></qr-generator-tool>`:e===`table-converter`?O`<table-converter-tool
        .externalRequest=${this.controller.getToolExternalRequest(`table-converter`)}
      ></table-converter-tool>`:e===`text-editor`?O`<text-editor-tool></text-editor-tool>`:O`<p class="huboffice-shell__empty">ツールが見つかりません。</p>`}renderBody(){let{activeView:e}=this.controller;return e===`settings`?O`
        <main class="huboffice-shell__body">
          ${Qo({themeMode:this.controller.themeMode,onChangeTheme:e=>void this.controller.setThemeMode(e)})}
        </main>
      `:e===`home`?O`
        <main class="huboffice-shell__body">
          ${Wo({tools:this.controller.visibleTools,filterQuery:this.controller.filterQuery,pinnedToolIds:this.controller.pinnedToolIds,onFilterChange:e=>this.controller.setFilterQuery(e),onFilterClear:()=>this.controller.setFilterQuery(``),onOpenTool:e=>void this.controller.openTool(e),onTogglePin:e=>void this.controller.togglePin(e)})}
        </main>
      `:O`
      <main
        class="huboffice-shell__body"
        @huboffice-copy-request=${e=>{this.controller.copyText(e.detail.label,e.detail.value)}}
        @huboffice-toast=${e=>{this.controller.showToast(e.detail.message)}}
      >
        ${this.renderActiveTool(e)}
      </main>
    `}render(){let{toastMessage:e}=this.controller;return O`
      ${this.renderTopBar()} ${this.renderBody()}
      ${e?O`<div class="huboffice-shell__toast" role="status">
              ${e}
            </div>`:A}
    `}};Wl=Z([M(`huboffice-app`)],Wl);var Gl=wo(),Kl=po();typeof window<`u`&&window.addEventListener(`pagehide`,()=>{Gl(),Kl()});