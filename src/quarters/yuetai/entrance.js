import { doorLife } from './doorLife.js'
import { M, rng, tint } from '../../math.js'
import { addCard } from '../../inkAtlas.js'

const key='q6/yuetai/enamel'
const plate={ key,label:'月台坝24',kind:'vector',w:.29,h:.19,bg:0x284e69,widthPx:261,heightPx:171,paint:enamel }
function enamel(c,w,h){
  const r=rng(2478)
  c.fillStyle='#224d68'
  c.fillRect(0,0,w,h)
  c.strokeStyle='#d2d3bc'
  c.lineWidth=3.4
  c.strokeRect(8,8,w-16,h-16)
  // Re-cut enamel stencils, independent of platform font availability.
  c.lineJoin='miter'
  c.lineWidth=4.1
  c.stroke(new Path2D('M59 57 Q65 53 65 40 V21 H90 V54 Q90 58 82 56 M65 33H89 M65 43H89 M129 18 L116 34 L145 32 M137 22 L150 38 M117 58 V41 H144 V58 M117 55 H144 M161 31H175 M168 20V49 M161 52L176 46 M179 46 V22 H197V47 M188 29V37Q188 52 174 57 M190 47 L201 57'))
  c.strokeStyle='#e2dec6'
  c.lineWidth=13.5
  c.stroke(new Path2D('M71 93 Q72 72 93 72 C115 72 122 94 102 111 L72 140V143H118 M172 149 V74 H168 L135 123V126H193'))
  for(let i=0;i<870;i++){
    c.fillStyle=r()<.5?'#14140e27':'#ded5b323'
    c.fillRect(r(0,w),r(0,h),r(.4,2.82),r(.5,2.6))
  }
  for(const x of [21,w-21]){
    for(let i=0;i<19;i++){
      c.fillStyle=i<13?'#71391761':'#412e217e'
      c.fillRect(x+r(-5,4),h*.5+r(-3,7),r(2,5),r(2,15))
    }
  }
}
addCard(plate.key,plate.widthPx,plate.heightPx,plate.paint)

function number(f){
  f.box(0,0,0,.304,.204,.024,M.metal,0x53483a,.94,1)
  let id=f.w.labels.indexOf(plate)
  if(id<0)id=f.w.labels.push(plate)-1
  f.panel(0,.001,-.014,.29,.19,M.sign,0xffffff,.99,[id+.001,.001,.998,.998])
  f.w.detail(3,()=>{
    for(const x of [-.122,.122]){
      f.bar([x,0,-.013],[x,0,-.021],.007,M.metal,0x856751,7,.006,1)
      f.panel(x,0,-.0215,.009,.0017,M.plain,0x412d21)
    }
  })
}
// The stiles have vertical grain. Each rail is tenoned between them,
// with its grain running horizontally through the bevels.
function crossRail(g,y,col){
  const x=.3785,z=-.071
  const strip=(v1,v2,z1,z2,shade)=>{
    const t=y/1.1,q=t+Math.hypot(v2-v1,z1-z2)/1.1
    g.face([-x,y+v1,z1],[x,y+v1,z1],[x,y+v2,z2],[-x,y+v2,z2],M.wood,col,shade,
      [t,0,t,.687,q,.687,q,0])
  }
  strip(-.0655,-.0655,.083,-.065,.67)
  strip(-.0655,-.058,-.065,z,.81)
  strip(-.058,.058,z,z,.87)
  strip(.058,.0655,z,-.065,1.02)
  strip(.0655,.0655,-.065,.083,.88)
}
export function entrance(f){
  const timber=0x573526,stone=0x776757
  f.panel(0,3.81,.43,2.64,14.78,M.brick,0x423428,.44)
  for(const s of [-1,1]){
    f.box(s*1.158,3.79,.176,.326,14.74,.542,M.brick,0x686055,.88)
    f.box(s*1.159,.263,-.043,.372,.522,.162,M.stone,stone,.94,5)
  }
  f.panel(0,-1.696,-.008,2,3.79,M.brick,0x74665b,.74)
  for(let i=1;i<4;i++){
    const y=2.78*i
    f.box(0,y+.436,.046,2.014,1.023,.252,M.peel,i===2?0x918671:0x857965,
      [.57,.64,.85,.89],1)
    f.box(0,y+.951,.016,2.074,.082,.274,M.concrete,0x897861,.96,1)
    f.w.detail(1,()=>{
      f.panel(0,y+1.861,.321,2.042,1.818,M.render,0x342820,.57)
      if(i!==2){
        const dx=i===1?1:-1
        f.bar([-1.026*dx,y+.974,.204],[1.022*dx,y+2.65,.204],.033,M.wood,0x4d3929,4)
        f.face([-1.004*dx,y+.735,.211],[1.005*dx,y+2.398,.211],
          [1.005*dx,y+2.497,.211],[-1.004*dx,y+.84,.211],M.concrete,0x574939,.55)
      }
      f.box(0,y+2.688,.025,2.066,.18,.312,M.concrete,0x706250,.71,1)
    })
  }
  f.box(0,2.535,.062,2.013,.367,.304,M.peel,0x90826c,.88,1)
  f.box(0,.081,-.154,2.046,.214,.727,M.stone,stone,.87,5)
  f.barrier(0,-.25875,2.046,.5175)
  f.box(0,.198,.087,2.012,.079,.267,M.stone,0x95816a,.87,5)
  f.panel(0,1.288,.21,2.031,2.163,M.plank,timber,.81)
  f.panel(0,1.29,.171,.043,2.154,M.plain,0x271f19,.77)
  f.panel(0,2.13,.166,1.971,.355,M.glass,0x3c403a,.63)
  for(const s of [-1,1]){
    const g=f.child(s*.49,0,.121)
    for(const a of [-1,1])g.box(a*.43,1.09,0,.106,1.795,.14,M.wood,timber,.86,1)
    for(const y of [.323,.941,1.895])crossRail(g,y,tint(timber,1.13))
  }
  f.w.detail(1,()=>{
    for(const s of [-1,1])
      f.box(s*.975,1.269,.088,.088,2.155,.231,M.wood,0x43291f,.88,1)
    for(let i=-4;i<=4;i++)f.panel(i*.201,2.128,.121,.038,.359,M.wood,timber)
    f.box(0,2.318,.076,2.031,.097,.24,M.wood,0x523327,.91,1)
  })
  number(f.child(-1.154,1.887,-.106))
  doorLife(f,rng(2436))
}
