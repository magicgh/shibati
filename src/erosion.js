import { carve, scars } from './stoneCarving.js'
import { pocketSite, cutPocket } from './stoneHollows.js'
import { joints } from './stoneJoint.js'
import { dripBasin, dripLocation, stoneNormals, wearField } from './stoneAbrasion.js'
import { M, scales, cross, dot, sub, blend, smooth, clamp, min, max, abs, floor, sin, exp, mix, rng, tint } from './math.js'

const nosing=['rear','scoop','level','roll','corner','lip','shoulder']
const slab=['rear','scoop','level','lip']

// Years of walking abrade the centre of a flight more than its margins.
// Fractures, traffic and rain wear have separate scales and separate seeds.
export function wornStone(f,l,r,u,v,y,y1,y2,h,step,c,a,b,edge,bevel,uv,left,right,edgeZ=v) {
  const seed=floor((l+35)*91711) ^ floor((u+68)*8745671)
  if(f.w.compact){
    // Continuous, chipped stone lips with fewer internal diagonals. Keep
    // both ends of each strip identical to the adjacent strip's edge.
    const r0=rng(seed),count=step?max(3,Math.ceil((r-l)/.37)):2
    let prev
    for(let i=0;i<=count;i++){
      const t=i/count,x=mix(l,r,t),top=mix(y1,y2,t)
      const dip=i>0&&i<count?r0(.002,.013):0
      const z=v-r0(.001,.012)-dip
      const next=[[x,top,u],[x,top-dip,z-edge],[x,top-dip-bevel,z],[x,y-h,z]]
      if(prev){
        const left=mix(a,b,(i-1)/count),right=mix(a,b,t)
        const front=uv[0]+uv[2]*t
        f.face(prev[0],next[0],next[1],prev[1],M.stone,c,[left*.87,right*.87,right,left],[front-uv[2]/count,uv[1],uv[2]/count,uv[3]])
        f.face(prev[1],next[1],next[2],prev[2],M.stone,tint(c,1.12),[left,right,right*.85,left*.85])
        f.face(prev[2],next[2],next[3],prev[3],M.stone,c,[left*.89,right*.89,right*.56,left*.56])
      }
      if(i===0||i===count)f.face(next[0],next[1],next[3],[x,y-h,u],M.stone,c,.76)
      prev=next
    }
    return
  }
  const rand=rng(seed),water=rng(seed^0x8725d)
  const grain=rng(seed^0x7436ab),crumble=grain(.003,.017)
  const span=r-l,depth=v-u,scale=scales[M.stone],worldSpace=f===f.w.root
  const n=step?max(5,Math.ceil(span/.194)):max(2,Math.ceil(span/.42))
  const damage=rand(.61,1.43),chip=rand(0,n)
  const breakage=rand()<.39
  const phase=rand(0,6.28)
  const {lane,edges}=wearField(left,right,edgeZ)
  const X=i=>l+span*i/n
  const ring=[],cut=scars(l,r,depth,rand,step)
  const stations=[l,...cut.stations,r],origin=l
  for(let i=1;i<n;i++)stations.push(X(i)+span*rand(-.256,.251)/n)
  stations.sort((a,b)=>a-b)
  const samples=stations.filter((v,i)=>i===0||v===r||v-l>.012&&r-v>.012&&v-stations[i-1]>.012)
  const last=samples.length-1
  for(let i=0;i<=last;i++){
    const x=samples[i],traffic=lane(x)
    const recess=cut.depth(x)*(1-traffic*.22),scar=clamp(recess*9.87)
    const t=(x-l)/span
    const broken=breakage?max(0,1-abs(t*n-chip)*1.31):0
    const corner=i===0||i===last?rand(.004,.029):0
    const dip=traffic*(.56+.44*damage)
    const strike=step?dip*.021:dip*.004
    const top=mix(y1,y2,t)+rand(-.003,.004)*(1-traffic*.56)
    const scallop=sin(x*4.26+phase)*.004
    const back=top-(step?.002:0)+rand(-.004,.003)-traffic*.001
    const high=max(y-.038,top-strike+scallop*.67-scar*rand(.004,.018))
    const rolled=step?clamp(edge+.043*dip+.032*broken+corner+scallop,.017,.105)
      :clamp(edge+.012*broken+.41*corner,.005,.045)
    const loss=step?(.009+.011*damage+.02*broken+.009*traffic):(.004+.008*broken)
    const radius=min(depth*.329,rolled+recess*.59)
    const lip=max(u+radius+.047,v-(step?.018*dip+broken*.022+rand(.005,.011):rand(.001,.005))-recess*.57)
    const front=clamp(high-loss-recess*.36,y-(step?.059:.057),y+.003)
    const side=i===0?1:i===last?-1:0
    // A corner adjacent to a very narrow spall must not fold back through
    // the next station. This also keeps the open joints under a shoe narrow.
    const inlet=min(rand(0,.005)+corner*.26,side?abs(x-samples[i+side])*.38:.025)
    const px=x+side*inlet
    const color=mix(a,b,t)*rand(.967,1.029)
    const wear=step?0:crumble*(.54+.32*sin(phase+px*11.5)+grain(-.15,.23))
    const rear=[px,back,u+inlet+wear],level=[px,high,lip-radius]
    const arch=step?.617+.045*sin(3.29*x+u):.558
    const scoop=blend(rear,level,arch)
    const room=smooth(.075,.182,level[2]-rear[2])
    // The foot dishes a little basin behind the polished front edge.
    // Keep the same vertices for the physical runoff map and for rendering.
    if(step)scoop[1]-=(.0152+bevel*.385)*dip*room*(1-.61*scar)
    const wash=max(...edges.map(e=>e.wet*exp(-(((e.x-x)/.118)**2))))
    ring.push({
      t,shade:color,scar,traffic,wash,
      polished:1+.152*traffic-.043*broken-scar*.15-.097*wash,
      joint:side!==0?.83:1,
      rear,scoop,level,
      roll:[px,mix(high,front,.164+scar*rand(-.06,.15)),lip-radius*(.394+scar*rand(-.067,.151))],
      corner:[px,mix(high,front,.548+scar*rand(-.085,.09)),lip-radius*(.112+scar*rand(-.051,.088))],
      lip:[px,front,lip],
      // Keep the lower shoulder continuous through even the finest chip.
      shoulder:[px,min(front-.004,y-.061+scallop+rand(-.001,.001)-scar*.0014),edgeZ+rand(0,.0007)],
      base:[px,y-h,v-.005+rand(-.005,.004)-recess*rand(.038,.32)]
    })
  }
  const drips=dripLocation(ring,edges,water,step)
  // A landing collects shallower, wider wear than a stair. Sink only
  // inside the slab so adjacent stone joints stay at their original height.
  if(!step)for(const q of ring){
    const hollow=smooth(0,.39,min(q.t,1-q.t))*smooth(.22,.77,q.traffic)
    q.dish=hollow*(.0012+q.traffic*.0043)*(.9+.1*sin(phase+q.t*4.7))
    q.scoop[1]-=q.dish
  }
  stoneNormals(ring,step?nosing:slab)
  joints(f,ring,step,seed,l,r,u,v,y,c)
  const pocket=pocketSite(ring,step,seed)
  if(pocket)cutPocket(f,ring,pocket,step,y,c,uv,origin,u)
  for(let i=0;i<last;i++){
    const l=ring[i],r=ring[i+1]
    const a=l.shade*l.joint,b=r.shade*r.joint
    const cut=max(l.scar,r.scar),legacy=rand(.977,1.021)-cut*rand(-.071,.148)
    const u0=uv[0]+uv[2]*l.t,w=uv[2]*(r.t-l.t)
    const t=(l.level[2]+r.level[2])*.5
    const sa=a*l.polished,sb=b*r.polished
    const A=a*(step?.749:.86),B=b*(step?.752:.87)
    const ca=step?a*(.921+.175*l.traffic-.118*l.wash):mix(A,sa,.558)
    const cb=step?b*(.921+.175*r.traffic-.118*r.wash):mix(B,sb,.558)
    const draw=(start,end,tone,corners,drip)=>{
      const points=[l[start],r[start],r[end],l[end]]
      const normals=[l.normal[start],r.normal[start],r.normal[end],l.normal[end]]
      const col=tint(c,tone*legacy)
      // On a broken lip choose the internal diagonal of a steep spall.
      if(end==='shoulder'){
        const [p,q,s,t]=points,v=sub(s,p)
        if(dot(cross(v,sub(q,p)),cross(sub(t,p),v))<0){
          points.push(points.shift())
          normals.push(normals.shift())
          corners.push(corners.shift())
        }
      }
      const tex=[]
      for(const p of points)tex.push(uv[0]+(p[0]-origin)/scale,uv[1]+(p[2]-u)/scale)
      if(drip)dripBasin(f,points,corners,tex,normals,col,drip.s,water,drip.worn)
      else if(worldSpace)f.w.emit(...points,M.stone,col,corners,tex,normals)
      else f.w.emit(...points.map(p=>f.at(...p)),M.stone,col,corners,tex,normals.map(n=>f.dir(n)))
    }
    const drip=drips.find(d=>d.i===i)
    const press=(l.traffic+r.traffic)*.5
    const excavated=pocket&&i>=pocket.a&&i<pocket.b
    const split=step||l.dish>0||r.dish>0||drip||pocket&&(i===pocket.a-1||i===pocket.b)
    const end=split?'scoop':'level'
    const topShade=[A,B,split?cb:sb,split?ca:sa]
    const front=(l[end][2]+r[end][2])*.5
    if(excavated){/* The complete top face was cut across several stations. */}
    else if(drip)draw('rear',end,1,topShade,drip)
    else if(w*scale>.078&&front-u>.116&&rand()<(step?.171-.089*press:.167-.037*press)){
      const fault=rand()<.311
      if(!fault&&press>.51&&step&&rand()<.5)draw('rear',end,1,topShade,{s:rand(.32,.68),worn:true})
      else carve(f,[l.rear,r.rear,r[end],l[end]],tint(c,legacy),topShade,
        [u0,uv[1],w,(front-u)/scale],rand,fault,false,rand()<.142)
    }else draw('rear',end,1,topShade)
    if(split&&!excavated)draw('scoop','level',1.013,[ca,cb,sb,sa])
    if(step){
      draw('level','roll',1.056,[sa,sb,sb,sa])
      draw('roll','corner',1.079,[sa,sb,b,a])
      draw('corner','lip',.965,[a,b,.83*b,.82*a])
    }else{
      draw('level','lip',1.02,[sa,sb,.79*b,.78*a])
    }
    if(step)draw('lip','shoulder',.884-cut*.138,[a*.83,b*.86,b*.76,a*.84])
    const start=step?'shoulder':'lip'
    const streak=rand(.842,1.005)
    const faceShade=[a*(.415-.081*l.wash),b*(.426-.074*r.wash),b*(streak-.195*r.wash),a*(streak-.185*l.wash)]
    const tex=[u0,uv[1]+(t-u)/scale,w,h/scale]
    const col=tint(c,.855*legacy)
    if(step&&w*scale>.081&&rand()<.163){
      carve(f,[l.base,r.base,r[start],l[start]],col,faceShade,tex,rand,rand()<.294,true,rand()<.088)
    }else f.face(l.base,r.base,r[start],l[start],M.stone,col,faceShade,tex)
  }
}

// Objects in the gaps have their own generator so changes never move a building.
export function gutter(f,x,y,z,sign,depth,seed) {
  const r=rng(seed),el=f.child(x,y,z)
  const c=r()<.5?0x48513c:0x575344
  const d=depth*.5
  el.box(0,-.089,0,.139,.096,depth-.009,M.block,c,.57,4)
  el.floor(.001,-.037,0,.116,depth-.009,M.stone,0x4c4b3b,.61)
  if(r()<.22){
    const n=floor(r(2,6))
    for(let i=0;i<n;i++){
      const a=el.child(r(-.044,.046),-.026,r(-.7*d,.74*d),r(-1.7,1.7))
      a.box(0,0,0,r(.021,.064),r(.012,.034),r(.016,.058),M.concrete,r()<.7?0x73644b:0x57584b,.79)
    }
  }
  if(r()<.137)for(let i=0;i<6;i++){
    const h=r(.038,.15)
    const stem=el.child(.058*sign,-.04,r(-d*.63,d*.63),r(-1.1,1.1))
    const dx=-sign*r(.026,.118)
    stem.face([-.011,0,0],[.012,0,.008],[dx+.017,h,.051],[dx-.011,h*.83,.043],
      M.leaf,r()<.6?0x55613a:0x617a3c,[.42,.46,1,1],[0,0,1,1])
  }
  if(r()<.153){
    const a=el.child(r(-.032,.032),-.017,r(-.073,.073),r(0,6.28))
    a.floor(0,0,0,.107,.157,M.leaf,0x9f642d,.81,[0,0,1,1])
  }
}
