import {marketLitter,supportsLitter} from './litterSites.js'
import {eastFlats,eastVerge,turned} from './eastSites.js'
import {M,PI,min,max,abs,floor,rng,stride,clamp} from '../math.js'
import {blocked,inside} from '../terrain.js'

// A walker's smoothed height is not a support plane. Retain references to
// the actual top triangles of the worn stone, including the drain beds.
const cache=new WeakMap()
const cell=(x,z)=>floor(x)*65536+floor(z)
const D=stride
// Clip only candidates whose coarse bounding volumes intersect. A descending
// service pipe otherwise shadows the entire wall, from vent to drain.
function cuts(s,x1,x2,y1,y2,z1,z2){
  const {i,v}=s
  let src=[]
  for(let j=i;j<i+4*D;j+=D)src.push([v[j],v[j+1],v[j+2]])
  for(const [axis,limit,sign] of [[2,z1,1],[2,z2,-1],[1,y1,1],[1,y2,-1],[0,x1,1],[0,x2,-1]]){
    let a=src.at(-1),da=(a[axis]-limit)*sign
    const dest=[]
    for(const b of src){
      const db=(b[axis]-limit)*sign
      if((da>0)!==(db>0)){
        const t=da/(da-db)
        dest.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t])
      }
      if(db>0)dest.push(b)
      a=b;da=db
    }
    if(!dest.length)return false
    src=dest
  }
  return true
}
function sample(v,i,x,z){
  const dx=x-v[i],dz=z-v[i+2]
  for(let j=i+D;j<=i+2*D;j+=D){
    const a=v[j]-v[i],b=v[j+2]-v[i+2],u=v[j+D]-v[i],t=v[j+D+2]-v[i+2]
    const det=a*t-b*u
    if(abs(det)<1.e-9)continue
    const s=(dx*t-dz*u)/det,r=(dz*a-dx*b)/det
    if(s>=-.00001&&r>=-.00001&&s+r<=1.00001)
      return v[i+1]+s*(v[j+1]-v[i+1])+r*(v[j+D+1]-v[i+1])
  }
  return -Infinity
}

function scan(world,lanes){
  const cells=new Map(),walls=[]
  for(const {flats,stairs} of lanes)for(const a of [...flats,...stairs]){
    for(let x=floor(a.x1-.24);x<=a.x2+.24;x++)for(let z=floor(a.z1);z<=a.z2;z++){
      const id=cell(x,z),q=cells.get(id)??{stone:[],objects:[],lo:Infinity,hi:-Infinity}
      q.lo=min(q.lo,a.y-(a.drop??0)-.11)
      q.hi=max(q.hi,a.y+1.92)
      cells.set(id,q)
    }
  }
  const groups=world.groups??[]
  for(let g=0;g<(world.staticCount??groups.length);g++){
    const {buffer:v,lod}=groups[g]
    if(lod<0)continue
    for(let i=0;i<v.length;i+=4*D){
      const mat=v[i+8],stone=mat===M.stone&&lod===0&&v[i+4]>.17
      if(mat===M.light||mat===M.sign||mat===M.sticker)continue
      const x1=min(v[i],v[i+D],v[i+2*D],v[i+3*D])
      const x2=max(v[i],v[i+D],v[i+2*D],v[i+3*D])
      const z1=min(v[i+2],v[i+D+2],v[i+2*D+2],v[i+3*D+2])
      const z2=max(v[i+2],v[i+D+2],v[i+2*D+2],v[i+3*D+2])
      const y1=min(v[i+1],v[i+D+1],v[i+2*D+1],v[i+3*D+1])
      const y2=max(v[i+1],v[i+D+1],v[i+2*D+1],v[i+3*D+1])
      // An inclined strip in front of the retaining wall is the curb.
      // Only a rectangular face with level courses can support vines.
      if(mat===M.block&&x2-x1<.002&&z2-z1>1.4&&y2-y1>.7&&
          abs(v[i+1]-v[i+D+1])<.001&&abs(v[i+2*D+1]-v[i+3*D+1])<.001){
        const du=(v[i+D+6]-v[i+6])/(v[i+D+2]-v[i+2])
        const dv=(v[i+3*D+7]-v[i+7])/(v[i+3*D+1]-v[i+1])
        const color=65536*Math.round(v[i+9]*255)+256*Math.round(v[i+10]*255)+Math.round(v[i+11]*255)
        walls.push({x:x1,z1,z2,top:y2,bottom:y1,du,dv,u:v[i+6]-v[i+2]*du,v:v[i+7]-v[i+1]*dv,
          wallColor:color,wallShade:v[i+12]})
      }
      if(x2-x1>8||z2-z1>10)continue
      let ref
      for(let x=floor(x1);x<=x2;x++)for(let z=floor(z1);z<=z2;z++){
        const q=cells.get(cell(x,z))
        if(!q||y1>q.hi||y2<q.lo)continue
        if(!ref)ref={v,i,x1,x2,z1,z2,y1,y2,mat}
        if(stone)q.stone.push(ref)
        q.objects.push(ref)
      }
    }
  }
  function level(x,z,datum){
    let high=-Infinity
    for(const s of cells.get(cell(x,z))?.stone??[]){
      if(x<s.x1||z<s.z1||x>s.x2||z>s.z2||s.y1>datum+.024||s.y2<datum-.067)continue
      const y=sample(s.v,s.i,x,z)
      if(y>datum-.067&&y<datum+.024)high=max(high,y)
    }
    return high
  }
  function busy(x,z,rx,rz,bottom,top){
    for(let a=floor(x-rx);a<=x+rx;a++)for(let b=floor(z-rz);b<=z+rz;b++)
      for(const s of cells.get(cell(a,b))?.objects??[]){
        const limit=s.mat===M.stone?bottom+.021:bottom
        if(limit>=top||s.y1>=top||s.y2<=limit||s.x2<=x-rx||s.x1>=x+rx||s.z2<=z-rz||s.z1>=z+rz)continue
        if(cuts(s,x-rx,x+rx,limit,top,z-rz,z+rz))return true
      }
    return false
  }
  function prune(points){
    // Retain only the selected footprints across seasons. Never pin the
    // site-searching index for the whole city in the renderer.
    const active=new Set()
    for(const p of points){
      if(p.kind==='ivy')continue
      const edge=p.variant==='edge'
      const reach=p.east?Math.hypot(p.width,p.depth)/2:0
      const dx=(p.east?reach:(edge?p.width:p.depth)/2)+.083,dz=(p.east?reach:(edge?p.depth:p.width)/2)+.083
      for(let x=floor(p.x-dx);x<=p.x+dx;x++)for(let z=floor(p.z-dz);z<=p.z+dz;z++){
        const id=cell(x,z),q=cells.get(id)
        if(!q)continue
        active.add(id)
        for(const s of q.stone)if(s.x1<=p.x+dx&&s.x2>=p.x-dx&&s.z1<=p.z+dz&&s.z2>=p.z-dz&&
          s.y1<=p.y+.04&&s.y2>p.y-.062)s.keep=true
        for(const s of q.objects)if(s.x1<=p.x+dx&&s.x2>=p.x-dx&&s.z1<=p.z+dz&&s.z2>=p.z-dz&&
          s.y1<=p.y+.24&&s.y2>p.y-.01)s.keep=true
      }
    }
    for(const [id,q] of cells){
      if(active.has(id)){
        q.stone=q.stone.filter(s=>s.keep)
        q.objects=q.objects.filter(s=>s.keep)
      }else cells.delete(id)
    }
    // A quad may be shared between adjacent cells. Copy it just once,
    // before transferring ownership of the large meshes to the bake worker.
    const kept=new Set()
    for(const q of cells.values()){
      for(const ref of q.stone)kept.add(ref)
      for(const ref of q.objects)kept.add(ref)
    }
    const local=new Float32Array(kept.size*4*D)
    let dst=0
    for(const s of kept){
      local.set(s.v.subarray(s.i,s.i+4*D),dst)
      s.i=dst
      s.v=local
      dst+=4*D
    }
    walls.length=0
  }
  return {level,busy,walls,prune}
}

// Width along the wall, depth across it. Leave the middle of every tread
// open. A single delivery yard or sheltered nook gets more than its share.
const sizes={
  pots:[.62,.304,.68,5],salvage:[.66,.32,1.05,8],cover:[.70,.70,.025,4],
  shade:[.40,.23,.35,32],meadow:[.44,.232,.31,32],litter:[.34,.21,.075,90],
  drain:[.222,.036,.029,40],ivy:[.65,.095,.91,14],heap:[1.5,.7,.62,15]
}
const hash=s=>{let h=5131;for(const k of s)h=Math.imul(h^k.charCodeAt(0),16777619);return h>>>0}
function neighbours(world){
  const doors=[]
  for(const a of world.stalls??[]){
    if(a.pos)doors.push([a.pos[0],a.pos[2],a.trade??'',2.6])
  }
  for(const a of world.interiors??[]){
    if(a.pos)doors.push([a.pos[0],a.pos[2],a.kind,3.4])
  }
  const shops={0:'noodles',3:'tea',7:'supplies',9:'snacks',11:'bread',16:'noodles',18:'hotpot'}
  for(const a of world.directory??[])doors.push([a.x,a.z,a.room||shops[a.trade]||'store',2.7])
  return (x,z)=>{
    let nearest=1,trade=''
    for(const [u,v,key,d] of doors){
      const delta=((x-u)**2+(z-v)**2)/(d*d)
      if(delta<nearest){nearest=delta;trade=key}
    }
    return trade
  }
}
// A few seeds or a folded scrap on an outer tread. These patches run
// crosswise; both the worn nose and the step above must lie outside them.
function onSteps(world,lanes,mesh,chosen,tradeAt){
  const candidates=[]
  for(const lane of lanes)for(const a of lane.stairs)for(const side of [-1,1]){
    const name=a.name??lane.name??'',pitch=(a.z2-a.z1)/a.count
    const r=rng(hash(name+'|'+a.i+'|'+side+'|step'))
    for(let j=0;j<6;j++){
      const k=floor(r(1,a.count-1)),datum=a.y-k*a.drop/a.count
      const inset=r(.35,.49),x=(side<0?a.x1:a.x2)-side*inset
      const z=a.z1+pitch*(k+.455)
      candidates.push({x,z,datum,angle:PI,name,segment:a.i,tread:k,side,inset,
        width:.34,depth:.21,height:.075,kind:'litter',variant:'edge',
        stairs:true,main:!!lane.main,trade:tradeAt(x,z),seed:floor(r(1,2147483647)),
        shade:r(),moisture:r(.27,.73),density:r(.28,.6),rank:r()})
    }
  }
  let main=0,side=0
  for(const p of candidates.sort((a,b)=>b.rank-a.rank)){
    if(p.main?main>=46:side>=32)continue
    const {x,z,datum}=p
    if(blocked(world,x,z,.17)||mesh.busy(x,z,.17,.105,datum+.009,datum+.081))continue
    if(chosen.some(q=>abs(q.x-x)<.52&&abs(q.z-z)<.61))continue
    const y=mesh.level(x,z,datum)
    if(abs(y-datum)>.013)continue
    if(!supportsLitter(mesh,x,z,.17,.105,y,datum,.013))continue
    chosen.push({...p,y,ordinal:sizes.litter[3]+main+side})
    if(p.main)main++;else side++
  }
}
// Moss, a fern or a few weeds in the back corner of a tread, against the
// side wall and the riser above, where no foot or broom reaches. Patches
// run across the stair from the wall, as on the walking views of the
// flights; the middle of every tread stays clear.
function stepCorners(world,lanes,mesh,chosen,tradeAt){
  const candidates=[]
  for(const lane of lanes)for(const a of lane.stairs)for(const side of [-1,1]){
    const name=a.name??lane.name??'',pitch=(a.z2-a.z1)/a.count
    if(abs(pitch)<.2||!a.drop)continue
    const r=rng(hash(name+'|'+a.i+'|'+side+'|corner'))
    const humidity=rng(hash(name+':'+side+':'+a.i))()
    for(let k=1;k<a.count-1;k++){
      if(r()>.34)continue
      const datum=a.y-k*a.drop/a.count
      const kind=r()<.3+humidity*.45?'shade':'meadow'
      const [width,depth,height]=sizes[kind]
      const inset=width/2+r(.02,.07),x=(side<0?a.x1:a.x2)-side*inset
      // The riser above is on the uphill edge of the tread.
      const back=a.drop>0?a.z1+pitch*k:a.z1+pitch*(k+1)
      const z=back+Math.sign(pitch)*(a.drop>0?1:-1)*(depth/2+r(.0,.03))
      candidates.push({x,z,datum,angle:PI,name,segment:a.i,tread:k,side,inset,
        width,depth,height,kind,variant:'edge',stairs:true,main:!!lane.main,
        trade:tradeAt(x,z),seed:floor(r(1,2147483647)),shade:humidity,
        moisture:clamp(humidity*.7+r(.12,.36)),density:r(.36,.86),rank:r()+humidity*.3})
    }
  }
  let main=0,side=0
  for(const p of candidates.sort((a,b)=>b.rank-a.rank)){
    if(p.main?main>=40:side>=30)continue
    const {x,z,datum}=p,rx=p.width/2,rz=p.depth/2
    // The nose of the step above may overhang the corner a little.
    if(blocked(world,x,z,.05)||mesh.busy(x,z,rx*.6,rz*.5,datum+.03,datum+.1))continue
    if(chosen.some(q=>abs(q.x-x)<.36&&abs(q.z-z)<.3))continue
    const y=mesh.level(x,z,datum)
    if(!Number.isFinite(y)||abs(y-datum)>.013)continue
    // Shoots follow the stone into the side gutter, so allow its lip.
    let flat=true
    for(const dx of [-rx*.8,rx*.8])for(const dz of [-rz*.6,rz*.6])
      if(!(abs(mesh.level(x+dx,z+dz,datum)-y)<.055))flat=false
    if(!flat)continue
    chosen.push({...p,y,ordinal:main+side})
    if(p.main)main++;else side++
  }
}
function choose(world){
  const lanes=[{flats:world.landings??[],stairs:world.runs??[],main:true},...world.loops??[]]
  // Include transverse market streets and the platforms on both sides
  // of alley junctions in the support index, without changing the normal
  // selection pass for pots, weeds, drain covers or stored property.
  const cross=(world.patches??[]).filter(a=>a.meta==='厚慈街')
  for(const lane of world.loops??[])for(const a of lane.flats){
    if(a.crossing)cross.push({...a.crossing,y:a.y})
  }
  const mesh=scan(world,[...lanes,{flats:cross,stairs:[]},{flats:eastFlats(world),stairs:[]}])
  const chosen=[],tradeAt=neighbours(world)
  // Window guards project beyond their walls at head height. Their walking
  // exclusion rectangles also cover the recess where residents tuck a pot.
  // At these edges use the physical mesh and keep-out radii of small posts.
  const posts={solids:world.solids.filter(a=>max(a.x2-a.x1,a.z2-a.z1)<.44)}
  for(const [kind,[width,depth,height,count]] of Object.entries(sizes)){
    const candidates=[]
    const rigid=kind==='pots'||kind==='salvage'
    const heap=kind==='heap'
    const wallBase=rigid||heap||kind==='shade'||kind==='meadow'
    for(const lane of lanes){
      const main=!!lane.main
      const source=kind==='drain'||kind==='ivy'?lane.stairs:lane.flats
      for(const a of source)for(const side of [-1,1]){
        if(!a||a.links?.[side])continue
        // Refuse is put out only where a cart and two people can still pass.
        if(heap&&(a.x2-a.x1<2.6||a.z2-a.z1<2.2))continue
        const edge=side===1?a.x2:a.x1
        const name=a.name??lane.name??''
        const stairs=!!a.count
        const seed=hash(name+'|'+a.i+'|'+side+'|'+kind)
        const r=rng(seed)
        const humidity=rng(hash(name+':'+side+':'+a.i))()
        const base={main,name,side,stairs,kind:kind==='cover'?'drain':kind,variant:kind,
          width,depth,height,angle:side*PI/2,segment:a.i,shade:humidity,moisture:humidity,density:r(.39,.96)}
        const rank=r()+main*(wallBase&&!rigid?.19:.41)+(kind==='shade'?humidity:kind==='meadow'?1-humidity:0)*.59
        const add=(x,y,z,extra={})=>candidates.push({...base,seed:floor(r(1,2147483647)),x,y,z,rank:rank+r(-.52,.38),...extra})
        if(kind==='ivy'){
          const wall=mesh.walls.find(p=>abs(p.x-edge)<.092&&abs(p.z1-a.z1)<.04&&abs(p.z2-a.z2)<.04)
          if(!wall)continue
          for(let k=0;k<4;k++){
            const t=r(.45,.84),z=a.z1+t*(a.z2-a.z1),w=min(r(.52,1.42),(a.z2-z)*1.86)
            const y=a.y-a.drop*(t-w*.5/(a.z2-a.z1))+.27
            const h=min(r(.67,1.95),wall.top-y-.06)
            if(h>.51)add(wall.x,y,z,{width:w,height:h,datum:y,
              wallUV:[wall.u+z*wall.du,wall.v+y*wall.dv,-side*wall.du,wall.dv],
              wallColor:wall.wallColor,wallShade:wall.wallShade})
          }
        }else if(kind==='drain'){
          const step=(a.z2-a.z1)/a.count
          for(let k=1;k<a.count-1;k++){
            const y=a.y-k*a.drop/a.count
            add(edge-side*.107,y-.037,a.z1+step*(k+.487),{datum:y,tread:k})
          }
        }else{
          const margin=width*.5+.11
          for(let k=0;k<(kind==='salvage'?42:wallBase?21:14);k++){
            const creep=heap?r(.01,.06):kind==='cover'?r(.38,.93):kind==='litter'?r(.13,.62):
              !rigid&&k%3===0?r(.347,.396):rigid&&k>10?r(.134,.287):r(.018,.11)
            const x=edge-side*(depth*.5+creep)
            const z=wallBase&&k%3?(k%2?a.z2-margin-r(0,.83):a.z1+margin+r(0,.83)):r(a.z1+margin,a.z2-margin)
            add(x,a.y,z,{datum:a.y,inset:depth*.5+creep})
          }
        }
      }
    }
    candidates.sort((a,b)=>b.rank-a.rank)
    // The broom handle reaches above an iron grille, the little charcoal
    // stove fits beneath one. Allocate the tall corner pieces first.
    const clearances=[.32,.375,1.065,.761,.712,.268,.207,.291]
    const remaining=[2,3,4,1,0,7,5,6]
    let ordinal=0
    for(const p of candidates){
      if(ordinal>=count)break
      let {x,y,z,datum}=p
      let id=ordinal
      const ivy=kind==='ivy',drain=kind==='drain'
      const rx=p.depth/2,rz=p.width/2
      if(chosen.some(s=>abs(s.x-x)<(p.depth+s.depth)*.5+.069&&abs(s.z-z)<(p.width+s.width)*.5+.125))continue
      if(chosen.some(s=>s.variant===kind&&abs(s.x-x)<1.75&&abs(s.z-z)<(drain?1.03:1.77)))continue
      if(kind==='cover'&&chosen.some(s=>s.variant===kind&&abs(s.x-x)<6&&abs(s.z-z)<9))continue
      // One pile to a landing, kept away from shop doors and stalls. The
      // main stair gets its own share, or the quieter lanes would take all.
      if(heap&&(chosen.some(s=>s.variant===kind&&Math.hypot(s.x-x,s.z-z)<10)||tradeAt(x,z)||
        chosen.filter(s=>s.variant===kind&&s.main===p.main).length>=(p.main?7:8)))continue
      if(ivy){
        if(mesh.busy(x-p.side*(rx+.002),z,rx,rz,y,y+p.height))continue
      }else{
        if(world.interiors?.some(a=>inside(a,x,z,max(rx,rz)+.21)))continue
        const blockers=wallBase?posts:world
        if(rigid&&[-.91,-.47,0,.47,.91].some(t=>!blocked(world,x-p.side*rx*.97,z+t*rz,.212)))continue
        if(blocked(blockers,x,z,drain?.022:rx+.005))continue
        y=mesh.level(x,z,datum)
        if(!Number.isFinite(y)||abs(y-p.y)>(drain?.003:.017))continue
        if(kind==='salvage'){
          id=remaining.find(n=>{
            if(n===2){
              if(mesh.busy(x,z,rx,.213,y+.001,y+.34))return false
              // A stored broom narrows above the basket. Check its inclined shaft.
              for(let j=0;j<6;j++){
                const t=(j+.5)/6
                if(mesh.busy(x+p.side*.105*t,z-p.side*(.221*t-.046),.04,.047,
                  y+.258+.122*j,y+.422+.122*j))return false
              }
              return true
            }
            if(n===3)return !mesh.busy(x,z,rx,.266,y+.001,y+.363)&&
              !mesh.busy(x+p.side*.059,z,.052,.143,y+.354,y+clearances[n])
            return !mesh.busy(x,z,rx,rz,y+.001,y+clearances[n])
          })
          if(id===undefined){
            // In a shallow recess under a low sill, a hand brush replaces
            // the long broom and the bucket holds no upright offcuts.
            id=remaining.find(n=>(n===2||n===3)&&!mesh.busy(x,z,rx,rz,y+.001,y+.48))
            if(id===undefined)continue
            p.low=true
          }
        }else if(mesh.busy(x,z,rx,rz,y+.001,y+p.height))continue
        let acceptable=true
        for(const dx of [-rx,rx])for(const dz of [-rz,0,rz]){
          if(blocked(blockers,x+dx,z+dz,.009)||abs(mesh.level(x+dx,z+dz,datum)-y)>.025)acceptable=false
        }
        if(!acceptable)continue
        if(kind==='litter'&&!supportsLitter(mesh,x,z,rx,rz,y,datum,.012))continue
      }
      if(kind==='salvage')remaining.splice(remaining.indexOf(id),1)
      chosen.push({...p,y,ordinal:id,trade:tradeAt(x,z)})
      ordinal++
    }
  }
  onSteps(world,lanes,mesh,chosen,tradeAt)
  stepCorners(world,lanes,mesh,chosen,tradeAt)
  marketLitter(world,mesh,chosen,hash)
  eastVerge(world,mesh,chosen,hash,tradeAt)
  mesh.prune(chosen)
  return {chosen,mesh}
}

export function locations(world,contact){
  let memo=cache.get(world)
  if(!memo)cache.set(world,memo=choose(world))
  return memo.chosen
}

export function siteAt(world,p,signs,contact){
  const {mesh}=cache.get(world)
  const local=p.east?turned(p):p.variant==='edge'?(x,z)=>[p.x-x,p.z-z]:(x,z)=>[p.x+p.side*z,p.z-p.side*x]
  const ground=(x=0,z=0)=>{
    if(p.kind==='ivy')return 0
    const [a,b]=local(x,z)
    const y=mesh.level(a,b,p.datum)
    if(Number.isFinite(y))return y-p.y
    // A thin sheet can bridge an open joint. Sample the adjacent stone,
    // instead of stretching it down to the bedding underneath.
    let near=-Infinity
    for(const t of [-.011,.011])near=max(near,mesh.level(a+t,b,p.datum),mesh.level(a,b+t,p.datum))
    return Number.isFinite(near)?near-p.y:0
  }
  const project=(x,z,lift=0)=>[x,ground(x,z)+lift,z]
  const joint=(x,z)=>{
    const [a,b]=local(x,z)
    return mesh.level(a,b,p.datum)<p.datum-.015
  }
  const support=(x,z,rx,rz=rx)=>{
    let high=ground(x,z)
    for(const i of [-rx,0,rx])for(const j of [-rz,0,rz])high=max(high,ground(x+i,z+j))
    return high
  }
  const clear=(x=0,z=0,r=.01)=>{
    const [a,b]=local(x,z)
    return abs(mesh.level(a,b,p.datum)-p.y)<.045&&!blocked(world,a,b,r)&&!mesh.busy(a,b,r,r,p.y+.014,p.y+.16)
  }
  let shade=p.shade,moisture=p.moisture
  if(contact?.rect&&contact.pixels){
    const {rect,width,height,pixels,water}=contact
    const a=floor((p.x-rect.x0)*width/rect.w),b=floor((p.z-rect.z0)*height/rect.h)
    if(a>=0&&b>=0&&a<width&&b<height){
      const i=a+width*b
      const awning=1-pixels[4*i+1]/255,ambient=1-pixels[4*i]/255
      const low=(water?.[2*i]??0)/255
      shade=clamp(.46*shade+.42*awning+.36*ambient)
      moisture=clamp(.44*moisture+.21*shade+.26*low+.17*p.stairs+.18*pixels[4*i+3]/255)
    }
  }
  return {...p,shade,moisture,signs,ground,project,support,clear,joint,y:ground}
}
