import { M, PI, abs, cos, floor, max, mix, rng, sin, smooth, tint, unit, cross, sub } from '../math.js'
import { bulb, tube, wash, windowLight } from './illumination.js'
import { windowCircuit } from '../circuits.js'

// The two banks curve away beyond the measured reach. The bend is stronger
// past Haitang Creek. Heights and bearings here are relative to the water,
// with the same west-positive coordinate frame as the pontoon and the lamps.
export function bend(x){
  const d=max(0,abs(x)-440)
  return x<0?-.267*d*smooth(0,392,d):-.162*d*smooth(0,521,d)+34*sin(d*.0057)*smooth(0,315,d)
}
const slope=x=>Math.atan2(bend(x-1)-bend(x+1),2)

// Continue the very same edge samples, including water height and slope.
// The foreground channel keeps its finer mesh and current-aligned UVs.
export function reaches(f,water,quay,south){
  const r=rng(0x19467)
  for(const i of [0,1]){
    const side=i===0?-1:1
    let surface=water[i],near=quay[i],far=south[i]
    for(let k=1;k<=29;k++){
      const x=side*(440+37*k),b=bend(x)
      const next=water[i].map(a=>{
        const [,y,z]=a.p
        const q=z/600
        const p=[x,y+.032*sin(x*.331+q*11),z+b*(.18+q*.82)]
        return {p,s:a.s+r(-.051,.062),z:a.z}
      })
      for(let j=1;j<next.length;j++){
        const a=surface[j-1],b=next[j-1],c=next[j],d=surface[j]
        f.face(a.p,d.p,c.p,b.p,M.river,0x6e7255,[a.s,d.s,c.s,b.s],[.68*a.z,(x-37*side)*.019,.68*(d.z-a.z),37*side*.019])
      }
      const line=(a,b,cols)=>{
        for(let j=1;j<a.length;j++)f.face(a[j-1],b[j-1],b[j],a[j],M.detail,cols[j-1],
          [.74,.77,.89,.93],[x*.023,j*.511,.85,.511])
      }
      const bank=quay[i].map(([,y,z])=>[x,y,z+b*.18])
      const stone=south[i].map(([,y,z])=>[x,y,z+b])
      line(near,bank,[0x534839,0x645645,0x7a6653,0x93867a,0x928474])
      line(far,stone,[0x72614d,0x917757,0x8d7961,0x92918a,0x677054])
      // Road deck and outer coping follow the flood wall, with dark gaps
      // at the piers. No glowing strip runs the length of the river.
      const g=f.child(x-side*18.5,0,623+bend(x-side*18.5),slope(x-side*18.5))
      g.box(0,13.37,0,39.63,1.48,13.38,M.concrete,0x978d7e,.91,4)
      g.panel(0,13.84,-6.826,39.72,.419,M.metal,0x82796c)
      g.box(0,11.97,-6.33,1.51,2.72,1.32,M.concrete,0x9e9687,.92,4)
      bulb(g,0,14.44,-6.969,6.28,tint(0xf0aa65,r(.7,1)))
      if(r()<.64)tube(g,0,13.18,-6.86,r(8,19),1.11,0xb6764d)
      surface=next;near=bank;far=stone
    }
  }
}

// Continue the foothills along the valley, instead of collapsing the range
// straight down to the river at the edge of the central measured reach.
export function foothills(f,ends,r){
  for(const i of [0,1]){
    const side=i?1:-1
    for(const j of [2,1]){
      const [u,cap,d]=ends[j][i][2]
      const rows=[]
      for(let k=0;k<=56;k++){
        const x=u+side*k*20.5,b=bend(x)
        const t=smooth(0,193,20.5*k)
        const level=cap*mix(1,1.082+.243*sin(.0093*x+j)+.133*cos(.021*x-j)+.023*sin(.076*x)+r(-.022,.022),t)
        const z=d+b+t*28.6*sin(.018*x+j)
        const point=(n,z,y)=>{
          const v=ends[j][i][n]
          return [x,mix(v[1],y,t),mix(v[2],z,t)]
        }
        rows.push([point(0,633+b,1),point(1,676+b+11.9*sin(.016*x),level*.408),[x,level,z]])
      }
      if(!i)rows.reverse()
      const normals=rows.map((row,k)=>row.map((p,v)=>{
        const a=rows[k+1]?.[v]??p,b=rows[k-1]?.[v]??p
        return f.dir(unit(cross(sub(row[v+1]??p,row[v-1]??p),sub(a,b))))
      }))
      for(let k=1;k<rows.length;k++)for(let m=0;m<2;m++){
        const a=rows[k-1],b=rows[k],x=a[m][0]
        const c=j===2?0x6a7d73:0x485f55
        const v=.878+.043*sin(.064*x+j)
        const n=normals[k-1],t=normals[k]
        f.w.emit(...[a[m],b[m],b[m+1],a[m+1]].map(q=>f.at(...q)),M.detail,c,
          [.69,.717,v,.927],[x*.016,m*.74,.328,.74],[n[m],t[m],t[m+1],n[m+1]])
      }
    }
  }
}

const rooms=[0xf1b474,0x94a9a7,0xd1935b,0xdeae74,0x93aacf,0xc1a175]
const lanterns=[0xf2af64,0xa87dc1,0x6bb6be,0xa07e56,0xf3ac70]
const choose=(a,r)=>a[floor(r(0,a.length))]

// At the viewer's distance a pair of adjoining kitchen windows subtends
// only a few pixels. Leave the concrete separating them dark and give
// each pair a common switch. A late office closes earlier than a flat.
function occupiedRooms(p,width,rows,cols,pitch,office,step){
  const lights=rng(floor(p.x*1947+p.z*4711))
  const occupied=office?lights(.136,.244):lights(.081,.227)
  const span=width/cols
  for(let j=0;j<rows;j++){
    if(j%step===0)continue
    const lamps=office&&lights()<.29?.416:occupied
    for(let k=1;k<cols-1;k+=2){
      if(lights()>lamps*1.658)continue
      const c=tint(choose(rooms,lights),lights(.723,1.104))
      const x=(k+.5-cols*.5)*span,y=(j+.571)*pitch
      const channel=office?floor(lights(18,32)):windowCircuit(...p.at(x,y,0))
      windowLight(p,x,y,-.103,span*.784,pitch*.592,c,channel)
      if(lights()<(office?.827:.576))windowLight(p,x+span,y,-.104,span*.749,
        pitch*.562,tint(c,lights(.82,.987)),channel)
    }
  }
}

// Individual apartment stacks behind the restaurants. The broad elevations
// face the water, but the end walls and stair towers are visible looking
// along the river. Broken galleries, split stairwells and cantilevered roofs
// change the silhouette at a thousand metres with few transparent surfaces.
function stack(g,w,d,h,style,r,accent){
  const walls=[0xb4aea0,0xc0b398,0xad8973,0xafb7b5,0xbcad9a]
  const wall=tint(walls[style],r(.88,1.04)),glass=style===3?0x6c9298:style===0?0x8b9698:0x89837a
  const trim=tint(wall,.751),roof=0x666b64
  const rows=Math.round(h/(style===3?3.69:3.12)),pitch=h/rows
  const front=-d*.5
  g.box(0,-4.29,0,w+.54,8.74,d+.41,M.concrete,trim,.842,4)
  for(let i=0;i<4;i++){
    const p=g.child(0,0,0,i*PI*.5).child(0,0,-.5*(i%2?w:d))
    const width=i%2?d:w
    const cols=max(2,Math.round(width/(style===3?1.76:2.78)))
    const visible=p.x*p.s+p.z*p.c>0
    p.panel(0,h*.5,0,width,h,M.skyline,tint(glass,i%2?.91:1.021),
      [.69,.76,.89,1.01],[floor(r(0,5))*.2,floor(r(0,5))*.2,cols*.2,rows*.2])
    if(!visible)continue
    for(const s of [-1,1])p.panel(s*width*.456,h*.5,-.216,width*.09,h,M.concrete,wall,.92)
    if(i%2&&style!==3){
      p.panel(-.12*width,h*.5,-.19,width*.41,h,M.tile,tint(wall,.929),[.62,.73,.94,.939])
      p.panel(-.163*width,h*.5,-.28,width*.13,h,M.skyline,glass,.86,[.01,.12,.2,rows*.2])
    }
    const step=style===3?6:style===1?3:2
    if(i===0||style===3&&i!==2)occupiedRooms(p,width,rows,cols,pitch,style===3,step)
    for(let j=0;j<rows;j+=step){
      const y=j*pitch+.53
      p.panel(0,y,-.171,width,step>3?.5:.976,M.tile,j===0||j%8?wall:trim,.96)
      if(i%2&&style!==3)continue
      const open=(!j||j>rows-4)?.42:.708
      if(r()<open){
        const v=floor(r(0,cols)),x=width*((v+.5)/cols-.5),ww=width/cols
        const c=tint(choose(rooms,r),r(.72,1.08))
        windowLight(p,x,y+pitch*.378,-.139,ww*.752,pitch*.568,c)
        if(v!==0&&r()<.459)windowLight(p,x-ww,y+pitch*.378,-.139,ww*.736,pitch*.518,tint(c,.91))
      }
    }
  }
  if(style===1||style===2){
    // A setback stair landing continues up through the roof beside a shaft.
    const x=(r()<.5?1:-1)*w*.217
    g.box(x,h*.514,front-.35,w*.123,h*1.029,1.45,M.concrete,wall,.97,4)
    g.panel(x,h*.5,front-1.19,w*.063,h,M.skyline,glass,.83,[.1,.05,.2,.2*rows])
  }else if(style===3){
    const s=r()<.5?1:-1
    g.box(w*.291*s,h*.529,0,w*.214,1.058*h,d+.73,M.metal,trim,.939,4)
    g.panel(w*.291*s,h*.529,front-.43,w*.178,1.056*h,M.skyline,0x527382,.927,[0,0,.6,.2*rows])
  }
  g.box(0,h+.367,0,w+1.28,.746,d+.998,M.metal,roof,.94,4)
  const cap=style===0?4.58:style===3?7.239:3.04
  const b=g.child(w*r(-.19,.18),h,0)
  b.box(0,cap*.5,0,w*.487,cap,d*.526,M.concrete,wall,.92,4)
  b.box(0,cap+.234,0,w*.563,.483,d*.567,M.metal,trim,.91,4)
  if(style===0){
    for(const s of [-1,1])b.face([-w*.316,cap+.43,s*d*.316],[w*.316,cap+.43,s*d*.316],
      [w*.195,cap+2.69,0],[-w*.195,cap+2.69,0],M.roof,0x496663)
  }
  if(accent){
    const color=accent
    if(style===3){
      for(const s of [-1,1]){
        const u=s*(w*.5-.71)
        tube(g,u,h*.606,front-.287,1.63,h*.755,tint(color,.82))
      }
    }
    if(style===1||style===0){
      tube(b,0,cap+.267,-d*.307,w*.582,1.88,color)
      wash(b,0,cap*.45,-d*.268,w*.536,cap*1.16,tint(color,.78))
    }
    tube(g,0,h+.369,front-.592,w+1.39,style===3?2.06:1.24,color)
    for(const s of [-1,1]){
      const side=g.child(w*.5*s,0,0,-s*PI*.5)
      tube(side,0,h+.35,-.773,d+1.35,1.286,tint(color,.79))
      if(style===4||style===1){
        wash(g,s*w*.416,h-6.14,front-.387,w*.234,12.26,tint(color,.65))
        tube(g,s*w*.447,h-4.69,front-.417,1.234,11.42,tint(color,.94))
      }
    }
  }
}

// The paired spires east of Haitang Creek, reconstructed in silhouette.
// A rooftop video display would date the view much later. Instead, paired
// chevrons fold up the setbacks of the 2010-era crowns.
function spires(f){
  const g=f.child(-1354,17,436,-.36)
  const stone=0xb49870,bronze=0x897055,gold=0xffb348
  g.box(0,3.72,0,114,25.46,68,M.tile,0xa9977c,.88,4)
  g.box(0,16.96,0,116,1.77,69.7,M.metal,bronze,.85,4)
  for(const side of [-1,1]){
    const p=g.child(27*side,16.04,0)
    const h=134
    p.box(0,h*.5,0,34.69,h,36,M.skyline,stone,.92,4)
    for(let k=0;k<4;k++){
      const q=p.child(0,0,0,k*PI*.5)
      for(const s of [-1,1]){
        const x=s*14.59
        q.box(x,h*.5,-17.24,3.95,h+3,3.26,M.metal,bronze,.925,4)
        tube(q,x,h*.55,-19.02,1.34,h*.819,0xb6792d)
      }
      q.panel(0,h*.5,-18.06,20,h,M.skyline,0x88755f,.971,[0,.2,2,7.8])
      wash(q,0,h-2.29,-18.4,21.18,12.73,gold)
      for(let j=0;j<4;j++){
        const y=h+j*12,w=17.52-3.35*j,d=w-3.35
        for(const s of [-1,1]){
          const a=[s*w,y,-w],b=[0,y+8.492,-w]
          const c=[0,y+20.492,-d],e=[s*d,y+12,-d]
          q.face(a,b,c,e,M.metal,j%2?stone:bronze,.937)
          q.face([a[0],y-.64,-w-.26],[0,y+7.85,-w-.26],[0,y+9.12,-w-.26],[a[0],y+.64,-w-.26],M.night,gold,.95)
          q.face([s*w,y-8,-w],[0,y-8,-w],b,a,M.metal,stone,.92)
        }
      }
    }
    p.bar([0,181.8,0],[0,201.78,0],4.72,M.metal,bronze,6,.132)
    tube(p,0,192.05,-3.714,3.87,19.63,gold)
    bulb(p,0,201.89,-.27,5.74,gold)
  }
  g.box(0,135.5,0,26,9.35,20.11,M.glass,0x6b7571)
  tube(g,0,139.93,-10.27,26.8,1.343,gold)
}

// Two groups of apartments and a hotel share each slope. Gaps between
// groups leave the darker spurs of Nanshan visible behind the restaurants.
// Each tuple gives an offset along the quay, setback, width, depth, height,
// facade family and optional crown colour.
const plots=[
  [-1228,166,32,21,78,1],[-1160,183,29,24,95,1,0xbc8c5e],[-1057,135,24,25,87,3],
  [-957,93,29,21,66,2],[-912,127,19,23,57,4],[-842,116,30,22,83,0,0x81a8d8],
  [-674,189,26,21,106,1],[-617,157,28,18,91,1],[-496,116,22,26,68,0],
  [-421,179,21,19,72,1],[-342,123,25,21,54,4],[-307,111,29,18,63,4,0x648cb4],
  [-262,148,23,21,78,2],[-194,158,32,18,53,1],[-123,202,35,19,85,2],
  [28,191,33,21,59,0],[68,194,32,21,64,0],[88,114,31,22,50,1,0xad8a62],
  [175,158,23,24,62,2,0x945365],[222,121,31,23,81,1,0xe8a855],[267,139,29,22,72,1],
  [328,164,30,20,51,0],[366,171,27,21,58,0,0x6fb4c3],
  [414,127,29,22,82,4,0x84a9ca],[452,133,27,21,82,4],[496,166,23,24,74,2],
  [568,121,24,24,105,3,0xca995f],[609,155,34,21,73,0],[659,173,32,20,68,2],
  [807,157,26,21,84,2],[846,162,24,25,83,2,0x96bfc3],[983,148,25,23,56,1],
  [1137,132,24,19,71,0],[1182,159,38,21,82,3,0x6388b9],[1319,135,23,18,77,2]
]
export function nanbin(f){
  const r=rng(0x478709)
  for(const [x,d,w,b,h,t,accent] of plots){
    const z=610+bend(x)+d,y=21.8+(d-113)*.163
    const g=f.child(x,y,z,slope(x)+r(-.23,.23))
    stack(g,w,b,h,t,r,accent)
  }
  for(const side of [-1,1]){
    for(let x=457;x<1450;){
      const w=r(16,37),u=side*(x+w*.5),z=648+bend(u)+r(-.41,7)
      const g=f.child(u,13,z,slope(u)+r(-.11,.11))
      const h=r(16,32),c=tint(0xaa9a88,r(.89,1.13))
      g.box(0,h*.5-.94,0,w,h+2,16,M.skyline,c,1,4)
      g.box(0,h+.37,0,w+.5,.913,16.93,M.concrete,tint(c,.867),.93,4)
      for(let s=0;s<3;s++){
        const a=w*r(-.43,.43)
        windowLight(g,a,h-3.53*s-1.531,-8.19,r(1.84,4.37),1.92,tint(choose(rooms,r),.81))
      }
      if(r()<.383){
        tube(g,0,h+.51,-8.63,w*.932,1.67,choose(lanterns,r))
        tube(g,w*.169,h-3.273,-8.24,w*.41,.875,0xc78955)
      }
      x+=w+r(1.76,18.26)
    }
  }
  spires(f)
}
