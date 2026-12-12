import { fabric } from './weave.js'
import { M, TAU, PI, sin, cos, tint, rng, plus, times, unit, sub, cross } from '../../math.js'

const sides=[-1,1], rust=0x764632, iron=0x453f34, hemp=0xb9925e, wood=0x8e6546
const bed=.502

// Take the upper convex hull of this transverse section. The tensioned
// rope bridges low creases instead of following every fold of a sack.
function taut(points){
  const wrap=[]
  for(const p of points){
    while(wrap.length>=2){
      const a=wrap.at(-2),b=wrap.at(-1)
      if((b[0]-a[0])*(p[1]-a[1])<(b[1]-a[1])*(p[0]-a[0]))break
      wrap.pop()
    }
    wrap.push(p)
  }
  return wrap
}

// Follow a taut path around the load. Cross-sections share vertices even at
// bends. The closing strands, knots and slack tails are separate paths.
function lash(f,path,r,col,n=6,seal=false){
  const tile=col===hemp?fabric(f):null
  let prev,tangent,walk=0
  const a=unit(sub(path[1],path[0]))
  tangent=unit(cross(a,Math.abs(a[2])>.87?[1,0,0]:[0,0,1]))
  for(let j=0;j<path.length;j++){
    const p=path[j],axis=unit(sub(path[Math.min(j+1,path.length-1)],path[Math.max(0,j-1)]))
    const v=unit(cross(axis,tangent)),u=cross(v,axis)
    tangent=u
    const row=[],len=j?Math.hypot(...sub(path[j],path[j-1])):0
    walk+=len
    for(let i=0;i<=n;i++){
      const theta=TAU*i/n+(tile?walk*2.37:.17*j)
      const q=plus(p,plus(times(u,r*cos(theta)),times(v,r*sin(theta))))
      row.push(q)
      if(!i||!j)continue
      if(tile){
        const k=Math.min(.985,Math.max(.033,len/.283))
        const [x,y,w,h]=tile('twine',0,(i-1)/n,k,1/n)
        f.face(prev[i-1],prev[i],q,row[i-1],M.sign,0xffffff,.905,
          [x,y,x,y+h,x+w,y+h,x+w,y])
      }else f.face(prev[i-1],prev[i],q,row[i-1],M.cloth,tint(col,i%2?.89:1.08))
    }
    if(seal&&j===path.length-1)for(let i=0;i<n;i++)f.face(p,row[i],row[i+1],row[i+1],M.cloth,col)
    prev=row
  }
}

// The nail shanks are buried in the slats. Show only their shallow heads.
function nail(f,p,axis,side=Math.sign(p[axis])){
  const a=(axis+1)%3,b=(axis+2)%3
  const dot=i=>{
    const q=p.slice()
    q[a]+=.0044*cos(i*TAU/8)
    q[b]+=.0038*sin(i*TAU/8)
    q[axis]-=side*.0013
    return q
  }
  for(let i=0;i<8;i+=2)f.face(p,dot(i),dot(i+1),dot(i+2),M.metal,i%4?iron:0x605447)
}

function deck(f,paint,random){
  // Long boards with unpainted ends retained inside the channel iron.
  for(let i=0;i<7;i++){
    const x=(i-3)*.11
    f.w.detail(i%2?1:0,()=>f.box(x,.4885,-.653,.108,.027,1.122,M.wood,tint(wood,random(.71,1.05))))
    f.w.detail(2,()=>{
      for(const z of [-1.168,-.651,-.135])nail(f,[x,.503,z],1)
    })
  }
  for(const s of sides){
    f.box(s*.392,.474,-.653,.02,.057,1.142,M.metal,paint)
    f.box(0,.473,-.653+s*.563,.763,.054,.018,M.metal,iron)
    f.w.detail(1,()=>{
      for(const z of [-1.192,-.65,-.114])f.box(.386*s,.563,z,.024,.154,.023,M.metal,paint)
    })
    f.w.detail(1,()=>f.box(.386*s,.641,-.653,.026,.025,1.108,M.metal,paint))
    f.w.detail(1,()=>{
      f.box(0,.607,-.653+s*.539,.749,.064,.02,M.wood,s===1?0x674934:0x76593b)
      f.box(0,.635,-.653+s*.539,.75,.016,.024,M.metal,paint)
      // Repainted joint plates, hinge rivets, old red reflectors.
      const x=.277*s
      f.box(x,.532,-1.211,.059,.127,.013,M.metal,0x635544)
      f.bar([x-.043,.507,-1.217],[x+.043,.507,-1.217],.01,M.metal,rust,6,.01,true)
      f.box(s*.347,.472,-1.226,.045,.039,.006,M.plain,0x992f20)
      f.w.detail(2,()=>{
        for(const y of [.476,.559,.58])f.bar([x,y,-1.216],[x,y,-1.222],.005,M.metal,0x9d886c,6,.004,1)
        for(let i=0;i<23;i++){
          const z=random(-1.16,-.149),y=i%2?.644:.476
          const a=s*(i%2?.3995:.4026),d=random(.003,.054)
          f.face([a-.0008*s,y,z],[a,y+.004,z-.003],[a,y+.001,z+d],[a,y-.002,z+d*.33],M.metal,i%3?rust:0x99866c)
        }
      })
    })
  }
}

// Rotate the grain along each slat. The end grain is darker at the saw cut.
function slat(f,width,col,grain){
  const x=width/2,h=.038,z=.0115
  const uv=[grain,.11,grain,.11+width*.82,grain+.096,.11+width*.82,grain+.096,.11]
  f.panel(0,0,-z,width,2*h,M.wood,col,1,uv)
  f.panel(0,0,z,width,2*h,M.wood,col,.82,uv)
  for(const s of sides){
    f.floor(0,s*h,0,width,2*z,M.wood,col,s>0?.99:.62)
    f.face([s*x,-h,-z],[s*x,-h,z],[s*x,h,z],[s*x,h,-z],M.wood,col,.8)
  }
}

function crate(f,random){
  const z=-.921
  // Slats fixed to four corner cleats with a worn plywood lid.
  for(const s of sides){
    f.w.detail(1,()=>{
      for(const t of sides)f.box(.304*s,bed+.129,z+.182*t,.036,.258,.043,M.wood,0x755136)
    })
    for(let i=0;i<3;i++){
      const y=bed+.045+i*.084
      f.w.detail(1,()=>slat(f.child(.333*s,y,z,-s*PI/2),.43,tint(wood,random(.82,1.14)),.131*i+.35))
      f.w.detail(1,()=>slat(f.child(0,y,z+.214*s,s>0?PI:0),.64,tint(wood,random(.75,1.14)),.107*i+.17))
      f.w.detail(2,()=>{
        for(const t of sides){
          nail(f,[.3456*s,y,z+t*.19],0)
          nail(f,[.306*t,y,z+.2266*s],2,s)
        }
      })
    }
  }
  f.box(0,bed+.1285,z,.599,.259,.387,M.wood,0x533a2a)
  f.box(0,bed+.265,z,.686,.016,.444,M.wood,0x926e4b)
  f.w.detail(2,()=>{
    for(let j=0;j<25;j++){
      const x=random(-.31,.221), y=bed+.09*(j%3)+random(.021,.056)
      const l=random(.025,.113)
      f.face([x,y,-1.1463],[x+l*.69,y+.001,-1.1473],[x+l,y+.004,-1.1473],[x+l*.16,y+.003,-1.1473],M.wood,j%3?0x583f2f:0xaf8961)
    }
  })
}

// A rolled waist around each sack. Width, seam, crown and pitch change along
// its length, but the lower contact area remains flat on the wooden support.
function packet(f,random,z,y,w,h,d,col,fore){
  // The packed core rests on a compressed flat base, widening above it.
  // This smaller solid carries the silhouette when the outer cloth is culled.
  const foot=(s,t,k)=>[s*w*(k?.665:.433),y+(k?h*.16:-.0019),z+t*d*(k?.655:.339)]
  const fill=tint(col,.78)
  f.floor(0,y-.0019,z,w*.866,d*.678,M.cloth,fill)
  for(const s of sides){
    f.face(foot(s,1,0),foot(s,-1,0),foot(s,-1,1),foot(s,1,1),M.cloth,fill)
    f.face(foot(1,s,0),foot(-1,s,0),foot(-1,s,1),foot(1,s,1),M.cloth,fill)
  }
  f.box(0,y+h*.48,z,w*1.33,h*.64,d*1.31,M.cloth,fill,1,4)
  const section=[
    [-.64,0],[-.91,.032],[-1,.23],[-1.015,.53],[-.954,.77],[-.815,.916],
    [-.595,.975],[-.286,.994],[.08,1],[.373,.994],[.692,.963],[.867,.891],
    [.958,.773],[1,.48],[.996,.191],[.858,.022],[.55,0]
  ]
  const trims=[[-1,.34,.06],[-.968,.76,.25],[-.89,.92,.78],[-.72,.998,.948],[-.47,1.01,1],[-.19,.991,.988],[.016,1,.992],[.26,.988,1],[.56,1,.985],[.79,.97,.943],[.929,.9,.772],[.99,.631,.265],[1,.39,.071]]
  const tile=fabric(f),phase=random(0,TAU)
  const rows=trims.map(([v,s,q],j)=>section.map(([u,t],i)=>{
    const wave=sin(i*3.34+phase+j*.96)+.56*sin(i*2.72-j*2.1)
    const crimp=.008*wave*(.5+Math.abs(v))
    const x=w*u*s+.012*sin(v*3.1+phase)+Math.abs(u)*crimp
    const b=y+h*(.46*(1-q)+q*t)
    const py=b-.0015*(1-t)+t*(.004*wave+.012*v*u)-.006*t*Math.exp(-v*v*65)
    return [x,py,z+d*v+sin(i*1.62+j*.58+phase)*.004]
  }))
  // Blend normals across the broad faces, leaving the tied ends pinched.
  const points=rows.map(row=>row.map(p=>f.at(...p)))
  const normals=rows.map((row,j)=>row.map((p,i)=>{
    const u=sub(row[(i+1)%row.length],row[(i+row.length-1)%row.length])
    const v=sub(rows[Math.min(j+1,rows.length-1)][i],rows[Math.max(0,j-1)][i])
    return f.dir(unit(cross(v,u)))
  }))
  const shade=rows.map((row,j)=>row.map((p,i)=>{
    const s=section[i][1],q=trims[j][2]
    return (.69+.29*Math.sqrt(s))*(.87+.13*q)*random(.983,1.009)
  }))
  for(let j=1;j<rows.length;j++){
    const a=points[j-1],b=points[j],c=normals[j-1],e=normals[j],u=shade[j-1],v=shade[j]
    for(let i=0;i<a.length;i++){
      const k=(i+1)%a.length
      const uv=tile(fore?'blue':'rice',i/a.length,(trims[j-1][0]+1)/2,1/a.length,(trims[j][0]-trims[j-1][0])/2)
      f.w.detail(i===0||i===15||i===16?2:1,()=>f.w.emit(a[i],a[k],b[k],b[i],M.sign,0xffffff,
        [u[i],u[k],v[k],v[i]],uv,[c[i],c[k],e[k],e[i]]))
    }
  }
  f.w.detail(2,()=>{
    for(const j of [0,rows.length-1]){
      const r=rows[j]
      for(let i=1;i<r.length-1;i++)f.face(r[0],r[i],r[i+1],r[i+1],M.cloth,tint(col,.74))
      lash(f,[r[2],r[3],r[5],r[7],r[9],r[11],r[13],r[14]],.005,tint(col,1.09),4)
    }
    for(const k of [3,13])lash(f,rows.map(row=>row[k]),.0034,tint(col,.73),4)
  })
  // At the central fold the rope compresses the fabric. It crosses the two
  // rails before terminating at the steel cleats below, clear of the tyres.
  const row=rows[6]
  const anchor=(s,y)=>[s*.408,y,z+s*.014]
  const a=[anchor(-1,.476),anchor(-1,.65)],b=[anchor(1,.65),anchor(1,.476)]
  if(!fore){
    a.push([-.348,.78,z-.008])
    b.unshift([.348,.78,z+.008])
  }
  const span=row.slice(3,14).map(([x,v])=>{
    const a=Math.min(1,Math.abs(x)/w)
    return [x+.007*a*a*a*Math.sign(x),v+.006-.005*a*a,z+.0343*x]
  })
  f.w.detail(1,()=>lash(f,taut([...a,...span,...b]),.0091,hemp,6))
  f.w.detail(2,()=>{
    for(const s of sides){
      f.bar([s*.398,.471,z+s*.014],[s*.416,.471,z+s*.014],.016,M.metal,iron,6,.016,1)
      const [x,y,v]=anchor(s,.477)
      lash(f,[[x,y,v],[x,y-.018,v-.014],[x,y-.027,v],[x,y-.019,v+.015],[x,y+.019,v+.015],[x,y+.04,v-.014],[x,y+.049,v+.009],[x,y+.036,v+.013],[x,y+.033,v-.016]],.0065,hemp,5)
      if((s>0)===fore){
        const end=[x-.004,y-.152,v-.058]
        lash(f,[[x,y+.033,v-.016],[x,y+.013,v-.029],[x-.003,y-.064,v-.068],[x+.005,y-.122,v-.071],end],.0062,hemp,5,true)
        f.w.detail(3,()=>{
          for(let i=0;i<4;i++){
            const tip=[end[0]+.007*sin(i*2.3),end[1]-.012-.003*i,end[2]+.013*cos(i*1.7)]
            f.bar(end,tip,.0019,M.cloth,tint(hemp,.86+.046*i),3,.00045)
          }
        })
      }
    }
  })
}

export function cargo(f,paint,seed){
  const random=rng(seed^0x19213)
  deck(f,paint,random)
  crate(f,random)
  f.w.detail(2,()=>waybill(f))
  packet(f,random,-.92,.775,.298,.268,.204,0xb9a075,false)
  packet(f,random,-.405,.502,.322,.483,.222,0x486565,true)
}

function waybill(f){
  const tile=fabric(f)
  f.panel(-.072,.712,-1.147,.41,.061,M.sign,0xffffff,.87,tile('crate'))
  // Pinned into the top slat, the lower edge hangs free over the second.
  const dot=(x,y)=>[.228+.136*x+.005*y,.712+.068*y-.01*x,-1.149-.009*(.51-y)**2-.002*sin(6*x)]
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    const a=i/4-.5,b=j/3-.5
    f.face(dot(a,b),dot(a+.25,b),dot(a+.25,b+1/3),dot(a,b+1/3),M.sign,0xffffff,
      [.87,.85,.91,.93],tile('route',i/4,j/3,.25,1/3))
  }
  for(const u of [-.396,.361]){
    const [x,y,z]=dot(u,.378)
    f.bar([x,y,z+.008],[x,y,z-.002],.0038,M.metal,iron,5,.004,1)
  }
}
