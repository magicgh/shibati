import { card } from './print.js'
import { tianfuPaths } from './sodaPrint.js'
import { TAU, rng, mix } from '../math.js'

// The two old packs appear together in the Chongqing bottle collection.
// https://p1-tt.byteimg.com/origin/tos-cn-i-qvj2lq49k0/9325af8aecf3415995413ed982eda10c.jpg
const paper='#f8ecd5',red='#b62220',ruby='#8c1d16'
function trace(ctx,path,col){
  ctx.fillStyle=col
  ctx.fill(new Path2D(path),'evenodd')
}
function mark(ctx,x,y,w,h,col){
  ctx.save()
  ctx.translate(x-w/2,y-h/2)
  ctx.scale(w/228,h/60)
  tianfuPaths.slice(0,4).forEach((path,i)=>trace(ctx,path+(i===3?tianfuPaths[4]:''),col))
  ctx.restore()
}
function print(ctx,text,x,y,size,w,color,face='serif'){
  ctx.font='bold '+size+'px "Noto Serif CJK SC",'+face
  ctx.fillStyle=color
  ctx.textAlign='center'
  ctx.fillText(text,x,y,w)
}

export const crownMark=card('soda/tianfuCrown','天府可乐瓶盖',88,88,(ctx,W,H)=>{
  ctx.save()
  ctx.scale(W/88,H/88)
  const r=rng(611)
  const metal=ctx.createLinearGradient(12,6,63,89)
  for(const [u,c] of [[0,'#8f6738'],[.23,'#b98742'],[.39,'#eac984'],[.8,'#c59657'],[1,'#866430']])metal.addColorStop(u,c)
  ctx.fillStyle=metal
  ctx.fillRect(0,0,88,88)
  for(const [radius,c] of [[38,'#ffefb6'],[36,'#765025'],[32,'#815324'],[31,'#ecbd72']]){
    ctx.strokeStyle=c;ctx.lineWidth=1.3
    ctx.beginPath();ctx.arc(44,44,radius,0,TAU);ctx.stroke()
  }
  mark(ctx,44,42,58,17,ruby)
  print(ctx,'重庆',44,62,11,25,ruby)
  print(ctx,'★',44,29,14,17,ruby)
  for(let i=0;i<119;i++){
    ctx.fillStyle=i%3?'#fff5d54c':'#82532d63'
    ctx.fillRect(r(0,87),r(0,87),r(.42,3.48),r(.48,1.08))
  }
  ctx.restore()
},0xb58344)

// Bulky, heavy Latin lettering on the paper wrap predates the cursive
// Tian Fu wordmark on the current 220 mL products.
function cola(ctx,col){
  trace(ctx,'M64 24Q58 9 39 9Q17 9 7 32C-5 57 5 84 25 87Q50 92 62 66L48 59Q42 75 29 71C19 69 19 56 22 45Q29 22 41 24Q47 24 48 35Z',col)
  trace(ctx,'M99 31C136 26 132 79 103 87C62 99 61 39 99 31ZM100 45C87 46 84 77 98 74Q108 73 109 54Q109 44 100 45Z',col)
  trace(ctx,'M138 9L161 9L150 68Q148 75 154 72L161 68L158 81Q149 90 136 87Q127 84 130 70L139 20L134 19Z',col)
  trace(ctx,'M206 35L209 32L229 32L221 70Q221 76 230 69L228 81Q218 91 208 87Q204 85 201 79C191 92 163 91 166 63C168 37 189 23 206 35ZM202 47C190 41 182 65 189 72C198 77 206 55 202 47Z',col)
}

export const wrapper=card('soda/tianfuWrap','天府可乐',352,352,(ctx,W,H)=>{
  ctx.save()
  ctx.scale(W/352,H/352)
  const r=rng(25449)
  const base=ctx.createLinearGradient(0,0,0,352)
  for(const [u,col] of [[0,'#8b231f'],[.03,'#bc2722'],[.18,'#cf3a2e'],[.62,red],[1,ruby]])base.addColorStop(u,col)
  ctx.fillStyle=base;ctx.fillRect(0,0,352,352)
  trace(ctx,'M0 173Q153 213 314 114L281 197L352 161V352H0Z',paper)
  trace(ctx,'M0 165Q151 203 321 105L289 184L352 155V159L285 190L316 111Q159 208 0 169Z','#efb083')
  trace(ctx,'M0 332Q139 372 314 232L298 290L352 255V352H0Z','#c2432b')
  trace(ctx,'M0 337Q154 375 309 241L296 295L352 259V352H0Z',paper)
  mark(ctx,176,66,228,63,paper)
  print(ctx,'注 册 商 标',153,126,15,78,paper)
  ctx.save()
  ctx.translate(56,213)
  ctx.transform(.94,-.319,-.026,1.05,0,0)
  cola(ctx,'#e8b6a1')
  ctx.translate(-1,-1)
  cola(ctx,red)
  ctx.restore()
  print(ctx,'中国天府可乐集团公司',226,336,12,121,ruby)
  trace(ctx,'M293 0Q281 34 299 55L284 99L301 137L277 118L274 56L282 25L261 0Z','#f2b8901c')
  trace(ctx,'M296 0L291 39L296 56L289 81L290 38L293 0Z','#61171049')
  trace(ctx,'M64 300L56 320L69 319L60 342L53 352L8 352L12 328L43 315Z','#a4712c2e')
  trace(ctx,'M73 352L86 337L82 349L105 343L99 352Z','#e1c697')
  trace(ctx,'M73 352L82 341L78 352Z','#715b3d')
  for(let j=0;j<62;j++){
    const x=r(28,321),y=[23,151,172,309][j%4]+r(-4,6)
    ctx.fillStyle=j%2?'#ffeace6e':'#5b34231d'
    ctx.fillRect(x,y,r(.75,6),r(.35,1.32))
  }
  for(const y of [1,6,343,349]){
    ctx.fillStyle=y<10?'#f2cda2a1':'#a4362489'
    ctx.fillRect(0,y,352,1.2)
  }
  // Lifted fibres, nicks and a small tear at the edge of the glued lap.
  for(let k=0;k<560;k++){
    const x=r(0,352),y=k%2?r(0,352):k%4?r(0,9):r(343,352)
    ctx.fillStyle=k%4?'#fae5c939':'#5736272f'
    ctx.fillRect(x,y,r(.42,5.04),r(.39,1.1))
  }
  for(let k=0;k<28;k++){
    const x=r(0,349),y=k%2?0:352,s=k%2?1:-1
    ctx.fillStyle='#eadbb7ad'
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+r(1,7),y+s*r(1,7))
    ctx.lineTo(x+r(3,12),y);ctx.closePath();ctx.fill()
  }
  trace(ctx,'M349 4L350 37L344 64L347 94L344 141L350 233L348 319L352 352H352V0Z','#5b33265a')
  trace(ctx,'M348 50L344 91L346 66L339 64Z','#fbe3b6c8')
  ctx.restore()
},0xb1251c)

// The 200 mL returnable carried white ceramic enamel directly on dark
// glass. Slice the same SVG contours at the actual meridians of the mould
// so the exposed glass can still pick up the passing window reflection.
function edges(path){
  const tokens=path.match(/[MLQZ]|\d+/g),edges=[]
  let start,p,i=0
  const next=()=>[+tokens[i++],+tokens[i++]]
  const line=q=>{
    const [a,b]=p,[c,d]=q
    if(a!==c)edges.push({min:Math.min(a,c),max:Math.max(a,c),at:x=>mix(b,d,(x-a)/(c-a))})
    p=q
  }
  while(i<tokens.length){
    const op=tokens[i++]
    if(op==='M')p=start=next()
    else if(op==='L')line(next())
    else if(op==='Z')line(start)
    else if(op==='Q'){
      const a=p,b=next(),c=next()
      for(let k=1;k<=3;k++){
        const t=k/3
        line(a.map((v,j)=>mix(mix(v,b[j],t),mix(b[j],c[j],t),t)))
      }
    }
  }
  return edges
}
const transfers=new Map()
export function enamel(n){
  if(transfers.has(n))return transfers.get(n)
  const cols=[],span=2.054
  const angle=x=>(x/228-.5)*span,y=v=>.44-v*.00138
  tianfuPaths.slice(0,4).forEach((path,i)=>{
    const e=edges(path+(i===3?tianfuPaths[4]:''))
    const xs=new Set(e.flatMap(({min,max})=>[min,max]))
    for(let j=-n/2;j<n/2;j++){
      const a=TAU*j/n
      if(Math.abs(a)<span*.5)xs.add((.5+a/span)*228)
    }
    const keys=Array.from(xs).sort((a,b)=>a-b)
    for(let k=1;k<keys.length;k++){
      const u=keys[k-1],v=keys[k]
      if(v-u<.002)continue
      const mid=(u+v)*.5
      const cuts=e.filter(s=>s.min<mid&&s.max>mid).sort((a,b)=>a.at(mid)-b.at(mid))
      for(let l=0;l+1<cuts.length;l+=2){
        const top=cuts[l].at,base=cuts[l+1].at
        cols.push([[angle(u),y(base(u))],[angle(v),y(base(v))],
          [angle(v),y(top(v))],[angle(u),y(top(u))]])
      }
    }
  })
  transfers.set(n,cols)
  return cols
}
