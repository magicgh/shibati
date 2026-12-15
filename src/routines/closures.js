import { M, PI, TAU, rng, tint, min, sin } from '../math.js'
import { isOpen } from '../circuits.js'

const iron=0x4b4137,brass=0xa57b46

// Open-fronted trades put up loose boards at night. Each trade lists the
// rectangles of its opening in its own frame: [left,right,bottom,top,z].
export function closure(f,trade,spans,style='boards'){
  const seed=Math.abs(Math.round(f.x*131+f.z*17))
  ;(f.w.timeProps??=[]).push({kind:'closure',trade,pos:f.at(0,0,0),angle:f.a,spans,seed,style})
}

export function closures(inside,list,c){
  for(const a of list){
    if(isOpen(a.trade,c.hour))continue
    const g=inside.root.child(...a.pos,a.angle)
    inside.seeded(a.seed,()=>a.spans.forEach(([l,r,b,t,z,ret=0,cap=0],i)=>a.style==='tarp'?
      tarp(g,l,r,b,t,z,a.seed+i*7919):boards(g,l,r,b,t,z,ret,a.seed+i*7919,i===0,cap)))
  }
}

// Woven plastic sheeting hung from a lath under the fascia. It still carries
// the creases of being folded in a stack, bellies a little towards the lane
// and is tied down through grommets to rings in the sill.
const dusty=(a,b,t)=>[16,8,0].reduce((c,k)=>c|Math.round((a>>k&255)*(1-t)+(b>>k&255)*t)<<k,0)
const sheeting=[[0x3e5b80,0x3e5b80,0xc4c1b2,0x9a4a3c,0xc4c1b2],[0x55705a,0x55705a,0x8c8f70],
  [0x9a4a3c,0xc4c1b2,0x3e5b80,0xc4c1b2]]
function tarp(g,left,right,bottom,top,z,seed){
  const r=rng(seed^0x51ed27)
  const span=right-left,h=top-bottom-.035
  const stripes=sheeting[seed%3],nx=Math.max(4,Math.round(span/.105)),ny=Math.max(4,Math.round(h/.16))
  const belly=r(.025,.045),crease=[r(.28,.36),r(.6,.7)],phase=r(0,TAU)
  const point=(i,j)=>{
    const u=i/nx,v=j/ny,x=left+span*u
    const fold=crease.reduce((s,c,k)=>s+(k%2?-.006:.006)*Math.exp(-(((v-c)/.035)**2)),0)
    const pleat=.008*sin(x*21+phase)*(1-v)
    return [x,bottom+.035+h*v,z-belly*sin(PI*min(1,v*1.15))*(.55+.45*sin(PI*u))-fold-pleat]
  }
  const dust=(x,v)=>.25+.1*sin(x*5.3+v*7)+.3*(1-v)**3
  for(let i=0;i<nx;i++){
    const x=left+span*(i+.5)/nx
    const band=stripes[(Math.floor((x+4)/.105)%stripes.length+stripes.length)%stripes.length]
    for(let j=0;j<ny;j++){
      const v=(j+.5)/ny,s=k=>(.84+.12*sin(k*1.7+phase))*(1-.12*Math.exp(-(((k/ny-crease[0])/.05)**2)))
      g.face(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),M.cloth,
        dusty(tint(band,.9+.08*sin(x*7+v*5)),0x7a7262,dust(x,v)),[s(j),s(j),s(j+1),s(j+1)])
    }
  }
  g.box((left+right)*.5,top-.018,z+.012,span,.036,.024,M.wood,0x5c4630,.9)
  // Flat iron straps carry the lath forward from the fascia.
  for(const x of [left+.12,right-.12])g.box(x,top+.002,z+.053,.025,.006,.058,M.metal,0x4b4137)
  g.w.detail(1,()=>{
    const n=Math.max(2,Math.round(span/.55))
    for(let k=0;k<=n;k++){
      const x=left+.04+(span-.08)*k/n
      g.panel(x,top-.018,z-.0005,.012,.012,M.metal,0x6b6152)
      const hem=point(Math.round((x-left)/span*nx),0)
      g.bar(hem,[x,bottom+.004,z+.01],.004,M.cloth,0xc3b07a,4)
      g.bar([x-.012,bottom+.006,z+.012],[x+.012,bottom+.006,z+.012],.005,M.metal,0x4c443a,5)
    }
  })
}

// Goods carried out in the morning and in again at closing, or the cloth
// thrown over what stays. draw(f,open,c) runs in the hourly layer.
export function wares(f,trade,draw){
  const seed=Math.abs(Math.round(f.x*173+f.z*29))
  ;(f.w.timeProps??=[]).push({kind:'wares',trade,pos:f.at(0,0,0),angle:f.a,draw,seed})
}

// A cloth thrown over what stays out overnight: a height field over the
// load, then one skirt round the whole edge, so the corners fold over on the
// diagonal instead of gaping. Pleats deepen towards an uneven hem.
// flare lists the outward reach of the near, right, far and left skirts.
export function drape(f,left,right,near,far,top,hem,col,seed,flare=[.02,.02,.02,.02],nx=10,nz=6){
  const r=rng(seed^0x2f6e2b1)
  const at=(i,j)=>{
    const x=left+(right-left)*i/nx,z=near+(far-near)*j/nz
    return [x,top(x,z),z]
  }
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const s=k=>.93+.06*sin(k*2.1+seed)
    f.face(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),M.cloth,col,[s(i+j),s(i+j+1),s(i+j+2),s(i+j+1)])
  }
  const sides=[[0,-1],[1,0],[0,1],[-1,0]],loop=[]
  for(let i=0;i<nx;i++)loop.push([i,0,0])
  for(let j=0;j<nz;j++)loop.push([nx,j,1])
  for(let i=nx;i>0;i--)loop.push([i,nz,2])
  for(let j=nz;j>0;j--)loop.push([0,j,3])
  const ring=loop.map(([i,j,side],k)=>{
    const p=at(i,j),corner=(i===0||i===nx)&&(j===0||j===nz)
    let [u,v]=sides[side]
    if(corner){
      const [a,b]=sides[(side+3)%4],l=Math.hypot(u+a,v+b)
      u=(u+a)/l;v=(v+b)/l
    }
    const reach=corner?Math.max(flare[side],flare[(side+3)%4]):flare[side]
    const fold=.62*sin(k*1.93+seed)+.38*r(-1,1)
    return {p,u,v,reach,fold,drop:hem(p[0],p[2])+r(-.018,.012)}
  })
  const point=(q,t)=>{
    const o=q.reach*t**.6+.011*(.5+.5*q.fold)*t
    return [q.p[0]+q.u*o,q.p[1]+(q.drop-q.p[1])*t,q.p[2]+q.v*o]
  }
  const shade=(q,t)=>(.96-.16*t)*(1+.09*q.fold)
  const rows=[0,.22,.55,1]
  for(let k=0;k<ring.length;k++){
    const a=ring[k],b=ring[(k+1)%ring.length]
    for(let m=1;m<rows.length;m++){
      const t=rows[m-1],u=rows[m]
      f.face(point(a,t),point(a,u),point(b,u),point(b,t),M.cloth,col,
        [shade(a,t),shade(a,u),shade(b,u),shade(b,t)])
    }
  }
}

// The layer borrows the district's printed atlas while it draws, so paper
// labels made with the building resolve to the same artwork.
export function setOut(layer,a,c,signs){
  layer.printed=signs
  layer.seeded(a.seed,()=>a.draw(layer.root.child(...a.pos,a.angle),isOpen(a.trade,c.hour),c))
  layer.printed=undefined
}

function padlock(q,x,y,z){
  q.box(x,y,z,.05,.064,.022,M.metal,brass,.92)
  q.bar([x-.015,y+.03,z],[x-.015,y+.064,z],.0045,M.metal,0x8d8a82,5)
  q.bar([x+.015,y+.03,z],[x+.015,y+.064,z],.0045,M.metal,0x8d8a82,5)
  q.bar([x-.015,y+.064,z],[x+.015,y+.064,z],.0045,M.metal,0x8d8a82,5)
  q.panel(x,y-.008,z-.0115,.007,.016,M.plain,0x2a221a)
}

// Numbered shop boards drop into grooves in the sill and the lintel, in a
// fixed order. Alternate boards stand a few millimetres back and lap their
// neighbours, so no joint opens onto the dark room behind.
export function boards(g,left,right,bottom,top,z,ret,seed,locked=true,cap=0){
  const r=rng(seed^52817)
  const span=right-left,h=top-bottom
  if(!(span>.05&&h>.05))return
  // A return board closes the gap back to a recessed jamb or counter.
  if(ret>0)for(const x of [left,right])g.box(x,bottom+h*.5,z+ret*.5,.026,h,ret,M.plank,0x553d29,[.55,.6,.9,.85])
  if(cap>0)g.box((left+right)*.5,top+.013,z+cap*.5,span+.026,.026,cap,M.plank,0x5a412c,[.7,.62,.9,.85])
  const n=Math.max(1,Math.round(span/.3)),w=span/n
  const q=g.child(0,0,z)
  const base=[0x6a4a2f,0x5c4330,0x735438,0x55412f][Math.floor(r(0,4))]
  for(let i=0;i<n;i++){
    const x=left+w*(i+.5),back=i%2?.006:0,c=tint(base,r(.82,1.13))
    const lap=n>1&&i%2?.012:-.002
    q.box(x,bottom+h*.5,back+.014,w+lap,h,.028,M.plank,c,[.6,.64,.95,.89])
    q.w.detail(1,()=>{
      for(const y of [bottom+min(.32,h*.2),top-min(.3,h*.18)]){
        q.box(x,y,back-.006,w-.05,.055,.012,M.wood,tint(c,.8),.9)
        for(const s of [-1,1])q.panel(x+s*(w*.5-.05),y,back-.0125,.009,.009,M.metal,0x8c7a5c)
      }
    })
    q.w.detail(2,()=>{
      // Chalked order numbers and grease where hands lift each board.
      q.panel(x+r(-.04,.04),bottom+h*.86,-.0007,.035,.05,M.plain,0xc9c2ad,.8)
      q.panel(x,bottom+h*.45,-.0007,w*.6,.1,M.plain,tint(c,.72),.7)
    })
  }
  if(!locked||span<.45)return
  // A flat bar through two staples holds the middle boards.
  const y=bottom+min(h*.48,1.05),bar=min(1.1,span*.72),x=(left+right)*.5
  q.box(x,y,-.012,bar,.045,.012,M.metal,iron,.9)
  for(const s of [-1,1])q.box(x+s*(bar*.5-.04),y,-.006,.03,.075,.012,M.metal,0x5b5045)
  padlock(q,x+bar*.5-.04,y-.06,-.026)
}

// The two ledged leaves of the home close at night. They stop against the
// rebates in the posts; an iron ring pull and a hasp show from the lane.
export function houseDoors(g,seed){
  const r=rng(seed^9157)
  for(const t of [-1,1]){
    const x=t*.315,c=tint(0x785034,r(.92,1.06))
    g.box(x,1.067,.125,.626,2.09,.052,M.plank,c,[.62,.66,.95,.9])
    for(const y of [.33,1.08,1.84])g.box(x,y,.095,.56,.07,.014,M.wood,tint(c,.82),.92)
    g.box(t*.006,1.067,.097,.022,2.07,.012,M.wood,0x4b301e)
    g.w.detail(1,()=>{
      const p=t*.085
      g.bar([p,1.02,.097],[p,1.02,.083],.007,M.metal,0x5b4a38,6)
      g.bar([p,1.02,.081],[p,.965,.077],.026,M.metal,0x6b5a44,8,.026,1)
    })
  }
  g.box(-.03,1.15,.086,.09,.03,.008,M.metal,0x56483a)
  padlock(g,.032,1.11,.075)
}
