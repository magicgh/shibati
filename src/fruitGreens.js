import { M, TAU, PI, rng, sin, cos, min, max, abs, floor, sqrt, clamp, smooth, mix, tint } from './math.js'
import { colorMix } from './humanMesh.js'
import { grid } from './fruitSurface.js'
import { lining, pockets, leaf } from './fruitBasket.js'

// Long vegetables rest along curved spines. The radii below describe a cut
// through each crop from its blossom scar to its stem, not a straight tube.
const profile={
  aubergine:[.022,.676,.955,1,.932,.837,.737,.706,.513,.034],
  cucumber:[.018,.716,.959,.96,1,.967,.921,.87,.611,.068],
  chili:[.032,.304,.621,.829,.98,1.039,.747,.056],
  // White radish runs from a thin root to a crown that greened above
  // the soil. Napa cabbage has a cut butt and loosens into frilled leaf.
  // Stem lettuce is trimmed to a tuft of leaves.
  radish:[.05,.55,.85,.97,1,1,.98,.93,.8,.42],
  cabbage:[.04,.8,.95,1,1,.98,.94,.86,.7,.3],
  lettuce:[.06,.72,.9,.97,1,1,.97,.92,.8,.55]
}
const along={
  aubergine:[0,.027,.131,.291,.486,.713,.822,.931,.982,1],
  cucumber:[0,.03,.099,.23,.41,.62,.802,.917,.974,1],
  chili:[0,.17,.431,.613,.794,.899,.964,1],
  radish:[0,.05,.14,.28,.45,.62,.78,.9,.97,1],
  cabbage:[0,.012,.08,.22,.4,.56,.7,.83,.94,1],
  lettuce:[0,.03,.1,.22,.38,.55,.7,.84,.94,1]
}
const ranges={
  aubergine:[.027,.037,.236,.301,37],
  cucumber:[.021,.028,.23,.311,45],
  chili:[.0085,.012,.11,.19,150],
  radish:[.03,.038,.24,.32,30],
  cabbage:[.06,.072,.3,.38,11],
  lettuce:[.02,.026,.3,.4,40]
}
// Lateral bend of each crop and the number of positions in a crate row.
const bends={radish:.5,cabbage:.2,lettuce:.3}
const columns={chili:15,aubergine:10,radish:8,cabbage:4,lettuce:10}

function layout(kind,width,depth,fill,seed){
  const r=rng(seed)
  const [r0,r1,l0,l1,load]=ranges[kind],sections=profile[kind]
  const items=[],supports=pockets(width,depth,r1*2)
  const count=Math.ceil(load*width*depth/.565*(.26+.74*fill))
  const chilli=kind==='chili'
  const rows=chilli?3:2,cols=columns[kind]??12,straight=bends[kind]??1
  // Tipped in by the armful: the bottom layer roughly follows the crate,
  // staggered row to row, with a shared lean and gaps the upper layer fills.
  const slots=[],lean=r(-.3,.3)
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    if(r()<.18)continue
    const x=(i+.5-cols*.5+(j%2-.5)*.5+r(-.22,.22))*(width-.065)/cols
    const z=(j+.5-rows*.5)*(depth-.053)/rows
    slots.push({x,z,score:r()-.34*z})
  }
  slots.sort((a,b)=>a.score-b.score)
  for(let k=0;k<count;k++){
    const radius=r(r0,r1),len=r(l0,l1)
    const bow=r(-.098,.098)*len*straight,hook=r(-.137,.137)*len*straight
    const flex=r(.12,.71)*radius
    // The tip curls sideways. The nearest section, not the central section,
    // determines the height at which the vegetable meets the one below.
    const spine=sections.map((thickness,i)=>{
      const t=along[kind][i]
      const x=sin(PI*t)*bow+hook*(1-t)**2
      const y=flex*(1-sin(PI*t))
      return {x,y,z:len*(t-.5),r:thickness*radius}
    })
    let best=null,score=Infinity
    const reversed=r()<.27
    const base=slots[k]
    for(let attempt=0;attempt<(base?5:10);attempt++){
      const yaw=r(-.56,.57)*(chilli?1.58:base?.62:1.1)+(chilli?0:lean)+(reversed?PI:0)
      const cs=cos(yaw),sn=sin(yaw)
      const dx=width*.5-.04-radius-abs(sn)*len*.51
      const dz=depth*.5-.036-abs(cs)*len*.5
      const x=base?clamp(base.x+r(-.026,.026),-dx,dx):r(-dx,dx)
      const z=base?clamp(base.z+r(-.04,.04),-dz,dz):r(-dz,dz)
      let y=radius+.034
      for(const pt of spine){
        const px=x+pt.x*cs+pt.z*sn,pz=z+pt.z*cs-pt.x*sn
        const candidates=supports.near(px,pz)
        for(let j=0;j<candidates.length;j++){
          const q=candidates[j]
          const d=(pt.r+q.r)**2-(px-q.x)**2-(pz-q.z)**2
          if(d>0)y=max(y,q.y-pt.y+sqrt(d))
        }
        if(y>score)break
      }
      const cost=y+.071*(x*x+.71*(z-.058)**2)
      if(cost<score){
        score=cost
        best={x,y,z,yaw,cs,sn,spine,extent:len*.5,r:radius,len,
          seed:floor(r(1,2147483646))}
      }
    }
    // Only allocate support samples for the final pose.
    best.points=[]
    for(const p of spine){
      const s={x:best.x+p.x*best.cs+p.z*best.sn,z:best.z+p.z*best.cs-p.x*best.sn,
        y:best.y+p.y,r:p.r,owner:k,cover:null}
      best.points.push(s)
      supports.add(s,p.r+r1*1.04+.013)
    }
    items.push(best)
  }
  // Only nearby portions of other stems contribute to contact occlusion.
  for(let i=0;i<items.length;i++){
    const item=items[i]
    for(const p of item.points) {
      p.cover=supports.near(p.x,p.z).filter(q=>q.owner!==i&&
        (q.x-p.x)**2+(q.y-p.y)**2+(q.z-p.z)**2<(p.r+q.r+.013)**2)
    }
  }
  return items
}

const tones={radish:0xe9e7da,cabbage:0xefead0,lettuce:0xb6cc84}
const tops={radish:0x7f9a45,cabbage:0x5f8a39,lettuce:0x6f9a3d}

function pod(f,o,kind) {
  const g=f.child(o.x,o.y,o.z,o.yaw)
  const r=rng(o.seed)
  const pepper=kind==='chili',aubergine=kind==='aubergine'
  const winter=kind in tones,cabbage=kind==='cabbage',radish=kind==='radish'
  const green=pepper?r()<.46:!aubergine
  const base=tint(winter?tones[kind]:aubergine?colorMix(0x501f3d,0x372244,r()):
    pepper&&!green?colorMix(0xca2910,0xee4620,r()):green&&pepper?0x66882e:0x3e672d,r(winter?.95:.81,winter?1.04:1.16))
  // Preserve each sample on the sunlit shoulder and use a broader arc on
  // the underside pressed against the liner or another vegetable.
  const lower=pepper?3:cabbage?5:4,upper=pepper?4:cabbage?7:5,segments=lower+upper
  const streaks=pepper?3:cabbage?9:5,phase=r(0,TAU)
  const {spine}=o
  const color=winter?tops[kind]:tint(aubergine?r()>.54?0x5e7233:0x765a42:0x476326,r(.91,1.16))
  grid(g,segments,spine.length-1,M.skin,base,(u,v,i,j)=>{
    if(i===lower){
      // The skipped underside sample had colour and surface jitter. Keep
      // subsequent samples stable across this change of angular spacing.
      r();r()
      if(!pepper&&!aubergine)r()
    }
    const a=PI*(i<lower?i/lower:1+(i-lower)/upper),dx=cos(a),dy=-sin(a),p=spine[j]
    const ridges=cos(streaks*a+v*1.31+phase)
    const t=along[kind][j]
    // Napa leaves part and frill towards the tip.
    const frill=cabbage?.12*sin(7*a+11*t+phase)*smooth(.45,1,t):0
    const radius=p.r*(1+(pepper?.091:aubergine?.044:cabbage?.04:winter?.018:.061)*ridges+frill+r(-.018,.022))
    const x=p.x+radius*dx,y=p.y+radius*dy
    let c=base
    if(aubergine){
      c=colorMix(c,0x772e5d,.203+.184*cos(2*a+v*1.04))
      c=colorMix(c,0x9c857e,.43*smooth(.68,.99,v))
    }else if(radish){
      c=colorMix(c,0xa3bd6c,.75*smooth(.7,.97,t+.05*ridges))
      c=colorMix(tint(c,.97+.03*sin(70*t+phase)),0xc9bd98,.5*smooth(.12,0,t))
    }else if(cabbage){
      // White midribs stay pale; each leaf ends in a crinkled green blade
      // with a darker margin.
      const green=smooth(.34,.7,t+.1*ridges)*(1-.5*smooth(.55,.95,ridges))
      const blade=colorMix(0x5c8a34,0x9dbd55,.5+.5*frill/.12)
      c=colorMix(colorMix(c,0xe1e6a8,.45*smooth(.15,.45,t)),blade,green)
      c=colorMix(c,0x3f6a2a,.35*smooth(.6,.95,sin(5*a+19*t+phase))*smooth(.5,.8,t))
      if(j===0)c=0xd6cf9a
    }else if(kind==='lettuce'){
      c=colorMix(c,0x83a04c,.35*smooth(.86,1,sin(3*a+40*t+phase)))
      c=colorMix(c,0x6f9a3d,.45*smooth(.8,1,t))
      if(j===0)c=0xdadcb0
    }else if(!pepper){
      const fleck=r(-.127,.24)
      c=colorMix(c,0xb5c948,clamp(.227+.151*ridges+fleck-.16*v))
      c=colorMix(c,0xd3ca58,.49*smooth(.321,.126,v))
    }else if(green)c=colorMix(c,0xc1912b,.341*max(0,.78-v-.21*cos(a+phase)))
    // A narrow, broken reflection of daylight along the waxy skin.
    const sheen=max(0,-sin(a+.25+.16*cos(v*4)+.17*cos(phase)))**19
    c=colorMix(c,0xe6eee0,sheen*(aubergine?.283:winter?.08:.163)*(.51+.49*sin(v*PI)))
    if(pepper||aubergine){
      const lobe=.032*cos((pepper?4:5)*a+phase)
      c=colorMix(c,color,smooth(.89,.987,t+lobe))
    }
    let ao=.39+.71*smooth(-.84,.61,dy)
    const q=o.points[j]
    for(const b of q.cover){
      const d2=(q.x+dx*radius*o.cs-b.x)**2+(q.y+dy*radius-b.y)**2+(q.z-dx*radius*o.sn-b.z)**2
      ao=min(ao,.27+.73*smooth(b.r**2,(b.r+.017)**2,d2))
    }
    return [x,y,p.z,ao*r(.937,1.044),c]
  },true)
  if(winter)f.w.detail(2,()=>trimmings(g,spine,o.r,kind,color,rng(o.seed^5179)))
  else f.w.detail(2,()=>stalk(g,spine,o.r,pepper,aubergine,color,phase))
}

// Radish is sold with stubs of its leaf stalks and the fine root; stem
// lettuce keeps a tuft of its upper leaves.
function trimmings(g,spine,R,kind,color,r){
  const tip=spine.at(-1),root=spine[0]
  if(kind==='radish'){
    for(let i=0;i<4;i++){
      const a=TAU*i/4+r(-.3,.3),d=R*.25
      const b=[tip.x+d*cos(a),tip.y+d*sin(a),tip.z-.004]
      g.bar(b,[b[0]+.012*cos(a),b[1]+.012*sin(a)+.004,b[2]+r(.018,.032)],R*.11,M.ficus,tint(color,r(.85,1.15)),4,R*.08,1)
    }
    g.bar([root.x,root.y,root.z+.004],[root.x+r(-.01,.01),root.y-.004,root.z-r(.035,.06)],R*.07,M.wood,0xb9ab88,3,R*.015,1)
  }else if(kind==='lettuce'){
    for(let i=0;i<5;i++){
      const a=(i-2)*.38+r(-.12,.12)
      leaf(g.child(tip.x,tip.y,tip.z-.01,a),r(.13,.19),r(.045,.065),r(-.05,.12),r,true)
    }
  }
}

function stalk(g,spine,R,pepper,aubergine,color,phase){
  const tip=spine.at(-1)
  if(aubergine||pepper){
    const lip=spine.at(-2),shoulder=spine.at(-3),neck=spine.at(-4)
    const sepals=aubergine?5:4
    for(let i=0;i<sepals;i++){
      const a=i*TAU/sepals+phase
      const around=(p,angle,scale)=>[p.x+p.r*scale*cos(angle),p.y-p.r*scale*sin(angle),p.z]
      const l=around(lip,a-.33,1.082),m=around(lip,a+.33,1.082)
      const q=around(shoulder,a,1.133),p=around(neck,a+.15,1.136)
      const stem=[tip.x,tip.y,tip.z+.003]
      g.face(stem,l,q,m,M.skin,color,[.86,.92,1.13,.97])
      if(aubergine){
        g.face(q,around(shoulder,a-.22,1.047),p,around(shoulder,a+.23,1.047),
          M.skin,tint(color,1.084),[.97,.91,1.05,.97])
      }
    }
  }
  const a=[tip.x,tip.y,tip.z-.015],b=[tip.x+.006,tip.y+.006,tip.z+.009]
  g.bar(a,b,R*.256,M.wood,color,4,R*.197)
  g.bar(b,[b[0]+.009,b[1]+.006,b[2]+.017],R*.194,M.wood,tint(color,1.19),3,R*.129,1)
  if(!pepper){
    const p=spine[0]
    g.bar([p.x,p.y,p.z+R*.09],[p.x,p.y,p.z-.001],R*.119,M.plain,0x766339,3,R*.057,1)
  }
}

// Loose bundles of tender greens. Pale stalks lead to deeply folded blades
// with a raised central vein. The outer leaves drape over the twine.
function bundle(f,o){
  const r=rng(o.seed),g=f.child(o.x,o.y,o.z,o.yaw)
  const colors=[0x486931,0x5b8338,0x388238,0x82a740,0x638535]
  const length=o.extent*2
  const knot=-length*.282
  for(let i=0;i<10;i++){
    const ring=i/10,a=TAU*(ring+r(-.031,.031)),dx=cos(a),dy=sin(a)
    const radius=.024+.014*r()
    const x0=dx*radius,y0=dy*radius*.7
    const scale=r(.77,1.103),reach=r(.056,.083),span=r(.032,.057)
    const green=colors[floor(r(0,colors.length))]
    const ribs=r(.4,3)
    grid(g,4,8,M.ficus,green,(u,v,j,k)=>{
      const side=u*2-1
      const h=smooth(.12,.87,v)
      const wrinkled=sin(v*PI*7+ribs)*.0039
      const hw=span*[.211,.192,.178,.411,.835,.969,.83,.576,.049][k]
      const vein=1-abs(side)
      const cupped=.012*vein**3+.008*abs(side)+wrinkled*side
      const x=x0*(1-h*.35)+dx*h*reach+(hw+.16*wrinkled)*side
      const y=y0+.067*sin(v*2.84)+.048*h*dy+.013*dx*side+cupped+.009*sin(5*v+ribs)*h
      const z=length*(v*scale-.51)+.012*side
      const stem=colorMix(0xe0dba4,0x9aa948,smooth(.014,.61,v))
      const col=colorMix(stem,green,smooth(.193,.58,v)*(1-vein**6*(.66-.41*h)))
      return [x,y,z,(.67+.39*v)*(.88+.125*dy),col]
    })
  }
  g.bar([0,.011,-.519*length],[0,.045,knot+.028],.028,M.skin,0xb8bf78,10,.029,true)
  for(let j=0;j<9;j++){
    const t=TAU*j/9
    const p=[.023*cos(t),.01+.022*sin(t),-.522*length-r(.001,.013)]
    const q=[.031*cos(t),.045+.025*sin(t),knot+.013]
    g.bar(q,p,.0079,M.skin,0xd7cc96,4,.0062,1)
  }
  // The band doubles back, with its loose ends hanging over one side.
  for(let pass=0;pass<2;pass++)for(let i=0;i<15;i++){
    const p=a=>[cos(a)*.044,.035+sin(a)*.039,knot+.006*pass+.004*cos(a+pass)]
    g.bar(p(TAU*i/15),p(TAU*(i+1)/15),.00191,M.plain,0xa73a27,3)
  }
  g.bar([.021,.069,knot],[.039,.061,knot-.023],.002,M.plain,0xad412d,4,.0015)
}

export function greensLoad(f,kind,width,depth,fill,seed){
  if(kind==='shoots'){
    const r=rng(seed),items=[]
    for(let j=0;j<2;j++)for(let i=0;i<4;i++){
      if(r()>fill+.168)continue
      const x=(i-1.5)*width*.225+r(-.021,.019),z=(j-.5)*depth*.435+r(-.017,.017)
      const y=.061+r(.001,.018),yaw=r(-.173,.172)+(j?PI:0)
      const p={x,z,y,yaw,extent:depth*.198,r:.084,cs:cos(yaw),sn:sin(yaw),seed:seed+i*383+j*67}
      items.push(p)
      bundle(f,p)
    }
    lining(f,width,depth,items)
    return
  }
  const items=layout(kind,width,depth,fill,seed)
  lining(f,width,depth,items)
  for(const o of items)pod(f,o,kind)
}
