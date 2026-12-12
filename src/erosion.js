import { carve, scars } from './stoneCarving.js'
import { M, scales, smooth, clamp, min, max, abs, floor, sin, cos, exp, mix, rng, tint } from './math.js'

// Limestone blocks are worn independently. Foot traffic dishes the tread near
// its lip and rounds off the top edge, while the outer gutter stays rough.
export function wornStone(f,l,r,u,v,y,y1,y2,h,step,c,a,b,edge,bevel,uv,left,right,edgeZ=v) {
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
  const ring=[],cut=scars(l,r,depth,rand,step)
  const stations=[l,...cut.stations,r]
  for(let i=1;i<n;i++)stations.push(X(i)+span*rand(-.256,.251)/n)
  stations.sort((a,b)=>a-b)
  const samples=stations.filter((v,i)=>i===0||v===r||v-l>.012&&r-v>.012&&v-stations[i-1]>.012)
  const last=samples.length-1
  for(let i=0;i<=last;i++){
    const x=samples[i],recess=cut.depth(x),scar=clamp(recess*9.87)
    const t=(x-l)/span
    const traffic=walk(x)
    const broken=breakage?max(0,1-abs(t*n-chip)*1.31):0
    const corner=i===0||i===last?rand(.004,.029):0
    const dip=traffic*damage
    const strike=step?dip*.019:dip*.006
    const top=mix(y1,y2,t)+rand(-.004,.005)
    const scallop=sin(x*4.26+phase)*.006
    const back=top-(step?.003:0)+rand(-.005,.004)
    const high=max(y-.039,top-strike+scallop*.67-scar*rand(.004,.019))
    const rolled=step?clamp(edge+.038*dip+.032*broken+corner+scallop,.017,.105)
      :clamp(edge+.012*broken+.41*corner,.005,.045)
    const loss=step?(.011+.012*damage+.022*broken+.012*traffic):(.004+.008*broken)
    const radius=min(depth*.329,rolled+recess*.59)
    const lip=max(u+radius+.047,v-(step?.012*dip+broken*.022+rand(.006,.012):rand(.001,.005))-recess*.57)
    const front=clamp(high-loss-recess*.36,y-(step?.064:.057),y+.003)
    const inlet=rand(0,.006)+corner*.31
    const side=i===0?1:i===last?-1:0
    const px=x+side*inlet
    const color=mix(a,b,t)*rand(.961,1.034)
    ring.push({
      t, shade:color,scar,
      polished:1+.074*traffic-.054*broken-scar*.17,
      joint:side!==0?.83:1,
      rear:[px,back,u+inlet],
      level:[x,high,lip-radius],
      roll:[x+side*inlet*.55,mix(high,front,.187+scar*rand(-.08,.19)),lip-radius*(.398+scar*rand(-.072,.197))],
      corner:[px,mix(high,front,.562+scar*rand(-.103,.12)),lip-radius*(.12+scar*rand(-.083,.14))],
      lip:[px+side*inlet*.6,front,lip],
      shoulder:[px,y-.0668+rand(0,.015)-scar*.0018,edgeZ+rand(0,.002)],
      base:[px,y-h,v-.005+rand(-.005,.004)-recess*rand(.038,.32)]
    })
  }
  for(let i=0;i<last;i++){
    const l=ring[i],r=ring[i+1]
    const a=l.shade*l.joint,b=r.shade*r.joint
    const cut=max(l.scar,r.scar),legacy=rand(.971,1.027)-cut*rand(-.089,.195)
    const u0=uv[0]+uv[2]*l.t,w=uv[2]*(r.t-l.t)
    const t=(l.level[2]+r.level[2])*.5
    const sa=a*l.polished,sb=b*r.polished
    const draw=(start,end,tone,corners)=>{
      const z0=l[start][2],z1=l[end][2]
      f.face(l[start],r[start],r[end],l[end],M.stone,tint(c,tone*legacy),corners,
        [u0,uv[1]+(z0-u)/scale,w,max(.002,(z1-z0)/scale)])
    }
    const topShade=[a*(step?.733:.86),b*(step?.741:.87),sb,sa]
    if(w*scale>.078&&t-u>.117&&rand()<(step?.214:.189)){
      carve(f,[l.rear,r.rear,r.level,l.level],tint(c,legacy),topShade,
        [u0,uv[1],w,(t-u)/scale],rand,rand()<.353,false,rand()<.142)
    }else draw('rear','level',1,topShade)
    if(step){
      draw('level','roll',1.087,[sa,sb,sb,sa])
      draw('roll','corner',1.12,[sa,sb,b,a])
      draw('corner','lip',.975,[a,b,.83*b,.82*a])
    }else{
      draw('level','lip',1.02,[sa,sb,.79*b,.78*a])
    }
    if(step)draw('lip','shoulder',.884-cut*.138,[a*.83,b*.86,b*.76,a*.84])
    const start=step?'shoulder':'lip'
    const streak=rand(.818,1.01)
    const faceShade=[a*.397,b*.426,b*streak,a*streak]
    const tex=[u0,uv[1]+(t-u)/scale,w,h/scale]
    const col=tint(c,.855*legacy)
    if(step&&w*scale>.081&&rand()<.223){
      carve(f,[l.base,r.base,r[start],l[start]],col,faceShade,tex,rand,rand()<.294,true,rand()<.088)
    }else f.face(l.base,r.base,r[start],l[start],M.stone,col,faceShade,tex)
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
