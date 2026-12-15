(function(){"use strict";var Ge=Object.defineProperty,qe=(e,t)=>{for(var r in t)Ge(e,r,{get:t[r],enumerable:!0})},$e={};qe($e,{analyzeMetafile:()=>mt,analyzeMetafileSync:()=>yt,build:()=>ft,buildSync:()=>gt,context:()=>dt,default:()=>xt,formatMessages:()=>ht,formatMessagesSync:()=>wt,initialize:()=>Je,stop:()=>bt,transform:()=>ze,transformSync:()=>pt,version:()=>ut});function Oe(e){let t=o=>{if(o===null)r.write8(0);else if(typeof o=="boolean")r.write8(1),r.write8(+o);else if(typeof o=="number")r.write8(2),r.write32(o|0);else if(typeof o=="string")r.write8(3),r.write(ee(o));else if(o instanceof Uint8Array)r.write8(4),r.write(o);else if(o instanceof Array){r.write8(5),r.write32(o.length);for(let m of o)t(m)}else{let m=Object.keys(o);r.write8(6),r.write32(m.length);for(let f of m)r.write(ee(f)),t(o[f])}},r=new Ce;return r.write32(0),r.write32(e.id<<1|+!e.isRequest),t(e.value),je(r.buf,r.len-4,0),r.buf.subarray(0,r.len)}function Ye(e){let t=()=>{switch(r.read8()){case 0:return null;case 1:return!!r.read8();case 2:return r.read32();case 3:return oe(r.read());case 4:return r.read();case 5:{let u=r.read32(),y=[];for(let l=0;l<u;l++)y.push(t());return y}case 6:{let u=r.read32(),y={};for(let l=0;l<u;l++)y[oe(r.read())]=t();return y}default:throw new Error("Invalid packet")}},r=new Ce(e),o=r.read32(),m=(o&1)===0;o>>>=1;let f=t();if(r.ptr!==e.length)throw new Error("Invalid packet");return{id:o,isRequest:m,value:f}}var Ce=class{constructor(e=new Uint8Array(1024)){this.buf=e,this.len=0,this.ptr=0}_write(e){if(this.len+e>this.buf.length){let t=new Uint8Array((this.len+e)*2);t.set(this.buf),this.buf=t}return this.len+=e,this.len-e}write8(e){let t=this._write(1);this.buf[t]=e}write32(e){let t=this._write(4);je(this.buf,e,t)}write(e){let t=this._write(4+e.length);je(this.buf,e.length,t),this.buf.set(e,t+4)}_read(e){if(this.ptr+e>this.buf.length)throw new Error("Invalid packet");return this.ptr+=e,this.ptr-e}read8(){return this.buf[this._read(1)]}read32(){return Pe(this.buf,this._read(4))}read(){let e=this.read32(),t=new Uint8Array(e),r=this._read(t.length);return t.set(this.buf.subarray(r,r+e)),t}},ee,oe,Te;if(typeof TextEncoder<"u"&&typeof TextDecoder<"u"){let e=new TextEncoder,t=new TextDecoder;ee=r=>e.encode(r),oe=r=>t.decode(r),Te='new TextEncoder().encode("")'}else if(typeof Buffer<"u")ee=e=>Buffer.from(e),oe=e=>{let{buffer:t,byteOffset:r,byteLength:o}=e;return Buffer.from(t,r,o).toString()},Te='Buffer.from("")';else throw new Error("No UTF-8 codec found");if(!(ee("")instanceof Uint8Array))throw new Error(`Invariant violation: "${Te} instanceof Uint8Array" is incorrectly false

This indicates that your JavaScript environment is broken. You cannot use
esbuild in this environment because esbuild relies on this invariant. This
is not a problem with esbuild. You need to fix your environment instead.
`);function Pe(e,t){return(e[t++]|e[t++]<<8|e[t++]<<16|e[t++]<<24)>>>0}function je(e,t,r){e[r++]=t,e[r++]=t>>8,e[r++]=t>>16,e[r++]=t>>24}var ne=String.fromCharCode;function Q(e,t,r){const o=e[t];let m=1,f=0;for(let u=0;u<t;u++)e[u]===10?(m++,f=0):f++;throw new SyntaxError(r||(t===e.length?"Unexpected end of input while parsing JSON":o>=32&&o<=126?`Unexpected character ${ne(o)} in JSON at position ${t} (line ${m}, column ${f})`:`Unexpected byte 0x${o.toString(16)} in JSON at position ${t} (line ${m}, column ${f})`))}function He(e){if(!(e instanceof Uint8Array))throw new Error("JSON input must be a Uint8Array");const t=[],r=[],o=[],m=e.length;let f=null,u=0,y,l=0;for(;l<m;){let v=e[l++];if(v<=32)continue;let x;switch(u===2&&f===null&&v!==34&&v!==125&&Q(e,--l),v){case 116:{(e[l++]!==114||e[l++]!==117||e[l++]!==101)&&Q(e,--l),x=!0;break}case 102:{(e[l++]!==97||e[l++]!==108||e[l++]!==115||e[l++]!==101)&&Q(e,--l),x=!1;break}case 110:{(e[l++]!==117||e[l++]!==108||e[l++]!==108)&&Q(e,--l),x=null;break}case 45:case 46:case 48:case 49:case 50:case 51:case 52:case 53:case 54:case 55:case 56:case 57:{let _=l;for(x=ne(v),v=e[l];;){switch(v){case 43:case 45:case 46:case 48:case 49:case 50:case 51:case 52:case 53:case 54:case 55:case 56:case 57:case 101:case 69:{x+=ne(v),v=e[++l];continue}}break}x=+x,isNaN(x)&&Q(e,--_,"Invalid number");break}case 34:{for(x="";l>=m&&Q(e,m),v=e[l++],v!==34;)if(v===92)switch(e[l++]){case 34:x+='"';break;case 47:x+="/";break;case 92:x+="\\";break;case 98:x+="\b";break;case 102:x+="\f";break;case 110:x+=`
`;break;case 114:x+="\r";break;case 116:x+="	";break;case 117:{let _=0;for(let N=0;N<4;N++)v=e[l++],_<<=4,v>=48&&v<=57?_|=v-48:v>=97&&v<=102?_|=v+-87:v>=65&&v<=70?_|=v+-55:Q(e,--l);x+=ne(_);break}default:Q(e,--l);break}else if(v<=127)x+=ne(v);else if((v&224)===192)x+=ne((v&31)<<6|e[l++]&63);else if((v&240)===224)x+=ne((v&15)<<12|(e[l++]&63)<<6|e[l++]&63);else if((v&248)==240){let _=(v&7)<<18|(e[l++]&63)<<12|(e[l++]&63)<<6|e[l++]&63;_>65535&&(_-=65536,x+=ne(_>>10&1023|55296),_=56320|_&1023),x+=ne(_)}x[0];break}case 91:{x=[],t.push(f),r.push(y),o.push(u),f=null,y=x,u=1;continue}case 123:{x={},t.push(f),r.push(y),o.push(u),f=null,y=x,u=2;continue}case 93:{u!==1&&Q(e,--l),x=y,f=t.pop(),y=r.pop(),u=o.pop();break}case 125:{u!==2&&Q(e,--l),x=y,f=t.pop(),y=r.pop(),u=o.pop();break}default:Q(e,--l)}for(v=e[l];v<=32;)v=e[++l];switch(u){case 0:{if(l===m)return x;break}case 1:{if(y.push(x),v===44){l++;continue}if(v===93)continue;break}case 2:{if(f===null){if(f=x,v===58){l++;continue}}else{if(y[f]=x,f=null,v===44){l++;continue}if(v===125)continue}break}}break}Q(e,l)}var G=JSON.stringify,Ae="warning",Ue="silent";function de(e,t){const r=[];for(const o of e){if(Y(o,t),o.indexOf(",")>=0)throw new Error(`Invalid ${t}: ${o}`);r.push(o)}return r.join(",")}var ye=()=>null,W=e=>typeof e=="boolean"?null:"a boolean",T=e=>typeof e=="string"?null:"a string",be=e=>e instanceof RegExp?null:"a RegExp object",ce=e=>typeof e=="number"&&e===(e|0)?null:"an integer",Ze=e=>typeof e=="number"&&e===(e|0)&&e>=0&&e<=65535?null:"a valid port number",Re=e=>typeof e=="function"?null:"a function",re=e=>Array.isArray(e)?null:"an array",q=e=>Array.isArray(e)&&e.every(t=>typeof t=="string")?null:"an array of strings",Z=e=>typeof e=="object"&&e!==null&&!Array.isArray(e)?null:"an object",Qe=e=>typeof e=="object"&&e!==null?null:"an array or an object",Xe=e=>e instanceof WebAssembly.Module?null:"a WebAssembly.Module",De=e=>typeof e=="object"&&!Array.isArray(e)?null:"an object or null",Ie=e=>typeof e=="string"||typeof e=="boolean"?null:"a string or a boolean",Ke=e=>typeof e=="string"||typeof e=="object"&&e!==null&&!Array.isArray(e)?null:"a string or an object",Ne=e=>typeof e=="string"||Array.isArray(e)&&e.every(t=>typeof t=="string")?null:"a string or an array of strings",Me=e=>typeof e=="string"||e instanceof Uint8Array?null:"a string or a Uint8Array",et=e=>typeof e=="string"||e instanceof URL?null:"a string or a URL";function i(e,t,r,o){let m=e[r];if(t[r+""]=!0,m===void 0)return;let f=o(m);if(f!==null)throw new Error(`${G(r)} must be ${f}`);return m}function z(e,t,r){for(let o in e)if(!(o in t))throw new Error(`Invalid option ${r}: ${G(o)}`)}function tt(e){let t=Object.create(null),r=i(e,t,"wasmURL",et),o=i(e,t,"wasmModule",Xe),m=i(e,t,"worker",W);return z(e,t,"in initialize() call"),{wasmURL:r,wasmModule:o,worker:m}}function Fe(e){let t;if(e!==void 0){t=Object.create(null);for(let r in e){let o=e[r];if(typeof o=="string"||o===!1)t[r]=o;else throw new Error(`Expected ${G(r)} in mangle cache to map to either a string or false`)}}return t}function ve(e,t,r,o,m){let f=i(t,r,"color",W),u=i(t,r,"logLevel",T),y=i(t,r,"logLimit",ce),l=i(t,r,"logStyle",T);f!==void 0?e.push(`--color=${f}`):o&&e.push("--color=true"),e.push(`--log-level=${u||m}`),e.push(`--log-limit=${y||0}`),l&&e.push(`--log-style=${l}`)}function Y(e,t,r){if(typeof e!="string")throw new Error(`Expected value for ${t}${r!==void 0?" "+G(r):""} to be a string, got ${typeof e} instead`);return e}function Ve(e,t,r){let o=i(t,r,"legalComments",T),m=i(t,r,"sourceRoot",T),f=i(t,r,"sourcesContent",W),u=i(t,r,"target",Ne),y=i(t,r,"format",T),l=i(t,r,"globalName",T),v=i(t,r,"mangleProps",be),x=i(t,r,"reserveProps",be),_=i(t,r,"mangleQuoted",W),N=i(t,r,"minify",W),R=i(t,r,"minifySyntax",W),M=i(t,r,"minifyWhitespace",W),A=i(t,r,"minifyIdentifiers",W),U=i(t,r,"lineLimit",ce),$=i(t,r,"drop",q),L=i(t,r,"dropLabels",q),j=i(t,r,"charset",T),g=i(t,r,"treeShaking",W),a=i(t,r,"ignoreAnnotations",W),s=i(t,r,"jsx",T),d=i(t,r,"jsxFactory",T),w=i(t,r,"jsxFragment",T),O=i(t,r,"jsxImportSource",T),S=i(t,r,"jsxDev",W),h=i(t,r,"jsxSideEffects",W),p=i(t,r,"define",Z),n=i(t,r,"logOverride",Z),c=i(t,r,"supported",Z),k=i(t,r,"pure",q),b=i(t,r,"keepNames",W),C=i(t,r,"platform",T),D=i(t,r,"tsconfigRaw",Ke),B=i(t,r,"absPaths",q);if(o&&e.push(`--legal-comments=${o}`),m!==void 0&&e.push(`--source-root=${m}`),f!==void 0&&e.push(`--sources-content=${f}`),u&&e.push(`--target=${de(Array.isArray(u)?u:[u],"target")}`),y&&e.push(`--format=${y}`),l&&e.push(`--global-name=${l}`),C&&e.push(`--platform=${C}`),D&&e.push(`--tsconfig-raw=${typeof D=="string"?D:JSON.stringify(D)}`),N&&e.push("--minify"),R&&e.push("--minify-syntax"),M&&e.push("--minify-whitespace"),A&&e.push("--minify-identifiers"),U&&e.push(`--line-limit=${U}`),j&&e.push(`--charset=${j}`),g!==void 0&&e.push(`--tree-shaking=${g}`),a&&e.push("--ignore-annotations"),$)for(let E of $)e.push(`--drop:${Y(E,"drop")}`);if(L&&e.push(`--drop-labels=${de(L,"drop label")}`),B&&e.push(`--abs-paths=${de(B,"abs paths")}`),v&&e.push(`--mangle-props=${Ee(v)}`),x&&e.push(`--reserve-props=${Ee(x)}`),_!==void 0&&e.push(`--mangle-quoted=${_}`),s&&e.push(`--jsx=${s}`),d&&e.push(`--jsx-factory=${d}`),w&&e.push(`--jsx-fragment=${w}`),O&&e.push(`--jsx-import-source=${O}`),S&&e.push("--jsx-dev"),h&&e.push("--jsx-side-effects"),p)for(let E in p){if(E.indexOf("=")>=0)throw new Error(`Invalid define: ${E}`);e.push(`--define:${E}=${Y(p[E],"define",E)}`)}if(n)for(let E in n){if(E.indexOf("=")>=0)throw new Error(`Invalid log override: ${E}`);e.push(`--log-override:${E}=${Y(n[E],"log override",E)}`)}if(c)for(let E in c){if(E.indexOf("=")>=0)throw new Error(`Invalid supported: ${E}`);const V=c[E];if(typeof V!="boolean")throw new Error(`Expected value for supported ${G(E)} to be a boolean, got ${typeof V} instead`);e.push(`--supported:${E}=${V}`)}if(k)for(let E of k)e.push(`--pure:${Y(E,"pure")}`);b&&e.push("--keep-names")}function nt(e,t,r,o,m){var f;let u=[],y=[],l=Object.create(null),v=null,x=null;ve(u,t,l,r,o),Ve(u,t,l);let _=i(t,l,"sourcemap",Ie),N=i(t,l,"bundle",W),R=i(t,l,"splitting",W),M=i(t,l,"preserveSymlinks",W),A=i(t,l,"metafile",W),U=i(t,l,"outfile",T),$=i(t,l,"outdir",T),L=i(t,l,"outbase",T),j=i(t,l,"tsconfig",T),g=i(t,l,"resolveExtensions",q),a=i(t,l,"nodePaths",q),s=i(t,l,"mainFields",q),d=i(t,l,"conditions",q),w=i(t,l,"external",q),O=i(t,l,"packages",T),S=i(t,l,"alias",Z),h=i(t,l,"loader",Z),p=i(t,l,"outExtension",Z),n=i(t,l,"publicPath",T),c=i(t,l,"entryNames",T),k=i(t,l,"chunkNames",T),b=i(t,l,"assetNames",T),C=i(t,l,"inject",q),D=i(t,l,"banner",Z),B=i(t,l,"footer",Z),E=i(t,l,"entryPoints",Qe),V=i(t,l,"absWorkingDir",T),F=i(t,l,"stdin",Z),I=(f=i(t,l,"write",W))!=null?f:m,H=i(t,l,"allowOverwrite",W),J=i(t,l,"mangleCache",Z);if(l.plugins=!0,z(t,l,`in ${e}() call`),_&&u.push(`--sourcemap${_===!0?"":`=${_}`}`),N&&u.push("--bundle"),H&&u.push("--allow-overwrite"),R&&u.push("--splitting"),M&&u.push("--preserve-symlinks"),A&&u.push("--metafile"),U&&u.push(`--outfile=${U}`),$&&u.push(`--outdir=${$}`),L&&u.push(`--outbase=${L}`),j&&u.push(`--tsconfig=${j}`),O&&u.push(`--packages=${O}`),g&&u.push(`--resolve-extensions=${de(g,"resolve extension")}`),n&&u.push(`--public-path=${n}`),c&&u.push(`--entry-names=${c}`),k&&u.push(`--chunk-names=${k}`),b&&u.push(`--asset-names=${b}`),s&&u.push(`--main-fields=${de(s,"main field")}`),d&&u.push(`--conditions=${de(d,"condition")}`),w)for(let P of w)u.push(`--external:${Y(P,"external")}`);if(S)for(let P in S){if(P.indexOf("=")>=0)throw new Error(`Invalid package name in alias: ${P}`);u.push(`--alias:${P}=${Y(S[P],"alias",P)}`)}if(D)for(let P in D){if(P.indexOf("=")>=0)throw new Error(`Invalid banner file type: ${P}`);u.push(`--banner:${P}=${Y(D[P],"banner",P)}`)}if(B)for(let P in B){if(P.indexOf("=")>=0)throw new Error(`Invalid footer file type: ${P}`);u.push(`--footer:${P}=${Y(B[P],"footer",P)}`)}if(C)for(let P of C)u.push(`--inject:${Y(P,"inject")}`);if(h)for(let P in h){if(P.indexOf("=")>=0)throw new Error(`Invalid loader extension: ${P}`);u.push(`--loader:${P}=${Y(h[P],"loader",P)}`)}if(p)for(let P in p){if(P.indexOf("=")>=0)throw new Error(`Invalid out extension: ${P}`);u.push(`--out-extension:${P}=${Y(p[P],"out extension",P)}`)}if(E)if(Array.isArray(E))for(let P=0,le=E.length;P<le;P++){let X=E[P];if(typeof X=="object"&&X!==null){let te=Object.create(null),ae=i(X,te,"in",T),K=i(X,te,"out",T);if(z(X,te,"in entry point at index "+P),ae===void 0)throw new Error('Missing property "in" for entry point at index '+P);if(K===void 0)throw new Error('Missing property "out" for entry point at index '+P);y.push([K,ae])}else y.push(["",Y(X,"entry point at index "+P)])}else for(let P in E)y.push([P,Y(E[P],"entry point",P)]);if(F){let P=Object.create(null),le=i(F,P,"contents",Me),X=i(F,P,"resolveDir",T),te=i(F,P,"sourcefile",T),ae=i(F,P,"loader",T);z(F,P,'in "stdin" object'),te&&u.push(`--sourcefile=${te}`),ae&&u.push(`--loader=${ae}`),X&&(x=X),typeof le=="string"?v=ee(le):le instanceof Uint8Array&&(v=le)}let ie=[];if(a)for(let P of a)P+="",ie.push(P);return{entries:y,flags:u,write:I,stdinContents:v,stdinResolveDir:x,absWorkingDir:V,nodePaths:ie,mangleCache:Fe(J)}}function rt(e,t,r,o){let m=[],f=Object.create(null);ve(m,t,f,r,o),Ve(m,t,f);let u=i(t,f,"sourcemap",Ie),y=i(t,f,"sourcefile",T),l=i(t,f,"loader",T),v=i(t,f,"banner",T),x=i(t,f,"footer",T),_=i(t,f,"mangleCache",Z);return z(t,f,`in ${e}() call`),u&&m.push(`--sourcemap=${u===!0?"external":u}`),y&&m.push(`--sourcefile=${y}`),l&&m.push(`--loader=${l}`),v&&m.push(`--banner=${v}`),x&&m.push(`--footer=${x}`),{flags:m,mangleCache:Fe(_)}}function st(e){const t={},r={didClose:!1,reason:""};let o={},m=0,f=0,u=new Uint8Array(16*1024),y=0,l=j=>{let g=y+j.length;if(g>u.length){let s=new Uint8Array(g*2);s.set(u),u=s}u.set(j,y),y+=j.length;let a=0;for(;a+4<=y;){let s=Pe(u,a);if(a+4+s>y)break;a+=4,M(u.subarray(a,a+s)),a+=s}a>0&&(u.copyWithin(0,a,y),y-=a)},v=j=>{r.didClose=!0,j&&(r.reason=": "+(j.message||j));const g="The service was stopped"+r.reason;for(let a in o)o[a](g,null);o={}},x=(j,g,a)=>{if(r.didClose)return a("The service is no longer running"+r.reason,null);let s=m++;o[s]=(d,w)=>{try{a(d,w)}finally{j&&j.unref()}},j&&j.ref(),e.writeToStdin(Oe({id:s,isRequest:!0,value:g}))},_=(j,g)=>{if(r.didClose)throw new Error("The service is no longer running"+r.reason);e.writeToStdin(Oe({id:j,isRequest:!1,value:g}))},N=async(j,g)=>{try{if(g.command==="ping"){_(j,{});return}if(typeof g.key=="number"){const a=t[g.key];if(!a)return;const s=a[g.command];if(s){await s(j,g);return}}throw new Error("Invalid command: "+g.command)}catch(a){const s=[ue(a,e,null,void 0,"")];try{_(j,{errors:s})}catch{}}},R=!0,M=j=>{if(R){R=!1;let a=String.fromCharCode(...j);if(a!=="0.28.2")throw new Error(`Cannot start service: Host version "0.28.2" does not match binary version ${G(a)}`);return}let g=Ye(j);if(g.isRequest)N(g.id,g.value);else{let a=o[g.id];delete o[g.id],g.value.error?a(g.value.error,{}):a(null,g.value)}};return{readFromStdout:l,afterClose:v,service:{buildOrContext:({callName:j,refs:g,options:a,isTTY:s,defaultWD:d,callback:w})=>{let O=0;const S=f++,h={},p={ref(){++O===1&&g&&g.ref()},unref(){--O===0&&(delete t[S],g&&g.unref())}};t[S]=h,p.ref(),it(j,S,x,_,p,e,h,a,s,d,(n,c)=>{try{w(n,c)}finally{p.unref()}})},transform:({callName:j,refs:g,input:a,options:s,isTTY:d,fs:w,callback:O})=>{const S=Le();let h=p=>{try{if(typeof a!="string"&&!(a instanceof Uint8Array))throw new Error('The input to "transform" must be a string or a Uint8Array');let{flags:n,mangleCache:c}=rt(j,s,d,Ue),k={command:"transform",flags:n,inputFS:p!==null,input:p!==null?ee(p):typeof a=="string"?ee(a):a};c&&(k.mangleCache=c),x(g,k,(b,C)=>{if(b)return O(new Error(b),null);let D=he(C.errors,S),B=he(C.warnings,S),E=1,V=()=>{if(--E===0){let F={warnings:B,code:C.code,map:C.map,mangleCache:void 0,legalComments:void 0};"legalComments"in C&&(F.legalComments=C?.legalComments),C.mangleCache&&(F.mangleCache=C?.mangleCache),O(null,F)}};if(D.length>0)return O(ge("Transform failed",D,B),null);C.codeFS&&(E++,w.readFile(C.code,(F,I)=>{F!==null?O(F,null):(C.code=I,V())})),C.mapFS&&(E++,w.readFile(C.map,(F,I)=>{F!==null?O(F,null):(C.map=I,V())})),V()})}catch(n){let c=[];try{ve(c,s,{},d,Ue)}catch{}const k=ue(n,e,S,void 0,"");x(g,{command:"error",flags:c,error:k},()=>{k.detail=S.load(k.detail),O(ge("Transform failed",[k],[]),null)})}};if((typeof a=="string"||a instanceof Uint8Array)&&a.length>1024*1024){let p=h;h=()=>w.writeFile(a,p)}h(null)},formatMessages:({callName:j,refs:g,messages:a,options:s,callback:d})=>{if(!s)throw new Error(`Missing second argument in ${j}() call`);let w={},O=i(s,w,"kind",T),S=i(s,w,"color",W),h=i(s,w,"terminalWidth",ce),p=i(s,w,"logStyle",T);if(z(s,w,`in ${j}() call`),O===void 0)throw new Error(`Missing "kind" in ${j}() call`);if(O!=="error"&&O!=="warning")throw new Error(`Expected "kind" to be "error" or "warning" in ${j}() call`);let n={command:"format-msgs",messages:se(a,"messages",null,"",h),isWarning:O==="warning"};S!==void 0&&(n.color=S),h!==void 0&&(n.terminalWidth=h),p!==void 0&&(n.logStyle=p),x(g,n,(c,k)=>{if(c)return d(new Error(c),null);d(null,k.messages)})},analyzeMetafile:({callName:j,refs:g,metafile:a,options:s,callback:d})=>{s===void 0&&(s={});let w={},O=i(s,w,"color",W),S=i(s,w,"verbose",W);z(s,w,`in ${j}() call`);let h={command:"analyze-metafile",metafile:a};O!==void 0&&(h.color=O),S!==void 0&&(h.verbose=S),x(g,h,(p,n)=>{if(p)return d(new Error(p),null);d(null,n.result)})}}}}function it(e,t,r,o,m,f,u,y,l,v,x){const _=Le(),N=e==="context",R=(U,$)=>{const L=[];try{ve(L,y,{},l,Ae)}catch{}const j=ue(U,f,_,void 0,$);r(m,{command:"error",flags:L,error:j},()=>{j.detail=_.load(j.detail),x(ge(N?"Context failed":"Build failed",[j],[]),null)})};let M;if(typeof y=="object"){const U=y.plugins;if(U!==void 0){if(!Array.isArray(U))return R(new Error('"plugins" must be an array'),"");M=U}}if(M&&M.length>0){if(f.isSync)return R(new Error("Cannot use plugins in synchronous API calls"),"");lt(t,r,o,m,f,u,y,M,_).then(U=>{if(!U.ok)return R(U.error,U.pluginName);try{A(U.requestPlugins,U.runOnEndCallbacks,U.scheduleOnDisposeCallbacks)}catch($){R($,"")}},U=>R(U,""));return}try{A(null,(U,$)=>$([],[]),()=>{})}catch(U){R(U,"")}function A(U,$,L){const j=f.hasFS,{entries:g,flags:a,write:s,stdinContents:d,stdinResolveDir:w,absWorkingDir:O,nodePaths:S,mangleCache:h}=nt(e,y,l,Ae,j);if(s&&!f.hasFS)throw new Error('The "write" option is unavailable in this environment');const p={command:"build",key:t,entries:g,flags:a,write:s,stdinContents:d,stdinResolveDir:w,absWorkingDir:O||v,nodePaths:S,context:N};U&&(p.plugins=U),h&&(p.mangleCache=h);const n=(b,C)=>{const D={errors:he(b.errors,_),warnings:he(b.warnings,_),outputFiles:void 0,metafile:void 0,mangleCache:void 0},B=D.errors.slice(),E=D.warnings.slice();b.outputFiles&&(D.outputFiles=b.outputFiles.map(ot)),b.metafile&&b.metafile.length&&(D.metafile=ct(b.metafile)),b.mangleCache&&(D.mangleCache=b.mangleCache),b.writeToStdout!==void 0&&console.log(oe(b.writeToStdout).replace(/\n$/,"")),$(D,(V,F)=>{if(B.length>0||V.length>0){const I=ge("Build failed",B.concat(V),E.concat(F));return C(I,null,V,F)}C(null,D,V,F)})};let c,k;N&&(u["on-end"]=(b,C)=>new Promise(D=>{n(C,(B,E,V,F)=>{const I={errors:V,warnings:F};k&&k(B,E),c=void 0,k=void 0,o(b,I),D()})})),r(m,p,(b,C)=>{if(b)return x(new Error(b),null);if(!N)return n(C,(E,V)=>(L(),x(E,V)));if(C.errors.length>0)return x(ge("Context failed",C.errors,C.warnings),null);let D=!1;const B={rebuild:()=>(c||(c=new Promise((E,V)=>{let F;k=(H,J)=>{F||(F=()=>H?V(H):E(J))};const I=()=>{r(m,{command:"rebuild",key:t},(J,ie)=>{J?V(new Error(J)):F?F():I()})};I()})),c),watch:(E={})=>new Promise((V,F)=>{if(!f.hasFS)throw new Error('Cannot use the "watch" API in this environment');const I={},H=i(E,I,"delay",ce);z(E,I,"in watch() call");const J={command:"watch",key:t};H&&(J.delay=H),r(m,J,ie=>{ie?F(new Error(ie)):V(void 0)})}),serve:(E={})=>new Promise((V,F)=>{if(!f.hasFS)throw new Error('Cannot use the "serve" API in this environment');const I={},H=i(E,I,"port",Ze),J=i(E,I,"host",T),ie=i(E,I,"servedir",T),P=i(E,I,"keyfile",T),le=i(E,I,"certfile",T),X=i(E,I,"fallback",T),te=i(E,I,"cors",Z),ae=i(E,I,"onRequest",Re);z(E,I,"in serve() call");const K={command:"serve",key:t,onRequest:!!ae};if(H!==void 0&&(K.port=H),J!==void 0&&(K.host=J),ie!==void 0&&(K.servedir=ie),P!==void 0&&(K.keyfile=P),le!==void 0&&(K.certfile=le),X!==void 0&&(K.fallback=X),te){const we={},me=i(te,we,"origin",Ne);z(te,we,'on "cors" object'),Array.isArray(me)?K.corsOrigin=me:me!==void 0&&(K.corsOrigin=[me])}r(m,K,(we,me)=>{if(we)return F(new Error(we));ae&&(u["serve-request"]=($t,Tt)=>{ae(Tt.args),o($t,{})}),V(me)})}),cancel:()=>new Promise(E=>{if(D)return E();r(m,{command:"cancel",key:t},()=>{E()})}),dispose:()=>new Promise(E=>{if(D)return E();D=!0,r(m,{command:"dispose",key:t},()=>{E(),L(),m.unref()})})};m.ref(),x(null,B)})}}var lt=async(e,t,r,o,m,f,u,y,l)=>{let v=[],x=[],_={},N={},R=[],M=0,A=0,U=[],$=!1;y=[...y];for(let g of y){let a={};if(typeof g!="object")throw new Error(`Plugin at index ${A} must be an object`);const s=i(g,a,"name",T);if(typeof s!="string"||s==="")throw new Error(`Plugin at index ${A} is missing a name`);try{let d=i(g,a,"setup",Re);if(typeof d!="function")throw new Error("Plugin is missing a setup function");z(g,a,`on plugin ${G(s)}`);let w={name:s,onStart:!1,onEnd:!1,onResolve:[],onLoad:[]};A++;let S=d({initialOptions:u,resolve:(h,p={})=>{if(!$)throw new Error('Cannot call "resolve" before plugin setup has completed');if(typeof h!="string")throw new Error("The path to resolve must be a string");let n=Object.create(null),c=i(p,n,"pluginName",T),k=i(p,n,"importer",T),b=i(p,n,"namespace",T),C=i(p,n,"resolveDir",T),D=i(p,n,"kind",T),B=i(p,n,"pluginData",ye),E=i(p,n,"with",Z);return z(p,n,"in resolve() call"),new Promise((V,F)=>{const I={command:"resolve",path:h,key:e,pluginName:s};if(c!=null&&(I.pluginName=c),k!=null&&(I.importer=k),b!=null&&(I.namespace=b),C!=null&&(I.resolveDir=C),D!=null)I.kind=D;else throw new Error('Must specify "kind" when calling "resolve"');B!=null&&(I.pluginData=l.store(B)),E!=null&&(I.with=at(E,"with")),t(o,I,(H,J)=>{H!==null?F(new Error(H)):V({errors:he(J.errors,l),warnings:he(J.warnings,l),path:J.path,external:J.external,sideEffects:J.sideEffects,namespace:J.namespace,suffix:J.suffix,pluginData:l.load(J.pluginData)})})})},onStart(h){let p='This error came from the "onStart" callback registered here:',n=xe(new Error(p),m,"onStart");v.push({name:s,callback:h,note:n}),w.onStart=!0},onEnd(h){let p='This error came from the "onEnd" callback registered here:',n=xe(new Error(p),m,"onEnd");x.push({name:s,callback:h,note:n}),w.onEnd=!0},onResolve(h,p){let n='This error came from the "onResolve" callback registered here:',c=xe(new Error(n),m,"onResolve"),k={},b=i(h,k,"filter",be),C=i(h,k,"namespace",T);if(z(h,k,`in onResolve() call for plugin ${G(s)}`),b==null)throw new Error("onResolve() call is missing a filter");let D=M++;_[D]={name:s,callback:p,note:c},w.onResolve.push({id:D,filter:Ee(b),namespace:C||""})},onLoad(h,p){let n='This error came from the "onLoad" callback registered here:',c=xe(new Error(n),m,"onLoad"),k={},b=i(h,k,"filter",be),C=i(h,k,"namespace",T);if(z(h,k,`in onLoad() call for plugin ${G(s)}`),b==null)throw new Error("onLoad() call is missing a filter");let D=M++;N[D]={name:s,callback:p,note:c},w.onLoad.push({id:D,filter:Ee(b),namespace:C||""})},onDispose(h){R.push(h)},esbuild:m.esbuild});S&&await S,U.push(w)}catch(d){return{ok:!1,error:d,pluginName:s}}}f["on-start"]=async(g,a)=>{l.clear();let s={errors:[],warnings:[]};await Promise.all(v.map(async({name:d,callback:w,note:O})=>{try{let S=await w();if(S!=null){if(typeof S!="object")throw new Error(`Expected onStart() callback in plugin ${G(d)} to return an object`);let h={},p=i(S,h,"errors",re),n=i(S,h,"warnings",re);z(S,h,`from onStart() callback in plugin ${G(d)}`),p!=null&&s.errors.push(...se(p,"errors",l,d,void 0)),n!=null&&s.warnings.push(...se(n,"warnings",l,d,void 0))}}catch(S){s.errors.push(ue(S,m,l,O&&O(),d))}})),r(g,s)},f["on-resolve"]=async(g,a)=>{let s={},d="",w,O;for(let S of a.ids)try{({name:d,callback:w,note:O}=_[S]);let h=await w({path:a.path,importer:a.importer,namespace:a.namespace,resolveDir:a.resolveDir,kind:a.kind,pluginData:l.load(a.pluginData),with:a.with});if(h!=null){if(typeof h!="object")throw new Error(`Expected onResolve() callback in plugin ${G(d)} to return an object`);let p={},n=i(h,p,"pluginName",T),c=i(h,p,"path",T),k=i(h,p,"namespace",T),b=i(h,p,"suffix",T),C=i(h,p,"external",W),D=i(h,p,"sideEffects",W),B=i(h,p,"pluginData",ye),E=i(h,p,"errors",re),V=i(h,p,"warnings",re),F=i(h,p,"watchFiles",q),I=i(h,p,"watchDirs",q);z(h,p,`from onResolve() callback in plugin ${G(d)}`),s.id=S,n!=null&&(s.pluginName=n),c!=null&&(s.path=c),k!=null&&(s.namespace=k),b!=null&&(s.suffix=b),C!=null&&(s.external=C),D!=null&&(s.sideEffects=D),B!=null&&(s.pluginData=l.store(B)),E!=null&&(s.errors=se(E,"errors",l,d,void 0)),V!=null&&(s.warnings=se(V,"warnings",l,d,void 0)),F!=null&&(s.watchFiles=ke(F,"watchFiles")),I!=null&&(s.watchDirs=ke(I,"watchDirs"));break}}catch(h){s={id:S,errors:[ue(h,m,l,O&&O(),d)]};break}r(g,s)},f["on-load"]=async(g,a)=>{let s={},d="",w,O;for(let S of a.ids)try{({name:d,callback:w,note:O}=N[S]);let h=await w({path:a.path,namespace:a.namespace,suffix:a.suffix,pluginData:l.load(a.pluginData),with:a.with});if(h!=null){if(typeof h!="object")throw new Error(`Expected onLoad() callback in plugin ${G(d)} to return an object`);let p={},n=i(h,p,"pluginName",T),c=i(h,p,"contents",Me),k=i(h,p,"resolveDir",T),b=i(h,p,"pluginData",ye),C=i(h,p,"loader",T),D=i(h,p,"errors",re),B=i(h,p,"warnings",re),E=i(h,p,"watchFiles",q),V=i(h,p,"watchDirs",q);z(h,p,`from onLoad() callback in plugin ${G(d)}`),s.id=S,n!=null&&(s.pluginName=n),c instanceof Uint8Array?s.contents=c:c!=null&&(s.contents=ee(c)),k!=null&&(s.resolveDir=k),b!=null&&(s.pluginData=l.store(b)),C!=null&&(s.loader=C),D!=null&&(s.errors=se(D,"errors",l,d,void 0)),B!=null&&(s.warnings=se(B,"warnings",l,d,void 0)),E!=null&&(s.watchFiles=ke(E,"watchFiles")),V!=null&&(s.watchDirs=ke(V,"watchDirs"));break}}catch(h){s={id:S,errors:[ue(h,m,l,O&&O(),d)]};break}r(g,s)};let L=(g,a)=>a([],[]);x.length>0&&(L=(g,a)=>{(async()=>{const s=[],d=[];for(const{name:w,callback:O,note:S}of x){let h,p;try{const n=await O(g);if(n!=null){if(typeof n!="object")throw new Error(`Expected onEnd() callback in plugin ${G(w)} to return an object`);let c={},k=i(n,c,"errors",re),b=i(n,c,"warnings",re);z(n,c,`from onEnd() callback in plugin ${G(w)}`),k!=null&&(h=se(k,"errors",l,w,void 0)),b!=null&&(p=se(b,"warnings",l,w,void 0))}}catch(n){h=[ue(n,m,l,S&&S(),w)]}if(h){s.push(...h);try{g.errors.push(...h)}catch{}}if(p){d.push(...p);try{g.warnings.push(...p)}catch{}}}a(s,d)})()});let j=()=>{for(const g of R)setTimeout(()=>g(),0)};return $=!0,{ok:!0,requestPlugins:U,runOnEndCallbacks:L,scheduleOnDisposeCallbacks:j}};function Le(){const e=new Map;let t=0;return{clear(){e.clear()},load(r){return e.get(r)},store(r){if(r===void 0)return-1;const o=t++;return e.set(o,r),o}}}function xe(e,t,r){let o,m=!1;return()=>{if(m)return o;m=!0;try{let f=(e.stack+"").split(`
`);f.splice(1,1);let u=Be(t,f,r);if(u)return o={text:e.message,location:u},o}catch{}}}function ue(e,t,r,o,m){let f="Internal error",u=null;try{f=(e&&e.message||e)+""}catch{}try{u=Be(t,(e.stack+"").split(`
`),"")}catch{}return{id:"",pluginName:m,text:f,location:u,notes:o?[o]:[],detail:r?r.store(e):-1}}function Be(e,t,r){let o="    at ";if(e.readFileSync&&!t[0].startsWith(o)&&t[1].startsWith(o))for(let m=1;m<t.length;m++){let f=t[m];if(f.startsWith(o))for(f=f.slice(o.length);;){let u=/^(?:new |async )?\S+ \((.*)\)$/.exec(f);if(u){f=u[1];continue}if(u=/^eval at \S+ \((.*)\)(?:, \S+:\d+:\d+)?$/.exec(f),u){f=u[1];continue}if(u=/^(\S+):(\d+):(\d+)$/.exec(f),u){let y;try{y=e.readFileSync(u[1],"utf8")}catch{break}let l=y.split(/\r\n|\r|\n|\u2028|\u2029/)[+u[2]-1]||"",v=+u[3]-1,x=l.slice(v,v+r.length)===r?r.length:0;return{file:u[1],namespace:"file",line:+u[2],column:ee(l.slice(0,v)).length,length:ee(l.slice(v,v+x)).length,lineText:l+`
`+t.slice(1).join(`
`),suggestion:""}}break}}return null}function ge(e,t,r){let o=5;e+=t.length<1?"":` with ${t.length} error${t.length<2?"":"s"}:`+t.slice(0,o+1).map((f,u)=>{if(u===o)return`
...`;if(!f.location)return`
error: ${f.text}`;let{file:y,line:l,column:v}=f.location,x=f.pluginName?`[plugin: ${f.pluginName}] `:"";return`
${y}:${l}:${v}: ERROR: ${x}${f.text}`}).join("");let m=new Error(e);for(const[f,u]of[["errors",t],["warnings",r]])Object.defineProperty(m,f,{configurable:!0,enumerable:!0,get:()=>u,set:y=>Object.defineProperty(m,f,{configurable:!0,enumerable:!0,value:y})});return m}function he(e,t){for(const r of e)r.detail=t.load(r.detail);return e}function We(e,t,r){if(e==null)return null;let o={},m=i(e,o,"file",T),f=i(e,o,"namespace",T),u=i(e,o,"line",ce),y=i(e,o,"column",ce),l=i(e,o,"length",ce),v=i(e,o,"lineText",T),x=i(e,o,"suggestion",T);if(z(e,o,t),v){const _=v.slice(0,(y&&y>0?y:0)+(l&&l>0?l:0)+(r&&r>0?r:80));!/[\x7F-\uFFFF]/.test(_)&&!/\n/.test(v)&&(v=_)}return{file:m||"",namespace:f||"",line:u||0,column:y||0,length:l||0,lineText:v||"",suggestion:x||""}}function se(e,t,r,o,m){let f=[],u=0;for(const y of e){let l={},v=i(y,l,"id",T),x=i(y,l,"pluginName",T),_=i(y,l,"text",T),N=i(y,l,"location",De),R=i(y,l,"notes",re),M=i(y,l,"detail",ye),A=`in element ${u} of "${t}"`;z(y,l,A);let U=[];if(R)for(const $ of R){let L={},j=i($,L,"text",T),g=i($,L,"location",De);z($,L,A),U.push({text:j||"",location:We(g,A,m)})}f.push({id:v||"",pluginName:x||o,text:_||"",location:We(N,A,m),notes:U,detail:r?r.store(M):-1}),u++}return f}function ke(e,t){const r=[];for(const o of e){if(typeof o!="string")throw new Error(`${G(t)} must be an array of strings`);r.push(o)}return r}function at(e,t){const r=Object.create(null);for(const o in e){const m=e[o];if(typeof m!="string")throw new Error(`key ${G(o)} in object ${G(t)} must be a string`);r[o]=m}return r}function ot({path:e,contents:t,hash:r}){let o=null;return{path:e,contents:t,hash:r,get text(){const m=this.contents;return(o===null||m!==t)&&(t=m,o=oe(m)),o}}}function Ee(e){let t=e.source;return e.flags&&(t=`(?${e.flags})${t}`),t}function ct(e){let t;try{t=oe(e)}catch{return He(e)}return JSON.parse(t)}var ut="0.28.2",ft=e=>pe().build(e),dt=e=>pe().context(e),ze=(e,t)=>pe().transform(e,t),ht=(e,t)=>pe().formatMessages(e,t),mt=(e,t)=>pe().analyzeMetafile(e,t),gt=()=>{throw new Error('The "buildSync" API only works in node')},pt=()=>{throw new Error('The "transformSync" API only works in node')},wt=()=>{throw new Error('The "formatMessagesSync" API only works in node')},yt=()=>{throw new Error('The "analyzeMetafileSync" API only works in node')},bt=()=>(_e&&_e(),Promise.resolve()),fe,_e,Se,pe=()=>{if(Se)return Se;throw fe?new Error('You need to wait for the promise returned from "initialize" to be resolved before calling this'):new Error('You need to call "initialize" before calling this')},Je=e=>{e=tt(e||{});let t=e.wasmURL,r=e.wasmModule,o=e.worker!==!1;if(!t&&!r)throw new Error('Must provide either the "wasmURL" option or the "wasmModule" option');if(fe)throw new Error('Cannot call "initialize" more than once');return fe=vt(t||"",r,o),fe.catch(()=>{fe=void 0}),fe},vt=async(e,t,r)=>{let o,m;const f=new Promise(_=>m=_);if(r){let _=new Blob([`onmessage=((postMessage) => {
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
    })(postMessage)`],{type:"text/javascript"});o=new Worker(URL.createObjectURL(_))}else{let _=(R=>{let M,A={};for(let $=self;$;$=Object.getPrototypeOf($))for(let L of Object.getOwnPropertyNames($))L in A||Object.defineProperty(A,L,{get:()=>self[L]});(()=>{const $=()=>{const g=new Error("not implemented");return g.code="ENOSYS",g};if(!A.fs){let g="";A.fs={constants:{O_WRONLY:-1,O_RDWR:-1,O_CREAT:-1,O_TRUNC:-1,O_APPEND:-1,O_EXCL:-1,O_DIRECTORY:-1},writeSync(a,s){g+=j.decode(s);const d=g.lastIndexOf(`
`);return d!=-1&&(console.log(g.substring(0,d)),g=g.substring(d+1)),s.length},write(a,s,d,w,O,S){if(d!==0||w!==s.length||O!==null){S($());return}const h=this.writeSync(a,s);S(null,h)},chmod(a,s,d){d($())},chown(a,s,d,w){w($())},close(a,s){s($())},fchmod(a,s,d){d($())},fchown(a,s,d,w){w($())},fstat(a,s){s($())},fsync(a,s){s(null)},ftruncate(a,s,d){d($())},lchown(a,s,d,w){w($())},link(a,s,d){d($())},lstat(a,s){s($())},mkdir(a,s,d){d($())},open(a,s,d,w){w($())},read(a,s,d,w,O,S){S($())},readdir(a,s){s($())},readlink(a,s){s($())},rename(a,s,d){d($())},rmdir(a,s){s($())},stat(a,s){s($())},symlink(a,s,d){d($())},truncate(a,s,d){d($())},unlink(a,s){s($())},utimes(a,s,d,w){w($())}}}if(A.process||(A.process={getuid(){return-1},getgid(){return-1},geteuid(){return-1},getegid(){return-1},getgroups(){throw $()},pid:-1,ppid:-1,umask(){throw $()},cwd(){throw $()},chdir(){throw $()}}),A.path||(A.path={resolve(...g){return g.join("/")}}),!A.crypto)throw new Error("globalThis.crypto is not available, polyfill required (crypto.getRandomValues only)");if(!A.performance)throw new Error("globalThis.performance is not available, polyfill required (performance.now only)");if(!A.TextEncoder)throw new Error("globalThis.TextEncoder is not available, polyfill required");if(!A.TextDecoder)throw new Error("globalThis.TextDecoder is not available, polyfill required");const L=new TextEncoder("utf-8"),j=new TextDecoder("utf-8");A.Go=class{constructor(){this.argv=["js"],this.env={},this.exit=n=>{n!==0&&console.warn("exit code:",n)},this._exitPromise=new Promise(n=>{this._resolveExitPromise=n}),this._pendingEvent=null,this._scheduledTimeouts=new Map,this._nextCallbackTimeoutID=1;const g=(n,c)=>{this.mem.setUint32(n+0,c,!0),this.mem.setUint32(n+4,Math.floor(c/4294967296),!0)},a=n=>{const c=this.mem.getUint32(n+0,!0),k=this.mem.getInt32(n+4,!0);return c+k*4294967296},s=n=>{const c=this.mem.getFloat64(n,!0);if(c===0)return;if(!isNaN(c))return c;const k=this.mem.getUint32(n,!0);return this._values[k]},d=(n,c)=>{if(typeof c=="number"&&c!==0){if(isNaN(c)){this.mem.setUint32(n+4,2146959360,!0),this.mem.setUint32(n,0,!0);return}this.mem.setFloat64(n,c,!0);return}if(c===void 0){this.mem.setFloat64(n,0,!0);return}let b=this._ids.get(c);b===void 0&&(b=this._idPool.pop(),b===void 0&&(b=this._values.length),this._values[b]=c,this._goRefCounts[b]=0,this._ids.set(c,b)),this._goRefCounts[b]++;let C=0;switch(typeof c){case"object":c!==null&&(C=1);break;case"string":C=2;break;case"symbol":C=3;break;case"function":C=4;break}this.mem.setUint32(n+4,2146959360|C,!0),this.mem.setUint32(n,b,!0)},w=n=>{const c=a(n+0),k=a(n+8);return new Uint8Array(this._inst.exports.mem.buffer,c,k)},O=n=>{const c=a(n+0),k=a(n+8),b=new Array(k);for(let C=0;C<k;C++)b[C]=s(c+C*8);return b},S=n=>{const c=a(n+0),k=a(n+8);return j.decode(new DataView(this._inst.exports.mem.buffer,c,k))},h=(n,c)=>(this._inst.exports.testExport0(),this._inst.exports.testExport(n,c)),p=Date.now()-performance.now();this.importObject={_gotest:{add:(n,c)=>n+c,callExport:h},gojs:{"runtime.wasmExit":n=>{n>>>=0;const c=this.mem.getInt32(n+8,!0);this.exited=!0,delete this._inst,delete this._values,delete this._goRefCounts,delete this._ids,delete this._idPool,this.exit(c)},"runtime.wasmWrite":n=>{n>>>=0;const c=a(n+8),k=a(n+16),b=this.mem.getInt32(n+24,!0);A.fs.writeSync(c,new Uint8Array(this._inst.exports.mem.buffer,k,b))},"runtime.resetMemoryDataView":n=>{this.mem=new DataView(this._inst.exports.mem.buffer)},"runtime.nanotime1":n=>{n>>>=0,g(n+8,(p+performance.now())*1e6)},"runtime.walltime":n=>{n>>>=0;const c=new Date().getTime();g(n+8,c/1e3),this.mem.setInt32(n+16,c%1e3*1e6,!0)},"runtime.scheduleTimeoutEvent":n=>{n>>>=0;const c=this._nextCallbackTimeoutID;this._nextCallbackTimeoutID++,this._scheduledTimeouts.set(c,setTimeout(()=>{for(this._resume();this._scheduledTimeouts.has(c);)console.warn("scheduleTimeoutEvent: missed timeout event"),this._resume()},a(n+8))),this.mem.setInt32(n+16,c,!0)},"runtime.clearTimeoutEvent":n=>{n>>>=0;const c=this.mem.getInt32(n+8,!0);clearTimeout(this._scheduledTimeouts.get(c)),this._scheduledTimeouts.delete(c)},"runtime.getRandomData":n=>{n>>>=0,crypto.getRandomValues(w(n+8))},"syscall/js.finalizeRef":n=>{n>>>=0;const c=this.mem.getUint32(n+8,!0);if(this._goRefCounts[c]--,this._goRefCounts[c]===0){const k=this._values[c];this._values[c]=null,this._ids.delete(k),this._idPool.push(c)}},"syscall/js.stringVal":n=>{n>>>=0,d(n+24,S(n+8))},"syscall/js.valueGet":n=>{n>>>=0;const c=Reflect.get(s(n+8),S(n+16));n=this._inst.exports.getsp()>>>0,d(n+32,c)},"syscall/js.valueSet":n=>{n>>>=0,Reflect.set(s(n+8),S(n+16),s(n+32))},"syscall/js.valueDelete":n=>{n>>>=0,Reflect.deleteProperty(s(n+8),S(n+16))},"syscall/js.valueIndex":n=>{n>>>=0,d(n+24,Reflect.get(s(n+8),a(n+16)))},"syscall/js.valueSetIndex":n=>{n>>>=0,Reflect.set(s(n+8),a(n+16),s(n+24))},"syscall/js.valueCall":n=>{n>>>=0;try{const c=s(n+8),k=Reflect.get(c,S(n+16)),b=O(n+32),C=Reflect.apply(k,c,b);n=this._inst.exports.getsp()>>>0,d(n+56,C),this.mem.setUint8(n+64,1)}catch(c){n=this._inst.exports.getsp()>>>0,d(n+56,c),this.mem.setUint8(n+64,0)}},"syscall/js.valueInvoke":n=>{n>>>=0;try{const c=s(n+8),k=O(n+16),b=Reflect.apply(c,void 0,k);n=this._inst.exports.getsp()>>>0,d(n+40,b),this.mem.setUint8(n+48,1)}catch(c){n=this._inst.exports.getsp()>>>0,d(n+40,c),this.mem.setUint8(n+48,0)}},"syscall/js.valueNew":n=>{n>>>=0;try{const c=s(n+8),k=O(n+16),b=Reflect.construct(c,k);n=this._inst.exports.getsp()>>>0,d(n+40,b),this.mem.setUint8(n+48,1)}catch(c){n=this._inst.exports.getsp()>>>0,d(n+40,c),this.mem.setUint8(n+48,0)}},"syscall/js.valueLength":n=>{n>>>=0,g(n+16,parseInt(s(n+8).length))},"syscall/js.valuePrepareString":n=>{n>>>=0;const c=L.encode(String(s(n+8)));d(n+16,c),g(n+24,c.length)},"syscall/js.valueLoadString":n=>{n>>>=0;const c=s(n+8);w(n+16).set(c)},"syscall/js.valueInstanceOf":n=>{n>>>=0,this.mem.setUint8(n+24,s(n+8)instanceof s(n+16)?1:0)},"syscall/js.copyBytesToGo":n=>{n>>>=0;const c=w(n+8),k=s(n+32);if(!(k instanceof Uint8Array||k instanceof Uint8ClampedArray)){this.mem.setUint8(n+48,0);return}const b=k.subarray(0,c.length);c.set(b),g(n+40,b.length),this.mem.setUint8(n+48,1)},"syscall/js.copyBytesToJS":n=>{n>>>=0;const c=s(n+8),k=w(n+16);if(!(c instanceof Uint8Array||c instanceof Uint8ClampedArray)){this.mem.setUint8(n+48,0);return}const b=k.subarray(0,c.length);c.set(b),g(n+40,b.length),this.mem.setUint8(n+48,1)},debug:n=>{console.log(n)}}}}async run(g){if(!(g instanceof WebAssembly.Instance))throw new Error("Go.run: WebAssembly.Instance expected");this._inst=g,this.mem=new DataView(this._inst.exports.mem.buffer),this._values=[NaN,0,null,!0,!1,A,this],this._goRefCounts=new Array(this._values.length).fill(1/0),this._ids=new Map([[0,1],[null,2],[!0,3],[!1,4],[A,5],[this,6]]),this._idPool=[],this.exited=!1;let a=4096;const s=p=>{const n=a,c=L.encode(p+"\0");return new Uint8Array(this.mem.buffer,a,c.length).set(c),a+=c.length,a%8!==0&&(a+=8-a%8),n},d=this.argv.length,w=[];this.argv.forEach(p=>{w.push(s(p))}),w.push(0),Object.keys(this.env).sort().forEach(p=>{w.push(s(`${p}=${this.env[p]}`))}),w.push(0);const S=a;if(w.forEach(p=>{this.mem.setUint32(a,p,!0),this.mem.setUint32(a+4,0,!0),a+=8}),a>=12288)throw new Error("total length of command line and environment variables exceeds limit");this._inst.exports.run(d,S),this.exited&&this._resolveExitPromise(),await this._exitPromise}_resume(){if(this.exited)throw new Error("Go program has already exited");this._inst.exports.resume(),this.exited&&this._resolveExitPromise()}_makeFuncWrapper(g){const a=this;return function(){const s={id:g,this:this,args:arguments};return a._pendingEvent=s,a._resume(),s.result}}}})(),M=({data:$})=>{let L=new TextDecoder,j=A.fs,g="";j.writeSync=(O,S)=>{if(O===1)R(S);else if(O===2){g+=L.decode(S);let h=g.split(`
`);h.length>1&&console.log(h.slice(0,-1).join(`
`)),g=h[h.length-1]}else throw new Error("Bad write");return S.length};let a=[],s,d=0;M=({data:O})=>(O.length>0&&(a.push(O),s&&s()),w),j.read=(O,S,h,p,n,c)=>{if(O!==0||h!==0||p!==S.length||n!==null)throw new Error("Bad read");if(a.length===0){s=()=>j.read(O,S,h,p,n,c);return}let k=a[0],b=Math.max(0,Math.min(p,k.length-d));S.set(k.subarray(d,d+b),h),d+=b,d===k.length&&(a.shift(),d=0),c(null,b)};let w=new A.Go;return w.argv=["","--service=0.28.2"],U($,w).then(O=>{R(null),w.run(O)},O=>{R(O)}),w};async function U($,L){if($ instanceof WebAssembly.Module)return WebAssembly.instantiate($,L.importObject);const j=await fetch($);if(!j.ok)throw new Error(`Failed to download ${JSON.stringify($)}`);if("instantiateStreaming"in WebAssembly&&/^application\/wasm($|;)/i.test(j.headers.get("Content-Type")||""))return(await WebAssembly.instantiateStreaming(j,L.importObject)).instance;const g=await j.arrayBuffer();return(await WebAssembly.instantiate(g,L.importObject)).instance}return $=>M($)})(R=>o.onmessage({data:R})),N;o={onmessage:null,postMessage:R=>setTimeout(()=>{try{N=_({data:R})}catch(M){m(M)}}),terminate(){if(N)for(let R of N._scheduledTimeouts.values())clearTimeout(R)}}}let u,y;const l=new Promise((_,N)=>{u=_,y=N});o.onmessage=({data:_})=>{o.onmessage=({data:N})=>v(N),_?y(_):u()},o.postMessage(t||new URL(e,location.href).toString());let{readFromStdout:v,service:x}=st({writeToStdin(_){o.postMessage(_)},isSync:!1,hasFS:!1,esbuild:$e});await l,_e=()=>{o.terminate(),fe=void 0,_e=void 0,Se=void 0},Se={build:_=>new Promise((N,R)=>{f.then(R),x.buildOrContext({callName:"build",refs:null,options:_,isTTY:!1,defaultWD:"/",callback:(M,A)=>M?R(M):N(A)})}),context:_=>new Promise((N,R)=>{f.then(R),x.buildOrContext({callName:"context",refs:null,options:_,isTTY:!1,defaultWD:"/",callback:(M,A)=>M?R(M):N(A)})}),transform:(_,N)=>new Promise((R,M)=>{f.then(M),x.transform({callName:"transform",refs:null,input:_,options:N||{},isTTY:!1,fs:{readFile(A,U){U(new Error("Internal error"),null)},writeFile(A,U){U(null)}},callback:(A,U)=>A?M(A):R(U)})}),formatMessages:(_,N)=>new Promise((R,M)=>{f.then(M),x.formatMessages({callName:"formatMessages",refs:null,messages:_,options:N,callback:(A,U)=>A?M(A):R(U)})}),analyzeMetafile:(_,N)=>new Promise((R,M)=>{f.then(M),x.analyzeMetafile({callName:"analyzeMetafile",refs:null,metafile:typeof _=="string"?_:JSON.stringify(_),options:N,callback:(A,U)=>A?M(A):R(U)})})}},xt=$e;async function kt(e,t,r){if(!e.endsWith(".js"))return"function(module){module.exports="+JSON.stringify(t)+"}";const o=t.replace(/new URL\(\s*(['"])((?:\.\.?\/)+[\w./-]*?\.worker\.js)\1\s*,\s*import\.meta\.url\s*\)/g,(f,u,y)=>"globalThis.__workers["+JSON.stringify(new URL(y,"https://scene.invalid/"+e).pathname.slice(1))+"]").replace(/new Worker\((globalThis\.__workers\[[^\]]+\]),\s*\{type:['"]module['"]}\)/g,"new Worker($1)"),{code:m}=await r(o,{sourcefile:e,target:"es2022",format:"cjs",platform:"browser",supported:{"dynamic-import":!1},minifyWhitespace:!0,legalComments:"none",charset:"utf8",define:{"import.meta.env":JSON.stringify({DEV:!1,BASE_URL:"./"}),"import.meta.hot":"undefined"}});return`function(module,exports,require){
`+m+`
}`}const Et=/^src\/(?:session|main|settings|preferences|ui|style|clockState|calendar|controls|audio|map|atlas|cartography|nav|simulation|live\/collision|live\/placement|transport|create|preview|bootstrap|interface|solar|lunar|climate|device|render\/index|render\/fallback)(?:[./]|$)/i;function _t(e){return typeof e!="string"||e.length>240||e.includes("..")||Et.test(e)||!/^src\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-][a-zA-Z0-9_.-]*\.(?:js|svg|wgsl)$/.test(e)?!1:!e.split(/[./]/).some(t=>t==="prototype"||Object.hasOwn(Object.prototype,t))}let St;self.onmessage=async({data:{id:e,files:t,wasmURL:r}})=>{let o;try{await(St??=Je({wasmURL:r,worker:!1}));const m={};for(o of Object.keys(t)){if(!_t(o))throw Error("path");m[o]=await kt(o,t[o],ze)}self.postMessage({id:e,output:m})}catch(m){const f=m.errors?.[0]?.location;self.postMessage({id:e,failed:!0,path:f?.file??o,line:f?.line??0})}}})();
