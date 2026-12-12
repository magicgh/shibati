
const PI=Math.PI, TAU=2*PI, {min,max,floor,abs,sin,cos,sqrt,pow,hypot,exp}=Math
const clamp=(v,lo=0,hi=1)=>max(lo,min(hi,v)), mix=(a,b,t)=>a+(b-a)*t
function smooth(a,b,v){let t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
function rng(seed){
  let i=seed|0
  return function(a=0,b=1){i=(Math.imul(i,1664525)+1013904223)|0;return a+(b-a)*(i>>>0)/4294967296}
}
const plus=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const times=(a,k)=>[a[0]*k,a[1]*k,a[2]*k]
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>times(a,1/(sqrt(dot(a,a))||1))
const blend=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]
function tint(c,t){return (min(255,(c>>16)*t)<<16)|(min(255,((c>>8)&255)*t)<<8)|min(255,(c&255)*t)}
const uphill=[0,1,0]
const M={plain:0,stone:1,render:2,brick:3,wood:4,plank:5,metal:6,tile:7,glass:8,leaf:9,block:10,roof:11,cloth:12,concrete:13,bark:14,peel:15,skyline:16,shutter:17,mesh:18,light:19,sign:20,sticker:21,ivy:22,grate:23,night:24,laundry:25,detail:26,skin:27,hair:28,creeper:29,flower:30,ficus:31,fur:32,broth:33,bottle:34,river:35,wallFlake:36,wallLeak:37,wallBrick:38,wallLime:39,wallSkirt:40,chiliOil:41,stoneware:42}
const scales=[1,1.62,3.45,2.45,1.1,2.25,1.35,1.36,1.32,1,3.66,1.58,1.8,2.8,1.6,3.5,15,1,1,1,1,1,1,1,1,1,1,.24,.18,1,1,1,.09,.53,.277,1,1,1,1,1,1,1,.43]
const stride=16, ink=0x282729, rust=0x644c3a, steel=0x635e52, timber=0x78503b


export { PI, TAU, min, max, floor, abs, sin, cos, sqrt, pow, hypot, exp, clamp, mix, smooth, rng, plus, sub, times, dot, cross, unit, blend, tint, uphill, M, scales, stride, ink, rust, steel, timber }
