import { M, TAU, PI, cos, sin, tint, min, max, rng, floor } from '../math.js'
import { atHome } from './housework.js'
import { jot } from '../handwriting.js'
import { wearCard } from '../wallMasks.js'
import { pot } from '../plants.js'
import { stool } from '../props.js'

const paint=[0x734531,0x414c49,0x7b321f,0x65513e,0x6b7866,0x4f4336]
const slipCases=[
  ['内有单间','出租'],['买菜去了','下午来取'],['水费已交',''],['收旧报纸','旧家电'],
  ['轻关门',''],['配钥匙','修表'],['缝纫加工','补衣服'],['烟糖日杂','零售']
]
const notices=new WeakMap()
const pick=(r,v)=>v[floor(r(0,v.length))]

// Folded handwritten slips share a small sheet, with space between the
// impressions so each one keeps a quiet torn edge even in the mip levels.
function register(w){
  const previous=notices.get(w)
  if(previous!==undefined)return previous
  const id=w.labels.push({label:'单间出租',key:'east/door-paper',kind:'vector',w:516,h:632,
    bg:0xc9b997,fg:0x1f3446,widthPx:516,heightPx:632,
    paint(ctx,W,H){
      const width=W/2,h=H/4
      for(let i=0;i<slipCases.length;i++){
        const r=rng(7811+1393*i)
        const [a,b]=slipCases[i]
        ctx.save()
        ctx.translate((i%2)*width,floor(i/2)*h)
        ctx.beginPath();ctx.rect(0,0,width,h);ctx.clip()
        ctx.fillStyle=['#c7b993','#bec0af','#d6cab3','#d9cba9','#e0c89b','#cc9474','#dadbbb','#dda069'][i]
        ctx.fillRect(0,0,width,h)
        if(i===1||i===2||i===4){
          for(let j=0;j<7;j++){
            ctx.fillStyle='#3c58643a'
            ctx.fillRect(0,.154*h*j,width,.011*h)
          }
          ctx.fillStyle='#b5221d4a'
          ctx.fillRect(width*.088,0,1.45,h)
        }
        const c=['#242735','#2c4257','#193149','#293739','#582218','#461c10','#313430','#591718'][i]
        jot(ctx,a,.097*width,(b?.11:.243)*h,.798*width,(b?.357:.472)*h,c,'pen',1153+97*i,.0071,'pen')
        if(b)jot(ctx,b,.135*width,.525*h,(.701-.09*(4-b.length))*width,.368*h,c,'pen',1753+137*i,.01,'pen')
        for(let k=0;k<121;k++){
          const u=r(0,width),v=r(0,h)
          ctx.fillStyle=r()<.44?'#744a2a34':'#cab2953d'
          ctx.fillRect(u,v,r(.7,2.31),r(.5,1.92))
        }
        ctx.restore()
      }
    }})-1
  notices.set(w,id)
  return id
}
export function slip(f,index,width){
  const id=register(f.w),a=width/2,b=width*.306
  const r=rng(16331+index*1233)
  const bend=r(-.104,.093)
  const lift=r(.004,.023)
  const at=(u,v)=>[a*u-b*v*bend,b*v+a*u*bend,-.0025-lift*max(0,-u+.17)*max(0,-v)]
  const tile=([u,v])=>[id+(index%2)*.5+.251+.237*u,(3-floor(index/2))*.25+.125+.116*v]
  for(const [l,k] of [[-1,-.351],[-.351,1]]){
    const corners=[[l,-1],[k,-1],[k,1],[l,1]]
    f.face(...corners.map(p=>at(...p)),M.sticker,0xffffff,[.79,.87,.94,.87],corners.flatMap(tile))
  }
  for(const s of [-1,1]){
    const p=at(.76*s,.941)
    f.face([p[0]-.012,p[1]-.009,-.0039],[p[0]+.013,p[1]-.005,-.0038],
      [p[0]+.013,p[1]+.012,-.0011],[p[0]-.013,p[1]+.014,-.0012],M.cloth,0xad9164,.86)
  }
}

function basin(f,r){
  const c=pick(r,[0x758e83,0x9a413a,0x779f98,0xbb7666,0x386b78,0xc6b99b])
  const rolled=tint(c,1.24)
  const profile=[[0,.112,c],[.012,.127,c],[.131,.181,c],[.14,.192,rolled],[.143,.176,rolled],
    [.016,.115,tint(c,.75)],[.016,0,tint(c,.81)]]
  const P=(j,k)=>{
    const [h,w]=profile[k]
    return [w*sin(TAU*j/11),h,w*cos(TAU*j/11)]
  }
  for(let i=0;i<11;i++){
    for(let k=1;k<profile.length;k++)f.face(P(i,k-1),P(i+1,k-1),P(i+1,k),P(i,k),M.plain,profile[k][2],.94)
  }
  const q=f.child(.016,.053,.022,r(.43,1.24))
  q.box(0,0,0,.093,.053,.067,M.plain,0xb1a27b)
  q.box(0,.024,0,.081,.016,.053,M.plain,0xaf7638)
}
function chair(f,r){
  const c=pick(r,paint),w=.193
  const h=r(.344,.471)
  for(const side of [-1,1]){
    for(const t of [-1,1]){
      const high=t>0?h+.447:h
      f.bar([side*w,0,t*.177],[side*w*.912,high,t*.147],.029,M.wood,c,4,.022,true)
    }
    f.box(side*w*.97,.163,0,.03,.042,.311,M.wood,c,.93,6)
    f.box(0,.104,side*.17,w*1.98,.048,.029,M.wood,c,.83,6)
  }
  for(const y of [h+.239,h+.391])f.box(0,y,.155,.382,.077,.029,M.wood,tint(c,1.11))
  for(let i=0;i<5;i++)f.box((i-2)*.078,h,0,.072,.042,.327,M.wood,tint(c,r(.91,1.237)),1,1)
  if(r()<.32)basin(f.child(0,h+.021,0),r)
}
function crate(f,r){
  const c=pick(r,[0x734232,0x4e5849,0x6f5945,0x875e3f])
  const h=.353,w=.421,d=.295
  f.box(0,h*.49,0,w,h*.936,d,M.plank,c,.79,4)
  for(let s of [-1,1]){
    f.box(s*(w*.5-.027),h*.5,-d*.5-.008,.058,h,.027,M.wood,tint(c,.81))
    f.box(0,h-.018,s*d*.494,w+.031,.056,.033,M.wood,tint(c,1.07))
  }
  f.panel(0,h*.67,-d*.5-.002,.117,.028,M.wood,0x33291e,.64)
  if(r()<.53)basin(f.child(0,h*.958,.003),r)
}

function mat(f,r){
  const c=pick(r,[0x85543a,0x6d846d,0x79504a])
  f.floor(0,0,0,.574,.263,M.cloth,c,.81)
  for(let j=0;j<6;j++){
    f.floor(.194-j*.081,.001,0,.013,.247,M.cloth,tint(c,j%2===0?.69:1.21),.94)
  }
  for(const s of [-1,1]){
    const g=f.child(.108*s,.001,r(-.04,.04),s*r(-.598,-.01))
    const n=6
    for(let i=0;i<n;i++){
      const a=(i/n)*PI,b=(i+1)/n*PI
      const p=(x,k)=>[(.043*sin(x)+.015)*k,.017+.011*sin(x),.117*cos(x)]
      const A=p(a,-1),B=p(b,-1),C=p(b,1),D=p(a,1)
      g.face(A,B,C,D,M.cloth,0x377776)
      for(const [u,v] of [[A,B],[C,D]])g.face(u,v,[v[0],0,v[2]],[u[0],0,u[2]],M.plain,0x64573d)
    }
    for(let i=0;i<5;i++){
      const p=j=>[(j-2.5)*.021,.024+.038*sin(j*PI/5),.043]
      const q=j=>{const a=p(j);a[2]=-.028;return a}
      g.face(p(i),p(i+1),q(i+1),q(i),M.plain,0x3d7572,.89)
    }
  }
}

export function stoop(f,u,span,setback,H,seed,door){
  const r=rng(Math.imul(seed,0x6c97eab7))
  if(r()<(door?.834:.613)){
    if(!door)return atHome(f,u,setback,span,H,seed)
    return
  }
  const w=door?.611:.491
  if(span<w||setback<(door?.769:.691))return
  const x=u+r(-.191,.211)*(span-w)
  const h=H(x)
  if(Math.abs(h-H(x-w/2))>.014||Math.abs(h-H(x+w/2))>.014)return
  const z=door?-setback+.167:-setback*.506
  const g=f.child(x,h+.001,z,r(-.145,.149))
  if(door)return g.w.detail(2,()=>mat(g,r))
  const v=r(),held=[x-w/2-.05,x+w/2+.05]
  g.w.seeded(seed,()=>g.w.detail(1,()=>{
    if(v<.36){
      // Seat the whole pot, rim included, on one level stoop stone. The
      // stones step at each tread line, so a pot near a joint shrinks to
      // the level run or is left out rather than hanging over the step.
      let size=r(.133,.179)
      const level=s=>[-1,-.5,.5,1].every(k=>Math.abs(H(x+k*(s*1.12+.018))-h)<.005)
      while(size>.105&&!level(size))size-=.008
      if(level(size)){
        // A clay floor tile under the pot bridges the joint between two
        // stoop stones and keeps the drain hole clear of the step.
        const t=size*1.7
        g.box(0,.009,0,t,.016,t,M.stone,0x7a5546,.86)
        pot(g,0,.017,0,size)
      }
    }
    else if(v<.58)chair(g,r)
    else if(v<.82)crate(g,r)
    else {
      stool(g,0,.001,0,.361,true)
      if(r()<.71)basin(g.child(0,.361*1.21+.022,0),r)
    }
  }))
  return held
}

export function shade(f,w,h,seed){
  const r=rng(seed)
  if(r()<.831)return
  const span=w-.146
  const height=h*r(.221,.673)
  const z=-.204
  const top=h*.5+.09
  const c=pick(r,[0x886338,0x85734f,0x756756,0x6a7154])
  const g=f.child(0,top,z)
  g.bar([-span*.5,.009,0],[span*.5,.009,0],.046,M.wood,c,7,.043,true)
  for(const s of [-1,1]){
    const u=s*span*.401
    g.box(u,.019,.103,.054,.029,.218,M.metal,0x544535,.94,1)
    g.panel(u,-height*.5,-.016,.009,height,M.cloth,0x453628)
  }
  const n=Math.ceil(height/.036)
  for(let j=0;j<n;j++){
    const y=-height*(j+.5)/n
    g.panel(0,y,0,span,height/n-.002,M.wood,tint(c,r(.87,1.114)))
  }
  g.bar([-span*.5,-height,0],[span*.5,-height+.011,0],.019,M.wood,tint(c,1.22),6,.019,true)
  const x=span*.401
  g.bar([x,-height,-.016],[x+.027,-height-.18,-.039],.004,M.cloth,0xb1a177,4)
}

export function backWindows(f,width,depth,storeys,level,seed,mat){
  const r=rng(Math.imul(seed,0x8247))
  const n=max(1,Math.round(width/3.15))
  const tone=pick(r,paint)
  const g=f.child(0,0,depth,PI)
  for(let i=0;i<storeys;i++)for(let j=0;j<n;j++){
    const x=width*((j+.5)/n-.5),y=i*level+r(1.37,1.81)
    const w=min(.477*width/n,r(.87,1.461)),h=r(.9,1.31)
    if(r()<.13)continue
    const t=g.child(x,y,-.012)
    t.panel(0,0,0,w+.113,h+.145,M.wood,tone,.89)
    t.panel(0,0,-.022,w,h,r()<.29?M.night:M.glass,r()<.21?0x97845d:0x353b38,.71)
    t.panel(0,0,-.029,.036,h,M.wood,tone,.87)
    t.panel(0,h*.227,-.031,w,.043,M.wood,tone)
    g.w.detail(1,()=>{
      t.box(0,-h*.5-.082,-.047,w+.15,.096,.132,M.concrete,0x746a56,.82,1)
      if(mat!==M.plank)wearCard(t,0,-h*.5-.367,.007,w,.543,M.wallLeak,0x676346,.84)
    })
  }
}
