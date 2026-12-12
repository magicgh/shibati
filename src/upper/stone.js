import { M, PI, min, rng, tint } from '../math.js'
import { wallWeather } from '../wallWeather.js'
import { wearCard } from '../wallMasks.js'

// The flight's risers end on the same datum as the old street. A masonry
// core closes the gaps below the bevels, even on the cantilevered return.
export function core(f,q){
  const {x1,x2,z1,z2,y,drop}=q
  const b=y-drop-.17,low=b-5.21
  f.face([x1,y-.171,z1],[x2,y-.171,z1],[x2,b,z2],[x1,b,z2],M.block,0x554839,.76)
  f.box((x1+x2)/2,(b+low)/2-.006,(z1+z2)/2,x2-x1,b-low,z2-z1,M.block,0x73685a,.64,4)
  for(const x of [x1,x2]){
    f.face([x,b-.1,z1],[x,b-.1,z2],[x,b,z2],[x,y-.171,z1],M.block,0x5c5344)
  }
}

// A patchwork of stone copings. The lower chipped edge reveals a darker
// mortar bed beneath. Gaps are in metres to avoid exposing the back face.
export function curb(g,w,h,depth=.31,material=M.block,col=0x716b5e,foundation=2.9){
  const thick=min(.085,.227*h),join=h-thick
  g.box(0,(join-foundation)/2,depth/2,w,join+foundation,depth,material,col,[.52,.54,.96,.86],4)
  g.box(0,h-.59*thick,depth/2,w,.74*thick,depth,M.concrete,0x585040,.76,4)
  const n=Math.ceil(w/1.08),rand=rng(Math.round(g.x*3456+g.z*8714))
  for(let i=0;i<n;i++){
    const a=(i+.5)*w/n-w/2,t=thick+rand(-.005,.005)
    g.box(a,join+.5*t,depth/2-.003,w/n-.005,t,depth+.046,M.stone,tint(0x978a71,rand(.88,1.096)),.98)
    g.w.detail(2,()=>{
      const x=a+rand(-.31,.3)*w/n
      g.box(x,h-.55*thick,-.0267,.054,.015,.002,M.concrete,0x716957,.92,5)
    })
  }
}

export function wall(g,w,h,d,material,col,seed){
  curb(g,w,h,d,material,col)
  if(w>.91&&h>1)wallWeather(g,w-.015,h-.103,seed,{base:col,material,levels:1})
}

function rail(f,t,top,n,c){
  const len=t.z2-t.z1
  const path=(i,d,y)=>[d,t.y+top+y-t.drop*i/n,t.z1+len*i/n]
  for(const rise of [.14,.858]){
    f.bar(path(0,0,rise),path(n,0,rise),rise>.5?.028:.014,M.metal,c,7,undefined,true)
  }
  for(let j=0;j<=n;j++){
    const rad=j%6===0||j===n?.024:.009
    const p=path(j,0,-.019)
    const post=()=>f.bar(p,path(j,0,.864),rad,M.metal,c,rad>.01?7:4)
    if(rad>.01){
      post()
      f.bar(p,path(j,0,.093),.039,M.concrete,0x7c6c53,8,.035,1)
      f.bar(path(j,0,.093),path(j,0,.122),.027,M.metal,0x665244,6)
    }else f.w.detail(1,post)
    if(j%5===2)f.w.detail(2,()=>f.bar(path(j-.6,0,.852),path(j+.28,0,.852),.026,M.metal,0x775237,6))
  }
}

// h is the above-paving height at the uphill end. On a tall return its
// top is level. Low copings and rails follow the flight, including the fall
// between individual courses. The old brickwork always stays horizontal.
export function flank(f,q,s,h,material,col,{flat=false,guard=false,wide=.29,rand=1}={}){
  const r=rng(rand),n=Math.ceil((q.z2-q.z1)/.718)
  const start=(s<0?q.x1:q.x2)+s*.027
  const g=f.child(start,0,0)
  const level=t=>q.y+h-(flat?0:t*q.drop)
  const base=q.y-q.drop-3.77
  const at=(t,x,off)=>[s*x,level(t)+off,q.z1+t*(q.z2-q.z1)]
  const band=(a,b,x,u,v,m,c,k)=>{
    const points=[at(a,x,u),at(b,x,u),at(b,x,v),at(a,x,v)]
    g.face(...points,m,c,k,points.flatMap(p=>[p[2]/1.86,p[1]/1.86]))
  }
  const lower=t=>[s*wide,base,q.z1+t*(q.z2-q.z1)]
  const m=material===M.brick?2.45:material===M.block?3.66:3.45
  for(let i=0;i<n;i++){
    const u=i/n,v=(i+1)/n
    for(const x of [0,wide]){
      const face=[[s*x,base,at(u,x,0)[2]],[s*x,base,at(v,x,0)[2]],at(v,x,-.061),at(u,x,-.061)]
      g.face(...face,material,col,[.45,.48,.99,.94],face.flatMap(p=>[p[2]/m,p[1]/m]))
    }
    band(u,v,0,-.081,-.012,M.concrete,0x615b53,.9)
    const a=u+.003/n,b=v-.003/n,x=-.028-r(0,.014)
    const k=r(.92,1.05),c=tint(0x968970,k)
    band(a,b,x,-.08,0,M.stone,c,[.67,.72,.98,.93])
    band(a,b,wide+.024,-.08,0,M.stone,c,.91)
    g.face(at(a,x,0),at(a,wide+.024,0),at(b,wide+.024,0),at(b,x,0),M.stone,c)
    g.face(at(u,0,-.016),at(u,wide,-.016),at(v,wide,-.016),at(v,0,-.016),M.block,0x4c473f,.84)
    for(const t of [a,b])g.face(at(t,x,-.08),at(t,wide+.024,-.08),at(t,wide+.024,0),at(t,x,0),M.stone,c,.81)
    let j=0
    const p=f.child(start,level((u+v)/2),(at(u,0,0)[2]+at(v,0,0)[2])*.5,s*PI/2)
    const card=(x,y,w,d,mat,tone)=>{
      wearCard(p,x,y,-.0024-.00038*j++,w,d,mat,tone,.92)
    }
    g.w.detail(1,()=>{
      const length=flat?h+q.drop*.46:h
      if(length>.57){
        card(r(-.2,.19),-.287,.37,.42,M.wallFlake,tint(col,.74))
        card(.02,-.357,.573,.413,M.wallLeak,tint(col,.801))
      }
      if(length>1.74){
        card(-.111,-1.098,.29,1.49,M.wallLeak,tint(col,.742))
        card(.041,-1.02,.591,.43,M.wallLime,tint(col,1.17))
      }
    })
  }
  for(const t of [0,1]){
    g.face([0,base,at(t,0,0)[2]],lower(t),at(t,wide,-.048),at(t,0,-.048),material,col,.84)
  }
  if(guard)rail(f.child(start+s*wide*.51,0,0),q,h,6*Math.ceil((q.z2-q.z1)/1.25),0x38463e)
}

// A short exposed face on either side of the flight. On the upper landing
// it reads as a low parapet. Looking back up, it is a high stone abutment.
export function shoulders(f,q,landing,above,h=.84){
  const z=above?q.z1-.001:q.z2+.001
  const y=above?q.y:q.y-q.drop
  for(const [a,b] of [[landing.x1,q.x1],[q.x2,landing.x2]]){
    const w=b-a
    if(w<.04)continue
    const g=f.child((a+b)/2,y,z,above?0:PI)
    const wallHeight=above?h:h+q.drop
    const d=above?.243:.321
    g.barrier(0,d/2,w+.013,d+.055)
    curb(g,w+.008,wallHeight,d,M.block,0x777264,3.6)
  }
}
