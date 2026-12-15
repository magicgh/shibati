import { M, PI, TAU, sin, cos, min, max, abs, rng, tint, mix } from '../math.js'
import { stool } from '../props.js'
import { pot } from '../plants.js'
import { basket, basin, bin, dustpan } from '../verge/salvageYard.js'
import { crate } from '../verge/salvagePaper.js'
import { stove } from '../verge/salvageCoal.js'
import { stoopCuts } from './fabric.js'

// What a household keeps on the strip of stoop between its wall and the
// lane: fuel, water, cleaning things, seats, salvage and a pot of herbs.
// Everything stands on the stoop stones, behind the kerb, out of the walk.
// Local x runs along the front, the wall is z=0 and the lane edge -setback.
const ground=()=>0
const site={ground,support:ground,project:(x,z,y=0)=>[x,y,z],low:true,moisture:.5}
const pick=(r,list)=>list[Math.floor(r(0,list.length))]

// Honeycomb briquettes stacked in columns against the wall, fresh black
// ones behind and a few spent, rust-grey cakes in front of them.
function briquettes(g,r){
  const nx=Math.floor(r(2,4.99)),ny=r()<.55?2:1,R=.051,step=.071
  const fresh=[0x2a2624,0x302b27,0x26231f]
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
    const x=(i-(nx-1)/2)*R*2.08,z=-j*R*2.08
    const n=Math.floor(r(4,11.99))
    g.bar([x,0,z],[x,n*step,z],R,M.concrete,pick(r,fresh),10,R,true,.8)
    g.w.detail(2,()=>{
      for(let k=1;k<n;k++)g.bar([x,k*step-.002,z],[x,k*step+.002,z],R+.0015,M.concrete,0x1b1917,10)
      for(let h=0;h<7;h++){
        const a=h*TAU/7,d=h?R*.6:0
        g.floor(x+d*cos(a),n*step+.0015,z+d*sin(a),.012,.012,M.plain,0x0f0d0c)
      }
    })
  }
  const spent=Math.floor(r(0,4.99))
  for(let k=0;k<spent;k++){
    const x=r(-.5,.5)*nx*R*2,z=-(ny-1)*R*2.08-R*2.3-r(0,.06)
    const ash=pick(r,[0x9a8573,0xa99886,0x8f6c58,0xb3a493])
    const n=r()<.4?2:1
    g.bar([x,0,z],[x,n*step*.94,z],R*.98,M.concrete,ash,9,R*.94,true,.9)
  }
}

function bucket(g,r,x,z){
  const c=pick(r,[0xb2302a,0x2f5f9e,0x3d7d55,0xd4cdb4,0x8a8f8c,0x9b3b2c])
  const h=r(.25,.31),top=r(.125,.142)
  g.bar([x,0,z],[x,h,z],top*.8,c===0x8a8f8c?M.metal:M.plain,c,12,top)
  g.floor(x,.012,z,top*1.5,top*1.5,M.plain,tint(c,.6))
  g.bar([x,h-.04,z],[x,h-.038,z],top*.93,M.plain,0x2f2c27,12,top*.95,true)
  g.w.detail(2,()=>g.wire([x-top,h,z],[x+top,h,z],.05,.004,0x3b3a36,6))
}

function basins(g,r){
  const n=Math.floor(r(2,4.99)),upright=r()<.5
  for(let k=0;k<n;k++){
    const c=pick(r,[0xd8d2c0,0xb53a2c,0x3f6f8f,0x5d8f4f,0xc8b46a])
    if(upright){
      // Leaning on edge against the wall, nested back to front.
      const z=-.06-k*.045,a=-.16
      g.bar([r(-.03,.03),.2,z-.04*sin(a)],[0,.2+.075*sin(a),z+.075],.11,M.metal,c,12,.195,true,.92)
    }else{
      const y=k*.03
      g.bar([0,y+.075,0],[0,y,0],.11,M.metal,c,12,.19,true,.9)
    }
  }
}

function lean(g,r,kind){
  const top=[r(-.12,.12),kind==='poles'?r(2.3,3.1):r(1.04,1.24),-.025]
  const base=[r(-.06,.06),0,-r(.17,.3)]
  if(kind==='poles'){
    const n=Math.floor(r(2,4.99))
    for(let k=0;k<n;k++){
      const dx=(k-(n-1)/2)*.055,c=pick(r,[0xa89a5e,0x8c7c45,0x9d8a50,0x7d6b3f])
      const a=[base[0]+dx,0,base[2]+r(-.03,.03)],b=[top[0]+dx*1.6,top[1]+r(-.25,.25),top[2]]
      g.bar(a,b,r(.016,.024),M.wood,c,6,.014)
      g.w.detail(2,()=>{
        for(let t=.2;t<.96;t+=r(.16,.26)){
          const p=a.map((v,i)=>mix(v,b[i],t)),q=a.map((v,i)=>mix(v,b[i],t+.012))
          g.bar(p,q,.025,M.wood,tint(c,.8),6)
        }
      })
    }
    return
  }
  const c=kind==='broom'?pick(r,[0x9a8551,0xa08a55]):pick(r,[0x7d6a50,0x4f6a7d,0xa03a2b])
  g.bar(base,top,.012,M.wood,c,5)
  const foot=[base[0],.02,base[2]]
  if(kind==='broom'){
    // A fan of split bamboo or red plastic bristles, worn to one side.
    const col=r()<.6?0x9b7f4a:0xa63b2c,w=r(.18,.27),l=r(.28,.36)
    const u=[top[0]-base[0],top[1],top[2]-base[2]],n=Math.hypot(...u),d=u.map(v=>v/n)
    const s=r(-.05,.05)
    const at=(k,t)=>[base[0]+k*w*.5*(1-.4*t)+s*t,.005+l*(1-t)*.1+(t*l)*d[1]*.25,base[2]-.02+k*.01]
    const p0=at(-1,0),p1=at(1,0),p2=[base[0]+w*.2,l,base[2]+.03],p3=[base[0]-w*.2,l,base[2]+.03]
    g.face(p0,p1,p2,p3,M.cloth,col,[.7,.7,.95,.95])
    g.face(p1,p0,p3,p2,M.cloth,tint(col,.8),[.6,.6,.85,.85])
    g.bar([base[0],l*.92,base[2]+.02],[base[0],l*1.02,base[2]+.02],.03,M.plain,0x6f2d22,6,.022)
  }else{
    const col=pick(r,[0x8f8a7c,0x6b665c,0xa29e90,0x5c5850])
    for(let k=0;k<9;k++){
      const a=k*TAU/9+r(-.2,.2),reach=r(.1,.19)
      g.bar([foot[0],.09,foot[2]],[foot[0]+reach*cos(a),.004,foot[2]+reach*sin(a)*.6],.012,M.cloth,tint(col,r(.85,1.1)),4,.009)
    }
    g.bar([foot[0],.07,foot[2]],[foot[0],.13,foot[2]],.035,M.plain,0x3e3a33,6)
  }
}

function chair(g,r){
  const c=tint(pick(r,[0x6e4a33,0x7a5a3c,0x5d4a3a,0x7b6e5a,0x4f5f55]),r(.8,1.1))
  const broken=r()<.3,h=.43
  for(const [x,z] of [[-.18,-.17],[.18,-.17],[-.18,.17],[.18,.17]]){
    if(broken&&x<0&&z<0)continue
    g.bar([x,0,z],[x,h,z],.017,M.wood,c,4)
  }
  const tilt=broken?-.05:0
  g.box(0,h+.015+tilt*.5,0,.42,.03,.4,M.wood,tint(c,1.08))
  for(const x of [-.18,.18])g.bar([x,h,.17],[x,.88,.2],.017,M.wood,c,4)
  for(const y of [.62,.8])if(!(broken&&y===.62))g.box(0,y,.19,.38,.06,.02,M.wood,tint(c,.95))
}

function cabinet(g,r){
  const c=tint(pick(r,[0x6f8a7a,0x8a7356,0x5f6f80,0x7d5b45,0x9a9078]),r(.75,1.05))
  const w=r(.55,.72),h=r(.82,1.05),d=.34,z=-d/2-.01
  g.box(0,h/2+.05,z,w,h,d,M.plank,c,[.7,.72,.95,.92],1)
  g.panel(0,h/2+.05,z-d/2+.03,w-.05,h-.05,M.plain,0x1c1915,.8)
  g.box(0,.45,z,w-.05,.02,d-.04,M.plank,tint(c,.8))
  for(const x of [-w/2+.03,w/2-.03])g.box(x,.025,z,.04,.05,d-.02,M.wood,0x3b3128)
  // One door has gone. The other hangs open on a bent hinge.
  const open=r(.5,1.3)
  const k=g.child(w/2,0,z-d/2,-open)
  k.box(-w/4,h/2+.05,-.01,w/2-.02,h-.06,.018,M.plank,tint(c,1.06))
  if(r()<.5)g.box(-w*.3,h+.12,z,w*.3,.14,.24,M.cloth,0xa38a5f)
}

function herbs(g,r,seed,width){
  // Spring onion and chilli grow in old tins and basins along the wall.
  // Each stands on a thin clay floor tile, as at the doorsteps, which
  // bridges any open joint between two stoop stones.
  g.w.seeded(seed,()=>{
    const n=Math.max(1,Math.floor(width/.26))
    for(let k=0;k<n;k++){
      const x=(k+.5-n/2)*width/n,z=-.13+r(-.04,.04),size=r(.088,.118),t=size*1.7
      g.child(x,0,z,r(-.2,.2)).box(0,.009,0,t,.016,t,M.stone,tint(0x7a5546,r(.88,1.06)),.86)
      pot(g,x,.017,z,size)
    }
  })
}

function bricks(g,r){
  const n=Math.floor(r(4,9.99))
  for(let k=0;k<n;k++){
    const c=pick(r,[0x8a4a35,0x7e4632,0x7a7466,0x96553c])
    const layer=Math.floor(k/3),x=(k%3-1)*.125+r(-.02,.02)
    g.child(x,layer*.055+.027,-.06*(layer%2)+r(-.03,.03),r(-.25,.25))
      .box(0,0,0,.115,.053,.24,M.brick,c,[.75,.75,1,.95])
  }
}

// A plastic sack, roughly round but squashed by its own weight, knotted.
export function sack(g,r,x,z,R,c){
  // A tied refuse sack slumps: a broad soft base, a bulge low down, the
  // top drawn into a twisted neck with the handles knotted over it.
  const profile=[[.72,0],[1.12,.24],[1.02,.62],[.66,.98],[.2,1.22],[.06,1.3]]
  const n=9,lean=[r(-.12,.12)*R,r(-.12,.12)*R],pts=[]
  for(const [k,h] of profile){
    const row=[]
    for(let i=0;i<n;i++){
      const a=i*TAU/n+r(-.12,.12),q=R*k*(1+r(-.18,.18))
      const y=R*h*(1+r(-.06,.06))
      row.push([x+q*cos(a)*1.1+lean[0]*h,y,z+q*sin(a)+lean[1]*h])
    }
    pts.push(row)
  }
  const m=profile.length-1
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const a=pts[j][i],b=pts[j][(i+1)%n],c2=pts[j+1][(i+1)%n],d=pts[j+1][i]
    g.face(a,b,c2,d,M.plain,c,[.5+j*.09,.5+j*.09,.59+j*.09,.59+j*.09])
  }
  // The knotted handles stand up as two flattened ears.
  const top=pts[m][0],y=top[1]
  g.w.detail(2,()=>{
    for(const s of [-1,1]){
      const e=[x+lean[0]*1.3+s*R*.32,y+R*.34,z+lean[1]*1.3+r(-.03,.03)]
      g.face([x+lean[0]*1.3-s*.012,y-.01,z+lean[1]*1.3],[x+lean[0]*1.3+s*.03,y-.01,z+lean[1]*1.3],e,e,M.plain,tint(c,.92),.85)
    }
  })
}

// Refuse left at a corner for the morning collection: knotted sacks,
// cartons, a foam box, vegetable waste and a cracked basin. The paving
// under it is stained, but only a little darker, with the stone showing.
export function heap(g,r){
  const stain=[]
  for(let i=0;i<10;i++){
    const a=i*TAU/10,k=r(.32,.5)
    stain.push([k*cos(a)*1.3,.003,k*sin(a)*.8])
  }
  for(let i=0;i<10;i++)g.face([0,.003,0],stain[i],stain[(i+1)%10],stain[(i+1)%10],M.stone,0x655c4c,.92)
  const colours=[0x1f2224,0x222628,0xd5d2c7,0x7d3b33,0x3a5b8c,0x2b2d2a,0xc7c0a8,0x1f2a22]
  const bags=Math.floor(r(2,5.99))
  for(let k=0;k<bags;k++){
    const a=r(0,TAU),d=r(0,.24)
    sack(g,r,d*cos(a)*1.3,d*sin(a)*.7,r(.11,.19),pick(r,colours))
  }
  const cartons=Math.floor(r(1,3.99))
  for(let k=0;k<cartons;k++){
    const c=tint(0xa07d52,r(.75,1.1)),w=r(.26,.46),h=r(.08,.3),d=r(.2,.34)
    g.child(r(-.38,.38),h/2,r(-.15,.2),r(-.6,.6)).box(0,0,0,w,h,d,M.cloth,c,[.7,.72,.95,.92])
  }
  if(r()<.6)g.child(r(-.3,.3),.04,r(.1,.25),r(-1,1)).box(0,0,0,.22,.075,.16,M.plain,0xe6e3d8,[.85,.85,1,1])
  g.w.detail(2,()=>{
    for(let k=0;k<7;k++){
      const x=r(-.45,.45),z=r(-.25,.3),a=r(0,TAU),l=r(.08,.16),c=pick(r,[0x5f7f35,0x7d8f3c,0x8e7a3a,0xb5a55a])
      g.face([x,.006,z],[x+l*cos(a),.01,z+l*sin(a)],[x+l*cos(a+.7),.012,z+l*sin(a+.7)],[x+l*.3*cos(a+1.6),.008,z+l*.3*sin(a+1.6)],M.cloth,c,.8)
    }
  })
  if(r()<.4){
    const c=pick(r,[0xb53a2c,0xd8d2c0,0x3f6f8f])
    g.child(r(-.3,.3),.1,r(-.1,.2),r(0,TAU)).bar([0,0,0],[.07,-.06,0],.1,M.metal,c,8,.17)
  }
}

function awning(f,x,span,y,depth,r){
  const kind=r()
  const sheet=kind<.38?[M.concrete,0x9a988c]:kind<.68?[M.metal,0x7b5038]:kind<.86?[M.cloth,0x2f5d93]:[M.cloth,0xc9c4b6]
  const g=f.child(x,y,-.01,r(-.04,.04))
  const w=span+r(.1,.45),drop=depth*r(.22,.36)
  const ridges=Math.max(4,Math.floor(w/.177))
  for(let j=0;j<ridges;j++){
    const a=w*(j/ridges-.5),b=w*((j+1)/ridges-.5),m=(a+b)/2
    const up=sheet[0]===M.cloth?0:.022
    const tone=tint(sheet[1],r(.86,1.1))
    g.face([a,0,0],[m,up,0],[m,up-drop,-depth],[a,-drop,-depth],sheet[0],tone,[.8,.85,.7,.65])
    g.face([m,up,0],[b,0,0],[b,-drop,-depth],[m,up-drop,-depth],sheet[0],tint(tone,.9),[.75,.8,.66,.6])
  }
  // Bricks and an old tyre hold the sheet down in the wind.
  g.w.detail(2,()=>{
    const n=Math.floor(r(1,4.99))
    for(let k=0;k<n;k++){
      const t=r(.25,.8)
      g.child(r(-.45,.45)*w,-drop*t+.045,-depth*t,r(-.4,.4)).box(0,0,0,.115,.053,.24,M.brick,0x7e4632)
    }
  })
  if(sheet[0]===M.cloth)g.face([-w/2,-drop,-depth],[w/2,-drop,-depth],[w/2,-drop-r(.12,.35),-depth-.03],[-w/2,-drop-r(.12,.35),-depth-.03],M.cloth,tint(sheet[1],.85),.7)
  for(const s of [-1,1])g.bar([s*w*.42,0,-.01],[s*w*.42,-drop*.92,-depth*.92],.013,M.metal,0x4a3c30,4)
}

// A lean-to built out over the stoop: scrap planks or sheet iron on a
// brick footing, a padlocked plank door and a sheet roof weighed down.
function shed(f,x0,x1,lo,hi,setback,r){
  const w=x1-x0,x=(x0+x1)/2,d=setback-.07,z=-d/2-.015
  const wall=r()<.55?[M.plank,tint(pick(r,[0x6b5b48,0x5d5446,0x77604a]),r(.85,1.1))]:[M.metal,pick(r,[0x6e5d4c,0x7b5038,0x66706a])]
  const top=hi+r(1.95,2.2),front=top-r(.18,.3),y0=lo-.02
  const footing=.32
  f.box(x,y0+footing/2,z,w,footing,d,M.brick,0x7a6455,[.6,.62,.8,.8])
  for(const s of [-1,1])f.face([x+s*w/2,y0+footing,-.015],[x+s*w/2,y0+footing,-d-.015],[x+s*w/2,front,-d-.015],[x+s*w/2,top,-.015],wall[0],wall[1],[.62,.62,.82,.9])
  const fz=-d-.015
  f.panel(x,(y0+footing+front)/2,fz,w,front-y0-footing,wall[0],tint(wall[1],1.05),[.62,.64,.85,.84])
  const door=min(.72,w*.55),dx=x+r(-.2,.2)*(w-door)
  f.panel(dx,y0+footing+.86,fz-.012,door,1.6,M.plank,tint(wall[1],.8),[.65,.65,.9,.9])
  f.box(dx+door*.38,y0+footing+.95,fz-.03,.05,.07,.02,M.metal,0x5a5045)
  f.face([x0-.06,top+.02,.01],[x1+.06,top+.02,.01],[x1+.06,front-.02,fz-.12],[x0-.06,front-.02,fz-.12],M.metal,pick(r,[0x7b5038,0x8d8a80,0x6f6a5f]),[.85,.85,.7,.7])
  f.w.detail(2,()=>{
    for(let k=0;k<3;k++){
      const t=r(.2,.8)
      f.child(x0+r(.1,.9)*w,mix(top,front,t)+.05,mix(.01,fz-.12,t),r(-.4,.4)).box(0,0,0,.115,.053,.24,M.brick,0x7e4632)
    }
  })
}

const items=['briquettes','buckets','basins','broom','mop','poles','stools','chair','cabinet','herbs','bricks','stove','basket','bin','crate','heap','dustpan']
const sizes={briquettes:.36,buckets:.42,basins:.42,broom:.3,mop:.3,poles:.3,stools:.36,chair:.46,cabinet:.72,herbs:.6,bricks:.4,stove:.4,basket:.42,bin:.36,crate:.46,heap:1.05,dustpan:.36}
const deep={heap:.62,cabinet:.38,chair:.44}
const weights={briquettes:9,buckets:8,basins:5,broom:6,mop:5,poles:4,stools:5,chair:3,cabinet:2,herbs:6,bricks:4,stove:3,basket:3,bin:3,crate:3,heap:0,dustpan:2}

// One household thing: g stands at its foot, f is the wall frame.
function item(kind,f,g,c,y,q,seed,w){
  if(kind==='briquettes')briquettes(g,q)
  else if(kind==='buckets'){bucket(g,q,-.1,0);if(q()<.6)bucket(g,q,.12,-.04)}
  else if(kind==='basins')basins(g,q)
  else if(kind==='broom'||kind==='mop'||kind==='poles')lean(f.child(c,y,0),q,kind)
  else if(kind==='stools'){const n=Math.floor(q(1,4.99));for(let k=0;k<n;k++)stool(g,0,k*.05,0,.27,q()<.75)}
  else if(kind==='chair')chair(g,q)
  else if(kind==='cabinet')cabinet(f.child(c,y,0,q(-.05,.05)),q)
  else if(kind==='herbs')herbs(f.child(c,y,0),q,seed+Math.floor(c*331),w)
  else if(kind==='bricks')bricks(g,q)
  else if(kind==='stove')stove(g,site,q)
  else if(kind==='basket')basket(g,site,q,1)
  else if(kind==='bin')bin(g,site,q,1)
  else if(kind==='crate')crate(g,site,q)
  else if(kind==='dustpan')dustpan(g,site,q)
}

// The same things in a row along any wall, between x0 and x1. Local x runs
// along the wall, z=0 is its face, the open side is -z and y=0 the floor.
// Nothing deeper than room stands out from the wall, and where low(x0, x1)
// says a window sill is overhead only the low things stand. Returns the
// spans taken, [x0, x1, depth], so the caller can keep feet out of them.
const tall=['broom','mop','poles','chair','cabinet']
export function row(f,x0,x1,seed,room=.42,low=()=>false){
  const r=rng(seed^0x51ed27),phone=!!f.w.compact,taken=[]
  const kinds=items.filter(k=>k!=='heap'&&(deep[k]??.3)<=room)
  const short=kinds.filter(k=>!tall.includes(k))
  const total=kinds.reduce((a,k)=>a+weights[k],0)
  let x=x0+r(0,.25)
  while(x<x1-.25){
    if(r()<(phone?.45:.1)){x+=r(.2,.6);continue}
    let t=r(0,total),kind=kinds[0]
    for(const k of kinds){t-=weights[k];if(t<=0){kind=k;break}}
    if(tall.includes(kind)&&low(x,x+sizes[kind]))kind=pick(r,short)
    const w=sizes[kind]
    if(x+w>x1)break
    const dz=deep[kind]??.3,c=x+w/2
    const g=f.child(c,.001,-dz/2-.04,r(-.12,.12)),q=rng(seed+Math.floor(c*997))
    f.w.detail(['broom','mop','poles','herbs'].includes(kind)?2:1,()=>item(kind,f,g,c,0,q,seed,w))
    taken.push([x,x+w,dz+.06])
    x+=w+r(.03,phone?.4:.22)
  }
  return taken
}

// Fill the stoop between the doors and the things already set out by
// the household, leaving a few bare stretches so the row breathes.
export function clutter(f,plot,H,busy,seed,door=[]){
  const r=rng(seed^0x3c1a77),b=plot.width/2,s=plot.setback
  // Phones keep the larger pieces against the wall and fewer of them.
  const phone=!!f.w.compact
  // The stoop is laid in flat stones cut at the lane's risers. Each piece
  // sits at the height of its middle, so read the piece, not the lane.
  const cuts=stoopCuts(f.w.east,plot)
  const stone=x=>{
    for(let i=1;i<cuts.length;i++)if(x<=cuts[i]||i===cuts.length-1)return H((cuts[i-1]+cuts[i])/2)
  }
  const level=(x,w)=>{
    const h=stone(x)
    return [-1,-.5,.5,1].every(k=>abs(stone(x+k*w/2)-h)<.004)?h:null
  }
  const free=(l,h)=>!busy.some(([a,c])=>l<c&&h>a)
  // Deep pieces reach the front row's line; keep that row clear of them.
  const wide=[]
  const total=Object.values(weights).reduce((a,v)=>a+v,0)
  const choose=()=>{
    let t=r(0,total)
    for(const k of items){t-=weights[k];if(t<=0)return k}
    return 'buckets'
  }
  // Rubbish collects at the ends of a row, against the neighbour's wall.
  for(const e of [-1,1]){
    if(r()>(phone?.16:.42))continue
    const w=sizes.heap,x=e*(b-w/2-.05)
    const y=level(x,w)
    if(y===null||!free(x-w/2,x+w/2)||s<.66)continue
    busy.push([x-w/2,x+w/2]);wide.push([x-w/2,x+w/2])
    f.w.detail(1,()=>heap(f.child(x,y,-min(s-.36,.4),r(-.2,.2)),r))
  }
  // An occasional lean-to over a blank stretch of stoop at one end.
  if(plot.width>3.6&&s>.72&&r()<(phone?0:.2)){
    const e=r()<.5?-1:1,w=r(1.05,1.6),x0=e<0?-b+.04:b-.04-w,x1=x0+w
    if(free(x0,x1)){
      let lo=Infinity,hi=-Infinity
      for(let t=0;t<=8;t++){const h=H(x0+w*t/8);lo=min(lo,h);hi=max(hi,h)}
      if(hi-lo<.4){busy.push([x0,x1]);wide.push([x0,x1]);shed(f,x0,x1,lo,hi,s,r)}
    }
  }
  let x=-b+r(.08,.4)
  while(x<b-.2){
    if(r()<(phone?.4:.03)){x+=r(.25,.7);continue}
    const kind=choose(),w=sizes[kind]
    const c=x+w/2
    if(c+w/2>b-.06)break
    const y=level(c,w)
    if(y===null||!free(x,x+w)){x+=.1;continue}
    busy.push([x,x+w])
    const dz=deep[kind]??.3
    if(dz>.35)wide.push([x,x+w])
    const z=-min(s-.08,dz)/2-.04
    const g=f.child(c,y+.001,z,r(-.12,.12))
    const q=rng(seed+Math.floor(c*997))
    f.w.detail(['broom','mop','poles','herbs'].includes(kind)?2:1,()=>item(kind,f,g,c,y,q,seed,w))
    x+=w+r(.02,phone?.3:.14)
  }
  // On a deep stoop a second row stands nearer the kerb: small things
  // that are carried in and out every day.
  if(s<.78||phone)return
  const front=['buckets','basins','stools','bricks','herbs','basket','crate','briquettes']
  for(let x=-b+r(.1,.5);x<b-.5;x+=r(.4,.95)){
    if(r()<.3)continue
    const kind=front[Math.floor(r(0,front.length))],w=Math.min(sizes[kind],.45)
    const c=x+w/2,y=level(c,w)
    if(y===null||[...door,...wide].some(([a,e])=>c+w/2>a&&c-w/2<e))continue
    const g=f.child(c,y+.001,-s+.2,r(-.3,.3))
    const q=rng(seed+Math.floor(c*1301)+7)
    f.w.detail(kind==='herbs'?2:1,()=>{
      if(kind==='buckets')bucket(g,q,0,0)
      else if(kind==='basins')basins(g,q)
      else if(kind==='stools')stool(g,0,0,0,.27,q()<.75)
      else if(kind==='bricks')bricks(g,q)
      else if(kind==='herbs')herbs(f.child(c,y,-s+.33),q,seed+Math.floor(c*733),w)
      else if(kind==='basket')basket(g,site,q,1)
      else if(kind==='crate')crate(g,site,q)
      else briquettes(g,q)
    })
  }
}

// Sheet awnings over ground floor windows that have none, about head high.
export function awnings(f,bays,H,setback,seed){
  const r=rng(seed^0x51f0)
  for(const {u,span} of bays){
    if(r()>.42)continue
    const y=max(H(u-span/2),H(u+span/2))+r(2.12,2.42)
    f.w.detail(1,()=>awning(f,u,span,y,min(setback+r(-.05,.25),.95),r))
  }
}

// Washing lines strung across the lane between facing fronts, a little
// above the ground floor openings. Clothes are hung by the laundry pass.
export function lines(w,net,houses){
  const racks=net.racks??=[]
  const local=(h,X,Z)=>{
    const dx=X-h.x,dz=Z-h.z,c=cos(h.angle),s=sin(h.angle)
    return [dx*c-dz*s,dx*s+dz*c]
  }
  const made=[]
  for(const a of houses){
    if(a.cleared)continue
    const r=rng(a.seed^0x6e1f)
    const fa=w.root.child(a.x,a.y,a.z,a.angle)
    for(let x=-a.width/2+r(.4,1.6);x<a.width/2-.4;x+=r(2.2,4.6)){
      if(r()<.45)continue
      const [px,,pz]=fa.at(x,0,0),dx=-sin(a.angle),dz=-cos(a.angle)
      let best
      for(const b of houses){
        if(b===a||b.cleared||b.street!==a.street||b.side===a.side)continue
        // Where does the ray from this front meet the facing front?
        const [u0,z0]=local(b,px,pz),[u1,z1]=local(b,px+dx,pz+dz)
        if(Math.abs(z1-z0)<.2)continue
        const t=-z0/(z1-z0)
        if(t<1.6||t>5.5)continue
        const u=u0+(u1-u0)*t
        if(Math.abs(u)>b.width/2-.3)continue
        if(!best||t<best.t)best={b,t}
      }
      if(!best)continue
      const qx=px+dx*best.t,qz=pz+dz*best.t
      if(made.some(([mx,mz])=>Math.hypot(mx-(px+qx)/2,mz-(pz+qz)/2)<2.4))continue
      // High enough that a sheet clears the head of anyone walking under.
      const ya=a.y+r(3.22,3.45),yb=best.b.y+r(3.22,3.45)
      if(Math.abs(ya-yb)>.6)continue
      made.push([(px+qx)/2,(pz+qz)/2])
      const width=best.t,angle=Math.atan2(-(qz-pz),qx-px)
      const rack={pos:[(px+qx)/2,(ya+yb)/2,(pz+qz)/2],index:racks.length+35,angle,width,depth:0,
        balcony:false,guard:false,bamboo:false,radius:.004,slope:(yb-ya)/2,sag:r(.05,.11)}
      racks.push(rack)
      const g=w.root.child(...rack.pos,angle)
      w.detail(1,()=>{
        let prev
        for(let i=0;i<=12;i++){
          const u=-width/2+width*i/12,q=u*2/width
          const p=[u,rack.slope*q-rack.sag*Math.max(0,1-q*q),0]
          if(prev)g.bar(prev,p,.005,M.metal,0x3a3631,3)
          prev=p
        }
        for(const s of [-1,1])g.box(s*(width/2-.01),s*rack.slope,0,.03,.05,.05,M.metal,0x4a3c30)
      })
    }
  }
  // Bamboo poles out of upper windows join the racks once every line is
  // strung, so that none crowds a balcony rack or the end of a line.
  const ends=racks.filter(k=>k.depth===0).flatMap(k=>[-1,1].map(s=>
    [k.pos[0]+s*k.width/2*cos(k.angle),k.pos[2]-s*k.width/2*sin(k.angle)]))
  for(const {rack,draw} of net.windowPoles??[]){
    const [x,,z]=rack.pos
    if(racks.some(k=>Math.hypot(k.pos[0]-x,k.pos[2]-z)<2.4)||ends.some(([u,v])=>Math.hypot(u-x,v-z)<1.8))continue
    racks.push({...rack,index:racks.length+35})
    draw()
  }
}
