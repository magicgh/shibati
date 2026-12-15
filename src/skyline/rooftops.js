import { M, PI, cos, floor, max, min, rng, sin, tint } from '../math.js'
import { jot } from '../handwriting.js'
import { tube } from './illumination.js'

// Finishes of 1990s and 2000s towers: white or cream mosaic tile, grey
// cement render, faded pastel paint over render and brown tile. A per-tower
// multiplier changes the finish and keeps the modelled light and shade.
const finishes=[
  [1.07,1.06,1.03],[1.06,1,.87],[.9,.9,.89],[.8,.8,.79],[1.09,.93,.9],
  [1.07,1.02,.8],[.95,1.03,.92],[.91,.98,1.06],[1,.85,.75],[1.02,.97,.9]
]
const plain=new Set([M.tile,M.concrete,M.render,M.brick,M.block,M.stone,M.skyline])
export function finish(world,seed){
  const v=rng(seed*7919+3571)
  const [a,b,c]=finishes[floor(v(0,finishes.length))],k=v(.6,1)
  const emit=world.emit
  world.emit=function(p,q,s,t,mat,color,...rest){
    if(plain.has(mat)){
      const f=mat===M.skyline?k*.4:k
      const ch=(x,m)=>min(255,Math.round(x*(1+(m-1)*f)))
      color=ch(color>>16,a)<<16|ch((color>>8)&255,b)<<8|ch(color&255,c)
    }
    return emit.call(this,p,q,s,t,mat,color,...rest)
  }
}

// Rain runs off the parapet and the sills and leaves dark streaks on tile
// and render, longest below the roof edge.
export function streaks(p,l,y,h,wall,seed){
  const v=rng(seed)
  for(let i=floor(v(3,7));i>0;i--){
    const len=min(h,v(2.5,11))
    p.panel(l*v(-.45,.45),y+h-len*.5,-.205,v(.5,1.5),len,M.wallLeak,tint(wall,v(.45,.6)),.62,[0,0,1,1])
  }
  for(let i=floor(v(1,4));i>0;i--){
    const len=min(h*.8,v(8,28)),top=y+h-v(3,max(4,h*.4))
    p.panel(l*v(-.42,.42),max(y+len*.5,top-len*.5),-.205,v(.35,.8),len,M.wallLeak,tint(wall,v(.55,.7)),.5,[0,0,1,1])
  }
}

// Residents glazed their balconies one at a time, so a single stack shows
// aluminium frames of different ages and tints. Air conditioners hang
// below the bedroom windows.
const frames=[0x8fa3a6,0x9c9a8e,0x7c8f8c,0xa6a49b,0x8a8170,0x6f8790]
export function balconies(p,l,y,h,n,columns,wall,seed,units){
  const v=rng(seed),pitch=h/n,bay=l/columns
  const stacks=columns<4?0:floor(v(1,min(4,columns*.5)))
  for(let s=0;s<stacks;s++){
    const x=(floor(v(0,columns))+.5-columns*.5)*bay,deep=v(.75,1.15),W=bay*v(.85,1.2)
    for(let j=floor(v(0,n*.3));j<n;){
      const run=min(n-j,floor(v(3,12)))
      const g=p.child(x,y+(j+run*.5)*pitch,0),H=run*pitch-.06
      g.box(0,0,-deep*.5,W,H,deep,M.tile,tint(wall,v(.86,.98)),.9,1)
      g.panel(0,0,-deep-.015,W*.92,H-.2,M.skyline,tint(frames[floor(v(0,frames.length))],v(.85,1.08)),.92,
        [.2*floor(v(0,5)),.2*floor(v(0,5)),.2,.2*run])
      j+=run+(v()<.3?floor(v(1,4)):0)
    }
  }
  for(let i=floor(v(units*.4,units));i>0;i--){
    const x=(floor(v(0,columns))+.5-columns*.5+v(-.25,.25))*bay
    p.box(x,y+floor(v(1,n))*pitch+.5,-.26,.82,.56,.42,M.concrete,0xc9c8c0,.9,1)
  }
}

// Roof plant of a tower of this period: the lift motor room over the core,
// concrete or stainless water tanks, television aerials and, from about
// 2000, a mobile base-station mast.
export function roofKit(f,w,d,y,wall,seed){
  const v=rng(seed),side=v()<.5?-1:1
  const rw=min(w*.3,v(3.2,5.4)),rd=min(d*.3,v(3,4.6)),rh=v(2.8,3.8)
  const room=f.child(-side*w*v(.05,.2),y,d*v(-.16,.16))
  room.box(0,rh*.5,0,rw,rh,rd,M.concrete,tint(wall,v(.78,.92)),.9,4)
  room.box(0,rh+.09,0,rw+.3,.18,rd+.3,M.concrete,tint(wall,.7),.9,4)
  for(let i=floor(v(0,3.4));i>0;i--){
    const x=side*w*v(.16,.34),z=d*v(-.32,.32)
    if(v()<.55){
      const r=v(.75,1.15),t=v(1.8,2.8)
      f.box(x,y+.35,z,r*2.1,.7,r*2.1,M.concrete,tint(wall,.75),.85,4)
      f.bar([x,y+.7,z],[x,y+.7+t,z],r,M.metal,v()<.5?0xb9bcbc:0x7f9bb0,8,r,true)
    }else{
      const s=v(2.2,3.6),t=v(1.6,2.4)
      f.box(x,y+t*.5,z,s,t,s*v(.8,1.2),M.concrete,tint(wall,v(.7,.85)),.86,4)
    }
  }
  for(let i=floor(v(1,4.5));i>0;i--){
    const x=w*v(-.4,.4),z=d*v(-.4,.4),t=v(3,7.5)
    f.bar([x,y,z],[x,y+t,z],.045,M.metal,0x5d5a55,3)
    f.bar([x-.9,y+t*.82,z],[x+.9,y+t*.82,z],.03,M.metal,0x5d5a55,3)
  }
  if(v()<.24){
    const x=-side*w*v(.15,.3),z=d*v(-.25,.25),t=v(9,15)
    for(let k=0;k<3;k++){
      const a=k*PI*2/3
      f.bar([x+.9*cos(a),y,z+.9*sin(a)],[x+.25*cos(a),y+t,z+.25*sin(a)],.07,M.metal,0x8a8a86,3)
      f.box(x+.55*cos(a+.5),y+t-1.4,z+.55*sin(a+.5),.32,1.6,.12,M.metal,0xd6d6d0,.95)
    }
  }
}

// The side of a footprint that looks most directly towards the stairs.
export function facingSide(f,w,d){
  let best=null,score=-1e9
  for(let side=0;side<4;side++){
    const p=f.child(0,0,0,side*PI*.5).child(0,0,-(side%2?w:d)*.5)
    const s=p.s*p.x+p.c*(p.z-120)
    if(s>score){score=s;best={p,l:side%2?d:w}}
  }
  return best
}

// Banks, hotels and the department store put their names in red neon
// characters on steel frames over the roof edge.
const names=['重庆银行','中国银行','招商银行','渝都酒店','工商银行','重庆饭店','中国移动',
  '重庆宾馆','中国电信','重庆百货','农业银行','山城花园']
const RH=72,RW=332,cache=new WeakMap()
function paint(ctx,w,h){
  const rh=h/names.length
  for(const [i,name] of names.entries()){
    const n=[...name].length,cw=rh*.9,top=i*rh
    ctx.strokeStyle='#4a4540';ctx.lineWidth=max(1,rh*.035)
    ctx.beginPath()
    for(const k of [.12,.88]){ctx.moveTo(0,top+rh*k);ctx.lineTo(w,top+rh*k)}
    for(let x=0;x<w;x+=rh*.5){ctx.moveTo(x,top+rh*.12);ctx.lineTo(x+rh*.38,top+rh*.88)}
    ctx.stroke()
    ctx.save()
    ctx.shadowColor='#ff2a1c';ctx.shadowBlur=rh*.09
    jot(ctx,name,(w-n*cw)*.5,top+rh*.08,n*cw,rh*.84,'#f0402e','kai',97+i,.0034,'kai')
    ctx.restore()
  }
}
function atlas(f){
  const list=f.w.labels
  let id=cache.get(list)
  if(id===undefined){
    id=list.push({key:'skyline/rooftop',kind:'vector',label:'楼顶霓虹',widthPx:RW,heightPx:RH*names.length,
      w:RW,h:RH*names.length,bg:0x24201d,fg:0xf0402e,paint})-1
    cache.set(list,id)
  }
  return id
}
export function rooftopSign(f,w,d,y,which){
  const {p,l}=facingSide(f,w,d)
  const name=names[which%names.length],n=[...name].length
  const H=min(4.2,max(2.6,l*.09)),width=min(l*.86,H*(n*.9+.3))
  const used=(n*.9+.3)*RH/RW,id=atlas(f),row=which%names.length,count=names.length
  const g=p.child(0,y,1.1)
  for(const s of [-.38,.38])g.bar([width*s,0,.25],[width*s,1.3,.05],.09,M.metal,0x4d4842,4)
  g.panel(0,1.25+H*.5,0,width,H,M.sign,0xffffff,1.6,
    [id+(1-used)*.5,1-(row+1)/count+.69/(RH*count),used,(1-1.38/RH)/count])
}

// A few landmark towers near Jiefangbei carried LED media façades after
// 2010: coloured lines on every second floor in slowly changing hues.
const hues=[0x3a7bea,0x6a54e0,0xb04ad0,0xe0508e,0xf08a3c,0xf3c447]
export function mediaFacade(f,w,d,y,h,pitch,seed,span=.9,z=-.9){
  const v=rng(seed),{p,l}=facingSide(f,w,d),shift=floor(v(0,hues.length))
  const rows=floor(h/(pitch*2))
  for(let j=1;j<rows;j++){
    const c=hues[(floor(j/4)+shift)%hues.length]
    tube(p,0,y+j*pitch*2,z,l*span,.36,c)
  }
}
