(function(){"use strict";var Ge=Object.defineProperty,qe=(e,t)=>{for(var r in t)Ge(e,r,{get:t[r],enumerable:!0})},$e={};qe($e,{analyzeMetafile:()=>mt,analyzeMetafileSync:()=>yt,build:()=>ze,buildSync:()=>gt,context:()=>ft,default:()=>xt,formatMessages:()=>ht,formatMessagesSync:()=>wt,initialize:()=>Je,stop:()=>bt,transform:()=>dt,transformSync:()=>pt,version:()=>ut});function Oe(e){let t=a=>{if(a===null)r.write8(0);else if(typeof a=="boolean")r.write8(1),r.write8(+a);else if(typeof a=="number")r.write8(2),r.write32(a|0);else if(typeof a=="string")r.write8(3),r.write(ee(a));else if(a instanceof Uint8Array)r.write8(4),r.write(a);else if(a instanceof Array){r.write8(5),r.write32(a.length);for(let m of a)t(m)}else{let m=Object.keys(a);r.write8(6),r.write32(m.length);for(let f of m)r.write(ee(f)),t(a[f])}},r=new Pe;return r.write32(0),r.write32(e.id<<1|+!e.isRequest),t(e.value),je(r.buf,r.len-4,0),r.buf.subarray(0,r.len)}function Ye(e){let t=()=>{switch(r.read8()){case 0:return null;case 1:return!!r.read8();case 2:return r.read32();case 3:return oe(r.read());case 4:return r.read();case 5:{let u=r.read32(),y=[];for(let l=0;l<u;l++)y.push(t());return y}case 6:{let u=r.read32(),y={};for(let l=0;l<u;l++)y[oe(r.read())]=t();return y}default:throw new Error("Invalid packet")}},r=new Pe(e),a=r.read32(),m=(a&1)===0;a>>>=1;let f=t();if(r.ptr!==e.length)throw new Error("Invalid packet");return{id:a,isRequest:m,value:f}}var Pe=class{constructor(e=new Uint8Array(1024)){this.buf=e,this.len=0,this.ptr=0}_write(e){if(this.len+e>this.buf.length){let t=new Uint8Array((this.len+e)*2);t.set(this.buf),this.buf=t}return this.len+=e,this.len-e}write8(e){let t=this._write(1);this.buf[t]=e}write32(e){let t=this._write(4);je(this.buf,e,t)}write(e){let t=this._write(4+e.length);je(this.buf,e.length,t),this.buf.set(e,t+4)}_read(e){if(this.ptr+e>this.buf.length)throw new Error("Invalid packet");return this.ptr+=e,this.ptr-e}read8(){return this.buf[this._read(1)]}read32(){return Ce(this.buf,this._read(4))}read(){let e=this.read32(),t=new Uint8Array(e),r=this._read(t.length);return t.set(this.buf.subarray(r,r+e)),t}},ee,oe,Te;if(typeof TextEncoder<"u"&&typeof TextDecoder<"u"){let e=new TextEncoder,t=new TextDecoder;ee=r=>e.encode(r),oe=r=>t.decode(r),Te='new TextEncoder().encode("")'}else if(typeof Buffer<"u")ee=e=>Buffer.from(e),oe=e=>{let{buffer:t,byteOffset:r,byteLength:a}=e;return Buffer.from(t,r,a).toString()},Te='Buffer.from("")';else throw new Error("No UTF-8 codec found");if(!(ee("")instanceof Uint8Array))throw new Error(`Invariant violation: "${Te} instanceof Uint8Array" is incorrectly false

This indicates that your JavaScript environment is broken. You cannot use
esbuild in this environment because esbuild relies on this invariant. This
is not a problem with esbuild. You need to fix your environment instead.
`);function Ce(e,t){return(e[t++]|e[t++]<<8|e[t++]<<16|e[t++]<<24)>>>0}function je(e,t,r){e[r++]=t,e[r++]=t>>8,e[r++]=t>>16,e[r++]=t>>24}var ne=String.fromCharCode;function Q(e,t,r){const a=e[t];let m=1,f=0;for(let u=0;u<t;u++)e[u]===10?(m++,f=0):f++;throw new SyntaxError(r||(t===e.length?"Unexpected end of input while parsing JSON":a>=32&&a<=126?`Unexpected character ${ne(a)} in JSON at position ${t} (line ${m}, column ${f})`:`Unexpected byte 0x${a.toString(16)} in JSON at position ${t} (line ${m}, column ${f})`))}function He(e){if(!(e instanceof Uint8Array))throw new Error("JSON input must be a Uint8Array");const t=[],r=[],a=[],m=e.length;let f=null,u=0,y,l=0;for(;l<m;){let v=e[l++];if(v<=32)continue;let x;switch(u===2&&f===null&&v!==34&&v!==125&&Q(e,--l),v){case 116:{(e[l++]!==114||e[l++]!==117||e[l++]!==101)&&Q(e,--l),x=!0;break}case 102:{(e[l++]!==97||e[l++]!==108||e[l++]!==115||e[l++]!==101)&&Q(e,--l),x=!1;break}case 110:{(e[l++]!==117||e[l++]!==108||e[l++]!==108)&&Q(e,--l),x=null;break}case 45:case 46:case 48:case 49:case 50:case 51:case 52:case 53:case 54:case 55:case 56:case 57:{let _=l;for(x=ne(v),v=e[l];;){switch(v){case 43:case 45:case 46:case 48:case 49:case 50:case 51:case 52:case 53:case 54:case 55:case 56:case 57:case 101:case 69:{x+=ne(v),v=e[++l];continue}}break}x=+x,isNaN(x)&&Q(e,--_,"Invalid number");break}case 34:{for(x="";l>=m&&Q(e,m),v=e[l++],v!==34;)if(v===92)switch(e[l++]){case 34:x+='"';break;case 47:x+="/";break;case 92:x+="\\";break;case 98:x+="\b";break;case 102:x+="\f";break;case 110:x+=`
`;break;case 114:x+="\r";break;case 116:x+="	";break;case 117:{let _=0;for(let M=0;M<4;M++)v=e[l++],_<<=4,v>=48&&v<=57?_|=v-48:v>=97&&v<=102?_|=v+-87:v>=65&&v<=70?_|=v+-55:Q(e,--l);x+=ne(_);break}default:Q(e,--l);break}else if(v<=127)x+=ne(v);else if((v&224)===192)x+=ne((v&31)<<6|e[l++]&63);else if((v&240)===224)x+=ne((v&15)<<12|(e[l++]&63)<<6|e[l++]&63);else if((v&248)==240){let _=(v&7)<<18|(e[l++]&63)<<12|(e[l++]&63)<<6|e[l++]&63;_>65535&&(_-=65536,x+=ne(_>>10&1023|55296),_=56320|_&1023),x+=ne(_)}x[0];break}case 91:{x=[],t.push(f),r.push(y),a.push(u),f=null,y=x,u=1;continue}case 123:{x={},t.push(f),r.push(y),a.push(u),f=null,y=x,u=2;continue}case 93:{u!==1&&Q(e,--l),x=y,f=t.pop(),y=r.pop(),u=a.pop();break}case 125:{u!==2&&Q(e,--l),x=y,f=t.pop(),y=r.pop(),u=a.pop();break}default:Q(e,--l)}for(v=e[l];v<=32;)v=e[++l];switch(u){case 0:{if(l===m)return x;break}case 1:{if(y.push(x),v===44){l++;continue}if(v===93)continue;break}case 2:{if(f===null){if(f=x,v===58){l++;continue}}else{if(y[f]=x,f=null,v===44){l++;continue}if(v===125)continue}break}}break}Q(e,l)}var G=JSON.stringify,Ue="warning",Ae="silent";function de(e,t){const r=[];for(const a of e){if(Y(a,t),a.indexOf(",")>=0)throw new Error(`Invalid ${t}: ${a}`);r.push(a)}return r.join(",")}var ye=()=>null,W=e=>typeof e=="boolean"?null:"a boolean",T=e=>typeof e=="string"?null:"a string",be=e=>e instanceof RegExp?null:"a RegExp object",ce=e=>typeof e=="number"&&e===(e|0)?null:"an integer",Ke=e=>typeof e=="number"&&e===(e|0)&&e>=0&&e<=65535?null:"a valid port number",Re=e=>typeof e=="function"?null:"a function",re=e=>Array.isArray(e)?null:"an array",q=e=>Array.isArray(e)&&e.every(t=>typeof t=="string")?null:"an array of strings",K=e=>typeof e=="object"&&e!==null&&!Array.isArray(e)?null:"an object",Qe=e=>typeof e=="object"&&e!==null?null:"an array or an object",Xe=e=>e instanceof WebAssembly.Module?null:"a WebAssembly.Module",De=e=>typeof e=="object"&&!Array.isArray(e)?null:"an object or null",Ie=e=>typeof e=="string"||typeof e=="boolean"?null:"a string or a boolean",Ze=e=>typeof e=="string"||typeof e=="object"&&e!==null&&!Array.isArray(e)?null:"a string or an object",Me=e=>typeof e=="string"||Array.isArray(e)&&e.every(t=>typeof t=="string")?null:"a string or an array of strings",Ne=e=>typeof e=="string"||e instanceof Uint8Array?null:"a string or a Uint8Array",et=e=>typeof e=="string"||e instanceof URL?null:"a string or a URL";function i(e,t,r,a){let m=e[r];if(t[r+""]=!0,m===void 0)return;let f=a(m);if(f!==null)throw new Error(`${G(r)} must be ${f}`);return m}function z(e,t,r){for(let a in e)if(!(a in t))throw new Error(`Invalid option ${r}: ${G(a)}`)}function tt(e){let t=Object.create(null),r=i(e,t,"wasmURL",et),a=i(e,t,"wasmModule",Xe),m=i(e,t,"worker",W);return z(e,t,"in initialize() call"),{wasmURL:r,wasmModule:a,worker:m}}function Fe(e){let t;if(e!==void 0){t=Object.create(null);for(let r in e){let a=e[r];if(typeof a=="string"||a===!1)t[r]=a;else throw new Error(`Expected ${G(r)} in mangle cache to map to either a string or false`)}}return t}function ve(e,t,r,a,m){let f=i(t,r,"color",W),u=i(t,r,"logLevel",T),y=i(t,r,"logLimit",ce),l=i(t,r,"logStyle",T);f!==void 0?e.push(`--color=${f}`):a&&e.push("--color=true"),e.push(`--log-level=${u||m}`),e.push(`--log-limit=${y||0}`),l&&e.push(`--log-style=${l}`)}function Y(e,t,r){if(typeof e!="string")throw new Error(`Expected value for ${t}${r!==void 0?" "+G(r):""} to be a string, got ${typeof e} instead`);return e}function Le(e,t,r){let a=i(t,r,"legalComments",T),m=i(t,r,"sourceRoot",T),f=i(t,r,"sourcesContent",W),u=i(t,r,"target",Me),y=i(t,r,"format",T),l=i(t,r,"globalName",T),v=i(t,r,"mangleProps",be),x=i(t,r,"reserveProps",be),_=i(t,r,"mangleQuoted",W),M=i(t,r,"minify",W),R=i(t,r,"minifySyntax",W),N=i(t,r,"minifyWhitespace",W),U=i(t,r,"minifyIdentifiers",W),A=i(t,r,"lineLimit",ce),$=i(t,r,"drop",q),V=i(t,r,"dropLabels",q),j=i(t,r,"charset",T),g=i(t,r,"treeShaking",W),o=i(t,r,"ignoreAnnotations",W),s=i(t,r,"jsx",T),d=i(t,r,"jsxFactory",T),w=i(t,r,"jsxFragment",T),O=i(t,r,"jsxImportSource",T),S=i(t,r,"jsxDev",W),h=i(t,r,"jsxSideEffects",W),p=i(t,r,"define",K),n=i(t,r,"logOverride",K),c=i(t,r,"supported",K),k=i(t,r,"pure",q),b=i(t,r,"keepNames",W),P=i(t,r,"platform",T),D=i(t,r,"tsconfigRaw",Ze),B=i(t,r,"absPaths",q);if(a&&e.push(`--legal-comments=${a}`),m!==void 0&&e.push(`--source-root=${m}`),f!==void 0&&e.push(`--sources-content=${f}`),u&&e.push(`--target=${de(Array.isArray(u)?u:[u],"target")}`),y&&e.push(`--format=${y}`),l&&e.push(`--global-name=${l}`),P&&e.push(`--platform=${P}`),D&&e.push(`--tsconfig-raw=${typeof D=="string"?D:JSON.stringify(D)}`),M&&e.push("--minify"),R&&e.push("--minify-syntax"),N&&e.push("--minify-whitespace"),U&&e.push("--minify-identifiers"),A&&e.push(`--line-limit=${A}`),j&&e.push(`--charset=${j}`),g!==void 0&&e.push(`--tree-shaking=${g}`),o&&e.push("--ignore-annotations"),$)for(let E of $)e.push(`--drop:${Y(E,"drop")}`);if(V&&e.push(`--drop-labels=${de(V,"drop label")}`),B&&e.push(`--abs-paths=${de(B,"abs paths")}`),v&&e.push(`--mangle-props=${Ee(v)}`),x&&e.push(`--reserve-props=${Ee(x)}`),_!==void 0&&e.push(`--mangle-quoted=${_}`),s&&e.push(`--jsx=${s}`),d&&e.push(`--jsx-factory=${d}`),w&&e.push(`--jsx-fragment=${w}`),O&&e.push(`--jsx-import-source=${O}`),S&&e.push("--jsx-dev"),h&&e.push("--jsx-side-effects"),p)for(let E in p){if(E.indexOf("=")>=0)throw new Error(`Invalid define: ${E}`);e.push(`--define:${E}=${Y(p[E],"define",E)}`)}if(n)for(let E in n){if(E.indexOf("=")>=0)throw new Error(`Invalid log override: ${E}`);e.push(`--log-override:${E}=${Y(n[E],"log override",E)}`)}if(c)for(let E in c){if(E.indexOf("=")>=0)throw new Error(`Invalid supported: ${E}`);const L=c[E];if(typeof L!="boolean")throw new Error(`Expected value for supported ${G(E)} to be a boolean, got ${typeof L} instead`);e.push(`--supported:${E}=${L}`)}if(k)for(let E of k)e.push(`--pure:${Y(E,"pure")}`);b&&e.push("--keep-names")}function nt(e,t,r,a,m){var f;let u=[],y=[],l=Object.create(null),v=null,x=null;ve(u,t,l,r,a),Le(u,t,l);let _=i(t,l,"sourcemap",Ie),M=i(t,l,"bundle",W),R=i(t,l,"splitting",W),N=i(t,l,"preserveSymlinks",W),U=i(t,l,"metafile",W),A=i(t,l,"outfile",T),$=i(t,l,"outdir",T),V=i(t,l,"outbase",T),j=i(t,l,"tsconfig",T),g=i(t,l,"resolveExtensions",q),o=i(t,l,"nodePaths",q),s=i(t,l,"mainFields",q),d=i(t,l,"conditions",q),w=i(t,l,"external",q),O=i(t,l,"packages",T),S=i(t,l,"alias",K),h=i(t,l,"loader",K),p=i(t,l,"outExtension",K),n=i(t,l,"publicPath",T),c=i(t,l,"entryNames",T),k=i(t,l,"chunkNames",T),b=i(t,l,"assetNames",T),P=i(t,l,"inject",q),D=i(t,l,"banner",K),B=i(t,l,"footer",K),E=i(t,l,"entryPoints",Qe),L=i(t,l,"absWorkingDir",T),F=i(t,l,"stdin",K),I=(f=i(t,l,"write",W))!=null?f:m,H=i(t,l,"allowOverwrite",W),J=i(t,l,"mangleCache",K);if(l.plugins=!0,z(t,l,`in ${e}() call`),_&&u.push(`--sourcemap${_===!0?"":`=${_}`}`),M&&u.push("--bundle"),H&&u.push("--allow-overwrite"),R&&u.push("--splitting"),N&&u.push("--preserve-symlinks"),U&&u.push("--metafile"),A&&u.push(`--outfile=${A}`),$&&u.push(`--outdir=${$}`),V&&u.push(`--outbase=${V}`),j&&u.push(`--tsconfig=${j}`),O&&u.push(`--packages=${O}`),g&&u.push(`--resolve-extensions=${de(g,"resolve extension")}`),n&&u.push(`--public-path=${n}`),c&&u.push(`--entry-names=${c}`),k&&u.push(`--chunk-names=${k}`),b&&u.push(`--asset-names=${b}`),s&&u.push(`--main-fields=${de(s,"main field")}`),d&&u.push(`--conditions=${de(d,"condition")}`),w)for(let C of w)u.push(`--external:${Y(C,"external")}`);if(S)for(let C in S){if(C.indexOf("=")>=0)throw new Error(`Invalid package name in alias: ${C}`);u.push(`--alias:${C}=${Y(S[C],"alias",C)}`)}if(D)for(let C in D){if(C.indexOf("=")>=0)throw new Error(`Invalid banner file type: ${C}`);u.push(`--banner:${C}=${Y(D[C],"banner",C)}`)}if(B)for(let C in B){if(C.indexOf("=")>=0)throw new Error(`Invalid footer file type: ${C}`);u.push(`--footer:${C}=${Y(B[C],"footer",C)}`)}if(P)for(let C of P)u.push(`--inject:${Y(C,"inject")}`);if(h)for(let C in h){if(C.indexOf("=")>=0)throw new Error(`Invalid loader extension: ${C}`);u.push(`--loader:${C}=${Y(h[C],"loader",C)}`)}if(p)for(let C in p){if(C.indexOf("=")>=0)throw new Error(`Invalid out extension: ${C}`);u.push(`--out-extension:${C}=${Y(p[C],"out extension",C)}`)}if(E)if(Array.isArray(E))for(let C=0,le=E.length;C<le;C++){let X=E[C];if(typeof X=="object"&&X!==null){let te=Object.create(null),ae=i(X,te,"in",T),Z=i(X,te,"out",T);if(z(X,te,"in entry point at index "+C),ae===void 0)throw new Error('Missing property "in" for entry point at index '+C);if(Z===void 0)throw new Error('Missing property "out" for entry point at index '+C);y.push([Z,ae])}else y.push(["",Y(X,"entry point at index "+C)])}else for(let C in E)y.push([C,Y(E[C],"entry point",C)]);if(F){let C=Object.create(null),le=i(F,C,"contents",Ne),X=i(F,C,"resolveDir",T),te=i(F,C,"sourcefile",T),ae=i(F,C,"loader",T);z(F,C,'in "stdin" object'),te&&u.push(`--sourcefile=${te}`),ae&&u.push(`--loader=${ae}`),X&&(x=X),typeof le=="string"?v=ee(le):le instanceof Uint8Array&&(v=le)}let ie=[];if(o)for(let C of o)C+="",ie.push(C);return{entries:y,flags:u,write:I,stdinContents:v,stdinResolveDir:x,absWorkingDir:L,nodePaths:ie,mangleCache:Fe(J)}}function rt(e,t,r,a){let m=[],f=Object.create(null);ve(m,t,f,r,a),Le(m,t,f);let u=i(t,f,"sourcemap",Ie),y=i(t,f,"sourcefile",T),l=i(t,f,"loader",T),v=i(t,f,"banner",T),x=i(t,f,"footer",T),_=i(t,f,"mangleCache",K);return z(t,f,`in ${e}() call`),u&&m.push(`--sourcemap=${u===!0?"external":u}`),y&&m.push(`--sourcefile=${y}`),l&&m.push(`--loader=${l}`),v&&m.push(`--banner=${v}`),x&&m.push(`--footer=${x}`),{flags:m,mangleCache:Fe(_)}}function st(e){const t={},r={didClose:!1,reason:""};let a={},m=0,f=0,u=new Uint8Array(16*1024),y=0,l=j=>{let g=y+j.length;if(g>u.length){let s=new Uint8Array(g*2);s.set(u),u=s}u.set(j,y),y+=j.length;let o=0;for(;o+4<=y;){let s=Ce(u,o);if(o+4+s>y)break;o+=4,N(u.subarray(o,o+s)),o+=s}o>0&&(u.copyWithin(0,o,y),y-=o)},v=j=>{r.didClose=!0,j&&(r.reason=": "+(j.message||j));const g="The service was stopped"+r.reason;for(let o in a)a[o](g,null);a={}},x=(j,g,o)=>{if(r.didClose)return o("The service is no longer running"+r.reason,null);let s=m++;a[s]=(d,w)=>{try{o(d,w)}finally{j&&j.unref()}},j&&j.ref(),e.writeToStdin(Oe({id:s,isRequest:!0,value:g}))},_=(j,g)=>{if(r.didClose)throw new Error("The service is no longer running"+r.reason);e.writeToStdin(Oe({id:j,isRequest:!1,value:g}))},M=async(j,g)=>{try{if(g.command==="ping"){_(j,{});return}if(typeof g.key=="number"){const o=t[g.key];if(!o)return;const s=o[g.command];if(s){await s(j,g);return}}throw new Error("Invalid command: "+g.command)}catch(o){const s=[ue(o,e,null,void 0,"")];try{_(j,{errors:s})}catch{}}},R=!0,N=j=>{if(R){R=!1;let o=String.fromCharCode(...j);if(o!=="0.28.2")throw new Error(`Cannot start service: Host version "0.28.2" does not match binary version ${G(o)}`);return}let g=Ye(j);if(g.isRequest)M(g.id,g.value);else{let o=a[g.id];delete a[g.id],g.value.error?o(g.value.error,{}):o(null,g.value)}};return{readFromStdout:l,afterClose:v,service:{buildOrContext:({callName:j,refs:g,options:o,isTTY:s,defaultWD:d,callback:w})=>{let O=0;const S=f++,h={},p={ref(){++O===1&&g&&g.ref()},unref(){--O===0&&(delete t[S],g&&g.unref())}};t[S]=h,p.ref(),it(j,S,x,_,p,e,h,o,s,d,(n,c)=>{try{w(n,c)}finally{p.unref()}})},transform:({callName:j,refs:g,input:o,options:s,isTTY:d,fs:w,callback:O})=>{const S=Ve();let h=p=>{try{if(typeof o!="string"&&!(o instanceof Uint8Array))throw new Error('The input to "transform" must be a string or a Uint8Array');let{flags:n,mangleCache:c}=rt(j,s,d,Ae),k={command:"transform",flags:n,inputFS:p!==null,input:p!==null?ee(p):typeof o=="string"?ee(o):o};c&&(k.mangleCache=c),x(g,k,(b,P)=>{if(b)return O(new Error(b),null);let D=he(P.errors,S),B=he(P.warnings,S),E=1,L=()=>{if(--E===0){let F={warnings:B,code:P.code,map:P.map,mangleCache:void 0,legalComments:void 0};"legalComments"in P&&(F.legalComments=P?.legalComments),P.mangleCache&&(F.mangleCache=P?.mangleCache),O(null,F)}};if(D.length>0)return O(ge("Transform failed",D,B),null);P.codeFS&&(E++,w.readFile(P.code,(F,I)=>{F!==null?O(F,null):(P.code=I,L())})),P.mapFS&&(E++,w.readFile(P.map,(F,I)=>{F!==null?O(F,null):(P.map=I,L())})),L()})}catch(n){let c=[];try{ve(c,s,{},d,Ae)}catch{}const k=ue(n,e,S,void 0,"");x(g,{command:"error",flags:c,error:k},()=>{k.detail=S.load(k.detail),O(ge("Transform failed",[k],[]),null)})}};if((typeof o=="string"||o instanceof Uint8Array)&&o.length>1024*1024){let p=h;h=()=>w.writeFile(o,p)}h(null)},formatMessages:({callName:j,refs:g,messages:o,options:s,callback:d})=>{if(!s)throw new Error(`Missing second argument in ${j}() call`);let w={},O=i(s,w,"kind",T),S=i(s,w,"color",W),h=i(s,w,"terminalWidth",ce),p=i(s,w,"logStyle",T);if(z(s,w,`in ${j}() call`),O===void 0)throw new Error(`Missing "kind" in ${j}() call`);if(O!=="error"&&O!=="warning")throw new Error(`Expected "kind" to be "error" or "warning" in ${j}() call`);let n={command:"format-msgs",messages:se(o,"messages",null,"",h),isWarning:O==="warning"};S!==void 0&&(n.color=S),h!==void 0&&(n.terminalWidth=h),p!==void 0&&(n.logStyle=p),x(g,n,(c,k)=>{if(c)return d(new Error(c),null);d(null,k.messages)})},analyzeMetafile:({callName:j,refs:g,metafile:o,options:s,callback:d})=>{s===void 0&&(s={});let w={},O=i(s,w,"color",W),S=i(s,w,"verbose",W);z(s,w,`in ${j}() call`);let h={command:"analyze-metafile",metafile:o};O!==void 0&&(h.color=O),S!==void 0&&(h.verbose=S),x(g,h,(p,n)=>{if(p)return d(new Error(p),null);d(null,n.result)})}}}}function it(e,t,r,a,m,f,u,y,l,v,x){const _=Ve(),M=e==="context",R=(A,$)=>{const V=[];try{ve(V,y,{},l,Ue)}catch{}const j=ue(A,f,_,void 0,$);r(m,{command:"error",flags:V,error:j},()=>{j.detail=_.load(j.detail),x(ge(M?"Context failed":"Build failed",[j],[]),null)})};let N;if(typeof y=="object"){const A=y.plugins;if(A!==void 0){if(!Array.isArray(A))return R(new Error('"plugins" must be an array'),"");N=A}}if(N&&N.length>0){if(f.isSync)return R(new Error("Cannot use plugins in synchronous API calls"),"");lt(t,r,a,m,f,u,y,N,_).then(A=>{if(!A.ok)return R(A.error,A.pluginName);try{U(A.requestPlugins,A.runOnEndCallbacks,A.scheduleOnDisposeCallbacks)}catch($){R($,"")}},A=>R(A,""));return}try{U(null,(A,$)=>$([],[]),()=>{})}catch(A){R(A,"")}function U(A,$,V){const j=f.hasFS,{entries:g,flags:o,write:s,stdinContents:d,stdinResolveDir:w,absWorkingDir:O,nodePaths:S,mangleCache:h}=nt(e,y,l,Ue,j);if(s&&!f.hasFS)throw new Error('The "write" option is unavailable in this environment');const p={command:"build",key:t,entries:g,flags:o,write:s,stdinContents:d,stdinResolveDir:w,absWorkingDir:O||v,nodePaths:S,context:M};A&&(p.plugins=A),h&&(p.mangleCache=h);const n=(b,P)=>{const D={errors:he(b.errors,_),warnings:he(b.warnings,_),outputFiles:void 0,metafile:void 0,mangleCache:void 0},B=D.errors.slice(),E=D.warnings.slice();b.outputFiles&&(D.outputFiles=b.outputFiles.map(ot)),b.metafile&&b.metafile.length&&(D.metafile=ct(b.metafile)),b.mangleCache&&(D.mangleCache=b.mangleCache),b.writeToStdout!==void 0&&console.log(oe(b.writeToStdout).replace(/\n$/,"")),$(D,(L,F)=>{if(B.length>0||L.length>0){const I=ge("Build failed",B.concat(L),E.concat(F));return P(I,null,L,F)}P(null,D,L,F)})};let c,k;M&&(u["on-end"]=(b,P)=>new Promise(D=>{n(P,(B,E,L,F)=>{const I={errors:L,warnings:F};k&&k(B,E),c=void 0,k=void 0,a(b,I),D()})})),r(m,p,(b,P)=>{if(b)return x(new Error(b),null);if(!M)return n(P,(E,L)=>(V(),x(E,L)));if(P.errors.length>0)return x(ge("Context failed",P.errors,P.warnings),null);let D=!1;const B={rebuild:()=>(c||(c=new Promise((E,L)=>{let F;k=(H,J)=>{F||(F=()=>H?L(H):E(J))};const I=()=>{r(m,{command:"rebuild",key:t},(J,ie)=>{J?L(new Error(J)):F?F():I()})};I()})),c),watch:(E={})=>new Promise((L,F)=>{if(!f.hasFS)throw new Error('Cannot use the "watch" API in this environment');const I={},H=i(E,I,"delay",ce);z(E,I,"in watch() call");const J={command:"watch",key:t};H&&(J.delay=H),r(m,J,ie=>{ie?F(new Error(ie)):L(void 0)})}),serve:(E={})=>new Promise((L,F)=>{if(!f.hasFS)throw new Error('Cannot use the "serve" API in this environment');const I={},H=i(E,I,"port",Ke),J=i(E,I,"host",T),ie=i(E,I,"servedir",T),C=i(E,I,"keyfile",T),le=i(E,I,"certfile",T),X=i(E,I,"fallback",T),te=i(E,I,"cors",K),ae=i(E,I,"onRequest",Re);z(E,I,"in serve() call");const Z={command:"serve",key:t,onRequest:!!ae};if(H!==void 0&&(Z.port=H),J!==void 0&&(Z.host=J),ie!==void 0&&(Z.servedir=ie),C!==void 0&&(Z.keyfile=C),le!==void 0&&(Z.certfile=le),X!==void 0&&(Z.fallback=X),te){const we={},me=i(te,we,"origin",Me);z(te,we,'on "cors" object'),Array.isArray(me)?Z.corsOrigin=me:me!==void 0&&(Z.corsOrigin=[me])}r(m,Z,(we,me)=>{if(we)return F(new Error(we));ae&&(u["serve-request"]=(_t,St)=>{ae(St.args),a(_t,{})}),L(me)})}),cancel:()=>new Promise(E=>{if(D)return E();r(m,{command:"cancel",key:t},()=>{E()})}),dispose:()=>new Promise(E=>{if(D)return E();D=!0,r(m,{command:"dispose",key:t},()=>{E(),V(),m.unref()})})};m.ref(),x(null,B)})}}var lt=async(e,t,r,a,m,f,u,y,l)=>{let v=[],x=[],_={},M={},R=[],N=0,U=0,A=[],$=!1;y=[...y];for(let g of y){let o={};if(typeof g!="object")throw new Error(`Plugin at index ${U} must be an object`);const s=i(g,o,"name",T);if(typeof s!="string"||s==="")throw new Error(`Plugin at index ${U} is missing a name`);try{let d=i(g,o,"setup",Re);if(typeof d!="function")throw new Error("Plugin is missing a setup function");z(g,o,`on plugin ${G(s)}`);let w={name:s,onStart:!1,onEnd:!1,onResolve:[],onLoad:[]};U++;let S=d({initialOptions:u,resolve:(h,p={})=>{if(!$)throw new Error('Cannot call "resolve" before plugin setup has completed');if(typeof h!="string")throw new Error("The path to resolve must be a string");let n=Object.create(null),c=i(p,n,"pluginName",T),k=i(p,n,"importer",T),b=i(p,n,"namespace",T),P=i(p,n,"resolveDir",T),D=i(p,n,"kind",T),B=i(p,n,"pluginData",ye),E=i(p,n,"with",K);return z(p,n,"in resolve() call"),new Promise((L,F)=>{const I={command:"resolve",path:h,key:e,pluginName:s};if(c!=null&&(I.pluginName=c),k!=null&&(I.importer=k),b!=null&&(I.namespace=b),P!=null&&(I.resolveDir=P),D!=null)I.kind=D;else throw new Error('Must specify "kind" when calling "resolve"');B!=null&&(I.pluginData=l.store(B)),E!=null&&(I.with=at(E,"with")),t(a,I,(H,J)=>{H!==null?F(new Error(H)):L({errors:he(J.errors,l),warnings:he(J.warnings,l),path:J.path,external:J.external,sideEffects:J.sideEffects,namespace:J.namespace,suffix:J.suffix,pluginData:l.load(J.pluginData)})})})},onStart(h){let p='This error came from the "onStart" callback registered here:',n=xe(new Error(p),m,"onStart");v.push({name:s,callback:h,note:n}),w.onStart=!0},onEnd(h){let p='This error came from the "onEnd" callback registered here:',n=xe(new Error(p),m,"onEnd");x.push({name:s,callback:h,note:n}),w.onEnd=!0},onResolve(h,p){let n='This error came from the "onResolve" callback registered here:',c=xe(new Error(n),m,"onResolve"),k={},b=i(h,k,"filter",be),P=i(h,k,"namespace",T);if(z(h,k,`in onResolve() call for plugin ${G(s)}`),b==null)throw new Error("onResolve() call is missing a filter");let D=N++;_[D]={name:s,callback:p,note:c},w.onResolve.push({id:D,filter:Ee(b),namespace:P||""})},onLoad(h,p){let n='This error came from the "onLoad" callback registered here:',c=xe(new Error(n),m,"onLoad"),k={},b=i(h,k,"filter",be),P=i(h,k,"namespace",T);if(z(h,k,`in onLoad() call for plugin ${G(s)}`),b==null)throw new Error("onLoad() call is missing a filter");let D=N++;M[D]={name:s,callback:p,note:c},w.onLoad.push({id:D,filter:Ee(b),namespace:P||""})},onDispose(h){R.push(h)},esbuild:m.esbuild});S&&await S,A.push(w)}catch(d){return{ok:!1,error:d,pluginName:s}}}f["on-start"]=async(g,o)=>{l.clear();let s={errors:[],warnings:[]};await Promise.all(v.map(async({name:d,callback:w,note:O})=>{try{let S=await w();if(S!=null){if(typeof S!="object")throw new Error(`Expected onStart() callback in plugin ${G(d)} to return an object`);let h={},p=i(S,h,"errors",re),n=i(S,h,"warnings",re);z(S,h,`from onStart() callback in plugin ${G(d)}`),p!=null&&s.errors.push(...se(p,"errors",l,d,void 0)),n!=null&&s.warnings.push(...se(n,"warnings",l,d,void 0))}}catch(S){s.errors.push(ue(S,m,l,O&&O(),d))}})),r(g,s)},f["on-resolve"]=async(g,o)=>{let s={},d="",w,O;for(let S of o.ids)try{({name:d,callback:w,note:O}=_[S]);let h=await w({path:o.path,importer:o.importer,namespace:o.namespace,resolveDir:o.resolveDir,kind:o.kind,pluginData:l.load(o.pluginData),with:o.with});if(h!=null){if(typeof h!="object")throw new Error(`Expected onResolve() callback in plugin ${G(d)} to return an object`);let p={},n=i(h,p,"pluginName",T),c=i(h,p,"path",T),k=i(h,p,"namespace",T),b=i(h,p,"suffix",T),P=i(h,p,"external",W),D=i(h,p,"sideEffects",W),B=i(h,p,"pluginData",ye),E=i(h,p,"errors",re),L=i(h,p,"warnings",re),F=i(h,p,"watchFiles",q),I=i(h,p,"watchDirs",q);z(h,p,`from onResolve() callback in plugin ${G(d)}`),s.id=S,n!=null&&(s.pluginName=n),c!=null&&(s.path=c),k!=null&&(s.namespace=k),b!=null&&(s.suffix=b),P!=null&&(s.external=P),D!=null&&(s.sideEffects=D),B!=null&&(s.pluginData=l.store(B)),E!=null&&(s.errors=se(E,"errors",l,d,void 0)),L!=null&&(s.warnings=se(L,"warnings",l,d,void 0)),F!=null&&(s.watchFiles=ke(F,"watchFiles")),I!=null&&(s.watchDirs=ke(I,"watchDirs"));break}}catch(h){s={id:S,errors:[ue(h,m,l,O&&O(),d)]};break}r(g,s)},f["on-load"]=async(g,o)=>{let s={},d="",w,O;for(let S of o.ids)try{({name:d,callback:w,note:O}=M[S]);let h=await w({path:o.path,namespace:o.namespace,suffix:o.suffix,pluginData:l.load(o.pluginData),with:o.with});if(h!=null){if(typeof h!="object")throw new Error(`Expected onLoad() callback in plugin ${G(d)} to return an object`);let p={},n=i(h,p,"pluginName",T),c=i(h,p,"contents",Ne),k=i(h,p,"resolveDir",T),b=i(h,p,"pluginData",ye),P=i(h,p,"loader",T),D=i(h,p,"errors",re),B=i(h,p,"warnings",re),E=i(h,p,"watchFiles",q),L=i(h,p,"watchDirs",q);z(h,p,`from onLoad() callback in plugin ${G(d)}`),s.id=S,n!=null&&(s.pluginName=n),c instanceof Uint8Array?s.contents=c:c!=null&&(s.contents=ee(c)),k!=null&&(s.resolveDir=k),b!=null&&(s.pluginData=l.store(b)),P!=null&&(s.loader=P),D!=null&&(s.errors=se(D,"errors",l,d,void 0)),B!=null&&(s.warnings=se(B,"warnings",l,d,void 0)),E!=null&&(s.watchFiles=ke(E,"watchFiles")),L!=null&&(s.watchDirs=ke(L,"watchDirs"));break}}catch(h){s={id:S,errors:[ue(h,m,l,O&&O(),d)]};break}r(g,s)};let V=(g,o)=>o([],[]);x.length>0&&(V=(g,o)=>{(async()=>{const s=[],d=[];for(const{name:w,callback:O,note:S}of x){let h,p;try{const n=await O(g);if(n!=null){if(typeof n!="object")throw new Error(`Expected onEnd() callback in plugin ${G(w)} to return an object`);let c={},k=i(n,c,"errors",re),b=i(n,c,"warnings",re);z(n,c,`from onEnd() callback in plugin ${G(w)}`),k!=null&&(h=se(k,"errors",l,w,void 0)),b!=null&&(p=se(b,"warnings",l,w,void 0))}}catch(n){h=[ue(n,m,l,S&&S(),w)]}if(h){s.push(...h);try{g.errors.push(...h)}catch{}}if(p){d.push(...p);try{g.warnings.push(...p)}catch{}}}o(s,d)})()});let j=()=>{for(const g of R)setTimeout(()=>g(),0)};return $=!0,{ok:!0,requestPlugins:A,runOnEndCallbacks:V,scheduleOnDisposeCallbacks:j}};function Ve(){const e=new Map;let t=0;return{clear(){e.clear()},load(r){return e.get(r)},store(r){if(r===void 0)return-1;const a=t++;return e.set(a,r),a}}}function xe(e,t,r){let a,m=!1;return()=>{if(m)return a;m=!0;try{let f=(e.stack+"").split(`
`);f.splice(1,1);let u=Be(t,f,r);if(u)return a={text:e.message,location:u},a}catch{}}}function ue(e,t,r,a,m){let f="Internal error",u=null;try{f=(e&&e.message||e)+""}catch{}try{u=Be(t,(e.stack+"").split(`
`),"")}catch{}return{id:"",pluginName:m,text:f,location:u,notes:a?[a]:[],detail:r?r.store(e):-1}}function Be(e,t,r){let a="    at ";if(e.readFileSync&&!t[0].startsWith(a)&&t[1].startsWith(a))for(let m=1;m<t.length;m++){let f=t[m];if(f.startsWith(a))for(f=f.slice(a.length);;){let u=/^(?:new |async )?\S+ \((.*)\)$/.exec(f);if(u){f=u[1];continue}if(u=/^eval at \S+ \((.*)\)(?:, \S+:\d+:\d+)?$/.exec(f),u){f=u[1];continue}if(u=/^(\S+):(\d+):(\d+)$/.exec(f),u){let y;try{y=e.readFileSync(u[1],"utf8")}catch{break}let l=y.split(/\r\n|\r|\n|\u2028|\u2029/)[+u[2]-1]||"",v=+u[3]-1,x=l.slice(v,v+r.length)===r?r.length:0;return{file:u[1],namespace:"file",line:+u[2],column:ee(l.slice(0,v)).length,length:ee(l.slice(v,v+x)).length,lineText:l+`
`+t.slice(1).join(`
`),suggestion:""}}break}}return null}function ge(e,t,r){let a=5;e+=t.length<1?"":` with ${t.length} error${t.length<2?"":"s"}:`+t.slice(0,a+1).map((f,u)=>{if(u===a)return`
...`;if(!f.location)return`
error: ${f.text}`;let{file:y,line:l,column:v}=f.location,x=f.pluginName?`[plugin: ${f.pluginName}] `:"";return`
${y}:${l}:${v}: ERROR: ${x}${f.text}`}).join("");let m=new Error(e);for(const[f,u]of[["errors",t],["warnings",r]])Object.defineProperty(m,f,{configurable:!0,enumerable:!0,get:()=>u,set:y=>Object.defineProperty(m,f,{configurable:!0,enumerable:!0,value:y})});return m}function he(e,t){for(const r of e)r.detail=t.load(r.detail);return e}function We(e,t,r){if(e==null)return null;let a={},m=i(e,a,"file",T),f=i(e,a,"namespace",T),u=i(e,a,"line",ce),y=i(e,a,"column",ce),l=i(e,a,"length",ce),v=i(e,a,"lineText",T),x=i(e,a,"suggestion",T);if(z(e,a,t),v){const _=v.slice(0,(y&&y>0?y:0)+(l&&l>0?l:0)+(r&&r>0?r:80));!/[\x7F-\uFFFF]/.test(_)&&!/\n/.test(v)&&(v=_)}return{file:m||"",namespace:f||"",line:u||0,column:y||0,length:l||0,lineText:v||"",suggestion:x||""}}function se(e,t,r,a,m){let f=[],u=0;for(const y of e){let l={},v=i(y,l,"id",T),x=i(y,l,"pluginName",T),_=i(y,l,"text",T),M=i(y,l,"location",De),R=i(y,l,"notes",re),N=i(y,l,"detail",ye),U=`in element ${u} of "${t}"`;z(y,l,U);let A=[];if(R)for(const $ of R){let V={},j=i($,V,"text",T),g=i($,V,"location",De);z($,V,U),A.push({text:j||"",location:We(g,U,m)})}f.push({id:v||"",pluginName:x||a,text:_||"",location:We(M,U,m),notes:A,detail:r?r.store(N):-1}),u++}return f}function ke(e,t){const r=[];for(const a of e){if(typeof a!="string")throw new Error(`${G(t)} must be an array of strings`);r.push(a)}return r}function at(e,t){const r=Object.create(null);for(const a in e){const m=e[a];if(typeof m!="string")throw new Error(`key ${G(a)} in object ${G(t)} must be a string`);r[a]=m}return r}function ot({path:e,contents:t,hash:r}){let a=null;return{path:e,contents:t,hash:r,get text(){const m=this.contents;return(a===null||m!==t)&&(t=m,a=oe(m)),a}}}function Ee(e){let t=e.source;return e.flags&&(t=`(?${e.flags})${t}`),t}function ct(e){let t;try{t=oe(e)}catch{return He(e)}return JSON.parse(t)}var ut="0.28.2",ze=e=>pe().build(e),ft=e=>pe().context(e),dt=(e,t)=>pe().transform(e,t),ht=(e,t)=>pe().formatMessages(e,t),mt=(e,t)=>pe().analyzeMetafile(e,t),gt=()=>{throw new Error('The "buildSync" API only works in node')},pt=()=>{throw new Error('The "transformSync" API only works in node')},wt=()=>{throw new Error('The "formatMessagesSync" API only works in node')},yt=()=>{throw new Error('The "analyzeMetafileSync" API only works in node')},bt=()=>(_e&&_e(),Promise.resolve()),fe,_e,Se,pe=()=>{if(Se)return Se;throw fe?new Error('You need to wait for the promise returned from "initialize" to be resolved before calling this'):new Error('You need to call "initialize" before calling this')},Je=e=>{e=tt(e||{});let t=e.wasmURL,r=e.wasmModule,a=e.worker!==!1;if(!t&&!r)throw new Error('Must provide either the "wasmURL" option or the "wasmModule" option');if(fe)throw new Error('Cannot call "initialize" more than once');return fe=vt(t||"",r,a),fe.catch(()=>{fe=void 0}),fe},vt=async(e,t,r)=>{let a,m;const f=new Promise(_=>m=_);if(r){let _=new Blob([`onmessage=((postMessage) => {
      // Copyright 2018 The Go Authors. All rights reserved.
      // Use of this source code is governed by a BSD-style
      // license that can be found in the LICENSE file.
      let onmessage;
      let globalThis = {};
      for (let o = self; o; o = Object.getPrototypeOf(o))
        for (let k of Object.getOwnPropertyNames(o))
          if (!(k in globalThis))
            Object.defineProperty(globalThis, k, { get: () => self[k] });
      "use strict";
      (() => {
        const enosys = () => {
          const err = new Error("not implemented");
          err.code = "ENOSYS";
          return err;
        };
        if (!globalThis.fs) {
          let outputBuf = "";
          globalThis.fs = {
            constants: { O_WRONLY: -1, O_RDWR: -1, O_CREAT: -1, O_TRUNC: -1, O_APPEND: -1, O_EXCL: -1, O_DIRECTORY: -1 },
            // unused
            writeSync(fd, buf) {
              outputBuf += decoder.decode(buf);
              const nl = outputBuf.lastIndexOf("\\n");
              if (nl != -1) {
                console.log(outputBuf.substring(0, nl));
                outputBuf = outputBuf.substring(nl + 1);
              }
              return buf.length;
            },
            write(fd, buf, offset, length, position, callback) {
              if (offset !== 0 || length !== buf.length || position !== null) {
                callback(enosys());
                return;
              }
              const n = this.writeSync(fd, buf);
              callback(null, n);
            },
            chmod(path, mode, callback) {
              callback(enosys());
            },
            chown(path, uid, gid, callback) {
              callback(enosys());
            },
            close(fd, callback) {
              callback(enosys());
            },
            fchmod(fd, mode, callback) {
              callback(enosys());
            },
            fchown(fd, uid, gid, callback) {
              callback(enosys());
            },
            fstat(fd, callback) {
              callback(enosys());
            },
            fsync(fd, callback) {
              callback(null);
            },
            ftruncate(fd, length, callback) {
              callback(enosys());
            },
            lchown(path, uid, gid, callback) {
              callback(enosys());
            },
            link(path, link, callback) {
              callback(enosys());
            },
            lstat(path, callback) {
              callback(enosys());
            },
            mkdir(path, perm, callback) {
              callback(enosys());
            },
            open(path, flags, mode, callback) {
              callback(enosys());
            },
            read(fd, buffer, offset, length, position, callback) {
              callback(enosys());
            },
            readdir(path, callback) {
              callback(enosys());
            },
            readlink(path, callback) {
              callback(enosys());
            },
            rename(from, to, callback) {
              callback(enosys());
            },
            rmdir(path, callback) {
              callback(enosys());
            },
            stat(path, callback) {
              callback(enosys());
            },
            symlink(path, link, callback) {
              callback(enosys());
            },
            truncate(path, length, callback) {
              callback(enosys());
            },
            unlink(path, callback) {
              callback(enosys());
            },
            utimes(path, atime, mtime, callback) {
              callback(enosys());
            }
          };
        }
        if (!globalThis.process) {
          globalThis.process = {
            getuid() {
              return -1;
            },
            getgid() {
              return -1;
            },
            geteuid() {
              return -1;
            },
            getegid() {
              return -1;
            },
            getgroups() {
              throw enosys();
            },
            pid: -1,
            ppid: -1,
            umask() {
              throw enosys();
            },
            cwd() {
              throw enosys();
            },
            chdir() {
              throw enosys();
            }
          };
        }
        if (!globalThis.path) {
          globalThis.path = {
            resolve(...pathSegments) {
              return pathSegments.join("/");
            }
          };
        }
        if (!globalThis.crypto) {
          throw new Error("globalThis.crypto is not available, polyfill required (crypto.getRandomValues only)");
        }
        if (!globalThis.performance) {
          throw new Error("globalThis.performance is not available, polyfill required (performance.now only)");
        }
        if (!globalThis.TextEncoder) {
          throw new Error("globalThis.TextEncoder is not available, polyfill required");
        }
        if (!globalThis.TextDecoder) {
          throw new Error("globalThis.TextDecoder is not available, polyfill required");
        }
        const encoder = new TextEncoder("utf-8");
        const decoder = new TextDecoder("utf-8");
        globalThis.Go = class {
          constructor() {
            this.argv = ["js"];
            this.env = {};
            this.exit = (code) => {
              if (code !== 0) {
                console.warn("exit code:", code);
              }
            };
            this._exitPromise = new Promise((resolve) => {
              this._resolveExitPromise = resolve;
            });
            this._pendingEvent = null;
            this._scheduledTimeouts = /* @__PURE__ */ new Map();
            this._nextCallbackTimeoutID = 1;
            const setInt64 = (addr, v) => {
              this.mem.setUint32(addr + 0, v, true);
              this.mem.setUint32(addr + 4, Math.floor(v / 4294967296), true);
            };
            const setInt32 = (addr, v) => {
              this.mem.setUint32(addr + 0, v, true);
            };
            const getInt64 = (addr) => {
              const low = this.mem.getUint32(addr + 0, true);
              const high = this.mem.getInt32(addr + 4, true);
              return low + high * 4294967296;
            };
            const loadValue = (addr) => {
              const f = this.mem.getFloat64(addr, true);
              if (f === 0) {
                return void 0;
              }
              if (!isNaN(f)) {
                return f;
              }
              const id = this.mem.getUint32(addr, true);
              return this._values[id];
            };
            const storeValue = (addr, v) => {
              const nanHead = 2146959360;
              if (typeof v === "number" && v !== 0) {
                if (isNaN(v)) {
                  this.mem.setUint32(addr + 4, nanHead, true);
                  this.mem.setUint32(addr, 0, true);
                  return;
                }
                this.mem.setFloat64(addr, v, true);
                return;
              }
              if (v === void 0) {
                this.mem.setFloat64(addr, 0, true);
                return;
              }
              let id = this._ids.get(v);
              if (id === void 0) {
                id = this._idPool.pop();
                if (id === void 0) {
                  id = this._values.length;
                }
                this._values[id] = v;
                this._goRefCounts[id] = 0;
                this._ids.set(v, id);
              }
              this._goRefCounts[id]++;
              let typeFlag = 0;
              switch (typeof v) {
                case "object":
                  if (v !== null) {
                    typeFlag = 1;
                  }
                  break;
                case "string":
                  typeFlag = 2;
                  break;
                case "symbol":
                  typeFlag = 3;
                  break;
                case "function":
                  typeFlag = 4;
                  break;
              }
              this.mem.setUint32(addr + 4, nanHead | typeFlag, true);
              this.mem.setUint32(addr, id, true);
            };
            const loadSlice = (addr) => {
              const array = getInt64(addr + 0);
              const len = getInt64(addr + 8);
              return new Uint8Array(this._inst.exports.mem.buffer, array, len);
            };
            const loadSliceOfValues = (addr) => {
              const array = getInt64(addr + 0);
              const len = getInt64(addr + 8);
              const a = new Array(len);
              for (let i = 0; i < len; i++) {
                a[i] = loadValue(array + i * 8);
              }
              return a;
            };
            const loadString = (addr) => {
              const saddr = getInt64(addr + 0);
              const len = getInt64(addr + 8);
              return decoder.decode(new DataView(this._inst.exports.mem.buffer, saddr, len));
            };
            const testCallExport = (a, b) => {
              this._inst.exports.testExport0();
              return this._inst.exports.testExport(a, b);
            };
            const timeOrigin = Date.now() - performance.now();
            this.importObject = {
              _gotest: {
                add: (a, b) => a + b,
                callExport: testCallExport
              },
              gojs: {
                // Go's SP does not change as long as no Go code is running. Some operations (e.g. calls, getters and setters)
                // may synchronously trigger a Go event handler. This makes Go code get executed in the middle of the imported
                // function. A goroutine can switch to a new stack if the current stack is too small (see morestack function).
                // This changes the SP, thus we have to update the SP used by the imported function.
                // func wasmExit(code int32)
                "runtime.wasmExit": (sp) => {
                  sp >>>= 0;
                  const code = this.mem.getInt32(sp + 8, true);
                  this.exited = true;
                  delete this._inst;
                  delete this._values;
                  delete this._goRefCounts;
                  delete this._ids;
                  delete this._idPool;
                  this.exit(code);
                },
                // func wasmWrite(fd uintptr, p unsafe.Pointer, n int32)
                "runtime.wasmWrite": (sp) => {
                  sp >>>= 0;
                  const fd = getInt64(sp + 8);
                  const p = getInt64(sp + 16);
                  const n = this.mem.getInt32(sp + 24, true);
                  globalThis.fs.writeSync(fd, new Uint8Array(this._inst.exports.mem.buffer, p, n));
                },
                // func resetMemoryDataView()
                "runtime.resetMemoryDataView": (sp) => {
                  sp >>>= 0;
                  this.mem = new DataView(this._inst.exports.mem.buffer);
                },
                // func nanotime1() int64
                "runtime.nanotime1": (sp) => {
                  sp >>>= 0;
                  setInt64(sp + 8, (timeOrigin + performance.now()) * 1e6);
                },
                // func walltime() (sec int64, nsec int32)
                "runtime.walltime": (sp) => {
                  sp >>>= 0;
                  const msec = (/* @__PURE__ */ new Date()).getTime();
                  setInt64(sp + 8, msec / 1e3);
                  this.mem.setInt32(sp + 16, msec % 1e3 * 1e6, true);
                },
                // func scheduleTimeoutEvent(delay int64) int32
                "runtime.scheduleTimeoutEvent": (sp) => {
                  sp >>>= 0;
                  const id = this._nextCallbackTimeoutID;
                  this._nextCallbackTimeoutID++;
                  this._scheduledTimeouts.set(id, setTimeout(
                    () => {
                      this._resume();
                      while (this._scheduledTimeouts.has(id)) {
                        console.warn("scheduleTimeoutEvent: missed timeout event");
                        this._resume();
                      }
                    },
                    getInt64(sp + 8)
                  ));
                  this.mem.setInt32(sp + 16, id, true);
                },
                // func clearTimeoutEvent(id int32)
                "runtime.clearTimeoutEvent": (sp) => {
                  sp >>>= 0;
                  const id = this.mem.getInt32(sp + 8, true);
                  clearTimeout(this._scheduledTimeouts.get(id));
                  this._scheduledTimeouts.delete(id);
                },
                // func getRandomData(r []byte)
                "runtime.getRandomData": (sp) => {
                  sp >>>= 0;
                  crypto.getRandomValues(loadSlice(sp + 8));
                },
                // func finalizeRef(v ref)
                "syscall/js.finalizeRef": (sp) => {
                  sp >>>= 0;
                  const id = this.mem.getUint32(sp + 8, true);
                  this._goRefCounts[id]--;
                  if (this._goRefCounts[id] === 0) {
                    const v = this._values[id];
                    this._values[id] = null;
                    this._ids.delete(v);
                    this._idPool.push(id);
                  }
                },
                // func stringVal(value string) ref
                "syscall/js.stringVal": (sp) => {
                  sp >>>= 0;
                  storeValue(sp + 24, loadString(sp + 8));
                },
                // func valueGet(v ref, p string) ref
                "syscall/js.valueGet": (sp) => {
                  sp >>>= 0;
                  const result = Reflect.get(loadValue(sp + 8), loadString(sp + 16));
                  sp = this._inst.exports.getsp() >>> 0;
                  storeValue(sp + 32, result);
                },
                // func valueSet(v ref, p string, x ref)
                "syscall/js.valueSet": (sp) => {
                  sp >>>= 0;
                  Reflect.set(loadValue(sp + 8), loadString(sp + 16), loadValue(sp + 32));
                },
                // func valueDelete(v ref, p string)
                "syscall/js.valueDelete": (sp) => {
                  sp >>>= 0;
                  Reflect.deleteProperty(loadValue(sp + 8), loadString(sp + 16));
                },
                // func valueIndex(v ref, i int) ref
                "syscall/js.valueIndex": (sp) => {
                  sp >>>= 0;
                  storeValue(sp + 24, Reflect.get(loadValue(sp + 8), getInt64(sp + 16)));
                },
                // valueSetIndex(v ref, i int, x ref)
                "syscall/js.valueSetIndex": (sp) => {
                  sp >>>= 0;
                  Reflect.set(loadValue(sp + 8), getInt64(sp + 16), loadValue(sp + 24));
                },
                // func valueCall(v ref, m string, args []ref) (ref, bool)
                "syscall/js.valueCall": (sp) => {
                  sp >>>= 0;
                  try {
                    const v = loadValue(sp + 8);
                    const m = Reflect.get(v, loadString(sp + 16));
                    const args = loadSliceOfValues(sp + 32);
                    const result = Reflect.apply(m, v, args);
                    sp = this._inst.exports.getsp() >>> 0;
                    storeValue(sp + 56, result);
                    this.mem.setUint8(sp + 64, 1);
                  } catch (err) {
                    sp = this._inst.exports.getsp() >>> 0;
                    storeValue(sp + 56, err);
                    this.mem.setUint8(sp + 64, 0);
                  }
                },
                // func valueInvoke(v ref, args []ref) (ref, bool)
                "syscall/js.valueInvoke": (sp) => {
                  sp >>>= 0;
                  try {
                    const v = loadValue(sp + 8);
                    const args = loadSliceOfValues(sp + 16);
                    const result = Reflect.apply(v, void 0, args);
                    sp = this._inst.exports.getsp() >>> 0;
                    storeValue(sp + 40, result);
                    this.mem.setUint8(sp + 48, 1);
                  } catch (err) {
                    sp = this._inst.exports.getsp() >>> 0;
                    storeValue(sp + 40, err);
                    this.mem.setUint8(sp + 48, 0);
                  }
                },
                // func valueNew(v ref, args []ref) (ref, bool)
                "syscall/js.valueNew": (sp) => {
                  sp >>>= 0;
                  try {
                    const v = loadValue(sp + 8);
                    const args = loadSliceOfValues(sp + 16);
                    const result = Reflect.construct(v, args);
                    sp = this._inst.exports.getsp() >>> 0;
                    storeValue(sp + 40, result);
                    this.mem.setUint8(sp + 48, 1);
                  } catch (err) {
                    sp = this._inst.exports.getsp() >>> 0;
                    storeValue(sp + 40, err);
                    this.mem.setUint8(sp + 48, 0);
                  }
                },
                // func valueLength(v ref) int
                "syscall/js.valueLength": (sp) => {
                  sp >>>= 0;
                  setInt64(sp + 16, parseInt(loadValue(sp + 8).length));
                },
                // valuePrepareString(v ref) (ref, int)
                "syscall/js.valuePrepareString": (sp) => {
                  sp >>>= 0;
                  const str = encoder.encode(String(loadValue(sp + 8)));
                  storeValue(sp + 16, str);
                  setInt64(sp + 24, str.length);
                },
                // valueLoadString(v ref, b []byte)
                "syscall/js.valueLoadString": (sp) => {
                  sp >>>= 0;
                  const str = loadValue(sp + 8);
                  loadSlice(sp + 16).set(str);
                },
                // func valueInstanceOf(v ref, t ref) bool
                "syscall/js.valueInstanceOf": (sp) => {
                  sp >>>= 0;
                  this.mem.setUint8(sp + 24, loadValue(sp + 8) instanceof loadValue(sp + 16) ? 1 : 0);
                },
                // func copyBytesToGo(dst []byte, src ref) (int, bool)
                "syscall/js.copyBytesToGo": (sp) => {
                  sp >>>= 0;
                  const dst = loadSlice(sp + 8);
                  const src = loadValue(sp + 32);
                  if (!(src instanceof Uint8Array || src instanceof Uint8ClampedArray)) {
                    this.mem.setUint8(sp + 48, 0);
                    return;
                  }
                  const toCopy = src.subarray(0, dst.length);
                  dst.set(toCopy);
                  setInt64(sp + 40, toCopy.length);
                  this.mem.setUint8(sp + 48, 1);
                },
                // func copyBytesToJS(dst ref, src []byte) (int, bool)
                "syscall/js.copyBytesToJS": (sp) => {
                  sp >>>= 0;
                  const dst = loadValue(sp + 8);
                  const src = loadSlice(sp + 16);
                  if (!(dst instanceof Uint8Array || dst instanceof Uint8ClampedArray)) {
                    this.mem.setUint8(sp + 48, 0);
                    return;
                  }
                  const toCopy = src.subarray(0, dst.length);
                  dst.set(toCopy);
                  setInt64(sp + 40, toCopy.length);
                  this.mem.setUint8(sp + 48, 1);
                },
                "debug": (value) => {
                  console.log(value);
                }
              }
            };
          }
          async run(instance) {
            if (!(instance instanceof WebAssembly.Instance)) {
              throw new Error("Go.run: WebAssembly.Instance expected");
            }
            this._inst = instance;
            this.mem = new DataView(this._inst.exports.mem.buffer);
            this._values = [
              // JS values that Go currently has references to, indexed by reference id
              NaN,
              0,
              null,
              true,
              false,
              globalThis,
              this
            ];
            this._goRefCounts = new Array(this._values.length).fill(Infinity);
            this._ids = /* @__PURE__ */ new Map([
              // mapping from JS values to reference ids
              [0, 1],
              [null, 2],
              [true, 3],
              [false, 4],
              [globalThis, 5],
              [this, 6]
            ]);
            this._idPool = [];
            this.exited = false;
            let offset = 4096;
            const strPtr = (str) => {
              const ptr = offset;
              const bytes = encoder.encode(str + "\\0");
              new Uint8Array(this.mem.buffer, offset, bytes.length).set(bytes);
              offset += bytes.length;
              if (offset % 8 !== 0) {
                offset += 8 - offset % 8;
              }
              return ptr;
            };
            const argc = this.argv.length;
            const argvPtrs = [];
            this.argv.forEach((arg) => {
              argvPtrs.push(strPtr(arg));
            });
            argvPtrs.push(0);
            const keys = Object.keys(this.env).sort();
            keys.forEach((key) => {
              argvPtrs.push(strPtr(\`\${key}=\${this.env[key]}\`));
            });
            argvPtrs.push(0);
            const argv = offset;
            argvPtrs.forEach((ptr) => {
              this.mem.setUint32(offset, ptr, true);
              this.mem.setUint32(offset + 4, 0, true);
              offset += 8;
            });
            const wasmMinDataAddr = 4096 + 8192;
            if (offset >= wasmMinDataAddr) {
              throw new Error("total length of command line and environment variables exceeds limit");
            }
            this._inst.exports.run(argc, argv);
            if (this.exited) {
              this._resolveExitPromise();
            }
            await this._exitPromise;
          }
          _resume() {
            if (this.exited) {
              throw new Error("Go program has already exited");
            }
            this._inst.exports.resume();
            if (this.exited) {
              this._resolveExitPromise();
            }
          }
          _makeFuncWrapper(id) {
            const go = this;
            return function() {
              const event = { id, this: this, args: arguments };
              go._pendingEvent = event;
              go._resume();
              return event.result;
            };
          }
        };
      })();
      onmessage = ({ data: wasm }) => {
        let decoder = new TextDecoder();
        let fs = globalThis.fs;
        let stderr = "";
        fs.writeSync = (fd, buffer) => {
          if (fd === 1) {
            postMessage(buffer);
          } else if (fd === 2) {
            stderr += decoder.decode(buffer);
            let parts = stderr.split("\\n");
            if (parts.length > 1) console.log(parts.slice(0, -1).join("\\n"));
            stderr = parts[parts.length - 1];
          } else {
            throw new Error("Bad write");
          }
          return buffer.length;
        };
        let stdin = [];
        let resumeStdin;
        let stdinPos = 0;
        onmessage = ({ data }) => {
          if (data.length > 0) {
            stdin.push(data);
            if (resumeStdin) resumeStdin();
          }
          return go;
        };
        fs.read = (fd, buffer, offset, length, position, callback) => {
          if (fd !== 0 || offset !== 0 || length !== buffer.length || position !== null) {
            throw new Error("Bad read");
          }
          if (stdin.length === 0) {
            resumeStdin = () => fs.read(fd, buffer, offset, length, position, callback);
            return;
          }
          let first = stdin[0];
          let count = Math.max(0, Math.min(length, first.length - stdinPos));
          buffer.set(first.subarray(stdinPos, stdinPos + count), offset);
          stdinPos += count;
          if (stdinPos === first.length) {
            stdin.shift();
            stdinPos = 0;
          }
          callback(null, count);
        };
        let go = new globalThis.Go();
        go.argv = ["", \`--service=\${"0.28.2"}\`];
        tryToInstantiateModule(wasm, go).then(
          (instance) => {
            postMessage(null);
            go.run(instance);
          },
          (error) => {
            postMessage(error);
          }
        );
        return go;
      };
      async function tryToInstantiateModule(wasm, go) {
        if (wasm instanceof WebAssembly.Module) {
          return WebAssembly.instantiate(wasm, go.importObject);
        }
        const res = await fetch(wasm);
        if (!res.ok) throw new Error(\`Failed to download \${JSON.stringify(wasm)}\`);
        if ("instantiateStreaming" in WebAssembly && /^application\\/wasm($|;)/i.test(res.headers.get("Content-Type") || "")) {
          const result2 = await WebAssembly.instantiateStreaming(res, go.importObject);
          return result2.instance;
        }
        const bytes = await res.arrayBuffer();
        const result = await WebAssembly.instantiate(bytes, go.importObject);
        return result.instance;
      }
      return (m) => onmessage(m);
    })(postMessage)`],{type:"text/javascript"});a=new Worker(URL.createObjectURL(_))}else{let _=(R=>{let N,U={};for(let $=self;$;$=Object.getPrototypeOf($))for(let V of Object.getOwnPropertyNames($))V in U||Object.defineProperty(U,V,{get:()=>self[V]});(()=>{const $=()=>{const g=new Error("not implemented");return g.code="ENOSYS",g};if(!U.fs){let g="";U.fs={constants:{O_WRONLY:-1,O_RDWR:-1,O_CREAT:-1,O_TRUNC:-1,O_APPEND:-1,O_EXCL:-1,O_DIRECTORY:-1},writeSync(o,s){g+=j.decode(s);const d=g.lastIndexOf(`
`);return d!=-1&&(console.log(g.substring(0,d)),g=g.substring(d+1)),s.length},write(o,s,d,w,O,S){if(d!==0||w!==s.length||O!==null){S($());return}const h=this.writeSync(o,s);S(null,h)},chmod(o,s,d){d($())},chown(o,s,d,w){w($())},close(o,s){s($())},fchmod(o,s,d){d($())},fchown(o,s,d,w){w($())},fstat(o,s){s($())},fsync(o,s){s(null)},ftruncate(o,s,d){d($())},lchown(o,s,d,w){w($())},link(o,s,d){d($())},lstat(o,s){s($())},mkdir(o,s,d){d($())},open(o,s,d,w){w($())},read(o,s,d,w,O,S){S($())},readdir(o,s){s($())},readlink(o,s){s($())},rename(o,s,d){d($())},rmdir(o,s){s($())},stat(o,s){s($())},symlink(o,s,d){d($())},truncate(o,s,d){d($())},unlink(o,s){s($())},utimes(o,s,d,w){w($())}}}if(U.process||(U.process={getuid(){return-1},getgid(){return-1},geteuid(){return-1},getegid(){return-1},getgroups(){throw $()},pid:-1,ppid:-1,umask(){throw $()},cwd(){throw $()},chdir(){throw $()}}),U.path||(U.path={resolve(...g){return g.join("/")}}),!U.crypto)throw new Error("globalThis.crypto is not available, polyfill required (crypto.getRandomValues only)");if(!U.performance)throw new Error("globalThis.performance is not available, polyfill required (performance.now only)");if(!U.TextEncoder)throw new Error("globalThis.TextEncoder is not available, polyfill required");if(!U.TextDecoder)throw new Error("globalThis.TextDecoder is not available, polyfill required");const V=new TextEncoder("utf-8"),j=new TextDecoder("utf-8");U.Go=class{constructor(){this.argv=["js"],this.env={},this.exit=n=>{n!==0&&console.warn("exit code:",n)},this._exitPromise=new Promise(n=>{this._resolveExitPromise=n}),this._pendingEvent=null,this._scheduledTimeouts=new Map,this._nextCallbackTimeoutID=1;const g=(n,c)=>{this.mem.setUint32(n+0,c,!0),this.mem.setUint32(n+4,Math.floor(c/4294967296),!0)},o=n=>{const c=this.mem.getUint32(n+0,!0),k=this.mem.getInt32(n+4,!0);return c+k*4294967296},s=n=>{const c=this.mem.getFloat64(n,!0);if(c===0)return;if(!isNaN(c))return c;const k=this.mem.getUint32(n,!0);return this._values[k]},d=(n,c)=>{if(typeof c=="number"&&c!==0){if(isNaN(c)){this.mem.setUint32(n+4,2146959360,!0),this.mem.setUint32(n,0,!0);return}this.mem.setFloat64(n,c,!0);return}if(c===void 0){this.mem.setFloat64(n,0,!0);return}let b=this._ids.get(c);b===void 0&&(b=this._idPool.pop(),b===void 0&&(b=this._values.length),this._values[b]=c,this._goRefCounts[b]=0,this._ids.set(c,b)),this._goRefCounts[b]++;let P=0;switch(typeof c){case"object":c!==null&&(P=1);break;case"string":P=2;break;case"symbol":P=3;break;case"function":P=4;break}this.mem.setUint32(n+4,2146959360|P,!0),this.mem.setUint32(n,b,!0)},w=n=>{const c=o(n+0),k=o(n+8);return new Uint8Array(this._inst.exports.mem.buffer,c,k)},O=n=>{const c=o(n+0),k=o(n+8),b=new Array(k);for(let P=0;P<k;P++)b[P]=s(c+P*8);return b},S=n=>{const c=o(n+0),k=o(n+8);return j.decode(new DataView(this._inst.exports.mem.buffer,c,k))},h=(n,c)=>(this._inst.exports.testExport0(),this._inst.exports.testExport(n,c)),p=Date.now()-performance.now();this.importObject={_gotest:{add:(n,c)=>n+c,callExport:h},gojs:{"runtime.wasmExit":n=>{n>>>=0;const c=this.mem.getInt32(n+8,!0);this.exited=!0,delete this._inst,delete this._values,delete this._goRefCounts,delete this._ids,delete this._idPool,this.exit(c)},"runtime.wasmWrite":n=>{n>>>=0;const c=o(n+8),k=o(n+16),b=this.mem.getInt32(n+24,!0);U.fs.writeSync(c,new Uint8Array(this._inst.exports.mem.buffer,k,b))},"runtime.resetMemoryDataView":n=>{this.mem=new DataView(this._inst.exports.mem.buffer)},"runtime.nanotime1":n=>{n>>>=0,g(n+8,(p+performance.now())*1e6)},"runtime.walltime":n=>{n>>>=0;const c=new Date().getTime();g(n+8,c/1e3),this.mem.setInt32(n+16,c%1e3*1e6,!0)},"runtime.scheduleTimeoutEvent":n=>{n>>>=0;const c=this._nextCallbackTimeoutID;this._nextCallbackTimeoutID++,this._scheduledTimeouts.set(c,setTimeout(()=>{for(this._resume();this._scheduledTimeouts.has(c);)console.warn("scheduleTimeoutEvent: missed timeout event"),this._resume()},o(n+8))),this.mem.setInt32(n+16,c,!0)},"runtime.clearTimeoutEvent":n=>{n>>>=0;const c=this.mem.getInt32(n+8,!0);clearTimeout(this._scheduledTimeouts.get(c)),this._scheduledTimeouts.delete(c)},"runtime.getRandomData":n=>{n>>>=0,crypto.getRandomValues(w(n+8))},"syscall/js.finalizeRef":n=>{n>>>=0;const c=this.mem.getUint32(n+8,!0);if(this._goRefCounts[c]--,this._goRefCounts[c]===0){const k=this._values[c];this._values[c]=null,this._ids.delete(k),this._idPool.push(c)}},"syscall/js.stringVal":n=>{n>>>=0,d(n+24,S(n+8))},"syscall/js.valueGet":n=>{n>>>=0;const c=Reflect.get(s(n+8),S(n+16));n=this._inst.exports.getsp()>>>0,d(n+32,c)},"syscall/js.valueSet":n=>{n>>>=0,Reflect.set(s(n+8),S(n+16),s(n+32))},"syscall/js.valueDelete":n=>{n>>>=0,Reflect.deleteProperty(s(n+8),S(n+16))},"syscall/js.valueIndex":n=>{n>>>=0,d(n+24,Reflect.get(s(n+8),o(n+16)))},"syscall/js.valueSetIndex":n=>{n>>>=0,Reflect.set(s(n+8),o(n+16),s(n+24))},"syscall/js.valueCall":n=>{n>>>=0;try{const c=s(n+8),k=Reflect.get(c,S(n+16)),b=O(n+32),P=Reflect.apply(k,c,b);n=this._inst.exports.getsp()>>>0,d(n+56,P),this.mem.setUint8(n+64,1)}catch(c){n=this._inst.exports.getsp()>>>0,d(n+56,c),this.mem.setUint8(n+64,0)}},"syscall/js.valueInvoke":n=>{n>>>=0;try{const c=s(n+8),k=O(n+16),b=Reflect.apply(c,void 0,k);n=this._inst.exports.getsp()>>>0,d(n+40,b),this.mem.setUint8(n+48,1)}catch(c){n=this._inst.exports.getsp()>>>0,d(n+40,c),this.mem.setUint8(n+48,0)}},"syscall/js.valueNew":n=>{n>>>=0;try{const c=s(n+8),k=O(n+16),b=Reflect.construct(c,k);n=this._inst.exports.getsp()>>>0,d(n+40,b),this.mem.setUint8(n+48,1)}catch(c){n=this._inst.exports.getsp()>>>0,d(n+40,c),this.mem.setUint8(n+48,0)}},"syscall/js.valueLength":n=>{n>>>=0,g(n+16,parseInt(s(n+8).length))},"syscall/js.valuePrepareString":n=>{n>>>=0;const c=V.encode(String(s(n+8)));d(n+16,c),g(n+24,c.length)},"syscall/js.valueLoadString":n=>{n>>>=0;const c=s(n+8);w(n+16).set(c)},"syscall/js.valueInstanceOf":n=>{n>>>=0,this.mem.setUint8(n+24,s(n+8)instanceof s(n+16)?1:0)},"syscall/js.copyBytesToGo":n=>{n>>>=0;const c=w(n+8),k=s(n+32);if(!(k instanceof Uint8Array||k instanceof Uint8ClampedArray)){this.mem.setUint8(n+48,0);return}const b=k.subarray(0,c.length);c.set(b),g(n+40,b.length),this.mem.setUint8(n+48,1)},"syscall/js.copyBytesToJS":n=>{n>>>=0;const c=s(n+8),k=w(n+16);if(!(c instanceof Uint8Array||c instanceof Uint8ClampedArray)){this.mem.setUint8(n+48,0);return}const b=k.subarray(0,c.length);c.set(b),g(n+40,b.length),this.mem.setUint8(n+48,1)},debug:n=>{console.log(n)}}}}async run(g){if(!(g instanceof WebAssembly.Instance))throw new Error("Go.run: WebAssembly.Instance expected");this._inst=g,this.mem=new DataView(this._inst.exports.mem.buffer),this._values=[NaN,0,null,!0,!1,U,this],this._goRefCounts=new Array(this._values.length).fill(1/0),this._ids=new Map([[0,1],[null,2],[!0,3],[!1,4],[U,5],[this,6]]),this._idPool=[],this.exited=!1;let o=4096;const s=p=>{const n=o,c=V.encode(p+"\0");return new Uint8Array(this.mem.buffer,o,c.length).set(c),o+=c.length,o%8!==0&&(o+=8-o%8),n},d=this.argv.length,w=[];this.argv.forEach(p=>{w.push(s(p))}),w.push(0),Object.keys(this.env).sort().forEach(p=>{w.push(s(`${p}=${this.env[p]}`))}),w.push(0);const S=o;if(w.forEach(p=>{this.mem.setUint32(o,p,!0),this.mem.setUint32(o+4,0,!0),o+=8}),o>=12288)throw new Error("total length of command line and environment variables exceeds limit");this._inst.exports.run(d,S),this.exited&&this._resolveExitPromise(),await this._exitPromise}_resume(){if(this.exited)throw new Error("Go program has already exited");this._inst.exports.resume(),this.exited&&this._resolveExitPromise()}_makeFuncWrapper(g){const o=this;return function(){const s={id:g,this:this,args:arguments};return o._pendingEvent=s,o._resume(),s.result}}}})(),N=({data:$})=>{let V=new TextDecoder,j=U.fs,g="";j.writeSync=(O,S)=>{if(O===1)R(S);else if(O===2){g+=V.decode(S);let h=g.split(`
`);h.length>1&&console.log(h.slice(0,-1).join(`
`)),g=h[h.length-1]}else throw new Error("Bad write");return S.length};let o=[],s,d=0;N=({data:O})=>(O.length>0&&(o.push(O),s&&s()),w),j.read=(O,S,h,p,n,c)=>{if(O!==0||h!==0||p!==S.length||n!==null)throw new Error("Bad read");if(o.length===0){s=()=>j.read(O,S,h,p,n,c);return}let k=o[0],b=Math.max(0,Math.min(p,k.length-d));S.set(k.subarray(d,d+b),h),d+=b,d===k.length&&(o.shift(),d=0),c(null,b)};let w=new U.Go;return w.argv=["","--service=0.28.2"],A($,w).then(O=>{R(null),w.run(O)},O=>{R(O)}),w};async function A($,V){if($ instanceof WebAssembly.Module)return WebAssembly.instantiate($,V.importObject);const j=await fetch($);if(!j.ok)throw new Error(`Failed to download ${JSON.stringify($)}`);if("instantiateStreaming"in WebAssembly&&/^application\/wasm($|;)/i.test(j.headers.get("Content-Type")||""))return(await WebAssembly.instantiateStreaming(j,V.importObject)).instance;const g=await j.arrayBuffer();return(await WebAssembly.instantiate(g,V.importObject)).instance}return $=>N($)})(R=>a.onmessage({data:R})),M;a={onmessage:null,postMessage:R=>setTimeout(()=>{try{M=_({data:R})}catch(N){m(N)}}),terminate(){if(M)for(let R of M._scheduledTimeouts.values())clearTimeout(R)}}}let u,y;const l=new Promise((_,M)=>{u=_,y=M});a.onmessage=({data:_})=>{a.onmessage=({data:M})=>v(M),_?y(_):u()},a.postMessage(t||new URL(e,location.href).toString());let{readFromStdout:v,service:x}=st({writeToStdin(_){a.postMessage(_)},isSync:!1,hasFS:!1,esbuild:$e});await l,_e=()=>{a.terminate(),fe=void 0,_e=void 0,Se=void 0},Se={build:_=>new Promise((M,R)=>{f.then(R),x.buildOrContext({callName:"build",refs:null,options:_,isTTY:!1,defaultWD:"/",callback:(N,U)=>N?R(N):M(U)})}),context:_=>new Promise((M,R)=>{f.then(R),x.buildOrContext({callName:"context",refs:null,options:_,isTTY:!1,defaultWD:"/",callback:(N,U)=>N?R(N):M(U)})}),transform:(_,M)=>new Promise((R,N)=>{f.then(N),x.transform({callName:"transform",refs:null,input:_,options:M||{},isTTY:!1,fs:{readFile(U,A){A(new Error("Internal error"),null)},writeFile(U,A){A(null)}},callback:(U,A)=>U?N(U):R(A)})}),formatMessages:(_,M)=>new Promise((R,N)=>{f.then(N),x.formatMessages({callName:"formatMessages",refs:null,messages:_,options:M,callback:(U,A)=>U?N(U):R(A)})}),analyzeMetafile:(_,M)=>new Promise((R,N)=>{f.then(N),x.analyzeMetafile({callName:"analyzeMetafile",refs:null,metafile:typeof _=="string"?_:JSON.stringify(_),options:M,callback:(U,A)=>U?N(U):R(A)})})}},xt=$e;const kt=new Set(["three","three/webgpu","three/tsl","three-mesh-bvh","polygon-clipping","delaunator"]);function Et(e){return{name:"walk",setup(t){t.onResolve({filter:/.*/},({path:r,importer:a})=>{if(kt.has(r))return{path:r,namespace:"deps"};if(a&&!r.startsWith("."))throw Error("Only local imports are available");const m="https://walk.invalid/",f=new URL(r,new URL(a,m));if(f.origin!=="https://walk.invalid")throw Error("Invalid import");const u=f.pathname.slice(1);if(!Object.hasOwn(e,u))throw Error("Unknown file "+u);return{path:u,namespace:f.search==="?raw"?"raw":"walk"}}),t.onLoad({filter:/.*/,namespace:"deps"},({path:r})=>({contents:"module.exports=globalThis.__shibatiModules["+JSON.stringify(r)+"]",loader:"js"})),t.onLoad({filter:/.*/,namespace:"raw"},({path:r})=>({contents:e[r],loader:"text"})),t.onLoad({filter:/.*/,namespace:"walk"},({path:r})=>{let a=e[r];const m=r.slice(r.lastIndexOf(".")+1),f={js:"js",css:"css",svg:"dataurl",wgsl:"text"}[m];if(!f)throw Error("Unrecognised file type");return f==="js"&&(a=a.replace(/new URL\(\s*['"]\.\/(lights|human)\.worker\.js['"]\s*,\s*import\.meta\.url\s*\)/g,(u,y)=>"globalThis.__workers."+y),a=a.replace(/new Worker\((globalThis\.__workers\.\w+),\s*\{type:['"]module['"]}\)/g,"new Worker($1)")),{contents:a,loader:f}})}}}self.onmessage=async({data:{files:e,wasmURL:t}})=>{try{await Je({wasmURL:t,worker:!1});const r=await ze({entryPoints:{main:"src/main.js",lights:"src/lights.worker.js",human:"src/human.worker.js",style:"src/style.css"},write:!1,bundle:!0,outdir:"/bundle",platform:"browser",target:"es2022",format:"iife",logLevel:"silent",charset:"utf8",metafile:!0,legalComments:"none",define:{"import.meta.env":JSON.stringify({DEV:!1,BASE_URL:"./"}),"import.meta.hot":"undefined","import.meta.env.DEV":"false","import.meta.env.WALK_PREVIEW":"true"},plugins:[Et(e)]}),a=Object.fromEntries(r.outputFiles.map(f=>[f.path.split("/").pop(),f.text])),m=Object.keys(r.metafile.inputs).map(f=>f.replace(/^\w+:/,""));self.postMessage({output:a,dependencies:m})}catch(r){const a=r.errors?.[0]?.location;self.postMessage({failed:!0,path:a?.file?.replace(/^\w+:/,"")??"",line:a?.line??0})}}})();
