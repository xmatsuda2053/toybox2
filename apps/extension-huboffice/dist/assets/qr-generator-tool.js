import{a as e,i as t,n,o as r,r as i,t as a}from"./directive.js";import{a as o,c as s,d as c,f as l,i as u,n as d,o as f,r as p,t as m}from"./decorators.js";import{n as h}from"./pending-tool-storage.js";import{t as g}from"./huboffice.js";import{n as _,t as v}from"./tool-host.utils.js";function y(e,t){let n=URL.createObjectURL(t),r=document.createElement(`a`);r.href=n,r.download=e,document.body.appendChild(r),r.click(),document.body.removeChild(r),URL.revokeObjectURL(n)}var b=c`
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
`,x=function(e,t,n){},S=class{static render(e,t,n){x(e,t,n)}};(function(e){function t(t,n,r,i){var a=e(r,n);a.addData(t),a.make(),i||=0;var o=a.getModuleCount(),s=a.getModuleCount()+2*i;function c(e,t){return e-=i,t-=i,e<0||e>=o||t<0||t>=o?!1:a.isDark(e,t)}return{text:t,level:n,version:r,moduleCount:s,isDark:c}}function n(e,n,r,i,a){r=Math.max(1,r||1),i=Math.min(40,i||40);for(var o=r;o<=i;o+=1)try{return t(e,n,o,a)}catch{}}function r(e,t,n){n.background&&(t.fillStyle=n.background,t.fillRect(n.left,n.top,n.size,n.size))}function i(e,t,n,r,i,a,o,s,c,l){o?e.moveTo(t+a,n):e.moveTo(t,n);function u(t,n,r,i,o,s,c){t?(e.lineTo(n+s,r+c),e.arcTo(n,r,i,o,a)):e.lineTo(n,r)}u(s,r,n,r,i,-a,0),u(c,r,i,t,i,0,-a),u(l,t,i,t,n,a,0),u(o,t,n,r,n,0,a)}function a(e,t,n,r,i,a,o,s,c,l){function u(t,n,r,i){e.moveTo(t+r,n),e.lineTo(t,n),e.lineTo(t,n+i),e.arcTo(t,n,t+r,n,a)}o&&u(t,n,a,a),s&&u(r,n,-a,a),c&&u(r,i,-a,-a),l&&u(t,i,a,-a)}function o(e,t,n,r,o,s,c,l){var u=e.isDark,d=r+s,f=o+s,p=c-1,m=c+1,h=l-1,g=l+1,_=Math.floor(Math.min(.5,Math.max(0,n.radius))*s),v=u(c,l),y=u(p,h),b=u(p,l),x=u(p,g),S=u(c,g),C=u(m,g),w=u(m,l),T=u(m,h),E=u(c,h);r=Math.round(r),o=Math.round(o),d=Math.round(d),f=Math.round(f),v?i(t,r,o,d,f,_,!b&&!E,!b&&!S,!w&&!S,!w&&!E):a(t,r,o,d,f,_,b&&E&&y,b&&S&&x,w&&S&&C,w&&E&&T)}function s(e,t,n,r){var i=e.moduleCount,a=n.size/i,s=0,l=0;t.beginPath();let u=7+n.quiet;for(s=0;s<i;s+=1)for(l=0;l<i;l+=1)(l<u&&s<u||l>=i-u&&s<u||l<u&&s>=i-u)===r&&o(e,t,n,n.left+l*a,n.top+s*a,a,s,l);c(t,n,r),t.fill()}function c(e,t,n){let r=n&&t.cornerFill||t.fill;if(typeof r==`string`){e.fillStyle=r;return}let i=r.type,a=r.position,o=r.colorStops,s;if(i===`linear-gradient`){let n=a.slice(0,4).map(e=>Math.round(e*t.size));s=e.createLinearGradient.apply(e,n)}else if(i===`radial-gradient`){let n=a.slice(0,6).map(e=>Math.round(e*t.size));s=e.createRadialGradient.apply(e,n)}else throw Error(`Unsupported fill`);o.forEach(([e,t])=>{s.addColorStop(e,t)}),e.fillStyle=s}function l(e,t,i){if(e=n(i.text,i.ecLevel,i.minVersion,i.maxVersion,i.quiet),!e)return null;var a=i.context||t?.getContext(`2d`);return a?(r(e,a,i),s(e,a,i,!0),s(e,a,i,!1),t):t}function u(e,t){var n=document.createElement(`canvas`);return n.width=t.size,n.height=t.size,l(e,n,t)}var d={minVersion:1,maxVersion:40,ecLevel:`L`,left:0,top:0,size:200,fill:`#000`,cornerFill:null,background:null,text:`no text`,radius:.5,quiet:0,image:null,imageEcCover:.5};x=function(e,t,r){var i=Object.assign({},d,e);i.minVersion=i.minVersion,i.maxVersion=i.maxVersion,i.ecLevel=i.ecLevel,i.left=i.left,i.top=i.top,i.size=i.size,i.fill=i.fill,i.background=i.background,i.text=i.text,i.radius=i.radius,i.quiet=i.quiet,i.cornerFill=i.cornerFill||i.fill,i.image=i.image,i.imageBackground=i.imageBackground,i.imageEcCover=i.imageEcCover,i.imagePadding=i.imagePadding;var a=n(i.text,i.ecLevel,i.minVersion,i.maxVersion,i.quiet);if(!a)return;r||=function(){};let o=function(){var e=t;if(t instanceof HTMLCanvasElement){(t.width!==i.size||t.height!==i.size)&&(t.width=i.size,t.height=i.size);let e=t.getContext(`2d`);e&&e.clearRect(0,0,t.width,t.height),l(a,t,i)}else if(i.context)i.context.clearRect(0,0,i.size,i.size),l(a,null,i);else if(a){let n=u(a,i);n&&(e=n,t.appendChild(e))}return e};if(i.image){let e=new Image;e.onload=function(){if(!a)return;let t=i.imageEcCover??d.imageEcCover,n=a.moduleCount-i.quiet*2,s=i.size/n,c=e.naturalWidth/e.naturalHeight,l=i.size*t;l=Math.min(l,l*c);let u=i.size*t;u=Math.min(u,u/c);let f=n*n-172,p={L:.07,M:.15,Q:.25,H:.3}[i.ecLevel]*t*f|0;var m=Math.min(n,Math.sqrt(p*c)|0,l),h=m/c|0;h>n&&(h=n,m=h*c|0),h=Math.min(h,u);let g=a.moduleCount/2-m/2|0,_=a.moduleCount/2-h/2|0,v=a.isDark;a.isDark=function(e,t){return g<=t&&t<g+m&&_<=e&&e<_+h?!1:v(e,t)};let y=Math.min(m,h*c)-i.quiet,b=Math.min(h,m/c)-i.quiet,x=g+(m-y)/2-i.quiet,S=_+(h-b)/2-i.quiet,C=x*s,w=S*s,T=y*s,E=b*s,D=o().getContext(`2d`);D&&(D.fillStyle=i.imageBackground||`transparent`,D.fillRect(C-4,w-4,T+8,E+8),D.drawImage(e,C,w,T,E)),r()},e.onerror=()=>{o(),r()},e.src=i.image}else o(),r()}})(function(){return function(){function e(e,t){var r=e,a=n[t],u=null,d=0,f=null,p=[],m={},h=function(e,t){d=r*4+17,u=function(e){for(var t=Array(e),n=0;n<e;n+=1){t[n]=Array(e);for(var r=0;r<e;r+=1)t[n][r]=null}return t}(d),g(0,0),g(d-7,0),g(0,d-7),y(),v(),x(e,t),r>=7&&b(e),f??=w(r,a,p),S(f,t)},g=function(e,t){if(u!=null){for(var n=-1;n<=7;n+=1)if(!(e+n<=-1||d<=e+n))for(var r=-1;r<=7;r+=1)t+r<=-1||d<=t+r||(0<=n&&n<=6&&(r==0||r==6)||0<=r&&r<=6&&(n==0||n==6)||2<=n&&n<=4&&2<=r&&r<=4?u[e+n][t+r]=!0:u[e+n][t+r]=!1)}},_=function(){for(var e=0,t=0,n=0;n<8;n+=1){h(!0,n);var r=i.getLostPoint(m);(n==0||e>r)&&(e=r,t=n)}return t},v=function(){if(u){for(var e=8;e<d-8;e+=1)u[e][6]??(u[e][6]=e%2==0);for(var t=8;t<d-8;t+=1)u[6][t]??(u[6][t]=t%2==0)}},y=function(){if(u)for(var e=i.getPatternPosition(r),t=0;t<e.length;t+=1)for(var n=0;n<e.length;n+=1){var a=e[t],o=e[n];if(u[a][o]==null)for(var s=-2;s<=2;s+=1)for(var c=-2;c<=2;c+=1)u[a+s][o+c]=s==-2||s==2||c==-2||c==2||s==0&&c==0}},b=function(e){if(u){for(var t=i.getBCHTypeNumber(r),n=0;n<18;n+=1){var a=!e&&(t>>n&1)==1;u[Math.floor(n/3)][n%3+d-8-3]=a}for(var n=0;n<18;n+=1){var a=!e&&(t>>n&1)==1;u[n%3+d-8-3][Math.floor(n/3)]=a}}},x=function(e,t){var n=a<<3|t,r=i.getBCHTypeInfo(n);if(u){for(var o=0;o<15;o+=1){let t=!e&&(r>>o&1)==1;u[o<6?o:o<8?o+1:d-15+o][8]=t,u[8][o<8?d-o-1:o<9?15-o:14-o]=t}u[d-8][8]=!e}},S=function(e,t){for(var n=-1,r=d-1,a=7,o=0,s=i.getMaskFunction(t),c=d-1;c>0;c-=2)for(c==6&&--c;;){for(var l=0;l<2;l+=1)if(u&&u[r][c-l]==null){var f=!1;o<e.length&&(f=(e[o]>>>a&1)==1),s(r,c-l)&&(f=!f),u[r][c-l]=f,--a,a==-1&&(o+=1,a=7)}if(r+=n,r<0||d<=r){r-=n,n=-n;break}}},C=function(e,t){for(var n=0,r=0,a=0,s=Array(t.length),c=Array(t.length),l=0;l<t.length;l+=1){var u=t[l].dataCount,d=t[l].totalCount-u;r=Math.max(r,u),a=Math.max(a,d),s[l]=Array(u);for(var f=0;f<s[l].length;f+=1)s[l][f]=255&e.getBuffer()[f+n];n+=u;var p=i.getErrorCorrectPolynomial(d),m=o(s[l],p.getLength()-1).mod(p);c[l]=Array(p.getLength()-1);for(var f=0;f<c[l].length;f+=1){var h=f+m.getLength()-c[l].length;c[l][f]=h>=0?m.getAt(h):0}}for(var g=0,f=0;f<t.length;f+=1)g+=t[f].totalCount;for(var _=Array(g),v=0,f=0;f<r;f+=1)for(var l=0;l<t.length;l+=1)f<s[l].length&&(_[v]=s[l][f],v+=1);for(var f=0;f<a;f+=1)for(var l=0;l<t.length;l+=1)f<c[l].length&&(_[v]=c[l][f],v+=1);return _},w=function(e,t,n){for(var r=s.getRSBlocks(e,t),a=c(),o=0;o<n.length;o+=1){var l=n[o];a.put(l.getMode(),4),a.put(l.getLength(),i.getLengthInBits(l.getMode(),e)),l.write(a)}for(var u=0,o=0;o<r.length;o+=1)u+=r[o].dataCount;if(a.getLengthInBits()>u*8)throw Error(`code length overflow. (`+a.getLengthInBits()+`>`+u*8+`)`);for(a.getLengthInBits()+4<=u*8&&a.put(0,4);a.getLengthInBits()%8!=0;)a.putBit(!1);for(;!(a.getLengthInBits()>=u*8||(a.put(236,8),a.getLengthInBits()>=u*8));)a.put(17,8);return C(a,r)};return m.addData=function(e){var t=l(e);p.push(t),f=null},m.isDark=function(e,t){if(!u)throw Error(`_modules is null`);if(e<0||d<=e||t<0||d<=t)throw Error(e+`,`+t);return u[e][t]},m.getModuleCount=function(){return d},m.make=function(){h(!1,_())},m}e.stringToBytes=function(e){return new TextEncoder().encode(e)};var t={MODE_8BIT_BYTE:4},n={L:1,M:0,Q:3,H:2},r={PATTERN000:0,PATTERN001:1,PATTERN010:2,PATTERN011:3,PATTERN100:4,PATTERN101:5,PATTERN110:6,PATTERN111:7},i=function(){var e=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],n=1335,i=7973,s=21522,c={},l=function(e){for(var t=0;e!=0;)t+=1,e>>>=1;return t};return c.getBCHTypeInfo=function(e){for(var t=e<<10;l(t)-l(n)>=0;)t^=n<<l(t)-l(n);return(e<<10|t)^s},c.getBCHTypeNumber=function(e){for(var t=e<<12;l(t)-l(i)>=0;)t^=i<<l(t)-l(i);return e<<12|t},c.getPatternPosition=function(t){return e[t-1]},c.getMaskFunction=function(e){switch(e){case r.PATTERN000:return function(e,t){return(e+t)%2==0};case r.PATTERN001:return function(e,t){return e%2==0};case r.PATTERN010:return function(e,t){return t%3==0};case r.PATTERN011:return function(e,t){return(e+t)%3==0};case r.PATTERN100:return function(e,t){return(Math.floor(e/2)+Math.floor(t/3))%2==0};case r.PATTERN101:return function(e,t){return e*t%2+e*t%3==0};case r.PATTERN110:return function(e,t){return(e*t%2+e*t%3)%2==0};case r.PATTERN111:return function(e,t){return(e*t%3+(e+t)%2)%2==0};default:throw Error(`bad maskPattern:`+e)}},c.getErrorCorrectPolynomial=function(e){for(var t=o([1],0),n=0;n<e;n+=1)t=t.multiply(o([1,a.gexp(n)],0));return t},c.getLengthInBits=function(e,n){if(e!=t.MODE_8BIT_BYTE||n<1||n>40)throw Error(`mode: `+e+`; type: `+n);return n<10?8:16},c.getLostPoint=function(e){for(var t=e.getModuleCount(),n=0,r=0;r<t;r+=1)for(var i=0;i<t;i+=1){for(var a=0,o=e.isDark(r,i),s=-1;s<=1;s+=1)if(!(r+s<0||t<=r+s))for(var c=-1;c<=1;c+=1)i+c<0||t<=i+c||(s!=0||c!=0)&&o==e.isDark(r+s,i+c)&&(a+=1);a>5&&(n+=3+a-5)}for(var r=0;r<t-1;r+=1)for(var i=0;i<t-1;i+=1){var l=0;e.isDark(r,i)&&(l+=1),e.isDark(r+1,i)&&(l+=1),e.isDark(r,i+1)&&(l+=1),e.isDark(r+1,i+1)&&(l+=1),(l==0||l==4)&&(n+=3)}for(var r=0;r<t;r+=1)for(var i=0;i<t-6;i+=1)e.isDark(r,i)&&!e.isDark(r,i+1)&&e.isDark(r,i+2)&&e.isDark(r,i+3)&&e.isDark(r,i+4)&&!e.isDark(r,i+5)&&e.isDark(r,i+6)&&(n+=40);for(var i=0;i<t;i+=1)for(var r=0;r<t-6;r+=1)e.isDark(r,i)&&!e.isDark(r+1,i)&&e.isDark(r+2,i)&&e.isDark(r+3,i)&&e.isDark(r+4,i)&&!e.isDark(r+5,i)&&e.isDark(r+6,i)&&(n+=40);for(var u=0,i=0;i<t;i+=1)for(var r=0;r<t;r+=1)e.isDark(r,i)&&(u+=1);var d=Math.abs(100*u/t/t-50)/5;return n+=d*10,n},c}(),a=function(){for(var e=Array(256),t=Array(256),n=0;n<8;n+=1)t[n]=1<<n;for(var n=8;n<256;n+=1)t[n]=t[n-4]^t[n-5]^t[n-6]^t[n-8];for(var n=0;n<255;n+=1)e[t[n]]=n;var r={};return r.glog=function(t){if(t<1)throw Error(`glog(`+t+`)`);return e[t]},r.gexp=function(e){for(;e<0;)e+=255;for(;e>=256;)e-=255;return t[e]},r}();function o(e,t){if(e.length===void 0)throw Error(e.length+`/`+t);var n=function(){for(var n=0;n<e.length&&e[n]==0;)n+=1;for(var r=Array(e.length-n+t),i=0;i<e.length-n;i+=1)r[i]=e[i+n];return r}(),r={};return r.getAt=function(e){return n[e]},r.getLength=function(){return n.length},r.multiply=function(e){for(var t=Array(r.getLength()+e.getLength()-1),n=0;n<r.getLength();n+=1)for(var i=0;i<e.getLength();i+=1)t[n+i]^=a.gexp(a.glog(r.getAt(n))+a.glog(e.getAt(i)));return o(t,0)},r.mod=function(e){if(r.getLength()-e.getLength()<0)return r;for(var t=a.glog(r.getAt(0))-a.glog(e.getAt(0)),n=Array(r.getLength()),i=0;i<r.getLength();i+=1)n[i]=r.getAt(i);for(var i=0;i<e.getLength();i+=1)n[i]^=a.gexp(a.glog(e.getAt(i))+t);return o(n,0).mod(e)},r}var s=function(){var e=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],t=function(e,t){var n={};return n.totalCount=e,n.dataCount=t,n},r={},i=function(t,r){switch(r){case n.L:return e[(t-1)*4+0];case n.M:return e[(t-1)*4+1];case n.Q:return e[(t-1)*4+2];case n.H:return e[(t-1)*4+3];default:return}};return r.getRSBlocks=function(e,n){var r=i(e,n);if(r===void 0)throw Error(`bad rs block @ typeNumber:`+e+`/errorCorrectLevel:`+n);for(var a=r.length/3,o=[],s=0;s<a;s+=1)for(var c=r[s*3+0],l=r[s*3+1],u=r[s*3+2],d=0;d<c;d+=1)o.push(t(l,u));return o},r}(),c=function(){var e=[],t=0,n={};return n.getBuffer=function(){return e},n.getAt=function(t){return(e[Math.floor(t/8)]>>>7-t%8&1)==1},n.put=function(e,t){for(var r=0;r<t;r+=1)n.putBit((e>>>t-r-1&1)==1)},n.getLengthInBits=function(){return t},n.putBit=function(n){var r=Math.floor(t/8);e.length<=r&&e.push(0),n&&(e[r]|=128>>>t%8),t+=1},n},l=function(n){var r=t.MODE_8BIT_BYTE,i=e.stringToBytes(n),a={};return a.getMode=function(){return r},a.getLength=function(e){return i.length},a.write=function(e){for(var t=0;t<i.length;t+=1)e.put(i[t],8)},a};return e}()}());var C=`important`,w=` !`+C,T=a(class extends n{constructor(e){if(super(e),e.type!==i.ATTRIBUTE||e.name!==`style`||e.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(e){return Object.keys(e).reduce((t,n)=>{let r=e[n];return r==null?t:t+`${n=n.includes(`-`)?n:n.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,`-$&`).toLowerCase()}:${r};`},``)}update(e,[t]){let{style:n}=e.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(t)),this.render(t);for(let e of this.ft)t[e]??(this.ft.delete(e),e.includes(`-`)?n.removeProperty(e):n[e]=null);for(let e in t){let r=t[e];if(r!=null){this.ft.add(e);let t=typeof r==`string`&&r.endsWith(w);e.includes(`-`)||t?n.setProperty(e,t?r.slice(0,-11):r,t?C:``):n[e]=r}}return f}}),E=class extends t{constructor(){super(...arguments),this.value=``,this.label=``,this.size=128,this.fill=``,this.background=``,this.radius=0,this.errorCorrection=`H`,this.image=null,this.imageBackground=null,this.imageCoverage=null,this.imagePadding=null,this.computedStyle=null}updated(e){super.updated(e),this.generate()}generate(){if(!this.hasUpdated)return;this.canvas.style.maxWidth=`${this.size}px`,this.canvas.style.maxHeight=`${this.size}px`,this.computedStyle||=getComputedStyle(this);let e=this.computedStyle,t=this.shadowRoot?.querySelector(`span`);t&&(this.spanComputedStyle||=getComputedStyle(t)),S.render({text:this.value,radius:this.radius,ecLevel:this.errorCorrection,fill:this.fill||e.color,background:this.background||null,size:this.size*2,image:this.image,imageEcCover:this.imageCoverage,imagePadding:this.imagePadding,imageBackground:this.imageBackground||this.background,cornerFill:this.spanComputedStyle?.color},this.canvas)}render(){return s`
      <canvas
        part="base qr-code"
        class="qr-code"
        role="img"
        aria-label=${this.label?.length>0?this.label:this.value}
        style=${T({maxWidth:`${this.size}px`,maxHeight:`${this.size}px`,minWidth:`${this.size}px`,minHeight:`${this.size}px`})}
        @transitionend=${e=>{e.propertyName===`color`&&this.generate()}}
      >
        <span style="color: var(--corner-color);"></span>
      </canvas>
    `}};E.css=b,r([e(`canvas`)],E.prototype,`canvas`,2),r([d()],E.prototype,`value`,2),r([d()],E.prototype,`label`,2),r([d({type:Number})],E.prototype,`size`,2),r([d()],E.prototype,`fill`,2),r([d()],E.prototype,`background`,2),r([d({type:Number})],E.prototype,`radius`,2),r([d({attribute:`error-correction`})],E.prototype,`errorCorrection`,2),r([d()],E.prototype,`image`,2),r([d({attribute:`image-background`})],E.prototype,`imageBackground`,2),r([d({attribute:`image-coverage`,type:Number})],E.prototype,`imageCoverage`,2),r([d({attribute:`image-padding`,type:Number})],E.prototype,`imagePadding`,2),E=r([p(`wa-qr-code`)],E);var D=c`
  :host {
    --color: var(--wa-color-neutral-fill-normal);
    --sheen-color: color-mix(in oklab, var(--color), var(--wa-color-surface-raised));

    display: flex;
    position: relative;
    width: 100%;
    height: 100%;
    min-height: 1rem;
  }

  .indicator {
    flex: 1 1 auto;
    background: var(--color);
    border-radius: var(--wa-border-radius-pill);
  }

  :host([effect='sheen']) .indicator {
    background: linear-gradient(270deg, var(--sheen-color), var(--color), var(--color), var(--sheen-color));
    background-size: 400% 100%;
    animation: sheen 8s ease-in-out infinite;
  }

  :host([effect='pulse']) .indicator {
    animation: pulse 2s ease-in-out 0.5s infinite;
  }

  /* Forced colors mode */
  @media (forced-colors: active) {
    :host {
      --color: GrayText;
    }
  }

  @keyframes sheen {
    0% {
      background-position: 200% 0;
    }
    to {
      background-position: -200% 0;
    }
  }

  @keyframes pulse {
    0% {
      opacity: 1;
    }
    50% {
      opacity: 0.4;
    }
    100% {
      opacity: 1;
    }
  }
`,O=class extends t{constructor(){super(...arguments),this.effect=`none`}render(){return s` <div part="indicator" class="indicator"></div> `}};O.css=D,r([d({reflect:!0})],O.prototype,`effect`,2),O=r([p(`wa-skeleton`)],O);var k=2331,A=[{id:`s`,label:`S`,size:128,description:`Web・メール向け`},{id:`m`,label:`M`,size:256,description:`資料貼り付け標準`},{id:`l`,label:`L`,size:512,description:`印刷・配布物向け`}];function j(e){if(e.trim().length===0)return{status:`empty`,byteLength:0};let t=new TextEncoder().encode(e).length;return t>2331?{status:`too-long`,byteLength:t,errorMessage:`文字数が上限（${k} バイト）を超えています（現在 ${t} バイト）。`}:{status:`valid`,byteLength:t}}function M(e){return`qr-${e}x${e}.png`}function N(e){return Math.max(8,Math.round(e*.08))}function P(e,t,n){let r=N(n),i=n-r*2;e.fillStyle=`#ffffff`,e.fillRect(0,0,n,n),e.imageSmoothingEnabled=!1,e.drawImage(t,r,r,i,i)}async function F(e,t){let n=document.createElement(`canvas`);n.width=t,n.height=t;let r=n.getContext(`2d`);if(!r)throw Error(`Canvas 2D コンテキストを取得できませんでした。`);return P(r,e,t),new Promise((e,t)=>{n.toBlob(n=>{n?e(n):t(Error(`PNG 画像の生成に失敗しました。`))},`image/png`)})}var I=`:host{display:block;container-type:inline-size}.qr-tool{gap:var(--wa-space-m);flex-direction:column;width:100%;max-width:1200px;margin-inline:auto;display:flex}.qr-tool__input-card{gap:var(--wa-space-s);padding:var(--wa-space-m);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);flex-direction:column;min-width:0;display:flex}.qr-tool__output-column{gap:var(--wa-space-m);flex-direction:column;min-width:0;display:flex}.qr-tool__input-header{justify-content:space-between;align-items:center;gap:var(--wa-space-xs);display:flex}.qr-tool__label{font-size:var(--wa-font-size-xs);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-quiet);font-size:var(--wa-font-size-m);margin:0}.qr-tool__input-meta{align-items:center;gap:var(--wa-space-2xs);display:inline-flex}.qr-tool__byte-count{font-size:var(--wa-font-size-s);color:var(--wa-color-text-quiet);font-variant-numeric:tabular-nums}.qr-tool__textarea{flex-direction:column;flex:1;width:100%;min-width:0;display:flex}.qr-tool__textarea::part(textarea-wrapper){flex:1;grid-template-columns:minmax(0,1fr);align-items:stretch;width:100%;min-width:0}.qr-tool__textarea::part(textarea){word-break:break-all;overflow-wrap:anywhere;width:100%;height:100%;min-height:160px}.qr-tool__preview-card{gap:var(--wa-space-s);padding:var(--wa-space-m);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);padding:var(--wa-space-l);flex-direction:column;justify-content:center;align-items:center;display:flex}.qr-tool__qr-frame{padding:var(--wa-space-s);border-radius:var(--wa-border-radius-s);background-color:var(--huboffice-qr-bg);color:var(--huboffice-qr-fg);box-shadow:var(--wa-shadow-s);display:inline-flex}.qr-tool__qr-frame--skeleton{background-color:var(--wa-color-surface-lowered);box-shadow:none;position:relative}.qr-tool__qr-skeleton{width:216px;height:216px;display:block}.qr-tool__qr-skeleton::part(indicator){border-radius:var(--wa-border-radius-s)}.qr-tool__qr-placeholder-text{padding:var(--wa-space-m);text-align:center;font-size:var(--wa-font-size-s);color:var(--wa-color-text-quiet);pointer-events:none;justify-content:center;align-items:center;line-height:1.5;display:flex;position:absolute;inset:0}.qr-tool__qr-code{color:var(--huboffice-qr-fg);background-color:var(--huboffice-qr-bg);--corner-color:var(--huboffice-qr-fg)}.qr-tool__export-section{gap:var(--wa-space-s);padding:var(--wa-space-m);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);flex-direction:column;min-width:0;display:flex}.qr-tool__section-heading{font-size:var(--wa-font-size-xs);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-quiet);font-size:var(--wa-font-size-m);margin:0}.qr-tool__size-list{gap:var(--wa-space-xs);grid-template-columns:minmax(0,1fr);display:grid}.qr-tool__size-row{padding:var(--wa-space-xs) var(--wa-space-s);border:var(--wa-border-width-s) solid var(--wa-color-surface-border);border-radius:var(--wa-border-radius-m);background-color:var(--wa-color-surface-default);justify-content:space-between;align-items:center;gap:var(--wa-space-xs);min-width:0;min-height:92px;display:flex}.qr-tool__size-meta{gap:var(--wa-space-3xs);flex-direction:column;min-width:0;display:flex}.qr-tool__skeleton-line{height:1rem;display:block}.qr-tool__skeleton-line--title{width:2rem;height:1.35rem}.qr-tool__skeleton-line--sub{width:6rem}.qr-tool__skeleton-line--desc{width:8rem}.qr-tool__skeleton-btn{width:4.75rem;height:2.125rem;display:block}.qr-tool__skeleton-btn::part(indicator){border-radius:var(--wa-border-radius-s)}.qr-tool__size-badge{font-size:var(--wa-font-size-m);font-weight:var(--wa-font-weight-semibold);color:var(--wa-color-text-normal)}.qr-tool__size-px{font-size:var(--wa-font-size-s);color:var(--wa-color-text-normal);font-variant-numeric:tabular-nums}.qr-tool__size-desc{font-size:var(--wa-font-size-s);color:var(--wa-color-text-quiet)}.qr-tool__size-actions{align-items:center;gap:var(--wa-space-2xs);flex-shrink:0;display:inline-flex}@container (inline-size>=760px){.qr-tool{align-items:stretch;gap:var(--wa-space-m);grid-template-columns:minmax(320px,1fr) minmax(420px,1.25fr);display:grid}.qr-tool__input-card{grid-column:1}.qr-tool__output-column{grid-column:2}.qr-tool__textarea::part(textarea){min-height:220px}}@container (inline-size>=900px){.qr-tool__size-list{gap:var(--wa-space-s);grid-template-columns:repeat(3,minmax(0,1fr))}.qr-tool__size-row{justify-content:space-between;align-items:stretch;gap:var(--wa-space-s);flex-direction:column;min-height:148px}.qr-tool__size-actions{grid-template-columns:repeat(2,minmax(0,1fr));width:100%;display:grid}.qr-tool__skeleton-btn{width:100%}}`,L=216,R=class extends u{constructor(...e){super(...e),this.externalRequest=null,this.inputText=``,this.lastHandledRequestId=-1}static{this.styles=[l(I)]}willUpdate(e){super.willUpdate(e),this.lastHandledRequestId=_(e,this.externalRequest,this.lastHandledRequestId,e=>this.applyExternalInput(e))}applyExternalInput(e){this.inputText=h(e)}emitToast(e){v(this,`huboffice-toast`,{message:e})}getSourceCanvas(){return this.qrElement?.shadowRoot?.querySelector(`canvas`)??null}async handleDownload(e){let t=this.getSourceCanvas();if(!t){this.emitToast(`QRコードの生成を待ってから再度お試しください。`);return}try{let n=await F(t,e.size);y(M(e.size),n),this.emitToast(`${e.label}（${e.size}px）を保存しました。`)}catch{this.emitToast(`QRコード画像の保存に失敗しました。`)}}async handleCopyImage(e){let t=this.getSourceCanvas();if(!t){this.emitToast(`QRコードの生成を待ってから再度お試しください。`);return}if(typeof ClipboardItem>`u`||typeof navigator.clipboard?.write!=`function`){this.emitToast(`この環境では画像のクリップボードコピーに対応していません。`);return}try{let n=await F(t,e.size);await navigator.clipboard.write([new ClipboardItem({"image/png":n})]),this.emitToast(`${e.label}（${e.size}px）の画像をコピーしました。`)}catch{this.emitToast(`画像のクリップボードコピーに失敗しました。`)}}renderSizeRow(e){return s`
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
            size="s"
            variant="neutral"
            appearance="outlined"
            title="${e.label}（${e.size}px）を画像コピー"
            @click=${()=>void this.handleCopyImage(e)}
          >
            <wa-icon slot="start" name="copy-solid-full"></wa-icon>
            コピー
          </wa-button>
          <wa-button
            size="s"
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
    `}renderSkeletonSizeRow(){return s`
      <div class="qr-tool__size-row qr-tool__size-row--skeleton">
        <div class="qr-tool__size-meta">
          <wa-skeleton
            effect="none"
            class="qr-tool__skeleton-line qr-tool__skeleton-line--title"
          ></wa-skeleton>
          <wa-skeleton
            effect="none"
            class="qr-tool__skeleton-line qr-tool__skeleton-line--sub"
          ></wa-skeleton>
          <wa-skeleton
            effect="none"
            class="qr-tool__skeleton-line qr-tool__skeleton-line--desc"
          ></wa-skeleton>
        </div>
        <div class="qr-tool__size-actions">
          <wa-skeleton
            effect="none"
            class="qr-tool__skeleton-btn"
          ></wa-skeleton>
          <wa-skeleton
            effect="none"
            class="qr-tool__skeleton-btn"
          ></wa-skeleton>
        </div>
      </div>
    `}renderEmptySkeleton(){return s`
      <section
        class="qr-tool__preview-card"
        aria-label="QRコードプレビュー（未入力）"
      >
        <div class="qr-tool__qr-frame qr-tool__qr-frame--skeleton">
          <wa-skeleton effect="none" class="qr-tool__qr-skeleton"></wa-skeleton>
          <span class="qr-tool__qr-placeholder-text">
            URL やテキストを入力すると<br />QR コードを生成します
          </span>
        </div>
      </section>

      <section class="qr-tool__export-section" aria-label="サイズ別出力">
        <h2 class="qr-tool__section-heading">サイズ別に保存・コピー</h2>
        <div class="qr-tool__size-list" aria-hidden="true">
          ${A.map(()=>this.renderSkeletonSizeRow())}
        </div>
      </section>
    `}renderPreviewAndExports(){let e=j(this.inputText);return e.status===`empty`?this.renderEmptySkeleton():e.status===`too-long`?s`
        <wa-callout variant="danger" size="m">
          <wa-icon slot="icon" name="circle-exclamation-solid-full"></wa-icon>
          ${e.errorMessage}
        </wa-callout>
      `:s`
      <section class="qr-tool__preview-card" aria-label="QRコードプレビュー">
        <div class="qr-tool__qr-frame">
          <wa-qr-code
            id="qr-preview-code"
            class="qr-tool__qr-code"
            value=${this.inputText}
            size=${L}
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
          ${A.map(e=>this.renderSizeRow(e))}
        </div>
      </section>
    `}renderInputCard(){let e=j(this.inputText);return s`
      <section class="qr-tool__input-card">
        <div class="qr-tool__input-header">
          <label class="qr-tool__label" for="qr-text-input"
            >変換するテキスト / URL</label
          >
          <div class="qr-tool__input-meta">
            <span class="qr-tool__byte-count"
              >${e.byteLength} / ${k} B</span
            >
            ${this.inputText?s`
                    <wa-button
                      size="s"
                      variant="neutral"
                      appearance="plain"
                      aria-label="入力をクリア"
                      @click=${()=>{this.inputText=``}}
                    >
                      <wa-icon name="xmark-solid-full"></wa-icon>
                    </wa-button>
                  `:o}
          </div>
        </div>

        <wa-textarea
          id="qr-text-input"
          class="qr-tool__textarea"
          size="m"
          rows="6"
          resize="vertical"
          placeholder="URL や文字列を入力・貼り付け..."
          .value=${this.inputText}
          @input=${e=>{let t=e.target;this.inputText=t.value}}
        ></wa-textarea>
      </section>
    `}render(){return s`
      <div class="qr-tool">
        ${this.renderInputCard()}
        <div class="qr-tool__output-column">
          ${this.renderPreviewAndExports()}
        </div>
      </div>
    `}};g([d({attribute:!1})],R.prototype,`externalRequest`,void 0),g([m()],R.prototype,`inputText`,void 0),g([e(`#qr-preview-code`)],R.prototype,`qrElement`,void 0),R=g([p(`qr-generator-tool`)],R);export{R as QrGeneratorTool};