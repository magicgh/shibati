import { M, TAU, abs, cos, sin, max, min, clamp, rng, tint, ink, steel } from './math.js'
import { pane, display } from './frontageDisplay.js'
import { wearCard } from './wallMasks.js'
import { shopfront } from './routines/shopNight.js'

// Businesses behind the wide cross-street shutters also had display
// windows. Retain the shutters only on the narrow and service entrances.
function selected(f,width,trade,opt,seed){
  if(opt.open||trade<0||width<2.94||width>12.4)return false
  if(opt.frontage!==undefined)return opt.frontage
  if(opt.number||[5,8,9,10,11,14,17].includes(trade))return true
  return abs(f.s)>=.9&&(trade===1||opt.hanging||[12,13,17].includes(trade)||rng(seed)()<.59)
}

function paint(f,x,y,z,w,h,c){
  const r=f.w.random
  for(let i=0;i<5;i++){
    const u=x+r(-.396,.396)*w,v=y+(i%2?-.433:.442)*h,t=r(.009,.032)
    wearCard(f,u,v,z-i*.0003,t*2.77,t*2.27,M.wallFlake,c,.94,t*.17)
  }
}

function framing(f,x,y,z,w,h,t,m,c){
  for(let side of [-1,1]){
    f.box(x+side*(w-t)*.5,y,z,t,h,.053,m,c,1,7)
    f.box(x,y+side*(h-t)*.5,z,w-2*t,t,.053,m,c,1,9)
  }
}

function hours(f,y){
  f.panel(0,y,-.052,.409,.123,M.plain,0x4b4030)
  f.panel(0,y,-.054,.396,.112,M.plain,0xc9b88a)
  for(const [x,label] of [[-.108,'0800'],[.108,'1930']]){
    f.sign(x,y,-.057,.169,.072,label,0xc9b88a,0x5d281d,'number')
  }
  for(let side of [-1,1])for(let j of [-1,1])f.panel(.108*side,y+.009*j,-.058,.007,.007,M.plain,ink)
  f.panel(0,y,-.058,.035,.008,M.plain,ink)
}

function handle(f,x,side,metal){
  if(metal){
    for(let j of [-1,1])f.box(x,1.011+j*.155,-.097,.021,.028,.058,M.metal,steel,.9,9)
    f.bar([x,.846,-.134],[x,1.18,-.134],.014,M.glass,0xbcb7a3,6,.014,1)
  }else{
    f.box(x,.978,-.074,.052,.174,.019,M.metal,0x695034,1,7)
    for(let j of [-1,1])f.box(x,.99+j*.05,-.104,.018,.02,.053,M.metal,0x937957,1,7)
    f.bar([x,.922,-.135],[x,1.054,-.135],.013,M.glass,0xb59151,5,.013,1)
  }
  if(side===1){
    f.box(x,.812,-.08,.052,.07,.031,M.metal,0x937a4a,.9,7)
    f.panel(x,.812,-.097,.009,.023,M.plain,ink)
  }
}

function door(f,width,trade,style){
  const {metal,m,c,glass}=style
  const half=width*.5,barber=trade===2
  const labels=barber?'理发':trade===1?'五金':trade===13?'中药':trade===12?'配匙':trade===17?'干洗':null
  for(let t of [-1,1]){
    // Hinges on the outer post. One leaf sits a few degrees ajar, still
    // within the stone sill, with the unlit seam behind it.
    const angle=t===1?f.w.random(.031,.104):.004
    const leaf=f.child(t*half,0,-.137,-t*angle).child(-t*half/2,0,0)
    leaf.box(0,1.063,0,half-.007,1.903,.046,m,tint(c,.61),.87,7)
    const field=half-.113
    leaf.panel(0,.493,-.028,field,.567,metal?M.metal:M.plank,tint(c,1.17),[.67,.67,.947,.965])
    pane(leaf,0,1.426,-.029,field,1.035,glass,!barber&&trade!==14)
    framing(leaf,0,1.062,-.039,half-.007,1.894,.054,m,c)
    leaf.box(0,.841,-.044,half-.11,.128,.054,m,c,.94,9)
    if(!metal){
      leaf.box(0,1.778,-.047,field,.037,.037,M.wood,c,.93,9)
      for(let s of [-1,1]){
        leaf.box(0,.493+s*.231,-.038,field-.042,.023,.021,m,tint(c,1.22),.98,9)
        leaf.box(s*(field/2-.031),.493,-.039,.019,.448,.022,m,tint(c,1.22),.98,7)
      }
    }else{
      leaf.box(0,.277,-.041,field,.127,.023,M.metal,tint(c,.759),.87,9)
      leaf.panel(-t*(half*.5-.016),1.067,-.067,.011,1.777,M.plain,tint(c,1.237))
    }
    if(labels){
      const y=barber?1.49:1.425
      const col=barber?0xcbbf99:0x495350
      leaf.panel(0,y,-.039,field,.287,M.plain,col,.865)
      leaf.sign(0,y,-.042,.231,.243,labels[t<0?0:1],col,barber?0x8d3022:0xe2d5ac,'seal')
      for(let k of [-1,1]){
        leaf.panel(k*.112,y,-.044,.017,.25,M.plain,col,.865)
        leaf.panel(0,y+k*.119,-.044,.219,.017,M.plain,col,.865)
      }
    }
    f.w.detail(1,()=>{
      handle(leaf,-t*(half*.5-.044),t,metal)
      for(let h of [.318,1.772]){
        leaf.box(t*(half*.5-.015),h,-.078,.043,.106,.024,M.metal,0x6f604a,.9,7)
      }
      leaf.box(0,.177,-.065,field,.019,.044,m,tint(c,1.19),1,9)
      if(barber&&t<0)hours(leaf,1.131)
    })
    f.w.detail(2,()=>paint(leaf,0,.491,-.031,field,.532,metal?0x7e513b:0x926743))
  }
}

function barberPole(f,x){
  const p=f.child(x,1.144,-.278)
  const h=.63,r=.078,step=h/8
  const colors=[0xa12721,0xe0d9bc,0x275076,0xe0d9bc]
  const point=(i,j)=>[r*cos(TAU*i/10),clamp((j+4*i/10)*step,0,h),r*sin(TAU*i/10)]
  // Four colours wind around a continuous cylinder, clipped at the endcaps.
  for(let i=0;i<10;i++)for(let j=-4;j<8;j++){
    const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1)
    if(c[1]===b[1]&&a[1]===d[1])continue
    const column=.797+.187*cos(TAU*(i-7)/10)+.127*max(0,cos(TAU*(i-8)/5))
    const col=tint(colors[(j+4)%4],column),shade=.819+.173*cos(TAU*(i-7)/10)
    if(a[1]===d[1])p.face(b,c,a,a,M.night,col,shade)
    else p.face(a,b,c,d,M.night,col,shade)
  }
  for(let i of [-1,1]){
    const y=i<0?-.053:h
    p.bar([0,y,0],[0,y+.053,0],.092,M.glass,0x807e71,10,.092,i<0?true:1)
    p.box(0,y+.027,.088,.043,.049,.147,M.metal,0x725e47,.91,9)
  }
  p.bar([0,h+.051,0],[0,h+.094,0],.089,M.glass,0xc4b59e,10,.046,1)
  p.wire([0,h+.037,.072],[.018,h+.391,.132],.073,.007,ink,5)
  p.lamp(0,h*.544,-.051,.423,.083,1.06)
}

function grille(f,w,trade){
  const n=Math.ceil(w/.162)
  for(let i=1;i<n;i++){
    const x=w*(i/n-.5)
    f.box(x,1.429,-.281,.011,1.172,.017,M.metal,0x5b5649,.8,7)
  }
  for(let y of [1.037,1.778])f.box(0,y,-.285,w,.019,.017,M.metal,steel,.849,9)
  if(trade===1){
    for(let i=0;i<n;i++){
      const x=w*(i/n-.5)
      f.bar([x,1.038,-.285],[x+w/n,1.123,-.285],.007,M.metal,steel,3)
    }
  }
}

function cabinet(f,width,trade,style,side){
  const {m,c,ordinal}=style
  const barred=[1,7,9,12,13].includes(trade)
  const bay=trade===10?[.677,1.074,.895,.784,.952,1.167,1.053][ordinal]:
    trade===5||trade===17?1.17:trade===4||trade===8||trade===15?1.21:trade===11?.944:.815
  const n=trade===2||trade===3?3:trade===14?1:Math.ceil(width/(bay||.815))
  const plinth=trade===2?0x4c7566:c
  f.panel(0,.465,-.116,width,.717,style.metal?M.metal:M.plank,plinth,[.62,.62,.93,.9])
  f.box(0,.799,-.178,width+.038,.081,.339,M.stone,0x998c72,.867,9)
  f.box(0,.704,-.149,width,.127,.119,m,tint(c,.79),.88,9)
  for(let i=0;i<n;i++){
    const u=width*((i+.5)/n-.5),w=width/n
    f.box(u-w*.5+.016,.432,-.129,.048,.583,.103,m,tint(c,.97),1,7)
    f.panel(u,.417,-.118,w-.116,.295,M.wood,tint(c,.848),.86)
    f.w.detail(2,()=>{
      f.panel(u,.551,-.12,w-.13,.011,M.plain,tint(c,1.321))
      paint(f,u,.414,-.123,w-.124,.273,style.metal?0x80573c:0x8c704e)
    })
  }
  display(f,width-.038,trade,side,ordinal,n)
  for(let i=1;i<n;i++){
    const u=width*(i/n-.5)
    f.box(u,1.438,-.214,barred?.03:.041,1.197,.059,m,c,1,7)
    f.w.detail(2,()=>f.panel(u+.023,1.437,-.042,.074,1.167,M.glass,0x33352f,.56))
  }
  f.box(0,1.965,-.201,width,.083,.116,m,tint(c,.85),.87,9)
  if(barred)f.w.detail(1,()=>grille(f,width-.019,trade))
  else if([3,6,9,14].includes(trade))f.box(0,1.763,-.238,width,.034,.034,m,tint(c,1.07),1,9)
  if(trade===3)for(let j=0;j<3;j++){
    f.box(width*(j-1)/3,1.84,-.236,.025,.185,.033,M.wood,c,.93,7)
  }
  return n
}

function fitting(f,x,c){
  const p=f.child(x,1.042,-.246)
  p.box(0,0,0,.163,.246,.104,M.metal,c,.87,1)
  p.panel(0,.009,-.055,.138,.177,M.metal,tint(c,1.263),.85)
  p.panel(0,.041,-.059,.091,.034,M.mesh,ink,.81)
  p.box(-.017,-.033,-.068,.026,.033,.035,M.metal,steel,.82,7)
  p.bar([.041,.107,.01],[.041,.958,.01],.012,M.metal,steel,4)
  p.wire([-.043,-.094,.012],[.033,-.669,.064],.15,.009,ink,5)
}

function build(f,span,trade){
  const w=f.w
  const tenant=w.directory?.at(-1),ordinal=tenant?.trade===trade?tenant.ordinal:0
  const metal=[1,4,7,8,14,15,17].includes(trade)||trade===10&&[0,2,4].includes(ordinal)
  const paint=trade===10?[0x77817d,0x53726a,0x8c5942,0x425464,0x7c4742,0x8b583a,0x647a69][ordinal]:
    trade===11?[0x804534,0x5e4731,0x466459,0x714e32,0x714434][ordinal]:
    ({1:0x546769,2:0x4b6858,4:0x67817b,5:0x755339,8:0x4f6468,15:0x826e4c,17:0x5a7885})[trade]
  const c=paint??(metal?w.pick([0x77817d,0x727877,0x627c7c,0x86847d]):w.pick([0x71513d,0x51402e,0x53594e,0x485e50]))
  const m=metal?M.metal:M.wood
  const glass=w.pick([0x51706e,0x6f736a,0x67716b,0x465e63])
  const style={metal,m,c,glass,ordinal}
  const side=trade===2||trade===15?1:trade===1?(f.s<0?-1:1):w.random()<.5?1:-1
  const dw=clamp(.357*span,1.118,1.486),wide=span>4.78||trade===3||trade===14
  const cx=wide?0:side*(span-dw)*.5
  f.barrier(0,-.146,span+.34,.48)
  f.box(0,.045,-.146,span+.34,.13,.48,M.stone,0x7b7970)
  // Backing is visible around the reveals. Keep it behind the shelves and
  // inside the posts, including on the thinner side-alley shopfronts.
  f.box(0,1.191,-.009,span+.103,2.363,.031,m,tint(c,.75),[.62,.67,.95,.88],1)
  f.box(0,2.329,-.111,span+.206,.126,.211,m,tint(c,.74),.87,1)
  f.box(0,2.012,-.123,span+.087,.081,.205,m,c,.8,9)
  for(let t of [-1,1]){
    f.box(t*(span*.5+.038),1.191,-.104,.102,2.242,.207,m,c,.9,7)
    f.box(t*(span*.5+.039),.242,-.129,.117,.256,.227,M.metal,steel,.83,1)
  }
  const transoms=Math.ceil(span/.479)
  for(let j=0;j<transoms;j++){
    const x=span*((j+.5)/transoms-.5)
    f.panel(x,2.161,-.09,span/transoms,.216,M.glass,j%3===2?tint(glass,.745):glass,[.97,.97,.46,.46])
    if(j)f.box(x-span/transoms*.5,2.161,-.135,.037,.213,.091,m,c,.86,7)
  }
  door(f.child(cx,0,0),dw,trade,style)
  const bays=[]
  for(const t of wide?[-1,1]:[-side]){
    const edge=cx+t*dw/2
    const width=span/2-t*edge-.067
    f.box(edge+t*.029,1.057,-.142,.067,1.916,.199,m,c,.9,7)
    const x=edge+t*(width/2+.065)
    bays.push([x,width,cabinet(f.child(x,0,0),width,trade,style,t)])
  }
  shopfront(f,trade,cx,dw,bays)
  // Sun-faded fluorescents under the lintel illuminate the shelves, not a
  // flat sheet at the back of the stall. Switch off with the other shops.
  if([5,8,9,10,11,14,17].includes(trade)){
    const x=wide?span*.283:-side*dw*.5
    const tube=min(.86,span*.29)
    f.box(x,2.035,-.277,tube+.09,.068,.092,M.metal,0xa89b80,.84,3)
    f.bar([x-tube*.5,1.991,-.289],[x+tube*.5,1.991,-.289],.014,M.light,0xffefd0,6)
    f.lamp(x,1.907,-.31,.472,.79,1.96)
  }
  if(trade===2)barberPole(f,span/2+.012)
  else if(!wide&&w.random()<.75)f.w.detail(1,()=>fitting(f,side*(span/2+.018),w.pick([0x796a4a,0x816044,0x61736e])))
}

// Called in place of gate(). Return false to keep an ordinary shutter.
function storefront(f,width,trade,options={}){
  const seed=Math.imul(Math.round(100*f.x),14767)^Math.imul(Math.round(100*f.z),9973)^Math.imul(trade+1,2557897)
  if(!selected(f,width,trade,options,seed))return false
  // Preserve the palette draw and, for boarded gates, both paper-decoration
  // draws from the old facade. All further choices are local to this address.
  f.w.random()
  if(trade===13){f.w.random();f.w.random()}
  // A lane-end shop between narrower walls fits its front to the lane.
  f.w.seeded(seed,()=>build(f,min(width*.805,(options.span??width)-.3),trade))
  return true
}

export { storefront }
