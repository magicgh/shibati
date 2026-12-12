import { M, PI, clamp, cos, sin, smooth, rng, abs, min, max, cross, sub, unit } from '../math.js'
import { ink } from './print.js'
import { baseLabels, cutSurface, pods } from './hotpotBaseArt.js'

// Outside measurements include the welds. A rolled bottom seam rests flat on
// the shelf. The three fills are a full foil sachet, a low block of tallow with
// a long laminated header, and a thinner 150 g pouch, respectively.
export const baseSizes={
  hong99:{w:.149,h:.211,d:.032},
  qiaotou:{w:.134,h:.186,d:.026},
  qiuxia:{w:.116,h:.164,d:.019}
}
const profiles={
  hong99:{
    rim:0xac6b54,punch:[.911,.089,.023],
    rows:[[0,.923,.49],[.036,.972,.76],[.107,.955,.93],[.31,.936,.98],[.53,.967,.94],
      [.744,.94,.91],[.794,.947,.86],[.824,.969,.47],[.846,.976,.062],[.869,.986,.023]]
  },
  qiaotou:{
    rim:0xce7a20,punch:[.959,.028,.02],
    rows:[[0,.934,.44],[.047,.979,.655],[.077,.932,.9],[.147,.902,.945],[.294,.886,.949],
      [.464,.888,.954],[.575,.899,.917],[.615,.926,.49],[.642,.985,.077],[.678,.999,.023],[.793,.983,.019]]
  },
  qiuxia:{
    rim:0xb7aa9f,punch:[.921,.034,.024],
    rows:[[0,.94,.43],[.03,.976,.729],[.109,.943,.878],[.233,.959,.967],[.397,.95,.959],
      [.595,.942,.93],[.748,.944,.804],[.79,.952,.46],[.819,.976,.083],[.863,.99,.025]]
  }
}

// The unprinted sleeve pulls tight against the chilli pods. Register their
// raised ridges to the same coordinates as the visible fruit in the film.
function relief(u,v){
  let lift=0
  for(const [x,y,len,a] of pods){
    const dx=240*u-x,dy=340*(1-v)-y
    const t=clamp((dx*cos(a)+dy*sin(a))/len)
    const d=Math.hypot(dx-t*len*cos(a),dy-t*len*sin(a))
    lift=max(lift,1-smooth(2,18-7*t*t,d))
  }
  return lift
}

// The eyelet is punched through both laminates. Preserve the metal edge in a
// side view. The front and reverse use opposite horizontal UV directions.
export default function hotpotBase(f,options={}){
  const {variant='hong99',seed=0,lite=false,open=false,flat=false}=options
  const size=baseSizes[variant],print=baseLabels[variant]
  const {w=size.w,h=size.h,d=size.d}=options
  const {rim,punch:[centre,rx,ry],rows}=profiles[variant]
  const qiao=variant==='qiaotou',foil=variant==='hong99'
  const r=rng((seed|0)^0xa593cf),phase=r(-PI,PI),twist=r(-.18,.17),tilt=r(-.09,.11)
  const columns=lite?[0,.059,.147,.38,.62,.863,.938,1]:
    [0,.03,.063,.118,.223,.352,.5-rx,.5,.5+rx,.654,.771,.88,.946,.972,1]
  const runs=lite?rows.filter((v,j)=>j===0||j===2||j===4||j===6||j===8||j===rows.length-1):rows.slice()
  if(qiao&&!lite){
    runs.push([.108,.921,.924],[.202,.894,.947],[.245,.891,.95],[.34,.884,.949],
      [.407,.885,.95],[.524,.895,.94])
    runs.sort((a,b)=>a[0]-b[0])
  }
  if(open){
    if(!lite)runs.push([.884,.974,.118])
    runs.push([1,.954,.244])
  }else{
    if(!lite)for(const t of [-1,0,1])runs.push([centre+t*ry,.994,.019])
    runs.push([1,1,.012])
  }
  const nx=columns.length-1,ny=runs.length-1,ci=7,cj=ny-2
  const punch=!lite&&!open
  const clip=open?.859:1
  const side=qiao?.052:foil?.033:.043
  const grid=runs.map(([v,span,load],j)=>columns.map((u,i)=>{
    const cut=punch&&abs(i-ci)<=1&&abs(j-cj)<=1
    const corner=cut&&i!==ci&&j!==cj
    const dx=2*u-1,a=abs(dx),e=smooth(.57,1,a)
    const weld=1-smooth(1-2*side-.161,1-2*side,a)
    const lip=1-smooth(.05,.173,min(v,1-v))
    const crinkle=sin(phase*1.542+11*dx+21*v)*.61+sin(.68*phase+22*dx-11*v)*.39
    const curl=cos(6.74*v+phase+4*u)
    const k=corner?(foil?.918:.71):1
    const spanAt=span+.011*curl*e+.017*crinkle*(1-load)*lip
    const x=clamp(dx*spanAt*k+.016*load*(1-a)*curl,-1,1)
    let y=corner?centre+(v-centre)*.713:v
    if(j===ny)y-=open?r(.001,.035)+.034*u:.004*(1+crinkle)
    else if(!j)y+=e*(.009+.006*curl)
    else if(!cut)y+=.006*crinkle*load+.004*e*curl
    const pod=qiao&&v<.63&&!lite?relief(u,v):0
    const pebble=qiao?.055*sin(18*dx+13*v)*cos(22*v-7*dx):.022*crinkle
    const mid=tilt*v+twist*dx*(v-.47)+(.055+.114*e+.066*lip)*crinkle
    const fullness=weld*load*(1-(foil?.101:.044)*a*a+pebble)
    const split=open&&v>.868?.229*smooth(.868,1,v)*(1-a*a):0
    const ply=.018+.031*(1-weld)
    const pressure=qiao&&v<.63&&!lite?.795+.241*pod:1
    const point=s=>[x*w*.5,h*clamp(y),d*.5*clamp(mid+s*(ply+fullness*(s<0?pressure:1)+split),-1,1)]
    const light=(.964+.065*pod+.061*crinkle-.104*e+.136*max(0,crinkle)**4)*(j?1:.53)
    return {p:[point(-1),point(1)],light}
  }))
  // A loose packet set down next to the grocer's scale settles against the
  // actual crests on its reverse, without a gap underneath the pressed foil.
  const seat=flat?max(...grid.flat().map(n=>n.p[1][2])):0
  const place=flat?([x,y,z])=>[x,seat-z,y-h*.5]:p=>p
  const orient=flat?([x,y,z])=>[x,-z,y]:p=>p
  const at=(i,j,s)=>grid[j][i].p[s]
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
    const n=grid[j][i]
    n.world=n.p.map(local=>f.at(...place(local)))
    n.normals=[0,1].map(s=>{
      const du=sub(at(min(nx,i+1),j,s),at(max(0,i-1),j,s))
      const dv=sub(at(i,min(ny,j+1),s),at(i,max(0,j-1),s))
      return f.dir(orient(unit(s?cross(du,dv):cross(dv,du))))
    })
  }
  for(let j=1;j<=ny;j++)for(let i=1;i<=nx;i++){
    if(punch&&(j===cj||j===cj+1)&&(i===ci||i===ci+1))continue
    const a=grid[j-1][i-1],b=grid[j-1][i],c=grid[j][i],e=grid[j][i-1]
    const y=runs[j-1][0],du=columns[i]-columns[i-1],dv=runs[j][0]-y
    for(const s of [0,1]){
      const nodes=s?[b,a,e,c]:[a,b,c,e]
      const [m,col,uv]=ink(f,print[s],s?1-columns[i]:columns[i-1],y*clip,du,dv*clip)
      f.w.emit(...nodes.map(n=>n.world[s]),m,col,nodes.map(n=>n.light),uv,nodes.map(n=>n.normals[s]))
    }
    // Bright foil lines taper to a point across the ridges. They use the
    // existing reflective surface, independently of the printed ink.
    if(!lite&&j>1&&r()<(qiao&&y<.62?.168:.082)){
      const onFace=(u,v)=>{
        const p=a.p[0],q=b.p[0],t=c.p[0]
        return place(p.map((k,l)=>k+u*(q[l]-k)+v*(t[l]-q[l])-(l===2?.000138:0)))
      }
      const start=r(.33,.57),length=r(.147,.367)
      f.face(onFace(start,.12),onFace(start+.053,.14),onFace(start+length,.43),onFace(start+length-.009,.45),
        M.glass,qiao&&y<.62?0xffdfa4:0xe8b9a1,r(.64,1.03))
    }
  }
  function edge(i,j,k,l,col=rim){
    f.face(place(at(i,j,0)),place(at(k,l,0)),place(at(k,l,1)),place(at(i,j,1)),M.glass,col,.86)
  }
  for(let i=0;i<nx;i++){
    edge(i+1,0,i,0)
    if(!open)edge(i,ny,i+1,ny,0xb6aea0)
  }
  for(let j=0;j<ny;j++){
    edge(0,j,0,j+1)
    edge(nx,j+1,nx,j)
  }
  if(punch){
    const loop=[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]]
    for(let k=0;k<8;k++){
      const [i,j]=loop[k],[x,y]=loop[(k+1)%8]
      edge(ci+i,cj+j,ci+x,cj+y,0xa38775)
    }
  }
  if(open){
    for(let i=0;i<nx;i++){
      const lower=(k,s)=>place([at(k,ny,s)[0],h*.875,at(k,ny,s)[2]*.89])
      for(const s of [0,1])f.face(place(at(i,ny,s)),place(at(i+1,ny,s)),lower(i+1,s),lower(i,s),
        M.metal,0x90786a,[1,.89,.27,.24])
      f.face(lower(i,0),lower(i+1,0),lower(i+1,1),lower(i,1),M.plain,0x57140a)
    }
  }
}

// A cut face exposes a dense chilli and bean layer under the brighter fat.
// The narrow piece is already separated, parallel to the edge of the blade.
export function cutBase(f){
  const r=rng(139847)
  const flecks=[0x5e1307,0x872407,0x671309,0x4d180b,0xb03108,0xf4a938,0x411608]
  for(const small of [false,true]){
    const q=small?f.child(.005,0,-.032,.014):f.child(0,0,.004,-.018)
    const w=small?.073:.084,d=small?.012:.049,h=small?.021:.025
    const n=11,m=small?2:7
    function vertex(i,j){
      const rim=!i||!j||i===n||j===m
      const x=w*(i/n-.5)+r(-.00075,.00075),z=d*(j/m-.5)+r(-.00055,.00055)
      const y=h+r(-.001,.001)-(rim?.0014:0)
      return [[x*.95,0,z*.94],[x,y-.006+r(-.002,.002),z],[x*.975,y,z*.973]]
    }
    const grid=Array.from({length:m+1},(_,j)=>Array.from({length:n+1},(_,i)=>vertex(i,j)))
    function crust(a,b,i){
      for(let k=0;k<2;k++){
        const [m,c,uv]=ink(q,cutSurface,(i-1)/n,k*.19,1/n,k?.106:.19)
        q.face(a[k],b[k],b[k+1],a[k+1],m,c,k?[.88,1.01,1.14,1.08]:[.42,.46,.96,.87],uv)
      }
    }
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const a=grid[j][i]
      if(j===0&&i)crust(grid[j][i-1],a,i)
      if(j===m&&i)crust(a,grid[j][i-1],i)
      if(i===0&&j)crust(a,grid[j-1][i],j)
      if(i===n&&j)crust(grid[j-1][i],a,j)
      if(!i||!j)continue
      const b=grid[j-1][i-1][2],c=grid[j-1][i][2],d=grid[j][i-1][2]
      const [mat,col,uv]=ink(q,cutSurface,(i-1)/n,(small?.765:0)+(j-1)/9,1/n,1/9)
      q.face(b,c,a[2],d,mat,col,[1.04,1.05,1.08,1.06],uv)
      if(r()<.25){
        const k=r(.25,.71),t=r(.28,.78)
        const x=b[0]+k*(c[0]-b[0]),z=b[2]+t*(d[2]-b[2])
        const y=b[1]+k*(c[1]-b[1])+t*(d[1]-b[1])+.00059
        const l=r(.0005,.00139)
        q.face([x-l,y,z-l*.5],[x+.3*l,y+.00053,z-l*.7],[x+l,y,z],[x,y+.00044,z+l],
          M.plain,flecks[Math.floor(r(0,flecks.length))])
      }
    }
  }
}
