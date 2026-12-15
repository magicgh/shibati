import { M, PI, min, max, floor, abs, sin, cos, tint, rng, hypot } from '../math.js'
import { plan, section, belt, deck, cover } from './section.js'
import { bulb, distantCrown, windowLight } from './illumination.js'
import { balconies, mediaFacade, roofKit, rooftopSign, streaks } from './rooftops.js'

// On a hillside the entrance level and the foot of a building need not be
// the same. The side and back walls continue below the shop apron. No floor
// or collision surface is added to the playable streets.
export function substructure(f,w,d){
  const outer=f.z< -141||f.z>251||abs(f.x)>243
  const ground=f.z>247?-65:-6.28-.144*max(0,f.z)
  const h=max(0,f.y-ground+1.27)
  const b=outer?max(h,68.24+f.y):h
  if(b<.025)return
  const c=0x756f64
  const shoulder=min(outer?9.19:2.71,b)
  const q=f.child(0,-shoulder,0)
  q.box(0,shoulder*.5,0,w-.28,shoulder,d-.27,M.concrete,c,.82,4)
  if(!outer)return
  const plinth=b-shoulder
  if(plinth>.02)q.box(0,-plinth*.5,0,w-.68,plinth,d-.65,M.render,0x605f58,[.42,.49,.82,.8],6)
  for(let i=0;i<4;i++){
    const l=i%2?d:w,a=i%2?w:d
    const p=q.child(0,0,0,i*PI/2)
    p.panel(0,shoulder*.83,-a*.5+.044,l-.62,shoulder*.277,M.skyline,0x756f62,.67,
      [.2,0,.2*Math.round(l/2.65),.2])
    p.panel(0,.43,-a*.5+.044,l-.38,.897,M.stone,0x817e75,.82)
  }
}

const palettes=[
  [0xb5b7ad,0x55777e,0x415e69,0x93a6a2],
  [0xc3b397,0x887865,0x7b8582,0x978f7a],
  [0xbdbab0,0x9c7460,0x99918a,0x827b71],
  [0xa9aeae,0x487074,0x6d929d,0x818c89],
  [0xaf9b8a,0x958770,0x84857a,0x685c50]
]

// A firewall often faces the old streets end-on. One outside stair or a
// narrow stack of kitchen windows breaks up the tiled wall. Their half-level
// landings sit below the line of the windows of the surrounding flats.
function fireStair(p,l,y,h,n,wall,trim){
  const r=rng(Math.floor(p.x*1327+p.z*4597))
  const width=min(4.849,l*.294),pitch=h/n
  const side=r()<.5?-1:1
  const g=p.child(l*side*.186,y,-.027)
  const concrete=tint(wall,.921)
  g.box(0,h*.5,-.302,width,h,.786,M.tile,concrete,[.733,.69,.934,.912],7)
  g.panel(0,h*.5,-.725,width*.491,h,M.skyline,0x778480,.91,[0,.127,.387,n*.2])
  g.box(0,h-.259,-.251,width+.249,.512,1.071,M.concrete,trim,.983,5)
  const gap=-l*.411*side
  p.panel(gap,y+h*.5,-.088,l*.087,h,M.skyline,0x868e85,.829,[.46,.04,.187,n*.2])
  p.panel(gap+.811*side,y+h*.5,-.11,.165,h,M.metal,trim)
  for(let j=0;j<n;j++){
    const low=j*pitch
    g.panel(0,low+pitch*.286,-.796,width*.881,.47,M.concrete,concrete)
    g.floor(0,low+pitch*.286-.24,-.794,width*.808,.327,M.concrete,trim,.688)
    if(r()<.29)windowLight(g,0,low+pitch*.691,-.825,width*.345,pitch*.339,0xab906b)
    if(j&&j%5===0)p.panel(0,y+low,-.128,l,.226,M.tile,tint(wall,.853))
  }
  for(const s of [-1,1])g.panel(s*width*.358,h*.5,-.868,.109,h,M.metal,trim)
  // A line of run-off below each of the service channels and top slab.
  for(const k of [-.49,.012,.48]){
    const a=abs(k)*.663+.14
    p.panel(l*k,y+h-h*a*.5,-.103,l*.068,h*a,M.wallLeak,tint(wall,.517),.62,[0,0,1,1])
  }
}

// Four-storey ribbons in less exposed sections use the same façade grid as
// the neighbouring individual casements. Piers, balconies and curved fins
// change the outline without adding thousands of concealed window frames.
function skin(e,y,h,n,c,r,model,look){
  const {p,length:l,kind,visible}=e
  const [pale,wall,window,trim]=c
  const pitch=h/n
  const hotel=model===1,curtain=model===2||model===4
  const column=kind==='rib'
  if(column||kind==='blind'){
    p.panel(0,y+h*.5,0,l,h,M.tile,column?wall:pale,[.68,.72,.94,.96])
    if(!column&&visible&&l>8&&model===3&&p.z> -77&&p.z<185){
      fireStair(p,l,y,h,n,pale,trim)
    }else if(visible&&l>2.4){
      const step=max(1,floor(l/2.1))
      for(let j=0;j<step;j++)p.panel(l*((j+.5)/step-.5),y+h*.5,-.131,.168,h,M.metal,trim,.76)
    }
    return
  }
  const module=(curtain?1.43:hotel?2.087:1.884)*look.beat
  const columns=max(1,Math.round(l/module))
  const tone=kind==='corner'?tint(window,.87):window
  const k=visible?6:n
  for(let j=0;j<n;j+=k){
    const a=min(n-j,k)
    const u=.2*floor(r(0,5)),v=.2*floor(r(0,5))
    p.panel(0,y+pitch*(j+a*.5),0,l,pitch*a,M.skyline,tint(tone,r(.947,1.049)),
      [.86,.81,1,.93],[u,v+.014,.2*columns,.2*a])
  }
  if(!visible)return
  const bars=kind==='corner'?0:curtain?columns:floor(columns/3)
  for(let i=1;i<bars;i++){
    const x=l*(i/bars-.5)
    p.panel(x,y+h*.5,-.123,curtain?.112:hotel?.613:.27,h,curtain?M.metal:M.tile,
      i%4===0?trim:pale,.93)
  }
  const sheet=kind==='corner'&&curtain
  const space=sheet?4:curtain?2:1
  const lip=hotel?.91:curtain?.28:.83
  for(let j=0;j<n;j+=space){
    const ledge=curtain?trim:j%7===0?tint(pale,.926):wall
    p.panel(0,y+pitch*j+lip*.5,-.183,l,lip,curtain?M.metal:M.tile,ledge,[.72,.74,.926,.96])
    if(l>5.2&&j>2&&r()<(curtain?.19:.34)){
      const x=(floor(r(0,columns))+.5-columns*.5)*l/columns
      const col=r()<.605?0xd8a86e:0xbccdd2
      p.panel(x,y+(j+.56)*pitch,-.057,l*.55/columns,pitch*.437,M.night,col,.83)
    }
    if(model===3&&j%6===0&&l>5.6){
      const x=l*(floor(r(0,3))*.21-.238)
      p.box(x,y+(j+.302)*pitch,-.239,l*.307,.87,.513,M.concrete,pale,.88,1)
    }
  }
  if(kind==='corner'||l<4)return
  streaks(p,l,y,h,pale,look.seed+floor(p.x*7.3+p.z*3.1))
  if(look.annex)balconies(p,l,y,h,n,columns,pale,look.seed+floor(p.x*5.9-p.z*2.3),look.units)
}

function shaft(f,w,d,y,h,model,r,c,look){
  const round=model===2,hotel=model===1,folded=model===4
  const bevel=min(w,d)*(round?.412:hotel?.137:folded?.208:.045)
  const n=max(2,Math.round(h/((round||folded?3.826:hotel?3.52:3.006)*look.storey)))
  const edges=section(f,plan(w,d,bevel,round?4:1,(point,a,i)=>{
    if(round||i%2&&model===3)point(-a,0,i%2?'blind':'windows')
    else if(folded||hotel&&i%2===0){
      point(-a,0)
      point(-a*.319,0,'rib')
      point(-a*.208,.68)
      point(a*.208,.68,'rib')
      point(a*.319,0)
    }else if(i%2){
      point(-a,0,'blind')
      point(-a*.449,0)
      point(a*.281,0,'blind')
    }else point(-a,0)
  }))
  for(const e of edges){
    skin(e,y,h,n,c,r,model,look)
    belt(e,y+h-.493,.493,e.visible?.23:0,M.tile,c[0],.987,e.visible)
  }
  deck(edges,y+h,0x77786a)
}

function top(f,w,d,y,h,form,c,r){
  const [wall,,glass,trim]=c
  if(form===2){
    const radius=min(w,d)*.402
    f.bar([0,y,0],[0,y+h*.254,0],radius*.77,M.concrete,trim,12,radius)
    f.bar([0,y+h*.254,0],[0,y+h*.504,0],radius,M.glass,glass,12,radius)
    f.bar([0,y+h*.504,0],[0,y+h*.571,0],radius*1.012,M.metal,wall,12,radius*.956)
    const ring=i=>[radius*.956*sin(i*PI/6),y+h*.571,radius*.956*cos(i*PI/6)]
    for(let i=0;i<12;i+=2)f.face([0,y+h*.571,0],ring(i),ring(i+1),ring(i+2),M.metal,wall)
    f.bar([0,y+h*.571,0],[0,y+h,0],.46,M.metal,trim,5,.082)
    return
  }
  if(form===4){
    const l=w*.674,a=d*.681,b=h*.32
    const g=f.child(0,y,0)
    g.box(0,b*.5,0,l,b,a,M.metal,trim,.91,4)
    for(const s of [-1,1]){
      const x=l*.47*s
      g.face([x,b,-a*.491],[x,b,a*.491],[x,h,a*.138],[x,h,a*.088],M.glass,glass)
      g.face([-l*.47,b,s*a*.49],[l*.47,b,s*a*.49],[l*.47,h,a*.11],[-l*.47,h,a*.11],M.metal,glass)
      g.bar([x,b,s*a*.49],[x,h-.169,a*.11],.164,M.metal,wall,4)
    }
    g.box(0,h-.119,a*.11,l*.953,.238,.44,M.metal,wall,.96,4)
    return
  }
  const a=w*r(.382,.621),b=d*r(.354,.597)
  const p=f.child((w-a)*r(-.22,.19),y,(d-b)*r(-.15,.21))
  const high=h*(form===1?.693:.76)
  p.box(0,high*.5,0,a,high,b,M.concrete,wall,.961,4)
  p.panel(0,high*.57,-b*.5-.088,a*.67,high*.424,M.shutter,trim,.79)
  if(form===1)cover(p,0,0,high+.137,a+.41,b+.354,h-high-.137,0x75817a)
  else{
    p.box(0,high-.14,0,a+.362,.28,b+.38,M.concrete,trim,.93,4)
    const x=a*.196
    p.box(x,(h+high)*.5,0,a*.41,h-high,b*.81,M.concrete,tint(wall,.82),.91,4)
  }
}

// An old tower crane behind Jiaochangkou. Each cast floor below the safety
// net is complete. The construction core ends below the slew platform.
function crane(g,rise){
  const gold=0xb38d54,iron=0x6b5d47,wire=0x594f3e
  const level=rise-5.66,root=level-1.17
  const heel=-10.5,tip=29.66
  // Mast chords and lattice, with the crane's slewing ring on top.
  for(let k=0;k<4;k++){
    const m=g.child(0,0,0,PI*k*.5)
    m.bar([-.762,-1.66,-.762],[-.762,root,-.762],.138,M.metal,gold,4)
    for(let i=0;i<6;i++){
      const y=root*(i-1)/5,x=i%2?.762:-.762
      m.bar([x,y,-.762],[-x,y+root/5,-.762],.079,M.metal,gold,3)
      if(!(i%2))m.panel(0,y+root/5,-.762,1.524,.107,M.metal,gold)
    }
  }
  g.box(0,root,0,2.317,.411,2.54,M.metal,iron)
  g.bar([0,root,0],[0,level,0],.852,M.metal,iron,8)
  g.box(0,level-.32,0,3.98,.633,2.384,M.metal,gold)
  const cab=g.child(1.31,level-.83,1.283)
  cab.box(0,.11,0,1.178,2.057,.968,M.metal,0xa88953)
  cab.panel(0,.292,.492,.94,1.24,M.glass,0x4a5c61)
  cab.box(0,1.164,0,1.41,.132,1.153,M.metal,0xc5b484)
  g.box(-6.68,level+.22,0,8.11,.388,1.672,M.metal,iron)
  g.box(-9.48,level+.15,0,2.96,2.164,1.82,M.concrete,0x968876)
  g.box(-5.615,level+.76,0,3.54,.963,1.164,M.metal,gold)
  for(const s of [-1,1]){
    g.bar([s*1.029,level,.415],[.127,rise,0],.143,M.metal,gold,4)
    g.bar([s*1.029,level,-.415],[.127,rise,0],.108,M.metal,gold,4)
    g.bar([heel,level,.616*s],[tip,level,.616*s],.106,M.metal,gold,4)
  }
  g.bar([heel,level+1.146,0],[tip,level+1.146,0],.119,M.metal,gold,4)
  for(let i=0;i<23;i++){
    const x=heel+i*(tip-heel)/23,k=(tip-heel)/23
    const z=i%2?-.616:.616
    g.bar([x,level,z],[x+k*.491,level+1.146,0],.073,M.metal,gold,3)
    g.bar([x+k*.491,level+1.146,0],[x+k,level,-z],.073,M.metal,gold,3)
  }
  for(const x of [heel+1.67,11.692,23.467])g.bar([.127,rise,0],[x,level+1.147,0],.071,M.metal,wire,3)
  g.box(.127,rise-.082,0,.629,.462,.546,M.metal,gold)
  g.box(21.85,level-.259,0,1.23,.51,1.443,M.metal,iron)
  for(const x of [21.56,22.13])g.bar([x,level-.34,.246],[21.85,level-5.85,.246],.034,M.metal,wire,3)
  g.box(21.85,level-5.92,.246,.54,.756,.483,M.metal,gold)
  bulb(g,.129,rise+.273,.215,1.37,0xff5331)
  bulb(g,tip,level+1.102,.675,.994,0xf57641)
}

function worksite(f,w,d,y,h,r){
  const concrete=0x8d8a7e,metal=0x7d6b4e,green=0x46685c
  const rise=16.82,topY=h-rise,net=topY-14.76
  const n=Math.round((net-y)/3.64)
  f.box(0,(y+net)*.5,0,w*.91,net-y,d*.9,M.concrete,concrete,.84,4)
  for(let i=0;i<4;i++){
    const a=(i%2?d:w)*.48,b=(i%2?w:d)*.479
    const g=f.child(0,0,0,i*PI/2)
    const col=tint(green,r(.789,1.082))
    g.panel(0,(net+y)*.5,-b,a*2,net-y,M.skyline,0x696e66,.74,[0,0,.2*Math.round(a),.2*n])
    g.panel(0,net+6.418,-b-.12,a*2,12.846,M.cloth,col,.91)
    for(let j=1;j<4;j++){
      g.panel(0,net+j*3.421,-b-.264,a*2,.349,M.cloth,tint(green,.719))
    }
    for(let j=0;j<=8;j++){
      const x=a*(j/4-1)
      g.box(x,net+7.38,-b+.17,.364,14.76,.338,M.concrete,concrete,.86,5)
      g.panel(x,net+6.28,-b-.203,.127,12.56,M.metal,metal,.73)
    }
    for(let j=0;j<n;j++)g.panel(0,y+j*(net-y)/n+.264,-b-.062,a*2,.531,M.concrete,concrete)
    if(i===1||i===2){
      const u=a*(i===1?.462:-.619),rise=topY-y-1.532
      const lift=g.child(u,y,-b-.516)
      for(const s of [-1,1])lift.panel(.727*s,rise*.5,-.103,.216,rise,M.metal,0x926044)
      for(let j=0;j<n+4;j++){
        const low=j*(net-y)/n
        lift.panel(0,low,-.148,1.674,.098,M.metal,metal)
        if(j%6===2){
          lift.box(0,low+.752,-.219,2.169,1.525,1.812,M.cloth,0x765144,.91,1)
          lift.panel(0,low+1.293,-1.174,1.934,.199,M.metal,0xd19a53)
        }
      }
    }
  }
  for(let j=0;j<5;j++)f.box(0,net+j*3.42-.111,0,w*.963,.222,d*.961,M.concrete,concrete,.87)
  f.box(0,topY-1.07,0,w*.36,2.14,d*.38,M.concrete,concrete)
  crane(f.child(0,topY,0,.319),rise)
}

// Names on the roofs of a few rectangular towers, by plot.
const signs={57:0,52:1,67:2,60:3,55:4,27:5,22:6,14:7,40:8,45:9,37:10,19:11}
const glazing=[0x415e69,0x7b8582,0x99918a,0x6d929d,0x84857a,0x5f5a52]

export function hillside(f,w,d,y,h,index,r){
  if(index===25)return worksite(f,w,d,y,h,r)
  // Neighbours in the city grid never share a model, and so never share a
  // crown, a window module or a storey height.
  const k=index-20
  const model=({12:4,13:2,14:3,15:0,17:1,19:3})[index]??(k>=0?(r(),(k%12+2*floor(k/12)+1)%5):floor(r(0,5)))
  const v=rng(index*7717+911)
  const look={beat:v(.8,1.3),storey:v(.95,1.07),seed:index*131+7,annex:model===3||model===0||v()<.25,
    units:hypot(f.x,f.z-120)<330?10:3,setback:v()<.45,lift:v(.72,.86),narrow:v(.7,.88),slab:v()<.3}
  const c=palettes[model].map((col,i)=>i===2?glazing[floor(v(0,glazing.length))]:col)
  if(model===0){
    const x=w>d?f:f.child(0,0,0,PI/2)
    const l=max(w,d),b=min(w,d)
    const span=l*.456
    const lift=h*.58
    x.box(0,(lift+y)*.5,0,l*.27,lift-y,b*.523,M.tile,c[1],.88,4)
    for(const s of [-1,1]){
      const p=x.child(.261*l*s,0,b*s*.069)
      const high=s<0?h:h*r(.79,.946)
      const roof=r(3.1,5.96)
      shaft(p,span,b*.825,y,high-roof-y,3,r,[0xb4ad9d,0xac977d,0x8c8d85,0x766759],look)
      top(p,span,b*.825,high-roof,roof,0,c,r)
      roofKit(p,span,b*.825,high-roof,c[0],look.seed+s)
    }
    return
  }
  const roof=min(h*.12,[6,7.833,12.1,5.3,11.872][model])
  const diff=h-roof-y
  const plain=model===3,terrace=model===4||model===1||plain&&look.setback
  const lift=terrace?diff*(plain?look.lift:.812):diff
  // Some plain blocks are thin slabs, others step back below the roof.
  const D=plain&&look.slab?d*.64:d
  shaft(f,w,D,y,lift,model,r,c,look)
  const a=w*(terrace?plain?look.narrow:.859:1),b=D*(terrace?plain?look.narrow:.767:1)
  if(terrace)shaft(f,a,b,y+lift,diff-lift,model,r,c,look)
  top(f,a,b,h-roof,roof,model,c,r)
  distantCrown(f,a,b,h-roof,roof,index,model)
  if(model===1||plain)roofKit(f,a,b,h-roof,c[0],look.seed+77)
  if(signs[index]!==undefined)rooftopSign(f,a,b,h-roof,signs[index])
  if(index===60)mediaFacade(f,w,D,y,lift,3.4,index)
}
