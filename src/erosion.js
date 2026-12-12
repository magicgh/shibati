import { M, scales, smooth, clamp, min, max, abs, floor, sin, cos, exp, mix, rng, tint } from './math.js'

// Limestone blocks are worn independently. Foot traffic dishes the tread near
// its lip and rounds off the top edge, while the outer gutter stays rough.
export function wornStone(f,l,r,u,v,y,y1,y2,h,step,c,a,b,edge,bevel,uv,left,right) {
  const seed=floor((l+35)*91711) ^ floor((u+68)*8745671)
  const rand=rng(seed)
  const span=r-l,depth=v-u,scale=scales[M.stone]
  const n=step?max(5,Math.ceil(span/.194)):max(2,Math.ceil(span/.42))
  const damage=rand(.61,1.43),chip=rand(0,n)
  const breakage=rand()<.39
  const phase=rand(0,6.28)
  const walk=(x)=>{
    const center=.5*(left+right)
    const lane=abs(x-center)+.085*sin(u*2.1+x*.87)
    const hollow=exp(-((lane-.51)**2)*2.3)
    return clamp(.82*hollow+.22*exp(-lane*lane*1.4))
  }
  const X=i=>l+span*i/n
  const ring=[]
  for(let i=0;i<=n;i++){
    let x=X(i)
    if(i>0&&i<n)x+=span*rand(-.245,.245)/n
    const t=(x-l)/span
    const traffic=walk(x)
    const broken=breakage?max(0,1-abs(i-chip)*1.31):0
    const corner=i===0||i===n?rand(.004,.029):0
    const dip=traffic*damage
    const strike=step?dip*.019:dip*.006
    const top=mix(y1,y2,t)+rand(-.004,.005)
    const scallop=sin(x*4.26+phase)*.006
    const back=top-(step?.003:0)+rand(-.005,.004)
    const high=top-strike+scallop*.67
    const radius=step?clamp(edge+.038*dip+.032*broken+corner+scallop,.017,.105)
      :clamp(edge+.012*broken+.41*corner,.005,.045)
    const loss=step?(.011+.012*damage+.022*broken+.012*traffic):(.004+.008*broken)
    const lip=v-(step?.011*dip+broken*.022+rand(-.002,.005):rand(-.002,.004))
    const front=clamp(high-loss,y-.064,y+.003)
    const inlet=rand(0,.006)+corner*.31
    const side=i===0?1:i===n?-1:0
    const px=x+side*inlet
    const color=mix(a,b,t)
    ring.push({
      t, shade:color,
      polished:1+.074*traffic-.054*broken,
      joint:side!==0?.83:1,
      rear:[px,back,u+inlet],
      level:[x,high,lip-radius],
      roll:[x+side*inlet*.55,mix(high,front,.187),lip-radius*.398],
      corner:[px,mix(high,front,.562),lip-radius*.12],
      lip:[px+side*inlet*.6,front,lip],
      base:[px,y-h,v-.012+rand(-.005,.005)]
    })
  }
  for(let i=0;i<n;i++){
    const l=ring[i],r=ring[i+1]
    const a=l.shade*l.joint,b=r.shade*r.joint
    const legacy=rand(.978,1.023)
    const u0=uv[0]+uv[2]*l.t,w=uv[2]*(r.t-l.t)
    const t=(l.level[2]+r.level[2])*.5
    const sa=a*l.polished,sb=b*r.polished
    const draw=(start,end,tone,corners)=>{
      const z0=l[start][2],z1=l[end][2]
      f.face(l[start],r[start],r[end],l[end],M.stone,tint(c,tone*legacy),corners,
        [u0,uv[1]+(z0-u)/scale,w,max(.002,(z1-z0)/scale)])
    }
    draw('rear','level',1,[a*(step?.71:.86),b*(step?.72:.87),sb,sa])
    if(step){
      draw('level','roll',1.087,[sa,sb,sb,sa])
      draw('roll','corner',1.12,[sa,sb,b,a])
      draw('corner','lip',.975,[a,b,.83*b,.82*a])
    }else{
      draw('level','lip',1.02,[sa,sb,.79*b,.78*a])
    }
    const streak=rand(.86,1.04)
    f.face(l.base,r.base,r.lip,l.lip,M.stone,tint(c,.83*legacy),
      [a*.415,b*.46,b*streak,a*streak],[u0,uv[1]+(t-u)/scale,w,h/scale])
  }
}

// Objects in the gaps have their own generator so changes never move a building.
export function gutter(f,x,y,z,sign,depth,seed) {
  const r=rng(seed),el=f.child(x,y,z)
  const c=r()<.5?0x48513c:0x575344
  const d=depth*.5
  el.box(0,-.089,0,.139,.096,depth-.009,M.block,c,.57,4)
  el.floor(.001,-.037,0,.116,depth-.009,M.stone,0x4c4b3b,.61)
  if(r()<.22){
    const n=floor(r(2,6))
    for(let i=0;i<n;i++){
      const a=el.child(r(-.044,.046),-.026,r(-.7*d,.74*d),r(-1.7,1.7))
      a.box(0,0,0,r(.021,.064),r(.012,.034),r(.016,.058),M.concrete,r()<.7?0x73644b:0x57584b,.79)
    }
  }
  if(r()<.137)for(let i=0;i<6;i++){
    const h=r(.038,.15)
    const stem=el.child(.058*sign,-.04,r(-d*.63,d*.63),r(-1.1,1.1))
    const dx=-sign*r(.026,.118)
    stem.face([-.011,0,0],[.012,0,.008],[dx+.017,h,.051],[dx-.011,h*.83,.043],
      M.leaf,r()<.6?0x55613a:0x617a3c,[.42,.46,1,1],[0,0,1,1])
  }
  if(r()<.153){
    const a=el.child(r(-.032,.032),-.017,r(-.073,.073),r(0,6.28))
    a.floor(0,0,0,.107,.157,M.leaf,0x9f642d,.81,[0,0,1,1])
  }
}
