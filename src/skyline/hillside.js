import { M, PI, min, max, floor, abs, sin, cos, tint } from '../math.js'
import { plan, section, belt, deck, cover } from './section.js'
import { distantCrown } from './illumination.js'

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

// Four-storey ribbons in less exposed sections use the same façade grid as
// the neighbouring individual casements. Piers, balconies and curved fins
// change the outline without adding thousands of concealed window frames.
function skin(e,y,h,n,c,r,model){
  const {p,length:l,kind,visible}=e
  const [pale,wall,window,trim]=c
  const pitch=h/n
  const hotel=model===1,curtain=model===2||model===4
  const column=kind==='rib'
  if(column||kind==='blind'){
    p.panel(0,y+h*.5,0,l,h,M.tile,column?wall:pale,[.68,.72,.94,.96])
    if(visible&&l>2.4){
      const step=max(1,floor(l/2.1))
      for(let j=0;j<step;j++)p.panel(l*((j+.5)/step-.5),y+h*.5,-.131,.168,h,M.metal,trim,.76)
    }
    return
  }
  const module=curtain?1.43:hotel?2.087:1.884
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
      const col=r()<.605?0xbea180:0x968d77
      p.panel(x,y+(j+.56)*pitch,-.057,l*.55/columns,pitch*.437,M.night,col,.83)
    }
    if(model===3&&j%6===0&&l>5.6){
      const x=l*(floor(r(0,3))*.21-.238)
      p.box(x,y+(j+.302)*pitch,-.239,l*.307,.87,.513,M.concrete,pale,.88,1)
    }
  }
}

function shaft(f,w,d,y,h,model,r,c){
  const round=model===2,hotel=model===1,folded=model===4
  const bevel=min(w,d)*(round?.412:hotel?.137:folded?.208:.045)
  const n=max(2,Math.round(h/(round||folded?3.826:hotel?3.52:3.006)))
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
    skin(e,y,h,n,c,r,model)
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

// The construction screen covers the unfinished concrete shell. One small
// steel lattice jib is silhouetted above it, as in older city panoramas.
function worksite(f,w,d,y,h,r){
  const concrete=0x8d8a7e,metal=0x7d6b4e,green=0x46685c
  const rise=13,topY=h-rise,net=topY-14.76
  const n=Math.round((net-y)/3.64)
  f.box(0,(y+net)*.5,0,w*.91,net-y,d*.9,M.concrete,concrete,.84,4)
  for(let i=0;i<4;i++){
    const a=(i%2?d:w)*.48,b=(i%2?w:d)*.479
    const g=f.child(0,0,0,i*PI/2)
    const col=tint(green,r(.789,1.082))
    g.panel(0,(net+y)*.5,-b,a*2,net-y,M.skyline,0x696e66,.74,[0,0,.2*Math.round(a),.2*n])
    g.panel(0,net+6.418,-b-.12,a*2,12.846,M.cloth,col,.91)
    for(let j=0;j<=8;j++){
      const x=a*(j/4-1)
      g.box(x,net+7.38,-b+.17,.364,14.76,.338,M.concrete,concrete,.86,5)
      g.panel(x,net+6.28,-b-.203,.127,12.56,M.metal,metal,.73)
    }
    for(let j=0;j<n;j++)g.panel(0,y+j*(net-y)/n+.264,-b-.062,a*2,.531,M.concrete,concrete)
  }
  for(let j=0;j<5;j++)f.box(0,net+j*3.42-.111,0,w*.963,.222,d*.961,M.concrete,concrete,.87)
  f.box(0,topY-1.07,0,w*.36,2.14,d*.38,M.concrete,concrete)
  const g=f.child(0,topY,0,.319)
  const span=min(w,d)*.87
  for(const s of [-1,1]){
    g.box(.533*s,rise*.49,0,.139,rise*.975,.183,M.metal,metal)
    g.box(0,8.2+s*.48,0,span,.142,.4,M.metal,metal)
    g.bar([0,12.614,0],[s*span*.46,8.619,0],.063,M.metal,metal,3)
  }
  g.box(0,12.86,0,1.223,.28,.659,M.metal,metal)
  g.box(-span*.409,8.17,0,span*.163,1.464,.79,M.concrete,0x968876)
  for(let i=0;i<11;i++){
    const x=span*(i/11-.5)
    g.bar([x,7.81,0],[x+span/11,8.648,0],.059,M.metal,metal,3)
  }
}

export function hillside(f,w,d,y,h,index,r){
  if(index===25)return worksite(f,w,d,y,h,r)
  const model=({12:4,13:2,14:3,15:0,17:1,19:3})[index]??floor(r(0,5))
  const c=palettes[model]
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
      shaft(p,span,b*.825,y,high-roof-y,3,r,[0xb4ad9d,0xac977d,0x8c8d85,0x766759])
      top(p,span,b*.825,high-roof,roof,0,c,r)
    }
    return
  }
  const roof=min(h*.12,[6,7.833,12.1,5.3,11.872][model])
  const diff=h-roof-y
  const terrace=model===4||model===1
  const lift=terrace?diff*.812:diff
  shaft(f,w,d,y,lift,model,r,c)
  const a=w*(terrace?.859:1),b=d*(terrace?.767:1)
  if(terrace)shaft(f,a,b,y+lift,diff-lift,model,r,c)
  top(f,a,b,h-roof,roof,model,c,r)
  distantCrown(f,a,b,h-roof,roof,index,model)
}
