import { M, PI, sin, cos, rng, mix, clamp, tint, scales } from '../math.js'
import { wornStone } from '../erosion.js'
import { atFooting } from './footing.js'
import { carve } from '../stoneCarving.js'

const floorScale=scales[M.stone], rise=.163
const colours=[0x847e71,0x7c8078,0x766e5f,0x86857a,0x767368,0x918e80,0x89867a]
function stone(r){return colours[Math.floor(r(0,colours.length))]}
function plane(f,points,y,mat,col,shade){
  for(let j=1;j<points.length-1;j+=2){
    const face=[points[0],points[j],points[j+1],points[Math.min(j+2,points.length-1)]]
    f.face(...face.map(([x,z])=>[x,y,z]),mat,col,shade,face.flatMap(([x,z])=>[x/scales[mat],z/scales[mat]]))
  }
}

// Cut each flagstone against the same half-planes used by navigation.
// Concave wear, gutters and cracks have physical depth on the rain mesh.
function clip(points,[a,b,c]){
  const out=[]
  let u=points.at(-1),v=a*u[0]+b*u[1]+c
  for(const t of points){
    const h=a*t[0]+b*t[1]+c
    if((h<0)!==(v<0)){
      const s=v/(v-h)
      out.push([mix(u[0],t[0],s),mix(u[1],t[1],s)])
    }
    if(h<0)out.push(t)
    u=t;v=h
  }
  return out
}
// Dirt in the joints is patchy and broken: dust and dark soil, with a
// little blackish olive moss where the joint stays damp. It thickens at
// the corners and in the quiet margins of a lane and is worn away on the
// walking line. Colours stay as dull as the moss on the walls. A corner
// here and there has broken off and filled with earth, and a few blades
// of grass come up at the crossings.
// Joint fill renders at about half its tint on this stone: soil, grit
// and a dusty grey-brown, then dull olive to blackish-green moss.
const dirt=[0x4a4033,0x3f382d,0x55493a,0x6e6656]
const moss=[0x585e3e,0x4c5436,0x42482e,0x343a28]
function joints(f,points,top,k,quiet){
  const n=points.length
  let cx=0,cz=0
  for(const p of top){cx+=p[0];cz+=p[2]}
  cx/=n;cz/=n
  f.w.detail(1,()=>{
    for(let i=0;i<n;i++){
      const a=top[i],b=top[(i+1)%n],len=Math.hypot(b[0]-a[0],b[2]-a[2])
      if(len<.12)continue
      // The inward normal of this edge.
      let nx=-(b[2]-a[2])/len,nz=(b[0]-a[0])/len
      if(nx*(cx-a[0])+nz*(cz-a[2])<0){nx=-nx;nz=-nz}
      const calm=quiet((a[0]+b[0])/2,(a[2]+b[2])/2)
      const green=k()<calm*.7,palette=green?moss:dirt
      const p1=k(0,6.3),p2=k(0,6.3),f1=k(7,13),f2=k(17,29),bias=k(-.25,.15)
      const segs=Math.max(2,Math.round(len/.15))
      let prev
      for(let j=0;j<=segs;j++){
        const t=j/segs,d=t*len
        const e=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+.0012,a[2]+(b[2]-a[2])*t]
        const corner=Math.max(0,1-Math.min(d,len-d)/.16)
        const wave=.6*sin(f1*d+p1)+.4*sin(f2*d+p2)
        const w=Math.max(0,wave+bias+corner*.55+calm*.5-.5)*.034
        const v=[e[0]+nx*w,e[1]+.0004,e[2]+nz*w]
        if(prev&&(w>.003||prev.w>.003)){
          const c=tint(palette[Math.floor(k(0,palette.length))],k(.85,1.08))
          f.face(prev.e,e,v,prev.v,M.stone,c,[.74,.74,.86,.86])
        }
        prev={e,v,w}
      }
    }
    if(n===4&&k()<.14){
      // A broken corner, filled flush with packed earth and grit.
      const i=Math.floor(k(0,4)),p=top[i],a=top[(i+1)%4],b=top[(i+3)%4]
      const s=k(.09,.2),t=k(.08,.18)
      const da=Math.hypot(a[0]-p[0],a[2]-p[2]),db=Math.hypot(b[0]-p[0],b[2]-p[2])
      const u=[p[0]+(a[0]-p[0])*s/da,p[1]+.002,p[2]+(a[2]-p[2])*s/da]
      const v=[p[0]+(b[0]-p[0])*t/db,p[1]+.002,p[2]+(b[2]-p[2])*t/db]
      const m=[(u[0]+v[0])/2+(p[0]-(u[0]+v[0])/2)*.25,p[1]+.002,(u[2]+v[2])/2+(p[2]-(u[2]+v[2])/2)*.25]
      f.face([p[0],p[1]+.002,p[2]],u,m,v,M.stone,tint(0x3a3328,k(.85,1.1)),.8)
    }
  })
  if(k()<.07*(.5+quiet(cx,cz)))f.w.detail(2,()=>{
    const p=top[Math.floor(k(0,n))],c=k()<.5?0x4f5f33:0x5a6439
    for(let j=0;j<5;j++){
      const a=j*1.26+k(-.3,.3),l=k(.04,.09)
      f.face([p[0],p[1],p[2]],[p[0]+.008*Math.cos(a+1.6),p[1],p[2]+.008*Math.sin(a+1.6)],
        [p[0]+l*.4*Math.cos(a),p[1]+l,p[2]+l*.4*Math.sin(a)],[p[0]+l*.4*Math.cos(a),p[1]+l,p[2]+l*.4*Math.sin(a)],M.leaf,c,.85)
    }
  })
}
function flag(f,points,y,r,shade,quiet=()=>.45){
  const c=stone(r),h=y+r(-.004,.0016)
  let x=0,z=0
  for(const p of points){x+=p[0];z+=p[1]}
  x/=points.length;z/=points.length
  // Station landings are cut against a convex boundary. Only rectangular
  // pieces have room for a complete eroded joint and a deep silt pocket.
  // An independent stream preserves all later wall and step coordinates.
  function wear(u,v){
    if(points.length!==4)return false
    const [[l,a],[m,b],[s,d],[t,e]]=points
    if(l!==t||a!==b||s!==m||d!==e||s-l<.47||d-a<.29)return false
    const [px,,pz]=f.at(x,h,z)
    const q=rng(Math.floor(px*731321)^Math.floor(pz*9353737))
    const surface=q()
    // Phones keep the older, sparser pits: each carved pocket is dense.
    if(surface>(f.w.compact?.286:.43))return false
    const uv=[u,v,(s-l)/floorScale,(d-a)/floorScale]
    if(surface<(f.w.compact?.123:.185)){
      wornStone(f,l,s,a,d,h,h+q(-.002,.002),h+q(-.002,.002),
        .076,false,c,shade,shade,q(.007,.016),q(.005,.011),uv,l-.61,s+.61,d+.004)
    }else{
      const patch=points.map(([x,z])=>[x,h+q(-.002,.002),z])
      carve(f,patch,c,[shade*.96,shade*.94,shade,shade*.97],uv,q,q()<.57,false,q()<.12)
    }
    return true
  }
  if(points.length===4&&r()<.31){
    if(!wear(x/floorScale,z/floorScale))plane(f,points,h,M.stone,c,shade)
    return
  }
  const low=h-r(.004,.018),u=r(0,1),v=r(0,1)
  const map=([a,,b])=>[a/floorScale+u,b/floorScale+v]
  const bowl=[x,low,z]
  let previous
  // Settled flags tip a little on their bedding, so neighbours meet at
  // small lips. Drawn from a stream of their own, like the worn pockets.
  const [px,,pz]=f.at(x,h,z)
  const k=rng(Math.imul(Math.floor(px*577)+3,0x45d9f3b)^Math.imul(Math.floor(pz*499)+11,0x119de1f3))
  // Station floors keep their level: drain covers are bedded on them.
  const station=Object.values(f.w.east?.stations??{}).some(q=>Math.hypot(q.x-px,q.z-pz)<4.6)
  const tx=k()<.45&&!station?k(-.024,.024):0,tz=k()<.45&&!station?k(-.02,.02):0
  const top=points.map(([a,b])=>[a,h+r(-.002,.002)+tx*(a-x)+tz*(b-z),b])
  joints(f,points,top,k,quiet)
  if(wear(u,v))return
  previous=top.at(-1)
  for(const a of top){
    if(Math.abs((a[0]-x)*(previous[2]-z)-(a[2]-z)*(previous[0]-x))>1e-7){
      const face=[previous,a,bowl,bowl]
      f.face(...face,M.stone,c,[shade*.96,shade*.96,shade*1.04,shade*1.04],face.flatMap(map))
    }
    previous=a
  }
}
function landing(f,q,r){
  const {outline,y}=q
  const patch=f.w.paving(outline,y,0,null,q.name)
  plane(f,outline,y-.067,M.block,0x4d493d,.81)
  const rows=Math.ceil((patch.z2-patch.z1)/r(.52,.79))
  const depth=(patch.z2-patch.z1)/rows
  for(let j=0;j<rows;j++){
    const z=patch.z1+j*depth
    for(let x=patch.x1-r(0,.72);x<patch.x2;){
      const width=r(.78,1.62)
      let p=[[x+.004,z+.004],[x+width-.004,z+.004],[x+width-.004,z+depth-.004],[x+.004,z+depth-.004]]
      for(const cut of patch.planes){
        p=clip(p,cut)
        if(p.length<3)break
      }
      if(p.length>=3)flag(f,p,y,r,r(.87,1.04))
      x+=width
    }
  }
}
function oldFlight(f,l,h,v,y,d,r,full){
  const gap=r(.002,.005)
  const size=h-l-2*gap
  const edge=x=>.65+.35*clamp((1-Math.abs(x))*1.7)
  const colour=stone(r)
  const u0=r(0,1),v0=r(0,1)
  if(full){
    wornStone(f,l+gap,h-gap,v+gap,v+d-gap,y,y+r(-.004,.004),y+r(-.004,.004),
      rise+.014,true,colour,edge(l),edge(h),r(.015,.025),r(.005,.012),[u0,v0,size/floorScale,(d-gap)/floorScale],l,h,v+d)
    return
  }
  // A narrow rolled edge over a darker vertical riser. The polished line
  // meanders a few millimetres and recedes where a corner has broken off.
  const n=Math.max(3,Math.round(size/.42))
  let last
  for(let k=0;k<=n;k++){
    const x=l+gap+size*(k+(k===0||k===n?0:r(-.31,.31)))/n
    const traffic=clamp(1-Math.abs(x)*.77)
    const loss=.005+r(.002,.014)+traffic*.02+(r()<.14?r(.012,.05):0)
    const level=y-traffic*.012+r(-.004,.004)
    const t=v+d-loss*.32
    const ring=[[x,y+r(-.004,.002),v+gap],[x,level-.012*traffic,v+.54*d],[x,level,t-loss],[x,level-loss*.51,t],[x,y-rise-.021,t-.007]]
    if(last){
      for(let j=0;j<4;j++){
        const points=j===3?[last[4],ring[4],ring[3],last[3]]:[last[j],ring[j],ring[j+1],last[j+1]]
        const a=j===3?.52:j===2?.89:1
        f.face(...points,M.stone,colour,[a*.97,a*.97,a*1.04,a*1.04],
          points.flatMap(([u,b,z])=>[u/floorScale+u0,(j===3?b:z)/floorScale+v0]))
      }
    }
    last=ring
  }
}

function road(w,link,r){
  const {x,y,z,angle,half,sections,name}=link
  const f=w.root.child(x,y,z,angle)
  for(const {lo,hi,top,steps} of sections){
    const length=hi-lo,dy=steps*rise
    const mid=(lo+hi)/2
    const grade=steps?[sin(angle)/length,cos(angle)/length,-(x*sin(angle)+z*cos(angle)+lo)/length]:null
    w.paving(f.footprint(0,mid,half*2,length),y+top,dy,grade,name,steps)
    const n=steps||Math.max(1,Math.round(length/r(.54,.76)))
    const d=length/n
    for(let i=0;i<n;i++){
      const h=top-(steps?i*rise:0),v=lo+i*d
      const wd=half-r(.079,.12)
      f.floor(0,h-.067,v+d*.5,half*2+.006,d+.0005,M.block,0x575045,.78)
      let u=-wd
      const m=Math.max(1,Math.round(2*wd/r(steps?1.39:.94,steps?2.1:1.42)))
      for(let j=0;j<m;j++){
        const e=j===m-1?wd:wd*((j+1+r(-.21,.21))*2/m-1)
        if(steps){
          const focus=link.from==='nw'||link.to==='yard35'||(link.id+i*3)%13===0
          oldFlight(f,u,e,v,h,d,r,focus)
        }else flag(f,[[u+.004,v+.004],[e-.004,v+.004],[e-.004,v+d-.004],[u+.004,v+d-.004]],h,r,r(.87,1.06),
          x=>clamp((Math.abs(x)/wd-.4)/.5))
        u=e
      }
      if(steps){
        // An independent inner riser closes even a deep chip, including
        // the cross joint and both corners of each gutter.
        f.panel(0,h-rise*.5-.034,v+d-.019,2*half,rise+.043,M.block,0x494534,.62)
      }
      for(const sign of [-1,1]){
        const g=f.child(sign*(half+wd)/2,h,v+d/2)
        g.floor(0,-.021,0,half-wd-.005,d-.005,M.stone,0x535445,.8)
        if(r()<.11)g.child(0,-.016,0,r(-1,1)).floor(0,0,0,.071,.091,M.leaf,0x99733c,.81,[0,0,1,1])
      }
    }
  }
}

// Every exposed boundary has a bond course, a deep retaining face and a
// cap. A wall is built from its coping down to the common shoulder of the
// hill. Ground height differences between adjacent plots are never open.
function returnWall(f,width,fall,r,h=.166){
  const left=fall/2,right=-fall/2
  const colour=r()<.54?0x817a69:0x6b6c60
  const uv=[f.x/3.42,f.z/3.42,width/3.42,2.16]
  const face=(lo,hi,z,m,c,ao)=>{
    f.face([-width/2,left+lo,z],[width/2,right+lo,z],[width/2,right+hi,z],[-width/2,left+hi,z],m,c,ao,uv)
  }
  face(-8,.012,.002,M.block,0x635c50,.72)
  const count=Math.max(1,Math.round(width/r(.97,1.65)))
  for(let i=0;i<count;i++){
    const l=width*(i/count-.5),u=l+width/count
    const t=r(-.009,.009)
    const a=-l*fall/width+h+t,b=-u*fall/width+h+t
    const q=[l,a,-.041],s=[u,b,-.041]
    const z=r(.19,.26),P=[l,a-.015,z],Q=[u,b-.015,z]
    const tinting=tint(colour,r(.93,1.06))
    f.face([l,a-h-.25,-.041],[u,b-h-.25,-.041],s,q,M.concrete,tinting,[.45,.45,.88,.86])
    f.face(q,s,Q,P,M.stone,tinting,.9)
    f.face([l,a-h-.25,z],[u,b-h-.25,z],Q,P,M.block,colour,.74)
    if(i===0)f.face(q,P,[l,a-h-.25,z],[l,a-h-.25,-.041],M.block,colour,.68)
    if(i===count-1)f.face(s,Q,[u,b-h-.25,z],[u,b-h-.25,-.041],M.block,colour,.68)
  }
}
// A house closes the head of the 善果巷 landing at the middle mouth, and
// its door runs past the landing's west edge. That mouth's north wall
// stands back this far, behind a short paved forecourt, so the whole
// doorway is clear of the wall and can be reached from the landing.
const recessed={middle:[0,.44]}
function forecourt(w,q,a,b,back){
  const x1=q.x-.031-back+.041,x2=q.x+.03
  const outline=[[x1,a],[x2,a],[x2,b],[x1,b]]
  w.paving(outline,q.y,0,null,q.name)
  plane(w.root,outline,q.y-.067,M.block,0x4d493d,.81)
  const r=rng(0x5a17),n=Math.max(1,Math.round((b-a)/.62))
  for(let i=0;i<n;i++){
    const u=a+(b-a)*i/n,v=a+(b-a)*(i+1)/n
    flag(w.root,[[x1+.004,u+.004],[x2-.004,u+.004],[x2-.004,v-.004],[x1+.004,v-.004]],q.y,r,r(.87,1.02))
  }
}
function bounds(w,net,r){
  const edges=[]
  function edge(f,width,fall,ref,side,options={}){
    if(width<.001)return
    if(atFooting(net,f,ref,side))options.plinth=true
    if(!options.flush&&!options.plinth)returnWall(f,width,fall,r,options.kerb)
    edges.push({x:f.x,y:f.y,z:f.z,angle:f.a,width,fall,ref,side,...options})
  }
  for(const q of Object.values(net.stations)){
    if(!q.r){
      const {gate:[z1,z2]}=q,back=recessed[q.id]??[0,0]
      const hw=net.links.find(l=>l.a===q.id).half
      for(const [k,[a,b]] of [[z1,q.z-hw],[q.z+hw,z2]].entries()){
        const f=w.root.child(q.x-.031-back[k],q.y,(a+b)/2,-PI/2)
        edge(f,b-a,0,q.id,0,{mouth:true})
        // The lane's own frontage wall takes the corner next to the link.
        if(back[k])forecourt(w,q,k?a+.55:a,k?b:b-.55,back[k])
      }
      continue
    }
    for(const [a,b] of q.returns){
      const dx=b[0]-a[0],dz=b[1]-a[1]
      edge(w.root.child((a[0]+b[0])/2,q.y,(a[1]+b[1])/2,Math.atan2(dz,-dx)),
        Math.hypot(dx,dz),0,q.id,0,{corner:true})
    }
  }
  for(const l of net.links){
    const f=w.root.child(l.x,l.y,l.z,l.angle)
    for(const side of [-1,1])for(const s of l.sections){
      const d=s.hi-s.lo,drop=s.steps*rise
      const g=f.child(side*l.half,s.top-drop/2,(s.lo+s.hi)/2,side*PI/2)
      const flush=l.from==='nw'&&l.to==='sw'&&side===-1
      edge(g,d,-side*drop,l.id,side,{flush,steps:s.steps,lo:s.lo})
    }
  }
  net.edges=edges
}
export function pave(w,net){
  const r=rng(82006)
  for(const q of Object.values(net.stations))if(q.r)landing(w.root,q,r)
  for(const l of net.links)road(w,l,r)
  bounds(w,net,r)
}
